"""Daily session tracking for multiple subjects per site per day."""

from __future__ import annotations

import json
import re
import threading
from dataclasses import asdict, dataclass, field
from datetime import date, datetime
from pathlib import Path


def _sanitize_patient_id(patient_id: str) -> str:
    cleaned = re.sub(r"[^A-Za-z0-9_-]+", "", patient_id.strip())
    return cleaned[:32] or "UNKNOWN"


@dataclass
class CollectionRecord:
    order_id: str
    patient_id: str
    daily_sequence: int
    collection_date: str
    status: str
    submitted_at: str
    completed_at: str | None = None


@dataclass
class SiteDayState:
    collection_date: str
    next_sequence: int = 1
    collections: list[CollectionRecord] = field(default_factory=list)

    def subject_count(self) -> int:
        return len({record.patient_id for record in self.collections})

    def collection_count(self) -> int:
        return len(self.collections)


class DailySessionRegistry:
    """
    Tracks multiple subject collections per ClinSpark site per calendar day.

    Each collection receives a unique order ID:
      {site_id}-{YYYYMMDD}-{sequence:04d}-{patient_id}
  """

    def __init__(
        self,
        site_id: int,
        *,
        state_dir: str | Path | None = None,
        max_subjects_per_day: int | None = None,
        max_collections_per_day: int | None = None,
    ):
        self.site_id = site_id
        self.state_dir = Path(state_dir) if state_dir else Path.cwd() / "state"
        self.max_subjects_per_day = max_subjects_per_day
        self.max_collections_per_day = max_collections_per_day
        self._lock = threading.Lock()
        self.state_dir.mkdir(parents=True, exist_ok=True)

    def _state_path(self, collection_date: date | None = None) -> Path:
        day = (collection_date or date.today()).strftime("%Y%m%d")
        return self.state_dir / f"site-{self.site_id}-{day}.json"

    def _load_state(self, collection_date: date | None = None) -> SiteDayState:
        path = self._state_path(collection_date)
        if not path.is_file():
            day = (collection_date or date.today()).isoformat()
            return SiteDayState(collection_date=day)
        data = json.loads(path.read_text(encoding="utf-8"))
        collections = [CollectionRecord(**item) for item in data.get("collections", [])]
        return SiteDayState(
            collection_date=data["collection_date"],
            next_sequence=data.get("next_sequence", 1),
            collections=collections,
        )

    def _save_state(self, state: SiteDayState) -> None:
        path = self._state_path(date.fromisoformat(state.collection_date))
        payload = {
            "site_id": self.site_id,
            "collection_date": state.collection_date,
            "next_sequence": state.next_sequence,
            "collections": [asdict(record) for record in state.collections],
        }
        path.write_text(json.dumps(payload, indent=2), encoding="utf-8")

    def build_order_id(self, patient_id: str, *, request_id: str | None = None) -> tuple[str, int]:
        """Allocate a unique order ID and daily sequence for a new collection."""
        with self._lock:
            state = self._load_state()
            if self.max_collections_per_day and state.collection_count() >= self.max_collections_per_day:
                raise ValueError(
                    f"Daily collection limit reached ({self.max_collections_per_day}) "
                    f"for site {self.site_id}"
                )
            if self.max_subjects_per_day:
                is_new_subject = patient_id not in {r.patient_id for r in state.collections}
                if is_new_subject and state.subject_count() >= self.max_subjects_per_day:
                    raise ValueError(
                        f"Daily subject limit reached ({self.max_subjects_per_day}) "
                        f"for site {self.site_id}"
                    )

            if request_id:
                order_id = request_id
                sequence = state.next_sequence
            else:
                day = date.fromisoformat(state.collection_date).strftime("%Y%m%d")
                sequence = state.next_sequence
                order_id = (
                    f"{self.site_id}-{day}-{sequence:04d}-"
                    f"{_sanitize_patient_id(patient_id)}"
                )

            record = CollectionRecord(
                order_id=order_id,
                patient_id=patient_id,
                daily_sequence=sequence,
                collection_date=state.collection_date,
                status="pending",
                submitted_at=datetime.now().isoformat(timespec="seconds"),
            )
            state.collections.append(record)
            state.next_sequence += 1
            self._save_state(state)
            return order_id, sequence

    def mark_completed(self, order_id: str, patient_id: str) -> None:
        with self._lock:
            state = self._load_state()
            for record in state.collections:
                if record.order_id == order_id and record.patient_id == patient_id:
                    record.status = "completed"
                    record.completed_at = datetime.now().isoformat(timespec="seconds")
                    break
            self._save_state(state)

    def mark_failed(self, order_id: str, patient_id: str) -> None:
        with self._lock:
            state = self._load_state()
            for record in state.collections:
                if record.order_id == order_id and record.patient_id == patient_id:
                    record.status = "failed"
                    record.completed_at = datetime.now().isoformat(timespec="seconds")
                    break
            self._save_state(state)

    def get_today_summary(self) -> dict:
        with self._lock:
            state = self._load_state()
            return {
                "siteId": self.site_id,
                "collectionDate": state.collection_date,
                "subjectCount": state.subject_count(),
                "collectionCount": state.collection_count(),
                "nextSequence": state.next_sequence,
                "collections": [asdict(record) for record in state.collections],
            }

    def get_pending_order_ids(self) -> set[str]:
        with self._lock:
            state = self._load_state()
            return {
                record.order_id
                for record in state.collections
                if record.status == "pending"
            }
