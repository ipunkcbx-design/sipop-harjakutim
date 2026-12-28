# Smart POP Kemayoran — free prototype

**Status: preparation / simulation only. No physical monitoring hardware is installed at POP Kemayoran.**

## Ground rules
- All existing Smart POP workspace readings and device indicators are demo/simulation.
- No simulated value may create an operational alarm or be represented as live telemetry.
- No database migration, production SQL, Supabase branch, paid service, device command, or remote control is part of this prototype.
- SIPOP V1 and existing production tables are out of scope.

## Pilot location
- POP: `POP_1TJP006 KEMAYORAN GI SHELTER PLN: POP-B`
- Building: `Shelter CKD`
- Area: `JKT 1 DAOP 2`
- Coordinates: `-6.140591, 106.85254`

## Current hardware readiness
No physical sensors/devices have been installed. BARDI Indoor CCTV is a home connectivity test only and is not installed at Kemayoran. ATS/Genset controller model and available interfaces are not yet verified.

## Planned monitoring (read-only, later phase)
- AC power
- -48V DC
- Shelter temperature
- ATS / genset status
- CCTV and gateway connectivity

No register map, IP address, credentials, polling interval, thresholds, or device model is assumed.

## Data model draft
- `smartpop_devices`: inventory of equipment at each POP.
- `smartpop_sensors`: sensor identity and protocol configuration.
- `smartpop_telemetry`: timestamped readings with source `SIMULATION`, `LIVE`, or `MANUAL`.
- `smartpop_events`: events with the same source separation.

See `schema-draft.sql`. It is documentation only and has **not** been executed. RLS is enabled in the draft; policies are intentionally omitted until the SIPOP role/permission model is reviewed.

## No-cost next steps
1. Build and validate the UI against local JSON fixtures.
2. Label every simulated value visibly.
3. Keep telemetry and alarm history empty until a real sensor is commissioned.
4. Only after hardware and interface details are confirmed, design a read-only integration.
