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
