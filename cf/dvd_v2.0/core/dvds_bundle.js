/* DVDS Core v2.0 aggregate source. Generated from the files listed below. */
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

/* JavaScript adapter - conservative lexical comment extraction.
   Structural declaration matching is intentionally limited; unsupported syntax is not guessed. */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.adapters = DVDS.adapters || {};
  DVDS.adapters.javascript = {
    extensions: [".js", ".jsx", ".mjs", ".cjs"],
    extractComments: function (source) {
      var s = String(source), comments = [], i = 0, line = 1, col = 1, state = "code";
      var start, startLine, startCol, quote;
      function advance(ch) { if (ch === "\n") { line++; col = 1; } else col++; i++; }
      while (i < s.length) {
        var ch = s[i], next = s[i + 1];
        if (state === "code") {
          if (ch === "'" || ch === '"' || ch === "`") { quote = ch; state = "string"; advance(ch); continue; }
          if (ch === "/" && next === "/") {
            start = i; startLine = line; startCol = col;
            while (i < s.length && s[i] !== "\n") advance(s[i]);
            comments.push({ id: "c" + comments.length, text: s.slice(start, i), source_range: {start_offset:start,end_offset:i,start_line:startLine,start_column:startCol,end_line:line,end_column:col}, kind:"line" });
            continue;
          }
          if (ch === "/" && next === "*") {
            start = i; startLine = line; startCol = col; advance(ch); advance(next);
            while (i < s.length && !(s[i] === "*" && s[i+1] === "/")) advance(s[i]);
            if (i < s.length) { advance("*"); advance("/"); }
            comments.push({ id:"c" + comments.length, text:s.slice(start,i), source_range:{start_offset:start,end_offset:i,start_line:startLine,start_column:startCol,end_line:line,end_column:col}, kind:"block" });
            continue;
          }
          advance(ch); continue;
        }
        if (state === "string") {
          if (ch === "\\") { advance(ch); if (i < s.length) advance(s[i]); continue; }
          if (ch === quote) { state = "code"; advance(ch); continue; }
          advance(ch);
        }
      }
      return comments;
    },
    detectDeclarations: function (source, comments) {
      var s = String(source), out = [], re = /\b(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)?\s*\(([^)]*)\)|\bclass\s+([A-Za-z_$][\w$]*)/g, m;
      while ((m = re.exec(s))) {
        var before = s.slice(0, m.index), lineStart = before.lastIndexOf("\n") + 1;
        var prefix = s.slice(lineStart, m.index);
        var preceding = comments.filter(function(c) {
          return c.source_range.end_offset <= m.index &&
            /^\s*$/.test(s.slice(c.source_range.end_offset, m.index));
        }).slice(-1)[0];
        var isClass = !!m[3], params = (m[2] || "").split(",").map(function(x){return x.trim();}).filter(Boolean);
        out.push({
          id:"d" + out.length, scope:isClass ? "class" : "function",
          kind:isClass ? "class" : "function", name:m[3] || m[1] || null,
          parameters:params, start_offset:m.index, end_offset:re.lastIndex,
          start_line:before.split("\n").length, start_column:m.index-lineStart+1,
          precedingCommentId: preceding ? preceding.id : null
        });
      }
      return out;
    }
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));

/* HTML adapter - comment extraction and conservative element association */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.adapters = DVDS.adapters || {};
  DVDS.adapters.html = {
    extensions: [".html", ".htm"],
    extractComments: function (source) {
      var s=String(source), out=[], re=/<!--[\s\S]*?-->/g, m;
      while ((m=re.exec(s))) {
        var pre=s.slice(0,m.index), line=pre.split("\n").length, col=m.index-(pre.lastIndexOf("\n")+1)+1;
        out.push({id:"c"+out.length,text:m[0],kind:"block",source_range:{start_offset:m.index,end_offset:re.lastIndex,start_line:line,start_column:col,end_line:line+(m[0].match(/\n/g)||[]).length,end_column:col}});
      }
      return out;
    },
    detectDeclarations: function(source, comments) {
      var s=String(source), out=[], re=/<([A-Za-z][\w:-]*)(?:\s[^<>]*?)?>/g,m;
      while((m=re.exec(s))) {
        var preceding=comments.filter(function(c){return c.source_range.end_offset<=m.index && /^\s*$/.test(s.slice(c.source_range.end_offset,m.index));}).slice(-1)[0];
        out.push({id:"d"+out.length,scope:"section",kind:"html-element",name:m[1],parameters:[],start_offset:m.index,end_offset:re.lastIndex,start_line:s.slice(0,m.index).split("\n").length,precedingCommentId:preceding?preceding.id:null});
      }
      return out;
    }
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));

