# NDD EasyOne Connect × ClinSpark Agent Integration

Multi-site device integration between **NDD EasyOne Connect** (Easy on-PC, EasyOne Air, EasyOne Pro) and the **ClinSpark Agent** for clinical trial spirometry data collection.

## Architecture

```
┌─────────────────────┐     WebSocket/HTTP      ┌──────────────────────────┐
│  ClinSpark Web App  │ ◄──────────────────────►│  ClinSpark Agent Bridge  │
│  (Data Collection)  │   localhost:8070        │  (this integration)      │
└─────────────────────┘                         └────────────┬─────────────┘
                                                               │ HL7 files
                                                               ▼
                                                  ┌──────────────────────────┐
                                                  │  NDD EasyOne Connect     │
                                                  │  HL7 In / Out folders    │
                                                  └────────────┬─────────────┘
                                                               │
                                                               ▼
                                                  ┌──────────────────────────┐
                                                  │  Easy on-PC / Air / Pro  │
                                                  └──────────────────────────┘
```

### Workflow

1. Clinician clicks **Invoke Device** on a ClinSpark spirometry form.
2. ClinSpark Agent bridge receives demographics and site context.
3. Bridge resolves the correct **multi-site configuration** by ClinSpark Site ID.
4. An HL7 `ORM^O01` order is written to the site's HL7 **in** folder.
5. EasyOne Connect picks up the order, performs the test on the NDD device.
6. EasyOne Connect writes an HL7 `ORU^R01` result (discrete values + optional PDF) to the **out** folder.
7. Bridge parses results and returns mapped form fields to ClinSpark.

## Multi-Site Configuration

Each ClinSpark site maps to its own HL7 folder paths and device settings in `config/sites.yaml`.

### Multiple subjects per site per day

Clinical sites routinely test many subjects in a single day. The integration tracks each collection with a **daily session registry** that:

- Assigns a unique order ID per collection: `{site_id}-{YYYYMMDD}-{sequence}-{patient_id}`
- Increments sequence across all subjects (including repeat tests for the same subject)
- Matches results by **both** order ID and patient ID to avoid cross-subject mix-ups
- Archives HL7 files under `archive/YYYYMMDD/` for daily audit trails
- Persists session state to disk so sequence numbers survive Agent restarts

Configure in `sites.yaml`:

```yaml
defaults:
  daily_session:
    enabled: true
    max_subjects_per_day: 100
    max_collections_per_day: 200
    state_dir: "\\\\fileserver\\hl7\\state\\site-{site_id}"
  hl7:
    archive_by_date: true
```

Check today's session status:

```bash
curl http://localhost:8070/device/ndd-easyone/sites/site-boston/sessions/today
```

| Setting | Description |
|---------|-------------|
| `clinspark_site_id` | Site ID from ClinSpark Administration → Sites (URL suffix) |
| `org_url` | ClinSpark org URL for the site |
| `hl7.in_folder` | Folder where orders are written (EasyOne Connect watches this) |
| `hl7.out_folder` | Folder where results are received |
| `device.model` | NDD device model at this site |

### Shared configuration across workstations

Per [ClinSpark Agent documentation](https://foundryhealth.atlassian.net/wiki/spaces/DOCS/pages/3700490299/ClinSpark+Agent), set the `CLINSPARK_CONFIG` environment variable to a shared network path containing:

- `sites.yaml` — multi-site configuration
- `ClinSparkAgent.properties` — agent settings (see `config/ClinSparkAgent.properties.example`)

Site IT teams manage a single properties file for all workstations at a site.

### Per-workstation site override

When one PC serves a single site, set:

```properties
NDD_ACTIVE_SITE=site-boston
```

Or pass `clinsparkSiteId` in each invoke request (recommended for multi-site trial PCs).

## EasyOne Connect Setup

On each Windows workstation:

1. Install **EasyOne Connect** and the NDD device driver.
2. Open **Utilities → Configuration → EMR**.
3. Select **HL7** as the integration type.
4. Set **In** and **Out** transfer folders to match `sites.yaml` for that site.
5. Enable PDF report attachment if required by the study.

See [NDD HL7 configuration guide](https://nddmed.com/faqs/how-to-configure-easyone-connect-existing-hlt-integration/).

## ClinSpark Setup

1. Enable **Direct Device Interface** in ClinSpark global settings.
2. Set **Required ClinSpark Agent Version** to include the version bundling this interface (≥ 25.2 recommended).
3. Provision the NDD EasyOne device profile in the target environment.
4. For SparkPlug-based passive routing, configure per-site tenant mapping in `sites.yaml` under `sparkplug` (pattern follows [seca analytics 125 integration](https://foundryhealth.atlassian.net/wiki/spaces/DOCS/pages/4646437132/seca+analytics+125+Device+Interface+Documentation)).

## Installation

```bash
cd clinspark-ndd-easyone-connect
pip install -e ".[dev]"
cp config/sites.example.yaml config/sites.yaml
# Edit config/sites.yaml for your sites
```

## Running the Bridge

```bash
export CLINSPARK_CONFIG=/path/to/shared/config
clinspark-ndd-agent --port 8070 --config config/sites.yaml
```

Verify health check (matches ClinSpark Agent pattern):

```bash
curl http://localhost:8070/ssl
# OK
```

### Invoke device (API)

```bash
curl -X POST http://localhost:8070/device/ndd-easyone/invoke \
  -H "Content-Type: application/json" \
  -d '{
    "requestId": "REQ-001",
    "clinsparkSiteId": 1001,
    "demographics": {
      "patientId": "SUBJ-001",
      "lastName": "Doe",
      "firstName": "Jane",
      "dateOfBirth": "1985-03-15",
      "sex": "F",
      "heightCm": 165,
      "weightKg": 62
    },
    "testType": "SPIROMETRY"
  }'
```

## Testing

```bash
pytest -v
```

## Supported Devices

| Model | Communication | Notes |
|-------|---------------|-------|
| Easy on-PC | Passive (HL7) | USB spirometer + EasyOne Connect on PC |
| EasyOne Air | Passive (HL7) | Portable; sync via EasyOne Connect |
| EasyOne Pro | Passive (HL7) | Full PFT including DLCO |
| EasyOne Pro LAB | Passive (HL7) | Lab-grade PFT |

## References

- [ClinSpark Agent](https://foundryhealth.atlassian.net/wiki/spaces/DOCS/pages/3700490299/ClinSpark+Agent)
- [ClinSpark Device Interfaces](https://foundryhealth.atlassian.net/wiki/spaces/DOCS/pages/3707568296/Device+Interfaces+Devices+compatible+with+ClinSpark)
- [NDD EasyOne Connect](https://nddmed.com/products/spirometry-software/easyone-connect/)
- [NDD EMR/HL7 Integration](https://nddmed.com/solutions/emr-ehr-interoperability/)
