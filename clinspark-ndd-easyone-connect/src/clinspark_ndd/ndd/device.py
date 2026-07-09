"""NDD EasyOne Connect HL7 folder interface."""

from __future__ import annotations

import logging
import shutil
import time
from datetime import date
from pathlib import Path
from uuid import uuid4

from clinspark_ndd.config import SiteConfig
from clinspark_ndd.hl7.order_builder import OrderBuilder, PatientOrder
from clinspark_ndd.hl7.result_parser import SpirometryResult, parse_result_message
from clinspark_ndd.multisite.daily_session import DailySessionRegistry

logger = logging.getLogger(__name__)


class EasyOneConnectError(Exception):
    """Raised when EasyOne Connect file exchange fails."""


class EasyOneConnectDevice:
    """File-based HL7 integration with NDD EasyOne Connect EMR folders."""

    def __init__(
        self,
        site: SiteConfig,
        session_registry: DailySessionRegistry | None = None,
    ):
        self.site = site
        self.session_registry = session_registry
        self.order_builder = OrderBuilder(site.hl7)

    def ensure_folders(self) -> None:
        for folder in (self.site.hl7.in_folder, self.site.hl7.out_folder):
            Path(folder).mkdir(parents=True, exist_ok=True)
        archive_root = self._archive_root()
        if archive_root:
            archive_root.mkdir(parents=True, exist_ok=True)

    def submit_order(self, order: PatientOrder) -> tuple[str, int | None]:
        self.ensure_folders()
        daily_sequence: int | None = None

        if self.session_registry:
            order_id, daily_sequence = self.session_registry.build_order_id(
                order.patient_id,
                request_id=order.order_id,
            )
            order = _with_order_id(order, order_id)
        else:
            order_id = order.order_id

        message = self.order_builder.build(order)
        order_id = order_id or _extract_control_id(message)
        filename = f"ORM_{order_id}_{uuid4().hex[:8]}.hl7"
        target = Path(self.site.hl7.in_folder) / filename
        target.write_text(message, encoding="utf-8")
        logger.info(
            "Wrote HL7 order %s (seq=%s) for patient %s to %s",
            order_id,
            daily_sequence,
            order.patient_id,
            target,
        )
        return order_id, daily_sequence

    def wait_for_result(self, order_id: str, patient_id: str) -> SpirometryResult:
        deadline = time.monotonic() + self.site.hl7.result_timeout_seconds
        out_dir = Path(self.site.hl7.out_folder)
        seen: set[Path] = set()

        while time.monotonic() < deadline:
            for path in sorted(out_dir.glob("*.hl7")):
                if path in seen:
                    continue
                seen.add(path)
                try:
                    raw = path.read_text(encoding="utf-8", errors="replace")
                    result = parse_result_message(raw)
                except Exception as exc:
                    logger.warning("Skipping unreadable HL7 file %s: %s", path, exc)
                    continue

                if _matches_pending_result(result, order_id, patient_id):
                    self._archive(path)
                    if self.session_registry:
                        self.session_registry.mark_completed(order_id, patient_id)
                    return result

            time.sleep(self.site.hl7.poll_interval_seconds)

        if self.session_registry:
            self.session_registry.mark_failed(order_id, patient_id)

        raise EasyOneConnectError(
            f"Timed out waiting for HL7 result for order {order_id} "
            f"(patient {patient_id}) after {self.site.hl7.result_timeout_seconds}s"
        )

    def collect(self, order: PatientOrder) -> tuple[SpirometryResult, int | None]:
        order_id, daily_sequence = self.submit_order(order)
        result = self.wait_for_result(order_id, order.patient_id)
        return result, daily_sequence

    def _archive_root(self) -> Path | None:
        archive_root = self.site.hl7.archive_folder
        if not archive_root:
            return None
        root = Path(archive_root)
        if self.site.hl7.archive_by_date:
            return root / date.today().strftime("%Y%m%d")
        return root

    def _archive(self, path: Path) -> None:
        archive_root = self._archive_root()
        if not archive_root:
            path.unlink(missing_ok=True)
            return
        archive_root.mkdir(parents=True, exist_ok=True)
        destination = archive_root / path.name
        shutil.move(str(path), str(destination))


def _matches_pending_result(
    result: SpirometryResult,
    order_id: str,
    patient_id: str,
) -> bool:
    if result.order_id != order_id:
        return False
    if result.patient_id and result.patient_id != patient_id:
        return False
    return True


def _with_order_id(order: PatientOrder, order_id: str) -> PatientOrder:
    from dataclasses import replace

    return replace(order, order_id=order_id)


def _extract_control_id(message: str) -> str:
    for segment in message.split("\r"):
        if segment.startswith("MSH|"):
            fields = segment.split("|")
            if len(fields) > 10:
                return fields[10]
    return uuid4().hex