/* CSS adapter - comment extraction and conservative selector association */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.adapters = DVDS.adapters || {};
  DVDS.adapters.css = {
    extensions: [".css"],
    extractComments: function(source) {
      var s=String(source),out=[],re=/\/\*[\s\S]*?\*\//g,m;
      while((m=re.exec(s))) {
        var pre=s.slice(0,m.index),line=pre.split("\n").length,col=m.index-(pre.lastIndexOf("\n")+1)+1;
        out.push({id:"c"+out.length,text:m[0],kind:"block",source_range:{start_offset:m.index,end_offset:re.lastIndex,start_line:line,start_column:col,end_line:line+(m[0].match(/\n/g)||[]).length,end_column:col}});
      }
      return out;
    },
    detectDeclarations: function(source,comments) {
      var s=String(source),out=[],re=/(^|})\s*([^@{}][^{}]*?)\s*\{/gm,m;
      while((m=re.exec(s))) {
        var start=m.index+m[1].length, selector=m[2].trim();
        var preceding=comments.filter(function(c){return c.source_range.end_offset<=start && /^\s*$/.test(s.slice(c.source_range.end_offset,start));}).slice(-1)[0];
        out.push({id:"d"+out.length,scope:"section",kind:"css-rule",name:selector,parameters:[],start_offset:start,end_offset:re.lastIndex,start_line:s.slice(0,start).split("\n").length,precedingCommentId:preceding?preceding.id:null});
      }
      return out;
    }
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));

/* Python adapter - comment extraction; conservative function/class declaration detection */
(function (root) {
  "use strict";
  var DVDS = root.DVDS = root.DVDS || {};
  DVDS.adapters = DVDS.adapters || {};
  DVDS.adapters.python = {
    extensions: [".py"],
    extractComments: function(source) {
      var s=String(source),lines=s.split(/\n/),out=[],offset=0;
      lines.forEach(function(line,n){
        var quote=null, escaped=false, hash=-1;
        for(var i=0;i<line.length;i++){
          var ch=line[i];
          if(quote){if(escaped){escaped=false;continue;}if(ch==="\\"){escaped=true;continue;}if(ch===quote)quote=null;continue;}
          if(ch==="'"||ch==='"'){quote=ch;continue;}
          if(ch==="#"){hash=i;break;}
        }
        if(hash>=0){
          var start=offset+hash, col=hash+1;
          out.push({id:"c"+out.length,text:line.slice(hash),kind:"line",source_range:{start_offset:start,end_offset:offset+line.length,start_line:n+1,start_column:col,end_line:n+1,end_column:line.length+1}});
        }
        offset+=line.length+1;
      });
      return out;
    },
    detectDeclarations: function(source,comments) {
      var s=String(source),out=[],re=/^(\\s*)(?:async\\s+)?def\\s+([A-Za-z_]\\w*)\\s*\\(([^)]*)\\)|^(\\s*)class\\s+([A-Za-z_]\\w*)/gm,m;
      while((m=re.exec(s))){
        var name=m[2]||m[5], params=(m[3]||"").split(",").map(function(x){return x.trim().split("=")[0].trim();}).filter(Boolean);
        var preceding=comments.filter(function(c){return c.source_range.end_offset<=m.index && /^\s*$/.test(s.slice(c.source_range.end_offset,m.index));}).slice(-1)[0];
        out.push({id:"d"+out.length,scope:m[5]?"class":"function",kind:m[5]?"class":"function",name:name,parameters:params,start_offset:m.index,end_offset:re.lastIndex,start_line:s.slice(0,m.index).split("\n").length,precedingCommentId:preceding?preceding.id:null});
      }
      return out;
    }
  };
}(typeof window !== "undefined" ? window : (typeof globalThis !== "undefined" ? globalThis : this)));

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
