"""Multi-site helpers."""

from __future__ import annotations

from clinspark_ndd.config import SiteConfig, get_active_site, get_site_by_clinspark_id, load_sites


def list_enabled_sites() -> list[SiteConfig]:
    return [site for site in load_sites().values() if site.enabled]


def resolve_site_for_workstation(
    *,
    site_key: str | None = None,
    clinspark_site_id: int | None = None,
) -> SiteConfig:
    return get_active_site(load_sites(), site_key=site_key, clinspark_site_id=clinspark_site_id)


def find_site_by_id(clinspark_site_id: int) -> SiteConfig | None:
    return get_site_by_clinspark_id(load_sites(), clinspark_site_id)
