/* DVDS Core v2.0 public API. Load loader, diagnostics, parser, association,
   normalizer, validator, and the desired language adapter before this file. */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.parse = function (source, options) {
    options = options || {};
    if (!DVDS.spec) throw new Error("Load DVDS_v1.1.0.json before parsing.");
    var language = options.language;
    var adapter = DVDS.adapters && DVDS.adapters[language];
    var diagnostics = [], records = [];
    if (!adapter) {
      diagnostics.push(DVDS.makeDiagnostic("unsupported_or_unknown_language","warning","No compatible language adapter is loaded.",options.file));
      return DVDS.normalizeResult(options.file,language,records,diagnostics);
    }
    var comments = adapter.extractComments(source);
    var declarations = adapter.detectDeclarations(source, comments);
    comments.forEach(function (comment) {
      var parsed = DVDS.parseTags(comment.text, comment.source_range);
      if (!parsed.documentation.length) return;
      var block = {id:comment.id, documentation:parsed.documentation, source_range:comment.source_range};
      var association = DVDS.associate(block,declarations,options.file);
      diagnostics = diagnostics.concat(parsed.diagnostics);
      if (association.diagnostic) diagnostics.push(association.diagnostic);
      records.push({
        id:"r"+records.length,
        scope:association.status === "associated" ? association.target.scope : "unassociated",
        kind:association.status === "associated" ? association.target.kind : "documentation-block",
        name:association.status === "associated" ? association.target.name : null,
        documentation:parsed.documentation,
        detected:association.target ? {
          name:association.target.name,
          parameters:association.target.parameters || [],
          declaration_kind:association.target.kind
        } : {name:null,parameters:[],declaration_kind:null},
        provenance:"developer_documented",
        association:{
          status:association.status,
          method:association.method,
          confidence:association.confidence,
          target_id:association.target ? association.target.id : null
        },
        source_range:comment.source_range
      });
    });
    return DVDS.normalizeResult(options.file,language,records,diagnostics);
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));
