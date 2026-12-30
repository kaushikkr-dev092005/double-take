/* This souvenir has its own little runtime. Its only dependencies are four
   self-contained, numeric functions and the data packed into the ticket. */
'use strict';
function makeTicket(films, values, results, scene) {
  if(!Cinema.validate(values)) throw new RangeError('Bad ticket settings');
  const data = films.map((f,i)=>({
    title:f.title, origin:f.source+' #'+f.number, url:f.url,
    input:f.label+' = '+values[i]+f.unit, n:values[i], seen:!!results[i],
    labels:f.steps, note:f.rule, expected:[false,true].map(k=>Cinema.run[i](values[i],k))
  }));
  const program = Cinema.run.map(fn=>fn.toString()).join(',\n');
  const serial = values.join(' / ');
  return `<!doctype html><html lang="en"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Double Take | A runnable souvenir from 2026</title>
<style>
*{box-sizing:border-box}body{margin:0;background:#15121b;color:#241724;font:16px/1.45 system-ui}main{width:min(94%,600px);background:#ffebc2;margin:3vh auto;padding:0 6px 18px;border-radius:14px;overflow:hidden}
img{width:calc(100% + 12px);margin-left:-6px;display:block;image-rendering:pixelated}section,header,footer{padding:18px;border-bottom:2px dashed #7b493d77}
h1{letter-spacing:-.05em;font:bold 44px/1 Georgia;margin:.2em 0}h2{margin:3px 0;font-size:20px}p{margin:.4em 0}small,code{font:14px/1.5 monospace}small{color:#743628}a{color:inherit}button{color:white;background:#281a26;border:0;padding:13px 18px;border-radius:8px;font-weight:bold;cursor:pointer;margin-top:12px}code{display:block;background:#fff3d9;padding:10px;margin:10px 0;overflow-wrap:anywhere}footer{border:0}#status{font-weight:700;color:#265441}
@media print{body{background:white}main{margin:0 auto;width:100%}img{max-height:170px;object-fit:cover}button{display:none}section{break-inside:avoid;padding:9px}}
</style><main>
<img src="${scene}" alt=""><header>
<small>KAUSHIK KUMAR / 2026 &nbsp; • &nbsp; ADMIT ONE</small>
<h1>Double Take</h1><p>One change to the input, two takes of the same bug. These four small JavaScript models travel with this ticket.</p>
<small>RUN NO. &nbsp; ${serial}</small><br>
<button id="run">Run all four again</button> <button onclick="print()">Print</button>
<p id="status" role="status"></p></header><div id="records"></div>
<footer>What would you try a second time?<p>Offline browser models of four pull requests. The checks compare these runs with the results saved at export. They do not execute upstream projects or verify the file’s origin.</p></footer></main>
<noscript>Enable JavaScript to run these four tests.</noscript>
<script>
const rerun=[${program}], rows=${JSON.stringify(data).replaceAll('<','\\u003c')};
let count=0;
function show(){
  let passed=0;
  const root=document.getElementById('records');
  root.replaceChildren();
  rows.forEach((row,i)=>{
    const result=[false,true].map(f=>rerun[i](row.n,f));
    if(JSON.stringify(result)===JSON.stringify(row.expected))passed++;
    const section=document.createElement('section');
    section.innerHTML='<small></small><h2></h2><a></a><p></p><code></code><strong></strong>';
    const [mark,title,source,input,output,note]=section.children;
    mark.textContent='0'+(i+1)+(row.seen?' / STAMPED':' / PREVIEW');
    title.textContent=row.title;source.href=row.url;source.textContent=row.origin;
    input.textContent=row.input+' · '+row.labels.join(' / ');
    output.style.whiteSpace='pre-wrap';
    output.textContent='Bug    '+result[0].join(' / ')+'\\nPatch  '+result[1].join(' / ');
    note.textContent=row.note;root.append(section);
  });
  document.getElementById('status').textContent='Run '+(++count)+' · '+passed+' of 4 match the saved results.';
}
document.getElementById('run').onclick=show;show();
<\/script></html>`;
}
