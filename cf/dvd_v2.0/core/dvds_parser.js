/* DVDS Core v2.0 - tag parser; expects comment text supplied by an adapter */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  function registry() {
    var out = {};
    var list = DVDS.spec && DVDS.spec.documentation && DVDS.spec.documentation.identifiers || [];
    list.forEach(function (item) { out[item.name] = item; });
    return out;
  }
  DVDS.parseTags = function (commentText, sourceRange) {
    var known = registry(), docs = [], diagnostics = [];
    var lines = String(commentText || "").replace(/\r\n?/g, "\n").split("\n");
    lines.forEach(function (line) {
      var cleaned = line.replace(/^\s*(?:\/\*+|\*\/?|\/\/|#|<!--|-->)\s?/, "").trim();
      var match = cleaned.match(/^@dv\.([a-z][a-z0-9-]*)(?:\s+([\s\S]*))?$/i);
      if (!match) return;
      var name = match[1], raw = match[2] || "", def = known[name];
      docs.push({
        identifier: name,
        token: "@dv." + name,
        raw_value: raw,
        value: raw.trim(),
        known: !!def,
        source_range: sourceRange || null
      });
      if (!def) diagnostics.push(DVDS.makeDiagnostic(
        "unknown_identifier", "info", "Unrecognized DVDS identifier: @dv." + name, null, sourceRange
      ));
      else if (!raw.trim()) diagnostics.push(DVDS.makeDiagnostic(
        "malformed_identifier", "warning", "Identifier has no value: @dv." + name, null, sourceRange
      ));
    });
    return { documentation: docs, diagnostics: diagnostics };
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
