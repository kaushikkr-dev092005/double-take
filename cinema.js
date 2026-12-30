'use strict';
(() => {
const $ = id=>document.getElementById(id);
const stage=$('stage'), screen=$('screen'), dialog=$('modal'), seek=$('seek');
const paths={
  sound:'<path d="M11 4 5 9H2v6h3l6 5zM15 8c2 2 2 6 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M11 4 5 9H2v6h3l6 5zM16 9l6 6m0-6-6 6"/>',
  ticket:'<path d="M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2"/>',
  play:'<path stroke="none" fill="currentColor" d="M5 4Q5 1 8 3L21 11Q22.5 12 21 13L8 21Q5 23 5 20Z"/>',
  code:'<path d="m7 7-5 5 5 5m10 0 5-5-5-5M14 4l-4 16"/>',
  pause:'<path stroke-width="4" d="M8 5v14m8-14v14"/>',
  expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
  small:'<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
  rewind:'<path d="m11 5-9 7 9 7zm10 0-9 7 9 7z" fill="currentColor"/>',
  next:'<path d="M19 5v14M5 5l10 7-10 7z" fill="currentColor"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  link:'<path d="M9 14a5 5 0 0 0 7 0l4-4a5 5 0 0 0-7-7l-2 2M15 10a5 5 0 0 0-7 0l-4 4a5 5 0 0 0 7 7l2-2"/>',
  save:'<path d="M4 13v7h16v-7M12 3v12m-5-5 5 5 5-5"/>'
};
const svg=k=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+paths[k]+'</svg>';
function icon(id,k,label){
  const el=$(id);el.innerHTML=svg(k);el.title=label;el.setAttribute('aria-label',label)
}
const btn=(id,k,label,style='primary')=>'<button id="'+id+'" class="btn '+style+'">'+(k?svg(k):'')+label+'</button>';
const filmLink=f=>'<a target="_blank" rel="noopener noreferrer" href="'+f.url+'">'+f.source+' #'+f.number+'</a>';
const fresh=()=>document.createElement('canvas');
const duration=7200;
let {index,values}=Cinema.decode(location.hash), stamps=[false,false,false,false];
try{
  let seen=JSON.parse(localStorage.getItem('doubleTake.1'));
  if(Array.isArray(seen)&&seen.length===4) stamps=seen.map(v=>v===true)
}catch{}
let mode='poster', fixed=false, p=0, running=false, draw, lastFrame=0, lastPhase='', clock=0;
let motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
let sound=false, audio, frameHandle;
const posters=[];
function clickClack(long=false){
  if(!sound||!audio)return;
  // Non-musical shutter noise
  const n=Math.floor(audio.sampleRate*(long ? .18 : .057)), buffer=audio.createBuffer(1,n,audio.sampleRate);
  let data=buffer.getChannelData(0);
  for(let i=0;i<n;i++)data[i]=(Math.random()-.5)*.28*Math.exp(-6*(i%(n/2))/(n/2));
  const src=audio.createBufferSource();src.buffer=buffer;src.connect(audio.destination);src.start()
}
function soundLabel(){
  $('sound').innerHTML=svg(sound?'sound':'mute')+'<span class="wide">Sound '+(sound?'on':'off')+'</span>';
  $('sound').setAttribute('aria-pressed',sound);
  $('sound').title='Projector sound '+(sound?'on':'off')
}
$('sound').onclick=async()=>{
  try{
    audio??=new AudioContext();await audio.resume();
    sound=!sound;soundLabel();clickClack(true)
  }catch{$('sound').textContent='Audio unavailable';$('sound').disabled=true}
};
soundLabel();
function makeReels(){
  films.forEach((f,i)=>{
    const el=document.createElement('button');el.className='reel';
    el.innerHTML='<span class="poster"><canvas aria-hidden="true"></canvas><span class="num">0'+(i+1)+'</span><span class="stamp" hidden aria-label="Stamped">'+svg('check')+'</span></span><span class="filmline">'+f.title+'</span><span class="by">'+f.source+' &nbsp;·&nbsp; '+f.date+'</span>';
    el.onclick=()=>{clickClack();select(i,true);$('start').focus({preventScroll:true})};
    const art=el.querySelector('canvas'), v=Cinema.defaults[i];
    projector(art,i,fresh)(0,0,false,v,Cinema.run[i](v,false));posters.push(art);
    $('reels').append(el)
  })
}
function stampUI(){
  $('ticket').innerHTML=svg('ticket')+'<span class="wide">My ticket</span><span class="mono">'+stamps.filter(Boolean).length+'/4</span>';
  $('ticket').setAttribute('aria-label','My ticket, '+stamps.filter(Boolean).length+' of 4 stamped');
  document.querySelectorAll('.reel').forEach((el,i)=>{
    el.setAttribute('aria-current',i===index);
    el.querySelector('.stamp').hidden=!stamps[i]
  })
}
function saveStamp(){
  stamps[index]=true;
  try{localStorage.setItem('doubleTake.1',JSON.stringify(stamps))}catch{}
  stampUI()
}
function link(){
  return '#reel-'+(index+1)+(values.some((n,i)=>n!==Cinema.defaults[i])?'/'+values.join(','):'')
}
function updateHash(){try{history.replaceState(null,'',link())}catch{}}
function select(i,scroll=false){
  if(dialog.open)dialog.close();
  index=i;mode='poster';fixed=running=false;p=0;lastPhase='';
  draw=projector(screen,index,fresh);
  stampUI();updateHash();render();schedule();
  if(scroll && stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'start',behavior:motion?'smooth':'instant'});
}
function cue(f,phase){
  if(phase===0)return [f.title,f.line];
  if(phase===1){
    if(fixed){
      return [
        ['Check the version.','Only v2 can update the viewer. An old response is ignored, even if the file path matches.'],
        ['Keep the line.','This time each draw reads from an untouched copy of the line.'],
        ['Keep the type.','The same first bits, now treated as unsigned for the next shift.'],
        ['Check the wires.','Stop if two different sources try to claim the same input.']
      ][index]
    }
    return f.intro;
  }
  if(!fixed && f.quiet && ((index===0 && values[0]<=400) || (index===3&&values[3]===-1)))return f.quiet;
  return fixed ? f.fixed : f.end
}
function cells(f,result){
  return result.map((v,i)=>'<div><span>'+f.steps[i]+'</span>'+v+'</div>').join('')
}
function controls(){
  icon('pause',running?'pause':'play',running?'Pause film':p>=1?'Replay film':'Resume film');
  $('skip').hidden=p>=1;
}
function render(){
  const f=films[index],v=values[index], result=Cinema.run[index](v,fixed);
  const phase=mode==='poster'?0:p<.57?1:2;
  const key=phase+'-'+(p===1)+'-'+fixed;
  draw(motion?p:phase===2 ? .82 : phase===1 ? .27 : 0,clock,fixed,v,result);
  if(mode==='play'){
    seek.value=roundPosition();
    $('time').textContent=(p*duration/1000).toFixed(1)+' / 7.2 s'
  }
  if(key===lastPhase)return;
  lastPhase=key;
  if(phase===2&&p<1)clickClack();
  const [title,caption]=cue(f,phase);
  stage.classList.toggle('playing',phase!==0);stage.classList.toggle('fixed',fixed);
  $('slate').innerHTML='<b>'+(phase?(fixed?'With patch':'Original'):'Reel 0'+(index+1))+'</b><i></i>'+f.source+'<i></i>'+(phase?'#'+f.number:f.date+' 2026');
  document.querySelector('h1').textContent=title;$('caption').textContent=caption;
  $('output').hidden=$('transport').hidden=!phase;
  $('output').innerHTML=cells(f,[result[0],phase===2?result[1]:'…']);
  controls();
  let action='';
  const lab=btn('lab','code','Code & story','muted');
  if(!phase)action=btn('start','play','Play bug')+lab;
  else if(p===1){
    if(fixed)saveStamp();
    action=(!fixed?btn('fix','rewind','Play fix'):stamps.every(Boolean)?btn('finish','ticket','My ticket'):btn('next','next','Next reel'))+lab;
    if(fixed)action+=btn('compare','','Show bug','plain');
    else if(stamps[index])action+=btn('compare','','Show fix','plain')
  }
  const hasFocus=$('actions').contains(document.activeElement);
  $('actions').innerHTML=action;
  if($('lab'))$('lab').onclick=labModal;
  if($('start'))$('start').onclick=()=>play(false);
  if($('fix'))$('fix').onclick=()=>play(true);
  if($('compare'))$('compare').onclick=()=>{
    fixed=!fixed;clickClack();render();$('compare').focus({preventScroll:true})
  };
  if($('finish'))$('finish').onclick=ticket;
  if($('next'))$('next').onclick=()=>{select([1,2,3,4].map(d=>(index+d)%4).find(i=>!stamps[i]),true);$('start').focus({preventScroll:true})};
  if(hasFocus)($('actions').firstElementChild||$('pause')).focus({preventScroll:true});
}
function roundPosition(){return Math.round(p*1000)}
function play(patched){
  if(dialog.open)dialog.close();mode='play';fixed=patched;p=.001;running=true;
  lastFrame=performance.now();lastPhase='';clickClack(true);render();schedule()
}
function position(value){
  p=Math.min(1,Math.max(0,value));
  if(p===1)running=false;
  render();controls();schedule()
}
function toggle(){
  if(p>=1){play(fixed);return}
  running=!running;lastFrame=performance.now();controls();schedule()
}
function schedule(){
  if(!frameHandle && (running||motion) && !dialog.open && !document.hidden)frameHandle=requestAnimationFrame(tick)
}
function tick(now){
  frameHandle=null;
  if(dialog.open||document.hidden)return;
  if(now-lastFrame>=1000/25){
    const elapsed=now-lastFrame;lastFrame=now;
    if(motion)clock+=elapsed/1000;
    if(running){
      p=Math.min(1,p+elapsed/duration);
      if(p===1)running=false;
    }
    render()
  }
  schedule()
}
function motionLabel(){
  icon('motion',motion?'pause':'play',motion?'Pause scenery':'Animate scenery')
}
motionLabel();
$('motion').onclick=()=>{motion=!motion;motionLabel();render();schedule()};
if(!stage.requestFullscreen)$('expand').hidden=true;
icon('expand','expand','Full screen');
$('expand').onclick=async()=>{
  try{if(document.fullscreenElement)await document.exitFullscreen();else await stage.requestFullscreen()}
  catch{$('expand').hidden=true}
};
document.addEventListener('fullscreenchange',()=>icon('expand',document.fullscreenElement?'small':'expand',document.fullscreenElement?'Exit full screen':'Full screen'));
icon('closePlay','close','Back to poster');icon('closeModal','close','Close');
$('pause').onclick=toggle;$('skip').onclick=()=>{position(1);$('actions').firstElementChild.focus({preventScroll:true})};
$('closePlay').onclick=()=>{select(index);$('start').focus({preventScroll:true})};
seek.oninput=()=>{running=false;position(+seek.value/1000)};
document.addEventListener('visibilitychange',()=>{lastFrame=performance.now();schedule()});
window.addEventListener('hashchange',()=>{const d=Cinema.decode(location.hash);values=d.values;select(d.index)});
$('home').onclick=e=>{e.preventDefault();select(0,true)};
document.addEventListener('keydown',e=>{
  if(dialog.open||e.target.tagName==='INPUT'||e.ctrlKey||e.metaKey||e.altKey)return;
  if(e.code==='Escape'&&mode==='play')select(index);
  if(e.code==='Space'&&e.target.tagName!=='BUTTON'){e.preventDefault();mode==='play'?toggle():play(false)}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft')select((index+(e.key==='ArrowRight'?1:3))%4,true);
});
function modal(eye,title,html){
  $('body').innerHTML='<div class="eyebrow">'+eye+'</div><h2 id="modalTitle">'+title+'</h2>'+html;
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
dialog.onclose=()=>{lastFrame=performance.now();schedule()};
dialog.addEventListener('click',e=>{
  const a=dialog.getBoundingClientRect();
  if(e.target===dialog&&(e.clientX<a.x||e.clientX>a.right||e.clientY<a.y||e.clientY>a.bottom))dialog.close();
});
function about(){
  modal('Kaushik Kumar · 2026','Why a second take?',
    '<p>I went looking for my year in the pull requests I opened. I kept stopping at a particular moment. The first result looked convincing. Then somebody tried it again.</p>'+
    '<p>These four short films are my November and December in miniature. Play a bug, rewind with the patch, then change a number in <b>Code &amp; story</b>. Watch a fix to stamp your ticket. You can take all four experiments home in one offline file.</p>'+
    '<p>Every film runs a small JavaScript model of a reported case. The art is a metaphor. Times are compressed, the models leave out most of the original code, and a proposed patch here doesn’t imply a merge.</p>'+
    '<h3>Original pull requests</h3>'+films.map(f=>'<p>'+filmLink(f)+' · '+f.date+' 2026</p>').join('')+
    '<p class="fine">The Triton pull request credits <a href="https://github.com/triton-lang/triton/issues/12447" target="_blank" rel="noopener noreferrer">GCSimba’s earlier report</a>. These are selected episodes from my year, not a complete history.</p>'+
    '<h3>Projection notes</h3><p>Use the left and right keys to change reels. The seek bar lets you inspect a frame. Sound is optional. The pause button in the corner stops the scenery. Only ticket stamps are saved locally. There is no account or analytics code in this project.</p>'+
    '<p class="fine">Made with OpenAI Codex assistance for the code, pixel art and writing. Type is set in Fraunces, DM Sans and DM Mono, distributed under the SIL Open Font License. The projector makes its own shutter noise.</p>'+
    '<div class="actions">'+btn('begin','play','Play this bug')+'</div>');
  $('begin').onclick=()=>play(false);
}
$('about').onclick=$('credits').onclick=about;
function shareBox(){
  return '<div id="sharing" hidden><p class="fine" id="msg" role="status"></p><input id="shareurl" aria-label="Shareable link" readonly></div>'
}
async function share(){
  const url=location.href.split('#')[0]+link();
  $('sharing').hidden=false;
  $('shareurl').value=url;
  try{await navigator.clipboard.writeText(url);$('msg').textContent='Link copied with your four inputs.'}
  catch{$('msg').textContent='Copy this link to share your four inputs.';$('shareurl').select()}
}
function labModal(){
  const f=films[index], range=Cinema.limits[index];
  modal(f.date+' 2026 · '+f.source,f.title,
    '<p>'+f.note+'</p><p>'+filmLink(f)+'</p><h3>Change the experiment</h3><p>'+f.lab+'</p>'+
    '<div class="experiment"><label for="input">'+f.label+'<output id="value" for="input"></output></label>'+
    '<input type="range" id="input" min="'+range[0]+'" max="'+range[1]+'" step="'+range[2]+'" value="'+values[index]+'">'+
    '<div aria-live="polite"><h4>Original</h4><div class="readouts" id="original"></div>'+
    '<h4>With patch</h4><div class="readouts" id="patched"></div></div></div>'+
    '<div class="actions">'+btn('try','play','Play input')+btn('reset','','Original input','muted')+btn('copyLink','link','Share','plain')+'</div>'+shareBox()+
    '<p>'+f.patch+'</p><details><summary>See the running model</summary><pre id="snippet"></pre></details><p class="fine">Simplified JavaScript model. The film uses these outputs and compresses both steps to fit the scene.</p>');
  $('snippet').textContent=Cinema.run[index].toString();
  function change(){
    const v=+ $('input').value;
    $('value').textContent=v+f.unit;
    $('original').innerHTML=cells(f,Cinema.run[index](v,false));
    $('patched').innerHTML=cells(f,Cinema.run[index](v,true));
    if(v!==values[index]) {
      values[index]=v;updateHash();$('sharing').hidden=true;
      // A different test vector must not earn a stamp from a previous playback.
      mode='poster';fixed=running=false;p=0;lastPhase='';render()
    }
  }
  $('input').oninput=change;change();
  $('reset').onclick=()=>{$('input').value=range[3];change()};
  $('try').onclick=()=>play(false);
  $('copyLink').onclick=share;
}
function ticket(){
  const count=stamps.filter(Boolean).length;
  modal('Admit one · 2026',count===4?'After the credits':'My ticket',
    (count===4?'<p>Four different bugs, one extra move. In 2027, before I call a test finished, I want to ask what the very next line of code will do with that answer.</p>':
    '<p>Play a fix to stamp its reel. Pick a title to revisit it. The ticket works even if you leave the cinema early.</p>')+
    '<section id="paper"><div class="row"><b>Double Take</b><span class="mono">'+count+' / 4</span></div>'+
    films.map((f,i)=>'<button class="punch"><span>0'+(i+1)+' &nbsp; '+f.title+'</span><span class="mono">'+(stamps[i]?'STAMPED':'OPEN')+'</span></button>').join('')+
    '<small class="mono">INPUTS &nbsp; '+values.join(' / ')+'</small></section>'+
    '<p>Take the four experiments with you. Open the downloaded HTML in a browser to run them offline with your inputs.</p>'+
    '<div class="actions">'+btn('download','save','Save ticket')+btn('copyLink','link','Share inputs','muted')+'</div>'+shareBox()+
    '<p class="fine">The link includes your reel and inputs. Your stamps stay on this device.</p>');
  document.querySelectorAll('.punch').forEach((el,i)=>el.onclick=()=>select(i,true));
  $('download').onclick=()=>{
    const html=makeTicket(films,values,stamps,posters[index].toDataURL());
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));a.download='Double-Take-Ticket.html';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
  };
  $('copyLink').onclick=share;
}
$('ticket').onclick=ticket;
makeReels();select(index);
})();
