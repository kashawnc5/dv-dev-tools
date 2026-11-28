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
