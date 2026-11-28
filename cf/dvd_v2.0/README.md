# dvd_v2.0 — DVDS Core Package

**Package version:** 2.0.0  
**Normative specification:** DVDS 1.1.0  
**Format:** Local JavaScript bundle + JSON specification

## Purpose

A folder of reusable components that can be copied into each independent DV
developer tool to add DVDS support.

## Contents

- `spec/` — official DVDS JSON specification
- `core/` — loader, tag parser, strict association engine, normalizer, validator,
  diagnostics, and aggregate browser bundle
- `adapters/` — initial JavaScript, HTML, CSS, and Python adapters
- `tests/` — conformance case index and fixture
- `docs/` — integration guidance

## Quick start

1. Copy this folder into a DV developer tool.
2. Load `core/dvds_bundle.js`.
3. Load `spec/DVDS_v1.1.0.json` with `DVDS.loadSpec(...)`.
4. Call `DVDS.parse(sourceText, {file: "path/file.js", language: "javascript"})`.
5. Consume the returned JSON records and diagnostics.

See `docs/INTEGRATION_GUIDE.md`.

## Important

The package contains a starter reference implementation. It is not yet a
complete compiler-grade parser. Unsupported or ambiguous associations are
left unassociated. Do not claim full DVDS v1.1 conformance until the relevant
conformance tests pass for the languages and constructs supported by a tool.
