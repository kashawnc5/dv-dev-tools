(function(g){
function indent(n,o){return o.indent==='tab'?'\t': ' '.repeat(Number(o.indent)||4)}
function finish(s,o){s=s.replace(/\r\n?/g,'\n');if(o.trim==='yes')s=s.split('\n').map(x=>x.replace(/[ \t]+$/,'')).join('\n');if(o.blankLines==='one')s=s.replace(/\n{3,}/g,'\n\n');if(o.blankLines==='remove')s=s.replace(/\n{2,}/g,'\n');if(o.finalNewline==='yes')s=s.replace(/\n*$/,'')+'\n';else s=s.replace(/\n+$/,'');return s}
function formatHtml(src,o){
 const unit=indent(0,o);
 const voids=new Set(['area','base','br','col','embed','hr','img','input','link','meta','param','source','track','wbr']);
 const blocks=new Set(['html','head','body','main','header','footer','nav','section','article','aside','div','p','h1','h2','h3','h4','h5','h6','ul','ol','li','dl','dt','dd','table','thead','tbody','tfoot','tr','th','td','form','fieldset','legend','figure','figcaption','blockquote','pre','hr','script','style']);
 const tokens=src.replace(/^\uFEFF/,'').match(/<!--[\s\S]*?-->|<![^>]*>|<\?[\s\S]*?\?>|<\/?[\w:-]+(?:\s+(?:[^>"']|"[^"]*"|'[^']*')*)?\s*\/?>|[^<]+|</g)||[];
 let out='',depth=0,stack=[];
 function nl(){out=out.replace(/[ \t]+$/,'');if(out&&!out.endsWith('\n'))out+='\n'}
 function pad(){if(!out||out.endsWith('\n'))out+=unit.repeat(Math.max(0,depth))}
 function emitBlock(text){nl();pad();out+=text}
 for(let ti=0;ti<tokens.length;ti++){
   const t=tokens[ti];
   if(/^\s+$/.test(t)){
     const prev=tokens[ti-1]||'', next=tokens[ti+1]||'';
     const prevInlineClose=/^<\/(?:span|strong|em|b|i|a|small|code|abbr|sub|sup|mark|u|s)\s*>/i.test(prev);
     const nextInlineOpen=/^<(?:span|strong|em|b|i|a|small|code|abbr|sub|sup|mark|u|s)(?:\s|>)/i.test(next);
     if((prevInlineClose||!prev.startsWith('<'))&&out&&!out.endsWith('\n'))out+=' ';
     else if(nextInlineOpen&&out&&!out.endsWith('\n'))out+=' ';
     continue;
   }
   if(/^<\//.test(t)){
     const m=t.match(/^<\/\s*([\w:-]+)/),tag=m?m[1].toLowerCase():'';
     let entry=stack.pop()||{tag,block:blocks.has(tag),hasBlockChild:false};
     if(entry.block){
       if(entry.hasBlockChild)nl();
       depth=Math.max(0,depth-1);
       if(out.endsWith('\n'))pad();
       out+=t.trim();
     } else out+=t.trim();
     continue;
   }
   if(/^</.test(t)){
     if(/^<!|^<\?/.test(t)){emitBlock(t.trim());nl();continue}
     const m=t.match(/^<\s*([\w:-]+)/),tag=m?m[1].toLowerCase():'';
     const isVoid=voids.has(tag)||/\/\s*>$/.test(t),isBlock=blocks.has(tag)||isVoid;
     if(isBlock){
       if(stack.length)stack[stack.length-1].hasBlockChild=true;
       emitBlock(t.trim());
     } else {
       if(!out||out.endsWith('\n'))pad();
       out+=t.trim();
     }
     if(isVoid)nl();
     if(!isVoid){stack.push({tag,block:isBlock,hasBlockChild:false});if(isBlock)depth++;}
     continue;
   }
   const text=t.replace(/[\r\n\t ]+/g,' ');
   if(!text.trim())continue;
   if(!out||out.endsWith('\n'))pad();
   out+=text;
 }
 nl();
 return finish(out.trim(),o);
}
function formatCss(src,o){let unit=indent(0,o),s=src.replace(/\/\*[\s\S]*?\*\//g,m=>m.replace(/\n/g,' ')).replace(/\s+/g,' ').trim();s=s.replace(/\s*{\s*/g,' {\n').replace(/\s*}\s*/g,'\n}\n').replace(/;\s*/g,';\n').replace(/:\s*/g,': ').replace(/,\s*/g,',\n');let d=0,out=[];for(let line of s.split('\n')){line=line.trim();if(!line)continue;if(line.startsWith('}'))d=Math.max(0,d-1);out.push(unit.repeat(d)+line);if(line.endsWith('{'))d++}return finish(out.join('\n'),o)}
function formatJs(src,o){
 // Conservative token-aware layout: preserves strings/comments while separating block punctuation.
 let s=src.replace(/\r\n?/g,'\n'),out='',depth=0,quote='',comment='',escape=false,paren=0,bracket=0;
 const u=indent(0,o), nl=()=>{out=out.replace(/[ \t]+$/,'');if(!out.endsWith('\n'))out+='\n'}, pad=()=>{if(out.length===0||out.endsWith('\n'))out+=u.repeat(Math.max(0,depth))};
 for(let i=0;i<s.length;i++){let c=s[i],n=s[i+1];
  if(quote){out+=c;if(escape)escape=false;else if(c==='\\')escape=true;else if(c===quote)quote='';continue}
  if(comment==='line'){out+=c;if(c==='\n')comment='';continue}
  if(comment==='block'){out+=c;if(c==='*'&&n==='/'){out+='/';i++;comment=''}continue}
  if(c==='"'||c==="'"||c==='`'){quote=c;out+=c;continue}
  if(c==='/'&&n==='/'){comment='line';out+='//';i++;continue}
  if(c==='/'&&n==='*'){comment='block';out+='/*';i++;continue}
  if(c==='(')paren++;if(c===')')paren=Math.max(0,paren-1);if(c==='[')bracket++;if(c===']')bracket=Math.max(0,bracket-1);
  if(c==='{'){out=out.replace(/\s+$/,'');out+=' {';nl();depth++;pad();continue}
  if(c==='}'){nl();depth=Math.max(0,depth-1);pad();out+='}';if(n!==';'&&n!==')'&&n!==','&&n!==']')nl();continue}
  if(c===';'){out+=';';if(paren===0&&bracket===0){nl();pad()}else out+=' ';continue}
  if(c==='\n'){if(paren>0||bracket>0)out+=' ';else nl();continue}
  if(/\s/.test(c)){if(!out.endsWith(' ')&&!out.endsWith('\n'))out+=' ';continue}
  if(c===','){out+=', ';continue}
  out+=c;
 }
 return finish(out.replace(/[ \t]+\n/g,'\n'),o)
}
function addSectionSpacing(code,lang,mode){
 if(!mode||mode==='none')return code;
 const lines=code.split('\n'),out=[];
 const htmlMajor=/^\s*<(?:header|main|footer|nav|section|article|aside|form|table)\b/i;
 const htmlExtra=/^\s*<(?:div|h[1-6]|ul|ol|figure)\b/i;
 const jsMajor=/^\s*(?:(?:export\s+)?(?:default\s+)?(?:async\s+)?function\b|(?:export\s+)?class\b|(?:export\s+)?(?:const|let|var)\s+[A-Za-z_$][\w$]*\s*=\s*(?:async\s*)?(?:function\b|\([^)]*\)\s*=>|[A-Za-z_$][\w$]*\s*=>))/;
 const jsExtra=/^\s*(?:\/\*\s*[-=]{2,}|\/\/\s*[-=]{2,}|(?:export\s+)?(?:async\s+)?function\b|(?:export\s+)?class\b)/;
 const cssBlock=/^\s*[^@{}][^{]*\{\s*$/;
 for(let i=0;i<lines.length;i++){
  const line=lines[i],trim=line.trim();
  if(!trim){if(out.length&&out[out.length-1]!=='')out.push('');continue}
  const prev=[...out].reverse().find(x=>x.trim()!=='')||'';
  let boundary=false;
  if(lang==='html'||lang==='xml')boundary=htmlMajor.test(line)||(mode==='generous'&&htmlExtra.test(line));
  else if(lang==='javascript')boundary=jsMajor.test(line)||(mode==='generous'&&jsExtra.test(line));
  else if(lang==='css')boundary=cssBlock.test(line)&&(!line.trim().startsWith('@'))&&(mode==='generous'||!line.startsWith(' '));
  if(boundary&&prev&&out[out.length-1]!==''&&out.length)out.push('');
  out.push(line);
 }
 return out.join('\n').replace(/\n{3,}/g,'\n\n');
}
function format(code,lang,o){let result;if(lang==='json')result=JSON.stringify(JSON.parse(code),null,o.indent==='tab'?'\t':Number(o.indent));else if(lang==='html'||lang==='xml')result=formatHtml(code,o);else if(lang==='css')result=formatCss(code,o);else if(lang==='javascript')result=formatJs(code,o);else if(lang==='markdown')result=code.replace(/[ \t]+$/gm,'');else if(lang==='text')result=code;else throw Error('No formatter is available for this language.');result=addSectionSpacing(result,lang,o.sectionSpacing);const finalOpts=Object.assign({},o,{blankLines:o.sectionSpacing&&o.sectionSpacing!=='none'?'one':o.blankLines});return finish(result,finalOpts)}
g.DVFormatter={format};
})(window);
