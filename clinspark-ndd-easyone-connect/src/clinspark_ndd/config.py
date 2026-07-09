"""Multi-site configuration loading and validation."""

from __future__ import annotations

import json
import os
from dataclasses import dataclass, field
from pathlib import Path
from typing import Any

import jsonschema
import yaml

SCHEMA_PATH = Path(__file__).resolve().parents[2] / "config" / "sites.schema.json"


@dataclass(frozen=True)
class Hl7Config:
    in_folder: str
    out_folder: str
    archive_folder: str | None = None
    sending_application: str = "CLINSPARK"
    sending_facility: str = ""
    receiving_application: str = "EASYONE"
    receiving_facility: str = ""
    encoding_characters: str = r"^~\&"
    attach_pdf_report: bool = True
    result_timeout_seconds: int = 600
    poll_interval_seconds: float = 2.0
    archive_by_date: bool = True


@dataclass(frozen=True)
class DeviceConfig:
    manufacturer: str = "ndd Medical"
    model: str = "Easy on-PC"
    communication: str = "Passive"


@dataclass(frozen=True)
class SiteConfig:
    key: str
    clinspark_site_id: int
    site_name: str
    org_url: str
    enabled: bool
    hl7: Hl7Config
    device: DeviceConfig = field(default_factory=DeviceConfig)
    easyone_connect: dict[str, Any] = field(default_factory=dict)
    sparkplug: dict[str, Any] = field(default_factory=dict)
    daily_session: dict[str, Any] = field(default_factory=dict)


def _deep_merge(base: dict[str, Any], override: dict[str, Any]) -> dict[str, Any]:
    merged = dict(base)
    for key, value in override.items():
        if key in merged and isinstance(merged[key], dict) and isinstance(value, dict):
            merged[key] = _deep_merge(merged[key], value)
        else:
            merged[key] = value
    return merged


def _build_hl7_config(data: dict[str, Any]) -> Hl7Config:
    return Hl7Config(
        in_folder=data["in_folder"],
        out_folder=data["out_folder"],
        archive_folder=data.get("archive_folder"),
        sending_application=data.get("sending_application", "CLINSPARK"),
        sending_facility=data.get("sending_facility", ""),
        receiving_application=data.get("receiving_application", "EASYONE"),
        receiving_facility=data.get("receiving_facility", ""),
        encoding_characters=data.get("encoding_characters", r"^~\&"),
        attach_pdf_report=data.get("attach_pdf_report", True),
        result_timeout_seconds=data.get("result_timeout_seconds", 600),
        poll_interval_seconds=data.get("poll_interval_seconds", 2.0),
        archive_by_date=data.get("archive_by_date", True),
    )


def _build_device_config(data: dict[str, Any] | None) -> DeviceConfig:
    if not data:
        return DeviceConfig()
    return DeviceConfig(
        manufacturer=data.get("manufacturer", "ndd Medical"),
        model=data.get("model", "Easy on-PC"),
        communication=data.get("communication", "Passive"),
    )


def _build_site(key: str, raw: dict[str, Any], defaults: dict[str, Any]) -> SiteConfig:
    merged = _deep_merge(defaults, raw)
    device = _build_device_config(merged.get("device"))
    hl7 = _build_hl7_config(merged["hl7"])
    return SiteConfig(
        key=key,
        clinspark_site_id=merged["clinspark_site_id"],
        site_name=merged.get("site_name", key),
        org_url=merged["org_url"],
        enabled=merged.get("enabled", True),
        hl7=hl7,
        device=device,
        easyone_connect=merged.get("easyone_connect", {}),
        sparkplug=merged.get("sparkplug", {}),
        daily_session=merged.get("daily_session", {}),
    )


def resolve_config_path(config_file: str | None = None) -> Path:
    """Resolve sites.yaml using ClinSpark Agent config precedence."""
    if config_file:
        path = Path(config_file)
        if path.is_file():
            return path

    env_config = os.environ.get("CLINSPARK_CONFIG")
    if env_config:
        candidate = Path(env_config) / "sites.yaml"
        if candidate.is_file():
            return candidate

    appdata = os.environ.get("APPDATA")
    if appdata:
        candidate = Path(appdata) / "sites.yaml"
        if candidate.is_file():
            return candidate

    local = Path("config") / "sites.yaml"
    if local.is_file():
        return local

    example = Path("config") / "sites.example.yaml"
    if example.is_file():
        return example

    raise FileNotFoundError(
        "No sites.yaml found. Set CLINSPARK_CONFIG or NDD_SITES_CONFIG_FILE."
    )


def load_sites(config_path: Path | None = None, validate: bool = True) -> dict[str, SiteConfig]:
    path = config_path or resolve_config_path()
    with path.open(encoding="utf-8") as handle:
        document = yaml.safe_load(handle)

    if validate and SCHEMA_PATH.is_file():
        schema = json.loads(SCHEMA_PATH.read_text(encoding="utf-8"))
        jsonschema.validate(instance=document, schema=schema)

    defaults = document.get("defaults", {})
    sites: dict[str, SiteConfig] = {}
    for key, raw in document.get("sites", {}).items():
        sites[key] = _build_site(key, raw, defaults)
    return sites


def get_site_by_clinspark_id(sites: dict[str, SiteConfig], site_id: int) -> SiteConfig | None:
    for site in sites.values():
        if site.clinspark_site_id == site_id and site.enabled:
            return site
    return None


def get_active_site(
    sites: dict[str, SiteConfig],
    *,
    site_key: str | None = None,
    clinspark_site_id: int | None = None,
) -> SiteConfig:
    if site_key:
        if site_key not in sites:
            raise KeyError(f"Unknown site key: {site_key}")
        site = sites[site_key]
        if not site.enabled:
            raise ValueError(f"Site '{site_key}' is disabled")
        return site

    if clinspark_site_id is not None:
        site = get_site_by_clinspark_id(sites, clinspark_site_id)
        if site is None:
            raise KeyError(f"No enabled site for ClinSpark site ID {clinspark_site_id}")
        return site

    env_key = os.environ.get("NDD_ACTIVE_SITE")
    if env_key:
        return get_active_site(sites, site_key=env_key)

    enabled = [s for s in sites.values() if s.enabled]
    if len(enabled) == 1:
        return enabled[0]
    if not enabled:
        raise ValueError("No enabled sites configured")
    raise ValueError(
        "Multiple sites configured. Set NDD_ACTIVE_SITE or pass clinspark_site_id."
    )
