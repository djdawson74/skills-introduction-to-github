"""Tests for daily multi-subject session tracking."""

from datetime import date
from pathlib import Path

import pytest

from clinspark_ndd.config import Hl7Config, SiteConfig
from clinspark_ndd.hl7.order_builder import PatientOrder
from clinspark_ndd.multisite.daily_session import DailySessionRegistry
from clinspark_ndd.ndd.device import EasyOneConnectDevice


def _patient(subject_num: int) -> PatientOrder:
    return PatientOrder(
        patient_id=f"SUBJ-{subject_num:03d}",
        last_name=f"Subject{subject_num}",
        first_name="Test",
        date_of_birth=date(1990, 1, 1),
        sex="M",
    )


def test_daily_sequence_increments_per_collection(tmp_path):
    registry = DailySessionRegistry(1001, state_dir=tmp_path)

    order1, seq1 = registry.build_order_id("SUBJ-001")
    order2, seq2 = registry.build_order_id("SUBJ-002")
    order3, seq3 = registry.build_order_id("SUBJ-001")  # same subject, second test

    assert seq1 == 1
    assert seq2 == 2
    assert seq3 == 3
    assert order1 != order2 != order3
    assert order1.startswith("1001-")
    assert "SUBJ-001" in order1
    assert "SUBJ-002" in order2


def test_daily_summary_tracks_unique_subjects(tmp_path):
    registry = DailySessionRegistry(1001, state_dir=tmp_path)
    registry.build_order_id("SUBJ-001")
    registry.build_order_id("SUBJ-002")
    registry.build_order_id("SUBJ-001")

    summary = registry.get_today_summary()
    assert summary["subjectCount"] == 2
    assert summary["collectionCount"] == 3


def test_max_subjects_per_day_limit(tmp_path):
    registry = DailySessionRegistry(
        1001, state_dir=tmp_path, max_subjects_per_day=2
    )
    registry.build_order_id("SUBJ-001")
    registry.build_order_id("SUBJ-002")
    with pytest.raises(ValueError, match="subject limit"):
        registry.build_order_id("SUBJ-003")


def test_multiple_subjects_same_day_end_to_end(tmp_path):
    in_dir = tmp_path / "in"
    out_dir = tmp_path / "out"
    archive_dir = tmp_path / "archive"
    state_dir = tmp_path / "state"

    from dataclasses import replace

    site = SiteConfig(
        key="test",
        clinspark_site_id=1001,
        site_name="Test",
        org_url="https://test.example.com",
        enabled=True,
        hl7=Hl7Config(
            in_folder=str(in_dir),
            out_folder=str(out_dir),
            archive_folder=str(archive_dir),
            poll_interval_seconds=0.1,
            result_timeout_seconds=5,
            archive_by_date=True,
        ),
        daily_session={"enabled": True, "state_dir": str(state_dir)},
    )
    registry = DailySessionRegistry(1001, state_dir=state_dir)
    device = EasyOneConnectDevice(site, session_registry=registry)

    subjects = [_patient(1), _patient(2), _patient(3)]
    for index, order in enumerate(subjects, start=1):
        order_id, seq = device.submit_order(order)
        assert seq == index

        (out_dir / f"result-{index}.hl7").write_text(
            f"MSH|^~\\&|EASYONE|NDD|CLINSPARK|TEST|20250709120000||ORU^R01|MSG00{index}|P|2.5\r"
            f"PID|1||{order.patient_id}^^^CLINSPARK||Subject{index}^Test||19900101|M\r"
            f"OBR|1|{order_id}||19870-5^SPIROMETRY^LOINC\r"
            f"OBX|1|NM|20150-9^FEV1^LOINC||{2.5 + index * 0.1}|L\r",
            encoding="utf-8",
        )
        result = device.wait_for_result(order_id, order.patient_id)
        assert result.patient_id == order.patient_id
        assert result.order_id == order_id

    summary = registry.get_today_summary()
    assert summary["subjectCount"] == 3
    assert summary["collectionCount"] == 3
    assert len(list(archive_dir.glob("*/*.hl7"))) == 3
