/* DVDS Core v2.0 - result validation */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.validateResult = function (result) {
    var errors = [];
    ["dvds_version", "parser_version", "file", "language", "records", "diagnostics"].forEach(function (k) {
      if (!Object.prototype.hasOwnProperty.call(result || {}, k)) errors.push("Missing top-level field: " + k);
    });
    if (result && !Array.isArray(result.records)) errors.push("records must be an array.");
    if (result && !Array.isArray(result.diagnostics)) errors.push("diagnostics must be an array.");
    return { valid: errors.length === 0, errors: errors };
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
