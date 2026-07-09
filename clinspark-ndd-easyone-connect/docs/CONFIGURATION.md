# Multi-Site Configuration Guide

## Overview

This integration supports **multiple ClinSpark sites** from a single Agent deployment. Each site has independent HL7 folder paths, device models, and optional SparkPlug tenant mappings.

## Configuration File

Copy `sites.example.yaml` to `sites.yaml` and customize:

```yaml
version: "1.0.0"

defaults:
  hl7:
    sending_application: CLINSPARK
    result_timeout_seconds: 600

sites:
  site-boston:
    clinspark_site_id: 1001
    org_url: "https://boston.example.clinspark.com"
    hl7:
      in_folder: "\\\\fileserver\\hl7\\boston\\in"
      out_folder: "\\\\fileserver\\hl7\\boston\\out"
```

Validate against the JSON Schema:

```bash
python -c "import json, yaml, jsonschema; \
  schema=json.load(open('config/sites.schema.json')); \
  doc=yaml.safe_load(open('config/sites.yaml')); \
  jsonschema.validate(doc, schema); print('Valid')"
```

## Site Resolution

The bridge resolves configuration in this order:

1. `clinsparkSiteId` in the invoke request (preferred)
2. `NDD_ACTIVE_SITE` environment variable
3. Single enabled site (auto-select)
4. Error if multiple sites and no disambiguation

## Multiple Subjects Per Day

Each site supports unlimited sequential subject collections per calendar day (configurable limits optional).

### Order ID format

When `daily_session.enabled` is true and no `requestId` is supplied:

```
{clinspark_site_id}-{YYYYMMDD}-{sequence:04d}-{patient_id}
```

Example: `1001-20250709-0003-SUBJ-042`

### Same subject, multiple tests

A subject may be tested more than once per day (e.g., pre/post bronchodilator). Each invoke increments the daily sequence and receives a distinct order ID.

### Session state file

Persisted at `{state_dir}/site-{site_id}-{YYYYMMDD}.json`:

```json
{
  "site_id": 1001,
  "collection_date": "2025-07-09",
  "next_sequence": 4,
  "collections": [
    {
      "order_id": "1001-20250709-0001-SUBJ-001",
      "patient_id": "SUBJ-001",
      "daily_sequence": 1,
      "status": "completed"
    }
  ]
}
```

### API response fields

Successful invoke responses include:

- `dailySequence` — today's sequence number for this collection
- `dailySummary.subjectCount` — unique subjects tested today
- `dailySummary.collectionCount` — total collections today

## Finding ClinSpark Site IDs

Open **Administration → Sites** in ClinSpark. The site ID appears at the end of the URL when viewing site details (same pattern as [seca integration](https://foundryhealth.atlassian.net/wiki/spaces/DOCS/pages/4646437132/seca+analytics+125+Device+Interface+Documentation)).

## Network Folder Layout

Recommended per-site folder structure on the file server:

```
\\fileserver\hl7\
  boston\
    in\       ← bridge writes ORM orders here
    out\      ← EasyOne Connect writes ORU results here
    archive\  ← processed files moved here
  chicago\
    in\
    out\
    archive\
```

Ensure the Windows service account running EasyOne Connect and the ClinSpark Agent bridge both have read/write access.

## SparkPlug Tenant Mapping (Optional)

For passive integrations routed through SparkPlug:

```yaml
sparkplug:
  tenant_name: boston-crc-ndd
  interface_enabled: true
```

Configure matching tenant credentials in **SparkPlug → Interfaces → ndd** with the ClinSpark Site ID and org URL.

## Agent Version Compatibility

Set in ClinSpark **Administration → General Settings → Data Collection**:

- **Required ClinSpark Agent Version**: `25.2` (or higher with NDD interface)
- Multiple versions can coexist across sites during rollout

## Troubleshooting

| Symptom | Check |
|---------|-------|
| "Multiple sites configured" | Set `NDD_ACTIVE_SITE` or pass `clinsparkSiteId` |
| HL7 timeout | Verify EasyOne Connect EMR folders match `sites.yaml` |
| Agent not detected | Confirm bridge is running; visit `http://localhost:8070/ssl` |
| Wrong site folders | Confirm `clinsparkSiteId` matches `clinspark_site_id` in config |
