"""NDD EasyOne Connect HL7 folder interface."""

from __future__ import annotations

import logging
import shutil
import time
from pathlib import Path
from uuid import uuid4

from clinspark_ndd.config import SiteConfig
from clinspark_ndd.hl7.order_builder import OrderBuilder, PatientOrder
from clinspark_ndd.hl7.result_parser import SpirometryResult, parse_result_message

logger = logging.getLogger(__name__)


class EasyOneConnectError(Exception):
    """Raised when EasyOne Connect file exchange fails."""


class EasyOneConnectDevice:
    """File-based HL7 integration with NDD EasyOne Connect EMR folders."""

    def __init__(self, site: SiteConfig):
        self.site = site
        self.order_builder = OrderBuilder(site.hl7)

    def ensure_folders(self) -> None:
        for folder in (self.site.hl7.in_folder, self.site.hl7.out_folder):
            Path(folder).mkdir(parents=True, exist_ok=True)
        if self.site.hl7.archive_folder:
            Path(self.site.hl7.archive_folder).mkdir(parents=True, exist_ok=True)

    def submit_order(self, order: PatientOrder) -> str:
        self.ensure_folders()
        message = self.order_builder.build(order)
        order_id = order.order_id or _extract_control_id(message)
        filename = f"ORM_{order_id}_{uuid4().hex[:8]}.hl7"
        target = Path(self.site.hl7.in_folder) / filename
        target.write_text(message, encoding="utf-8")
        logger.info("Wrote HL7 order %s to %s", order_id, target)
        return order_id

    def wait_for_result(self, order_id: str) -> SpirometryResult:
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

                if result.order_id == order_id or order_id in raw:
                    self._archive(path)
                    return result

            time.sleep(self.site.hl7.poll_interval_seconds)

        raise EasyOneConnectError(
            f"Timed out waiting for HL7 result for order {order_id} "
            f"after {self.site.hl7.result_timeout_seconds}s"
        )

    def collect(self, order: PatientOrder) -> SpirometryResult:
        order_id = self.submit_order(order)
        return self.wait_for_result(order_id)

    def _archive(self, path: Path) -> None:
        archive_root = self.site.hl7.archive_folder
        if not archive_root:
            path.unlink(missing_ok=True)
            return
        destination = Path(archive_root) / path.name
        shutil.move(str(path), str(destination))


def _extract_control_id(message: str) -> str:
    for segment in message.split("\r"):
        if segment.startswith("MSH|"):
            fields = segment.split("|")
            if len(fields) > 10:
                return fields[10]
    return uuid4().hex
