"""Tests for ClinSpark Agent bridge."""

import json
from datetime import date
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import pytest

from clinspark_ndd.agent_bridge import AgentBridge

CONFIG = Path(__file__).resolve().parents[1] / "config" / "sites.example.yaml"


@pytest.fixture
def bridge(tmp_path):
    from dataclasses import replace

    from clinspark_ndd.config import load_sites

    sites = load_sites(CONFIG)
    site = sites["site-boston"]
    in_dir = tmp_path / "in"
    out_dir = tmp_path / "out"
    site = replace(
        site,
        hl7=replace(
            site.hl7,
            in_folder=str(in_dir),
            out_folder=str(out_dir),
            archive_folder=str(tmp_path / "archive"),
            poll_interval_seconds=0.1,
            result_timeout_seconds=5,
        ),
        daily_session={
            "enabled": True,
            "state_dir": str(tmp_path / "state"),
        },
    )
    agent = AgentBridge(port=18070, config_path=str(CONFIG))
    agent._sites = {"site-boston": site}
    agent.start()
    yield agent
    agent.stop()


def test_health_endpoint(bridge):
    with urlopen("http://127.0.0.1:18070/ssl") as response:
        assert response.read().decode("utf-8") == "OK"


def test_invoke_success(bridge, tmp_path):
    payload = {
        "requestId": "REQ-100",
        "clinsparkSiteId": 1001,
        "demographics": {
            "patientId": "SUBJ-001",
            "lastName": "Doe",
            "firstName": "Jane",
            "dateOfBirth": "1985-03-15",
            "sex": "F",
        },
    }
    out_dir = Path(bridge._sites["site-boston"].hl7.out_folder)

    def write_result():
        import time

        time.sleep(0.2)
        (out_dir / "result.hl7").write_text(
            "MSH|^~\\&|EASYONE|NDD|CLINSPARK|TEST|20250709120000||ORU^R01|MSG003|P|2.5\r"
            "PID|1||SUBJ-001^^^CLINSPARK||Doe^Jane||19850315|F\r"
            "OBR|1|REQ-100||19870-5^SPIROMETRY^LOINC\r"
            "OBX|1|NM|20150-9^FEV1^LOINC||2.85|L\r",
            encoding="utf-8",
        )

    import threading

    threading.Thread(target=write_result, daemon=True).start()

    request = Request(
        "http://127.0.0.1:18070/device/ndd-easyone/invoke",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with urlopen(request) as response:
        body = json.loads(response.read().decode("utf-8"))
    assert body["status"] == "success"
    assert body["results"]["FEV1"] == 2.85
    assert "dailySequence" in body
    assert body["dailySummary"]["collectionCount"] >= 1


def test_invoke_timeout(bridge):
    payload = {
        "requestId": "REQ-timeout",
        "clinsparkSiteId": 1001,
        "demographics": {
            "patientId": "SUBJ-002",
            "lastName": "Smith",
            "firstName": "John",
            "dateOfBirth": "19900101",
            "sex": "M",
        },
    }
    request = Request(
        "http://127.0.0.1:18070/device/ndd-easyone/invoke",
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    with pytest.raises(HTTPError) as exc:
        urlopen(request)
    assert exc.value.code == 502
