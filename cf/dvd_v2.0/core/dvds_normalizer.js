/* DVDS Core v2.0 - normalized JSON output */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.normalizeResult = function (file, language, records, diagnostics, parserVersion) {
    return {
      dvds_version: DVDS.specVersion || "1.1.0",
      parser_version: parserVersion || DVDS.version || "2.0.0",
      file: file || null,
      language: language || null,
      records: records || [],
      diagnostics: diagnostics || []
    };
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
