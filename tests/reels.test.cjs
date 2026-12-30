const {test} = require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const C=require('../models.js');
const [loads,redraw,shift,compose]=C.run;
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('Only the new version can own the viewer after navigation',()=>{
  for(let t=100;t<=900;t+=100){
    assert.deepEqual(loads(t,false),t<=400?['v1','v2']:['v2','v1']);
    assert.deepEqual(loads(t,true),t<=400?['…','v2']:['v2','v2']);
  }
});
test('Clipping at a wide glyph and both following cell boundaries',()=>{
  for (const [offset,want] of [[2,'·bc'],[3,'bc·'],[4,'c··']]) {
    assert.deepEqual(redraw(offset,false),[want,'···']);
    assert.deepEqual(redraw(offset,true),[want,want]);
  }
});
test('Independent integer arithmetic for every nonzero int32 shift',()=>{
  const hex=v=>'0x'+BigInt.asUintN(32,v).toString(16).padStart(8,'0');
  for(let k=1;k<32;k++){
    const n=BigInt(k),first=-4n>>n;
    assert.deepEqual(shift(k,false),[hex(first),hex(first>>n)]);
    assert.deepEqual(shift(k,true),[hex(first),hex(BigInt.asUintN(32,first)/(2n**n))]);
  }
});
test('Order flips the class, except for a score tie. Both orders conflict.',()=>{
  for(let x=-5;x<=5;x++){
    assert.deepEqual(compose(x,false),x===-1?['class 0','class 0']:x<-1?['class 0','class 1']:['class 1','class 0']);
    assert.deepEqual(compose(x,true),['rejected','rejected']);
  }
});
test('All 9,207 input combinations survive a link round trip',()=>{
  let n=0;
  for(let a=100;a<=900;a+=100) for(let b=2;b<=4;b++)
    for(let c=1;c<=31;c++) for(let d=-5;d<=5;d++){
      const values=[a,b,c,d],index=n++%4;
      assert.deepEqual(C.decode('#reel-'+(index+1)+'/'+values),{index,values});
    }
  assert.equal(n,9207)
});
test('Bad links do not load arbitrary data or invalid inputs',()=>{
  for(const s of ['#reel-0','#reel-2/99,2,3,1','#reel-3/100,2,0,1','#reel-4/100,2,1,6','#reel-3/100,2,1,1<bad>','#reel-4/100,2,1,1,1','#reel-1/900,2,1,','<img>']){
    assert.deepEqual(C.decode(s).values,C.defaults)
  }
  assert.ok(!C.validate([100,2,3,NaN]));
  assert.ok(!C.validate([200,2,1.1,1]));
});
test('The exported ticket runs twice offline without the cinema',()=>{
  const make=vm.runInNewContext(read('stories.js')+'\n'+read('ticket.js')+'\n(v)=>makeTicket(films,v,[true,true,true,true],"data:image/png;base64,")',{Cinema:C});
  for(const v of [C.defaults,[100,3,1,-1],[900,4,31,-5]]){
    const html=make(v);
    assert.doesNotMatch(html,/<script src/i);
    const elements={records:{replaceChildren(){this.children=[]},append(child){this.children.push(child)}},status:{},run:{}};
    const document={getElementById:id=>elements[id],createElement:()=>({children:Array.from({length:6},()=>({style:{}}))})};
    vm.runInNewContext(html.match(/<script>([\s\S]+)<\/script>/)[1],{document},{timeout:1000});
    assert.equal(elements.records.children.length,4);
    assert.match(elements.status.textContent,/Run 1 · 4 of 4/);
    elements.run.onclick();
    assert.match(elements.status.textContent,/Run 2 · 4 of 4/);
  }
});
