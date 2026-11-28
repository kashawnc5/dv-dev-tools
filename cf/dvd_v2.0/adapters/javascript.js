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
