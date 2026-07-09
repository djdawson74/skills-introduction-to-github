"""Tests for HL7 order and result handling."""

from datetime import date
from pathlib import Path

from clinspark_ndd.config import Hl7Config, load_sites
from clinspark_ndd.hl7.order_builder import OrderBuilder, PatientOrder
from clinspark_ndd.hl7.result_parser import parse_result_message
from clinspark_ndd.ndd.device import EasyOneConnectDevice

CONFIG = Path(__file__).resolve().parents[1] / "config" / "sites.example.yaml"


def _hl7_config() -> Hl7Config:
    return Hl7Config(
        in_folder="/tmp/in",
        out_folder="/tmp/out",
        sending_facility="TEST",
        receiving_facility="NDD",
    )


def test_build_order_contains_required_segments():
    builder = OrderBuilder(_hl7_config())
    message = builder.build(
        PatientOrder(
            patient_id="SUBJ-001",
            last_name="Doe",
            first_name="Jane",
            date_of_birth=date(1985, 3, 15),
            sex="F",
            order_id="REQ-123",
        )
    )
    assert "MSH|" in message
    assert "PID|1||SUBJ-001" in message
    assert "ORM^O01" in message
    assert "REQ-123" in message


def test_parse_oru_result_extracts_observations():
    raw = (
        "MSH|^~\\&|EASYONE|NDD|CLINSPARK|TEST|20250709120000||ORU^R01|MSG001|P|2.5\r"
        "PID|1||SUBJ-001^^^CLINSPARK||Doe^Jane||19850315|F\r"
        "OBR|1|REQ-123||19870-5^SPIROMETRY^LOINC\r"
        "OBX|1|NM|20150-9^FEV1^LOINC||2.85|L\r"
        "OBX|2|NM|20151-7^FVC^LOINC||3.42|L\r"
    )
    result = parse_result_message(raw)
    assert result.patient_id == "SUBJ-001"
    assert result.order_id == "REQ-123"
    assert len(result.observations) == 2
    payload = result.as_clinspark_payload()
    assert payload["FEV1"] == 2.85
    assert payload["FVC"] == 3.42


def test_device_submit_and_collect(tmp_path):
    sites = load_sites(CONFIG)
    site = sites["site-boston"]
    in_dir = tmp_path / "in"
    out_dir = tmp_path / "out"
    archive_dir = tmp_path / "archive"

    from dataclasses import replace

    site = replace(
        site,
        hl7=replace(
            site.hl7,
            in_folder=str(in_dir),
            out_folder=str(out_dir),
            archive_folder=str(archive_dir),
            poll_interval_seconds=0.1,
            result_timeout_seconds=5,
        ),
    )
    device = EasyOneConnectDevice(site)

    order = PatientOrder(
        patient_id="SUBJ-001",
        last_name="Doe",
        first_name="Jane",
        date_of_birth=date(1985, 3, 15),
        sex="F",
        order_id="REQ-999",
    )
    order_id, _ = device.submit_order(order)
    assert order_id == "REQ-999"
    assert list(in_dir.glob("*.hl7"))

    (out_dir / "result.hl7").write_text(
        "MSH|^~\\&|EASYONE|NDD|CLINSPARK|TEST|20250709120000||ORU^R01|MSG002|P|2.5\r"
        "PID|1||SUBJ-001^^^CLINSPARK||Doe^Jane||19850315|F\r"
        "OBR|1|REQ-999||19870-5^SPIROMETRY^LOINC\r"
        "OBX|1|NM|20150-9^FEV1^LOINC||2.85|L\r",
        encoding="utf-8",
    )

    result = device.wait_for_result(order_id, order.patient_id)
    assert result.observations[0].name == "FEV1"
    assert list(archive_dir.glob("*/*.hl7")) or list(archive_dir.glob("*.hl7"))
