"""ClinSpark Agent WebSocket bridge for NDD EasyOne Connect."""

from __future__ import annotations

import json
import logging
import threading
from dataclasses import dataclass
from datetime import date
from http.server import BaseHTTPRequestHandler, HTTPServer
from typing import Any

from clinspark_ndd.config import SiteConfig, get_active_site, load_sites
from clinspark_ndd.hl7.order_builder import PatientOrder
from clinspark_ndd.multisite import get_daily_registry
from clinspark_ndd.ndd.device import EasyOneConnectDevice, EasyOneConnectError

logger = logging.getLogger(__name__)


@dataclass
class CollectionRequest:
    request_id: str
    clinspark_site_id: int | None
    patient_id: str
    last_name: str
    first_name: str
    date_of_birth: str
    sex: str
    visit_number: str | None = None
    height_cm: float | None = None
    weight_kg: float | None = None
    ethnicity: str | None = None
    race: str | None = None
    test_type: str = "SPIROMETRY"


class AgentBridge:
    """
    Lightweight HTTP bridge compatible with ClinSpark Agent health-check pattern.

    ClinSpark verifies Agent availability via https://localhost:8070/ssl returning OK.
    Device invoke requests are posted to /device/ndd-easyone/invoke.
    """

    def __init__(self, port: int = 8070, config_path: str | None = None):
        self.port = port
        self.config_path = config_path
        from pathlib import Path

        path = Path(config_path) if config_path else None
        self._sites = load_sites(path)
        self._server: HTTPServer | None = None
        self._thread: threading.Thread | None = None

    def resolve_site(self, clinspark_site_id: int | None) -> SiteConfig:
        return get_active_site(self._sites, clinspark_site_id=clinspark_site_id)

    def handle_invoke(self, payload: dict[str, Any]) -> dict[str, Any]:
        request = _parse_collection_request(payload)
        site = self.resolve_site(request.clinspark_site_id)
        session = get_daily_registry(site)
        device = EasyOneConnectDevice(site, session_registry=session)

        order = PatientOrder(
            patient_id=request.patient_id,
            last_name=request.last_name,
            first_name=request.first_name,
            date_of_birth=_parse_dob(request.date_of_birth),
            sex=request.sex,
            visit_number=request.visit_number,
            order_id=request.request_id or None,
            height_cm=request.height_cm,
            weight_kg=request.weight_kg,
            ethnicity=request.ethnicity,
            race=request.race,
            test_type=request.test_type,
        )

        try:
            result, daily_sequence = device.collect(order)
            response: dict[str, Any] = {
                "status": "success",
                "requestId": result.order_id,
                "siteKey": site.key,
                "clinsparkSiteId": site.clinspark_site_id,
                "device": {
                    "manufacturer": site.device.manufacturer,
                    "model": site.device.model,
                },
                "results": result.as_clinspark_payload(),
            }
            if daily_sequence is not None:
                response["dailySequence"] = daily_sequence
            if session:
                response["dailySummary"] = {
                    "subjectCount": session.get_today_summary()["subjectCount"],
                    "collectionCount": session.get_today_summary()["collectionCount"],
                }
            return response
        except EasyOneConnectError as exc:
            logger.error("NDD collection failed: %s", exc)
            return {
                "status": "error",
                "requestId": request.request_id,
                "errorCode": "NDD_TIMEOUT",
                "message": str(exc),
            }
        except Exception as exc:
            logger.exception("Unexpected NDD collection failure")
            return {
                "status": "error",
                "requestId": request.request_id,
                "errorCode": "NDD_INTERNAL_ERROR",
                "message": str(exc),
            }

    def start(self) -> None:
        bridge = self

        class Handler(BaseHTTPRequestHandler):
            def log_message(self, format: str, *args: Any) -> None:
                logger.debug("Agent bridge: " + format, *args)

            def do_GET(self) -> None:
                if self.path in {"/ssl", "/health"}:
                    self._respond(200, "OK")
                    return
                if self.path == "/device/ndd-easyone/sites":
                    payload = {
                        site.key: {
                            "clinsparkSiteId": site.clinspark_site_id,
                            "siteName": site.site_name,
                            "enabled": site.enabled,
                            "model": site.device.model,
                        }
                        for site in bridge._sites.values()
                    }
                    self._respond_json(200, payload)
                    return
                if self.path.startswith("/device/ndd-easyone/sites/") and self.path.endswith(
                    "/sessions/today"
                ):
                    site_key = self.path.split("/")[4]
                    if site_key not in bridge._sites:
                        self._respond(404, "Site not found")
                        return
                    site = bridge._sites[site_key]
                    session = get_daily_registry(site)
                    if session is None:
                        self._respond_json(200, {"enabled": False})
                        return
                    summary = session.get_today_summary()
                    summary["enabled"] = True
                    self._respond_json(200, summary)
                    return
                self._respond(404, "Not Found")

            def do_POST(self) -> None:
                if self.path != "/device/ndd-easyone/invoke":
                    self._respond(404, "Not Found")
                    return
                length = int(self.headers.get("Content-Length", "0"))
                body = self.rfile.read(length).decode("utf-8")
                payload = json.loads(body) if body else {}
                response = bridge.handle_invoke(payload)
                status = 200 if response.get("status") == "success" else 502
                self._respond_json(status, response)

            def _respond(self, status: int, body: str) -> None:
                encoded = body.encode("utf-8")
                self.send_response(status)
                self.send_header("Content-Type", "text/plain; charset=utf-8")
                self.send_header("Content-Length", str(len(encoded)))
                self.end_headers()
                self.wfile.write(encoded)

            def _respond_json(self, status: int, payload: dict[str, Any]) -> None:
                encoded = json.dumps(payload).encode("utf-8")
                self.send_response(status)
                self.send_header("Content-Type", "application/json")
                self.send_header("Content-Length", str(len(encoded)))
                self.end_headers()
                self.wfile.write(encoded)

        self._server = HTTPServer(("127.0.0.1", self.port), Handler)
        self._thread = threading.Thread(target=self._server.serve_forever, daemon=True)
        self._thread.start()
        logger.info("ClinSpark NDD bridge listening on https://localhost:%s/ssl", self.port)

    def stop(self) -> None:
        if self._server:
            self._server.shutdown()
            self._server.server_close()


