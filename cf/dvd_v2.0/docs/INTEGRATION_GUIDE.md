# DVDS Core v2.0 Integration Guide

## What this package is

A reusable, local JavaScript implementation bundle for DVDS v1.1.0. Copy the
entire `dvd_v2.0` folder into a standalone DV developer tool. No network,
backend, account, or central installation is required.

## Browser integration

Load scripts in this order, or load `core/dvds_bundle.js` once:

```html
<script src="dvds/core/dvds_bundle.js"></script>
```

Then load the normative JSON specification as text and pass it to the loader.
For a browser app, fetch it relative to the application page after the user
has launched the app from a local web server or supported preview environment:

```javascript
fetch("dvds/spec/DVDS_v1.1.0.json")
  .then(function (response) {
    if (!response.ok) throw new Error("Could not load DVDS specification.");
    return response.text();
  })
  .then(function (jsonText) {
    DVDS.loadSpec(jsonText);
    var result = DVDS.parse(sourceText, {
      file: "inventory.js",
      language: "javascript"
    });
    console.log(JSON.stringify(result, null, 2));
  });
```

Some local-file preview environments restrict `fetch()` for `file://` URLs.
For those environments, embed the JSON text at build time or let the user select
the specification file. Do not assume local `fetch()` is universally available.

## Supported adapter identifiers

- `javascript`: `.js`, `.jsx`, `.mjs`, `.cjs`
- `html`: `.html`, `.htm`
- `css`: `.css`
- `python`: `.py`

## API

- `DVDS.loadSpec(jsonTextOrObject)` validates and loads the specification.
- `DVDS.parse(sourceText, {file, language})` returns normalized JSON data.
- `DVDS.validateResult(result)` checks required output fields.
- `DVDS.parseTags(commentText, sourceRange)` extracts DVDS tags from a comment.

## Integration rules

1. Keep the complete package local to each standalone tool.
2. Do not modify the normative specification to fit one tool.
3. Do not execute uploaded or inspected source code.
4. Treat parser output as analysis data, not permission to rewrite source.
5. Preserve unknown identifiers and diagnostics.
6. Pin the package version used by each tool and record it in its release notes.

## Current implementation limitations

This is a reusable v2.0 starter implementation, not a compiler-grade parser.
The language adapters use conservative lightweight scanning and declaration
recognition. They do not yet cover every grammar feature or every association
case in DVDS v1.1.0. In particular, Python multiline strings/docstrings,
JavaScript template-literal edge cases and complex declarations, nested HTML
semantics, and advanced CSS constructs need expanded conformance testing.
Strict association means unsupported or ambiguous cases should remain
unassociated rather than be guessed.

Before production integration, run the conformance suite against real project
files and expand adapters for the constructs each tool actually supports.
