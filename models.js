/* Four small counterexamples. Pure functions run in the theater, tests and take-home ticket. */
'use strict';
const Cinema = (() => {
  // Issue both reads, navigate to v2, then resolve them out of order.
  function loads(lag, fix) {
    const reads = [{id:1, at:lag}, {id:2, at:400}];
    let visible = '…';
    return reads.sort((a,b)=>a.at-b.at).map(r => {
      if (!fix || r.id === 2) visible = 'v'+r.id;
      return visible;
    });
  }
  // Fixed specimen. 界 occupies two terminal cells. A clipped cell becomes a space.
  function redraw(offset, fix) {
    const cache = [...'a界bc'];
    function paint() {
      const row = fix ? [...cache] : cache;
      let remaining = offset;
      while (remaining > 0 && row.length) remaining -= row.shift()==='界' ? 2 : 1;
      return (' '.repeat(-Math.min(0,remaining))+row.join('')).padEnd(3,' ').replaceAll(' ','·');
    }
    return [paint(), paint()];
  }
  // int32(-4), uint32(k). The bits agree on the first operation.
  function shift(k, fix) {
    const first = -4 >> k;
    const second = fix ? first >>> k : first >> k;
    const hex = n=>'0x'+(n>>>0).toString(16).padStart(8,'0');
    return [hex(first),hex(second)];
  }
  // Both pairs target scores. Swapping their order must not silently change class.
  function compose(x, fix) {
    const pos=[x,-1], neg=[-x,1];
    function merge(a,b) {
      const lookup = new Map();
      for(const src of [a,b]) {
        if(fix && lookup.has('scores') && lookup.get('scores')!==src) return 'rejected';
        lookup.set('scores',src);
      }
      const v=lookup.get('scores');
      return 'class '+Number(v[1]>v[0]);
    }
    return [merge(pos,neg),merge(neg,pos)];
  }
  const run = [loads,redraw,shift,compose];
  const limits = [[100,900,100,800],[2,4,1,2],[1,31,1,28],[-5,5,1,2]];
  const defaults = limits.map(l=>l[3]);
  function validate(values) {
    return Array.isArray(values) && values.length === 4 && limits.every(([min,max,step],i)=>
      Number.isInteger(values[i]) && values[i]>=min && values[i]<=max && (values[i]-min)%step===0);
  }
  function decode(fragment) {
    const m=/^#reel-([1-4])(?:\/(-?\d{1,3}(?:,-?\d{1,3}){3}))?$/.exec(fragment);
    const values=m?.[2]?.split(',').map(Number);
    return {index:m ? Number(m[1])-1 : 0, values:validate(values)?values:[...defaults]};
  }
  return {run, limits, defaults, validate, decode};
})();
if(typeof module!=='undefined') module.exports = Cinema;
