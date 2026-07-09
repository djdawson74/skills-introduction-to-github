"""Tests for multi-site configuration."""

from pathlib import Path

import pytest

from clinspark_ndd.config import get_active_site, load_sites


CONFIG = Path(__file__).resolve().parents[1] / "config" / "sites.example.yaml"


def test_load_example_sites():
    sites = load_sites(CONFIG, validate=True)
    assert len(sites) == 3
    assert "site-boston" in sites


def test_site_has_hl7_folders():
    sites = load_sites(CONFIG)
    boston = sites["site-boston"]
    assert "in" in boston.hl7.in_folder
    assert boston.clinspark_site_id == 1001


def test_defaults_merge_into_site():
    sites = load_sites(CONFIG)
    chicago = sites["site-chicago"]
    assert chicago.device.model == "EasyOne Air"
    assert chicago.hl7.sending_application == "CLINSPARK"


def test_resolve_by_clinspark_site_id():
    sites = load_sites(CONFIG)
    site = get_active_site(sites, clinspark_site_id=1002)
    assert site.key == "site-chicago"


def test_resolve_requires_disambiguation():
    sites = load_sites(CONFIG)
    with pytest.raises(ValueError, match="Multiple sites"):
        get_active_site(sites)
