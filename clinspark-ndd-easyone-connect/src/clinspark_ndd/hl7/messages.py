"""HL7 message utilities for NDD EasyOne Connect."""

from __future__ import annotations

FIELD_SEP = "|"
ENCODING_SEP = "^"
COMPONENT_SEP = "&"


def join_segments(segments: list[str]) -> str:
    return "\r".join(segments) + "\r"


def split_message(raw: str) -> list[str]:
    normalized = raw.replace("\r\n", "\r").replace("\n", "\r").strip("\r")
    return [segment for segment in normalized.split("\r") if segment]


def parse_fields(segment: str) -> list[str]:
    return segment.split(FIELD_SEP)


def get_field(segment: str, index: int, default: str = "") -> str:
    fields = parse_fields(segment)
    if index < len(fields):
        return fields[index]
    return default


def set_field(segment: str, index: int, value: str) -> str:
    fields = parse_fields(segment)
    while len(fields) <= index:
        fields.append("")
    fields[index] = value
    return FIELD_SEP.join(fields)


def get_components(field_value: str, index: int, default: str = "") -> str:
    parts = field_value.split(ENCODING_SEP)
    if index < len(parts):
        return parts[index]
    return default


def timestamp_now() -> str:
    from datetime import datetime

    return datetime.now().strftime("%Y%m%d%H%M%S")
