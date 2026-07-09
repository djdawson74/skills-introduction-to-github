"""Multi-site helpers."""

from __future__ import annotations

from clinspark_ndd.config import SiteConfig, get_active_site, get_site_by_clinspark_id, load_sites
from clinspark_ndd.multisite.daily_session import DailySessionRegistry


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


def get_daily_registry(site: SiteConfig) -> DailySessionRegistry | None:
    session = site.daily_session
    if not session or not session.get("enabled", True):
        return None
    state_dir = session.get("state_dir")
    if state_dir:
        state_dir = str(state_dir).replace("{site_id}", str(site.clinspark_site_id))
    else:
        state_dir = None
    return DailySessionRegistry(
        site.clinspark_site_id,
        state_dir=state_dir,
        max_subjects_per_day=session.get("max_subjects_per_day"),
        max_collections_per_day=session.get("max_collections_per_day"),
    )
