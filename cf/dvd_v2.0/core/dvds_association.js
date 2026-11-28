/* DVDS Core v2.0 - strict association engine */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.associate = function (docBlock, declarations, filePath) {
    var specIds = {};
    (DVDS.spec.documentation.identifiers || []).forEach(function (x) { specIds[x.name] = x; });
    var compatible = (declaration) => docBlock.documentation.every(function (tag) {
      var def = specIds[tag.identifier];
      return !def || (def.scope || []).indexOf(declaration.scope) !== -1;
    });
    var candidates = (declarations || []).filter(function (d) {
      return d.precedingCommentId === docBlock.id && compatible(d);
    });
    if (candidates.length === 1) {
      return { status: "associated", target: candidates[0], method: "preceding_documentation_block", confidence: "high" };
    }
    return {
      status: "unassociated",
      target: null,
      method: null,
      confidence: "none",
      diagnostic: DVDS.makeDiagnostic(
        candidates.length > 1 ? "ambiguous_target" : "unassociated_documentation",
        "warning",
        candidates.length > 1 ? "Documentation matches multiple declarations." : "No unique compatible declaration target was established.",
        filePath,
        docBlock.source_range
      )
    };
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
