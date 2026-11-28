/* DVDS Core v2.0 - specification loader (browser + CommonJS) */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.version = "2.0.0";
  DVDS.specVersion = "1.1.0";
  DVDS.loadSpec = function (input) {
    var spec;
    if (typeof input === "string") {
      try { spec = JSON.parse(input); }
      catch (e) { throw new Error("DVDS specification is not valid JSON: " + e.message); }
    } else if (input && typeof input === "object") {
      spec = input;
    } else {
      throw new TypeError("Pass a parsed DVDS specification object or JSON string.");
    }
    if (!spec.standard || !spec.standard.version ||
        !spec.documentation || !Array.isArray(spec.documentation.identifiers) ||
        !spec.technical_specification) {
      throw new Error("The supplied file does not contain the required DVDS specification sections.");
    }
    DVDS.spec = spec;
    DVDS.specVersion = spec.standard.version;
    return {
      packageVersion: DVDS.version,
      specVersion: DVDS.specVersion,
      identifierCount: spec.documentation.identifiers.length
    };
  };
  if (typeof module !== "undefined" && module.exports) module.exports = DVDS;
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
