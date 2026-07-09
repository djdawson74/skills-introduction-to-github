"""Parse HL7 ORU^R01 result messages from NDD EasyOne Connect."""

from __future__ import annotations

import base64
import re
from dataclasses import dataclass, field

from clinspark_ndd.hl7.messages import get_components, get_field, split_message


@dataclass
class SpirometryObservation:
    code: str
    name: str
    value: str
    units: str = ""
    coding_system: str = "LOINC"


@dataclass
class SpirometryResult:
    message_control_id: str
    patient_id: str
    order_id: str
    observations: list[SpirometryObservation] = field(default_factory=list)
    pdf_report_base64: str | None = None
    pdf_report_filename: str | None = None
    raw_message: str = ""

    def as_clinspark_payload(self) -> dict:
        """Map parsed results to ClinSpark device integration form fields."""
        payload: dict[str, str | float | None] = {
            "PATIENT_ID": self.patient_id,
            "ORDER_ID": self.order_id,
            "MESSAGE_CONTROL_ID": self.message_control_id,
        }
        for obs in self.observations:
            key = _normalize_field_key(obs.name or obs.code)
            payload[key] = _coerce_numeric(obs.value)
        if self.pdf_report_base64:
            payload["PDF_REPORT_BASE64"] = self.pdf_report_base64
        if self.pdf_report_filename:
            payload["PDF_REPORT_FILENAME"] = self.pdf_report_filename
        return payload


def parse_result_message(raw: str) -> SpirometryResult:
    segments = split_message(raw)
    if not segments:
        raise ValueError("Empty HL7 message")

    msh = segments[0]
    if not msh.startswith("MSH"):
        raise ValueError("HL7 message must start with MSH segment")

    message_control_id = get_field(msh, 10)
    patient_id = ""
    order_id = ""
    observations: list[SpirometryObservation] = []
    pdf_base64: str | None = None
    pdf_filename: str | None = None

    for segment in segments:
        if segment.startswith("PID"):
            patient_id = get_components(get_field(segment, 3), 0)
        elif segment.startswith("OBR"):
            order_id = get_field(segment, 2) or get_field(segment, 3)
        elif segment.startswith("OBX"):
            obs, embedded_pdf, filename = _parse_obx(segment)
            if obs:
                observations.append(obs)
            if embedded_pdf:
                pdf_base64 = embedded_pdf
                pdf_filename = filename

    if not message_control_id:
        raise ValueError("Missing message control ID in MSH-10")

    return SpirometryResult(
        message_control_id=message_control_id,
        patient_id=patient_id,
        order_id=order_id,
        observations=observations,
        pdf_report_base64=pdf_base64,
        pdf_report_filename=pdf_filename,
        raw_message=raw,
    )


def _parse_obx(segment: str) -> tuple[SpirometryObservation | None, str | None, str | None]:
    value_type = get_field(segment, 2)
    identifier = get_field(segment, 3)
    value = get_field(segment, 5)
    units = get_field(segment, 6)

    code = get_components(identifier, 0)
    name = get_components(identifier, 1)
    coding_system = get_components(identifier, 2)

    if value_type == "ED" and value:
        pdf_data, filename = _extract_embedded_pdf(value)
        return None, pdf_data, filename

    if not value:
        return None, None, None

    return (
        SpirometryObservation(
            code=code,
            name=name,
            value=value,
            units=units,
            coding_system=coding_system,
        ),
        None,
        None,
    )


def _extract_embedded_pdf(value: str) -> tuple[str | None, str | None]:
    # HL7 ED format: ^Application^PDF^Base64^<data> or similar
    parts = value.split("^")
    if len(parts) >= 5 and parts[3].upper() == "BASE64":
        return parts[4], parts[2] if len(parts) > 2 else "report.pdf"
    if re.fullmatch(r"[A-Za-z0-9+/=\s]+", value):
        try:
            base64.b64decode(value, validate=True)
            return value, "report.pdf"
        except Exception:
            return None, None
    return None, None


def _normalize_field_key(name: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9]+", "_", name.strip().upper())
    return cleaned.strip("_") or "UNKNOWN"


def _coerce_numeric(value: str) -> str | float:
    try:
        if "." in value:
            return float(value)
        return int(value)
    except ValueError:
        return value
