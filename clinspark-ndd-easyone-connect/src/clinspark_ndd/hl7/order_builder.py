"""HL7 order message builder for NDD EasyOne Connect."""

from __future__ import annotations

from dataclasses import dataclass
from datetime import date
from uuid import uuid4

from clinspark_ndd.config import Hl7Config
from clinspark_ndd.hl7.messages import join_segments, timestamp_now


@dataclass(frozen=True)
class PatientOrder:
    patient_id: str
    last_name: str
    first_name: str
    date_of_birth: date
    sex: str
    visit_number: str | None = None
    order_id: str | None = None
    height_cm: float | None = None
    weight_kg: float | None = None
    ethnicity: str | None = None
    race: str | None = None
    test_type: str = "SPIROMETRY"


class OrderBuilder:
    """Builds HL7 ORM^O01 orders for EasyOne Connect inbound folder."""

    def __init__(self, hl7: Hl7Config):
        self.hl7 = hl7

    def build(self, order: PatientOrder) -> str:
        message_control_id = order.order_id or str(uuid4())
        ts = timestamp_now()
        dob = order.date_of_birth.strftime("%Y%m%d")
        sex = _normalize_sex(order.sex)

        msh = (
            f"MSH|{self.hl7.encoding_characters}|{self.hl7.sending_application}|"
            f"{self.hl7.sending_facility}|{self.hl7.receiving_application}|"
            f"{self.hl7.receiving_facility}|{ts}||ORM^O01|{message_control_id}|P|2.5"
        )
        pid = (
            f"PID|1||{order.patient_id}^^^CLINSPARK||"
            f"{order.last_name}^{order.first_name}||{dob}|{sex}"
        )
        if order.race:
            pid = _set_pid_race(pid, order.race)
        if order.ethnicity:
            pid = _set_pid_ethnicity(pid, order.ethnicity)

        visit = order.visit_number or message_control_id
        pv1 = f"PV1|1|O|{visit}^^^^CLINSPARK"
        orc = f"ORC|NW|{message_control_id}|||||||{ts}"
        obr = (
            f"OBR|1|{message_control_id}||{_test_code(order.test_type)}^"
            f"{order.test_type}^LOINC|||{ts}"
        )

        segments = [msh, pid, pv1, orc, obr]
        if order.height_cm is not None or order.weight_kg is not None:
            segments.append(_build_obx_vitals(order.height_cm, order.weight_kg))
        return join_segments(segments)


def _normalize_sex(sex: str) -> str:
    normalized = sex.strip().upper()
    if normalized in {"M", "MALE"}:
        return "M"
    if normalized in {"F", "FEMALE"}:
        return "F"
    return "U"


def _test_code(test_type: str) -> str:
    mapping = {
        "SPIROMETRY": "19870-5",
        "PFT": "19870-5",
        "DLCO": "19912-5",
    }
    return mapping.get(test_type.upper(), "19870-5")


def _set_pid_race(pid: str, race: str) -> str:
    from clinspark_ndd.hl7.messages import set_field

    return set_field(pid, 10, race)


def _set_pid_ethnicity(pid: str, ethnicity: str) -> str:
    from clinspark_ndd.hl7.messages import set_field

    return set_field(pid, 22, ethnicity)


def _build_obx_vitals(height_cm: float | None, weight_kg: float | None) -> str:
    parts: list[str] = []
    if height_cm is not None:
        parts.append(f"OBX|1|NM|8302-2^Body height^LOINC||{height_cm}|cm")
    if weight_kg is not None:
        index = len(parts) + 1
        parts.append(f"OBX|{index}|NM|29463-7^Body weight^LOINC||{weight_kg}|kg")
    return "\r".join(parts)
