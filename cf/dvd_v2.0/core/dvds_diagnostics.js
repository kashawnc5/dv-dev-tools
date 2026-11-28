/* DVDS Core v2.0 - diagnostics */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.makeDiagnostic = function (code, severity, message, file, range, recordId) {
    return {
      code: code,
      severity: severity || "warning",
      message: message || code,
      file: file || null,
      source_range: range || null,
      record_id: recordId || null
    };
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