def _parse_collection_request(payload: dict[str, Any]) -> CollectionRequest:
    demographics = payload.get("demographics", payload)
    return CollectionRequest(
        request_id=str(payload.get("requestId") or payload.get("request_id") or ""),
        clinspark_site_id=_optional_int(
            payload.get("clinsparkSiteId") or payload.get("clinspark_site_id")
        ),
        patient_id=str(demographics.get("patientId") or demographics.get("patient_id") or ""),
        last_name=str(demographics.get("lastName") or demographics.get("last_name") or ""),
        first_name=str(demographics.get("firstName") or demographics.get("first_name") or ""),
        date_of_birth=str(demographics.get("dateOfBirth") or demographics.get("date_of_birth") or ""),
        sex=str(demographics.get("sex") or ""),
        visit_number=demographics.get("visitNumber") or demographics.get("visit_number"),
        height_cm=_optional_float(demographics.get("heightCm") or demographics.get("height_cm")),
        weight_kg=_optional_float(demographics.get("weightKg") or demographics.get("weight_kg")),
        ethnicity=demographics.get("ethnicity"),
        race=demographics.get("race"),
        test_type=str(payload.get("testType") or payload.get("test_type") or "SPIROMETRY"),
    )


def _parse_dob(value: str) -> date:
    cleaned = value.strip()
    if len(cleaned) == 8 and cleaned.isdigit():
        return date(int(cleaned[0:4]), int(cleaned[4:6]), int(cleaned[6:8]))
    return date.fromisoformat(cleaned)


def _optional_int(value: Any) -> int | None:
    if value is None or value == "":
        return None
    return int(value)


def _optional_float(value: Any) -> float | None:
    if value is None or value == "":
        return None
    return float(value)
