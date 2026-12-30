/* A four-set pixel theater. Scenery is painted once at 640×280. Actors, weather,
   lights and instruments use the film's playhead and a separate ambient clock. */
'use strict';
function projector(canvas, film, makeCanvas){
  const W=640,H=280;
  canvas.width=W; canvas.height=H;
  const back=makeCanvas(); back.width=W; back.height=H;
  let g=back.getContext('2d'), seed=575+film*241;
  const {sin,cos,round,floor,abs,min,max}=Math, ink='#120f22', butter='#fff4bc';
  const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
  const r=n=>floor(rand()*n);
  function b(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
  function ln(x,y,X,Y,c,d=1){
    const n=max(abs(X-x),abs(Y-y),1);
    for(let i=0;i<=n;i++) b(x+(X-x)*i/n,y+(Y-y)*i/n,d,d,c);
  }
  function disk(x,y,a,c){
    for(let i=-a;i<=a;i++){let dx=round(Math.sqrt(a*a-i*i));b(x-dx,y+i,2*dx+1,1,c)}
  }
  function glow(x,y,a,c){
    const glow=g.createRadialGradient(x,y,0,x,y,a);
    glow.addColorStop(0,c);glow.addColorStop(1,c.slice(0,7)+'00');b(x-a,y-a,a*2,a*2,glow);
  }
  function sky(...colors){
    const grad=g.createLinearGradient(0,0,0,H);
    colors.forEach((c,i)=>grad.addColorStop(i/(colors.length-1),c));b(0,0,W,H,grad)
  }
  function cables(a,y,x,Y,sag,c){
    for(let i=a;i<=x;i++){const f=(i-a)/(x-a);b(i,y+f*(Y-y)+sag*f*(1-f)*4,1,1,c)}
  }
  function pine(x,y,h,c,light){
    b(x,y-h,1,h,c);
    for(let i=2;i<h*.89;i+=1+r(3)){
      let w=i*(.08+rand()*.19);
      ln(x,y-h+i,x-w,y-h+i+w*.5,c,2);ln(x,y-h+i,x+w,y-h+i+w*.6,c,2);
      if(light && rand()>.4)b(x+w,y-h+i+w*.6,1+r(2),1,light);
    }
  }
  function ridge(y,amp,period,c,light,trees=0,phase=0){
    const samples=Array.from({length:70},()=>rand()-.5);
    function edge(x){
      let p=x/period, f=p%1;
      return round(y+amp*(sin(phase+p*1.4)*.38+(samples[floor(p)]*(1-f)+samples[floor(p)+1]*f)*1.4+sin(1.34*p*5)*.11+sin(.32*x)*.038)+rand()*2);
    }
    for(let x=0;x<W;x++){
      let z=edge(x);b(x,z,1,H,c);
      if(light){
        for(let i=0;i<4;i++) {
          const l=rand()*(2+max(0,edge(x-7)-z)*1.7);
          ln(x,z+r(4),x-l*.7,z+l, light)
        }
      }
      if(trees && rand()>.24)pine(x,z+4,3+r(trees),c)
    }
  }
  function clouds(n,base,edge,cap=100){
    for(let i=0;i<n;i++){
      const x=r(690)-50, y=r(cap), w=7+r(70);
      for(let j=0;j<15;j++){
        const dx=rand(),x1=x+w*dx, h=round((1-Math.pow(dx*2-1,2))*rand()*w*.23);
        b(x1,y-h,2+r(w*.5),h+1,base);
        b(x1,y+r(2),2+r(w*.4),1,edge)
      }
      b(x-8,y+4,w,1,edge)
    }
  }
  function stars(n,colors,cap=144){
    for(let j=0;j<n;j++)b(r(W),r(cap),1,1,colors[r(colors.length)])
  }
  function sunset(){
    sky('#423054','#ac4660','#f6734b','#ffb84d','#ffd680','#ca5b66','#673858','#231a37');
    glow(463,108,190,'#ff782ad0');glow(461,96,97,'#ffb337e0');
    clouds(36,'#77345777','#ee6248',65); clouds(20,'#f755345e','#ffbd60',110);
    disk(462,96,38,'#ffe97d');disk(462,96,35,'#fff5ac');
    glow(462,92,64,'#fff5ac66');
    for(let i=0;i<13;i++) b(407+r(83),92+r(38),5+r(49),1+r(2),'#ffba5e99');
    for(let j=0;j<40;j++) b(r(610),65+r(47),5+r(67),1,'#ffda7566');
    ridge(119,33,43,'#ec8152','#ffbd60',0,2);
    ridge(133,39,57,'#bc5353','#ff8652',0,4);
    glow(462,117,79,'#ffb5379f');
    ridge(149,32,62,'#78344b','#bf5152',0,1);
    ridge(164,27,69,'#48223d',null,10,4);
    for(let x=0;x<W;x+=4){
      let y=176-r(10);b(x,y,6,12,'#48223d'); if(rand()<.55)b(x,y+3,2,1,'#ffc455');
    }
    b(0,177,W,104,'#7e3952');
    for(let j=0;j<2200;j++){
      const x=r(640),y=177+r(103);
      b(x,y,2+r(33),1,abs(x-448)<rand()*(56+(y-177)*.9)?['#f48448','#ffb755','#ffdc75'][r(3)]:['#b44a59','#432542','#e66853'][r(3)])
    }
    // Steel truss viaduct
    for(let i=-22;i<665;i+=82){
      b(i,199,11,82,'#26162f');b(i,211,2,69,'#8d3b48');b(i-4,202,19,8,ink);
      ln(i+8,242,i+42,201,'#28192f',3);ln(i+46,200,i+81,242,'#28192f',3);
      for(let j=0;j<10;j++)ln(i+j*8,200+(j%2)*14,i+j*8+8,214-(j%2)*14,ink,2);
      b(i,213,82,2,ink);b(i,200,82,2,'#903346')
    }
    b(0,193,W,7,ink);b(0,193,W,1,'#ff9961');
    for(let i=0;i<W;i+=6)b(i,197,3,1,'#4c273e');
    // Distant trees at the cut
    for(let i=0;i<109;i++){
      let x=r(340);
      pine(x,211,30+r(50)+(340-x)*.16,'#321c36','#a44344')
    }
    for(let i=0;i<30;i++)pine(579+r(61),205,44+r(66),'#281a32','#a6413e');
  }
  function train(x,y,col,lit,version,moving){
    // Cream observation cars with a single cab, handrails and bogies
    for(let car=3;car>=0;car--){
      let u=x-car*78;
      if(u+80<0||u>W+5)continue;
      b(u-2,y+8,79,10,ink);b(u,y+1,75,15,'#241733');
      b(u+2,y,70,2,'#633144');b(u+4,y,67,1,'#ffba64');b(u+6,y-2,11,2,'#4e2840');
      b(u+38,y-2,20,2,'#4e2840');b(u+39,y-2,17,1,'#c55442');
      b(u+1,y+3,72,11,col);b(u+1,y+3,72,2,'#ffce72');b(u+1,y+12,72,1,'#ffc667');
      b(u+2,y+5,71,6,'#4d1e35');
      for(let i=0;i<9;i++){
        let a=u+4+i*7;b(a,y+6,5,4,lit);b(a,y+6,5,1,'#ff943f');
        if((i+car)%3===0)b(a+2,y+8,2,2,'#a24730');
      }
      b(u+3,y+5,5,10,'#8a383d');b(u+4,y+6,3,4,'#ffe56b');
      for(let offset of [9,57]){
        b(u+offset,y+15,12,3,ink);
        for(let j of [0,9])disk(u+offset+j,y+18,2,ink)
      }
      if(!car){
        b(u+39,y+2,34,13,col);b(u+40,y+2,32,3,'#ffd481');
        for(let i=0;i<6;i++)b(u+40+i*3,y+6,2,5,'#512236');
        b(u+60,y+5,14,6,ink);b(u+61,y+5,4,5,'#fbb755');b(u+68,y+5,6,5,butter);
        b(u+61,y+12,15,2,butter);b(u+72,y+15,6,2,ink);glow(u+75,y+12,19,'#ffc652cc');
        if(moving){
          b(u+53,y-19,21,14,ink);b(u+54,y-18,19,12,'#fff0bd');text('V'+version,u+58,y-9,ink,9);
        }
      }
    }
  }
  function track(p,t,fix,val){
    let first=val<=400?1:2, v=p===0?1:p<.57?first:3-first;
    const span=p<.57?p/.57:(p-.57)/.43;
    let x= p===0?445:span<.54?-80+529*(1-(1-span/.54)**2):449+(p<.57?450*(max(0,span-.74)/.26)**2:0);
    if(fix && v===1 && p>0) x-=round(91*min(1,span*3));
    train(x,173,v===1?'#e64b26':'#188790',v===1?'#ffeb73':'#cdfef3',v,p>0);
    g.drawImage(bank,0,0);
    const color=fix?'#9affba':'#ff4f1b';
    disk(548,144,3,color);disk(548,153,2,'#653341');glow(548,144,12,color+'bb');
    birds(t);
  }
  function foreground(){
    // Telegraph lines, signal tower and the near bank
    for(let i=0;i<3;i++){
      cables(247,79+i*5,566,119+i*4,31-i*3,'#261628');cables(566,119+i*4,662,86+i*6,7,'#25162a')
    }
    for(let [a,y] of [[247,75],[566,115]]){
      b(a,y,3,132,ink);
      for(let j=0;j<2;j++){b(a-9,y+6+j*8,21,2,ink);for(let k of [-7,7]) b(a+k,y+3+j*8,2,4,ink)}
      ln(a-8,y+8,a,y+18,ink,2)
    }
    b(547,148,3,45,ink);b(543,138,11,24,ink);
    // Hillside silhouettes
    seed=880;
    for(let i=0;i<W;i+=2){
      let y=round(253+sin(i/20)*4-abs(i-431)*.24+sin(i/69)*14);
      b(i,y,3,H,ink);if(rand()<.3)pine(i,y+9,r(32)+6,ink);
    }
    for(let [x,h] of [[614,168],[640,199],[595,105],[583,63],[311,62],[271,104],[124,185]])pine(x,231,h,ink,'#442137');
  }
  function birds(t){
    seed=166;
    for(let j=0;j<8;j++){
      const a=398+j*7+sin(t*.5)*9, y=63-j*1.8+sin(.7*j+t)*5;
      b(a,y,2,1,ink);b(a-2,y+round(sin(t*4+j)),2,1,ink);b(a+2,y+round(sin(t*4+j)),2,1,ink)
    }
    for(let i=0;i<36;i++)b(354+r(167)+sin(t+i)*6,217+r(42),r(10),1,'#ffd78388');
  }
  function text(s,x,y,c,size){
    g.fillStyle=c;g.font='bold '+size+'px monospace';g.fillText(s,round(x),round(y))
  }
  function city(){
    sky('#16122d','#322863','#874377','#f26484','#443e7c','#142040','#090e22');
    stars(140,['#ff7cbc','#9a9dd1','#ffdf99']);
    disk(400,72,27,'#ffadda');glow(403,70,50,'#ff87be99');
    clouds(16,'#39204e55','#ec9ecc7a',92);
    for(let j=0;j<3;j++){
      let c=['#683c77','#392c59','#201938'][j];
      for(let x=-10;x<660;){
        const w=11+r(26),y=59+j*30+r(75);
        b(x,y,w,210,c);b(x+3,y-5,6,6,c);b(x+6,y-19,1,20,c);
        b(x+6,y-20,1,2,'#ff537a');
        b(x,y,1,150,'#c06288');b(x+1,y,w-1,1,'#e97499');
        for(let a=x+4;a<x+w-3;a+=4)for(let h=y+5;h<205;h+=6)if(rand()>.42)b(a,h,2,3,['#fea2b9','#50cee4','#e35ba5','#ffd09e','#8671af'][r(5)]);
        x+=w+1;
      }
    }
    function tower(x,y){
      for(let i of [-1,1]){
        ln(x,y,x+48*i,203,'#211837',4);ln(x+i*9,y+51,x+i*36,201,'#ff6189',1)
      }
      for(let j=0;j<9;j++){
        let w=round(j*4+4),v=y+17*j;
        ln(x-w,v,x+w,v+17,'#1d1734',3);ln(x+w,v,x-w,v+17,'#1d1734',3);
        b(x-w,v,w*2,2,'#f33e83')
      }
      b(x-1,4,3,39,'#211837');b(x-6,y+3,13,8,'#131934');b(x-11,y+40,24,10,ink);
      b(x-10,y+43,22,3,'#ffa39c');glow(x,6,11,'#ff397bc9')
    }
    tower(541,28);b(0,197,W,86,'#161832');
    for(let i=0;i<160;i++){
      let a=r(639),h=r(73),c=['#2191b699','#d4368699','#aa60be55','#887ac055'][r(4)];
      b(a,199,3+r(15),h,c)
    }
    for(let i=0;i<900;i++)b(r(W),200+r(80),1+r(34),1,rand()>.55?'#17122b':'#30224c');
    // Two shops, a shop awning, neon strips and an elevated station sign
    for(let x of [249,578]){
      b(x,13,88,200,ink);b(x,40,82,7,'#634378');
      b(x+3,44,81,2,'#39def6');
      for(let i=0;i<4;i++){
        b(x+5,65+i*31,56,18,'#372a4c');
        for(let j=0;j<7;j++)b(x+7+j*7,67+i*31,5,12,j%3?'#e24a92':'#fb9f94');
      }
      b(x-2,175,86,4,'#cc316b');b(x,176,83,2,'#ff9dc0');
      b(x-7,78,18,64,'#bd306e');b(x-6,79,16,62,'#36193d');
      for(let j=0;j<5;j++){
        b(x-3,83+j*11,10,2,'#ff92af');b(x+2,81+j*11,2,9,'#ff92af');b(x-1,87+j*11,6,2,'#ff92af');
      }
      glow(x,119,57,'#ff249769');
    }
    for(let h=0;h<5;h++)cables(288,3+h*8,592,40+h*4,26-h*4,ink);
    for(let a of [376,504]){
      b(a,158,7,75,ink);b(a,160,1,69,'#4ed4f2');
      b(a-3,223,13,7,ink)
    }
    glow(447,130,120,'#09dbfd70');
    b(353,86,181,81,ink);b(355,88,177,75,'#615478');b(356,89,175,72,'#1d1235');
    b(358,91,171,68,'#43f3ff');b(360,93,167,64,'#11132a');
    b(360,164,166,2,'#f33570');
    for(let i=362;i<528;i+=3)for(let j=95;j<156;j+=3)b(i,j,1,1,'#36234e');
    b(0,230,W,50,'#121023');b(0,230,W,2,'#ca468c');
    for(let i=0;i<250;i++)b(r(W),233+r(47),2+r(21),1,['#493057','#302558','#80285d'][r(3)]);
    // Cat watching the screen
    disk(547,219,9,ink);disk(545,207,7,ink);
    b(539,197,2,10,ink);b(550,197,2,10,ink);
    ln(551,225,568,227,ink,4);ln(568,227,572,222,ink,3);
    b(541,205,2,1,butter);b(546,205,2,1,butter);
  }
  function marquee(p,t,out){
    const pattern={b:['1000','1000','1110','1001','1001','1001','1110'],c:['0000','0000','0111','1000','1000','1000','0111']};
    let s=out[p>=.57?1:0];
    for(let i=0;i<3;i++){
      let x=373+i*50;
      b(x,148,39,2,'#37466a');
      pattern[s[i]]?.forEach((row,y)=>[...row].forEach((e,j)=>{if(e==='1')b(x+9+j*6,101+y*6,5,5,'#ffcf70')}));
      if(pattern[s[i]])glow(x+20,121,40,'#ffb13244');
    }
    seed=313;
    for(let j=0;j<180;j++){
      let k=r(W),q=r(280),speed=44+r(57);
      let y=(q+t*speed)%300;
      ln(k-y*.17,y,k-y*.17-1,y+3+r(7),'#a3f1ff55')
    }
    for(let i=0;i<27;i++)b(368+r(155),232+r(24)+sin(i+t*3)*2,r(18),1,'#30e6ff99')
  }
  function polar(){
    sky('#0a1033','#192763','#22478a','#26bfb3','#87d9de','#2450a7','#080f31');
    for(let x=0;x<640;x++){
      let y=74+sin(x*.024)*21+sin(x*.047)*7+sin(.011*x)*17;
      const a=g.createLinearGradient(x,y-90,x,y);
      a.addColorStop(0,'#59ffc000');a.addColorStop(.84,'#26ffb87a');a.addColorStop(1,'#7dffcdbe');
      b(x,y-80+r(22),1,70+r(16),a)
    }
    stars(580,['#abffe5','#7796fd','#dbffff','#42e6cb']);
    disk(519,53,19,'#ecfff7');glow(520,52,49,'#c7fff877');
    ridge(124,50,50,'#294688','#adf5ff',0,4);
    ridge(151,54,52,'#1c3366','#5bbecf',0,2);
    ridge(173,17,59,'#091538',null,15,1);
    ridge(203,14,54,'#6591dc','#b8ffff',0,4);
    for(let j=0;j<50;j++)b(r(W),208+r(70),2+r(65),1,'#b7f4ff88');
    // Mechanical memory bank on a snowbound observatory
    disk(430,154,68,'#0b183a');disk(430,154,65,'#648cd7');disk(439,157,62,'#214587');
    for(let i=0;i<5;i++){
      for(let j=0;j<55;j++){
        let y=94+j,x=430+(i-2)*.42*Math.sqrt(65**2-(y-154)**2);
        b(x,y,2,1,'#0c244c')
      }
    }
    b(423,86,17,61,'#0a153e');b(426,86,3,63,'#91efff');
    ln(431,115,383,71,'#0d1c47',11);ln(433,116,383,71,'#568dcf',6);
    ln(378,80,392,65,'#142146',7);ln(379,77,391,64,'#beefff',3);
    b(351,142,164,65,'#101935');b(349,142,168,3,'#d4fdfc');b(353,146,160,2,'#3478bc');
    b(351,183,164,3,'#4f76b5');
    for(let i=0;i<9;i++)b(359+i*18,190,12,15,'#29305b');
    b(355,206,156,19,"#6591dc");b(355,206,156,4,'#d1ffff');
    for(let a of [276,316,569,585,606,635])pine(a,218,r(88)+57,'#101c42','#b7fbff');
    ridge(248,32,60,'#091332','#3266a0',0,3);
  }
  function windows(p,t,out){
    let bits=parseInt(out[p>=.57?1:0],16).toString(2).padStart(32,'0');
    for(let i=0;i<32;i++){
      let x=357+(i%16)*9+floor(i%16/4)*3,y=153+floor(i/16)*14;
      b(x,y,6,10,bits[i]==='1'?'#ffdc83':'#20335e');
      if(bits[i]==='1'){b(x,y+7,6,1,'#f58a56');glow(x+3,y+5,11,'#ffb04d65')}
    }
    seed=604;for(let i=0;i<143;i++)b((r(660)+sin(i+t)*4+t*7)%660,(r(280)+t*(5+r(14)))%280,1+i%2,1,'#ddffffad');
  }
  function radio(){
    sky('#211845','#6a325f','#e05251','#ff9750','#fddf8f','#da723d','#3d193a');
    stars(149,['#ffaf99','#ffdb98','#ffae76'],80);
    disk(533,97,51,'#fbc86a');glow(533,97,85,'#ffae5766');
    for(let j=0;j<8;j++)b(478,96+j*6,110,1+floor(j*.59),'#f16c4e')
    clouds(26,'#6e254455','#ff9154',87);
    for(let j=0;j<2;j++){
      for(let k=0;k<38;k++){
        let x=r(640),w=10+r(45),h=78+r(90)+j*23;
        let c=j?'#8c344a':'#c14948';
        b(x,h,w,188,c);b(x,h,3,88,'#ffa85c');b(x-2,h+3,w+2,5,c);
        for(let a=0;a<9;a++)b(x+r(w),h+r(53),2,4+r(60),j?'#612744':'#ab4348')
      }
    }
    ridge(188,23,43,'#50203c','#d44742');
    ridge(210,16,62,'#19102a','#9a3743');
    // Two broadcast towers
    for(let [x,y] of [[338,63],[562,74]]){
      for(let i=0;i<12;i++){
        let dx=3+i*.84;
        b(x-dx,y+i*12,2*dx,2,ink);ln(x-dx,y+i*12,x+dx,y+i*12+12,ink,2);
        ln(x+dx,y+i*12,x-dx,y+i*12+12,ink,2)
      }
      ln(x-3,y,x-14,206,ink,2);ln(x+3,y,x+14,206,ink,2);
      b(x-1,y-22,3,32,ink);b(x-7,y-8,15,2,ink);
    }
    // Concave dish and concrete base
    for(let j=0;j<2;j++)ln(449,147,425+j*48,209,ink,7);
    b(413,196,76,17,'#321539');b(414,196,75,2,'#f98553');
    for(let i=-53;i<=53;i++){
      let h=round(34-i*i/85);
      b(449+i,119+i*.34,1,h,'#1f1430');b(449+i,119+i*.34,1,3,'#ffb86a');
      b(449+i,119+i*.34+h,1,2,'#431c44')
    }
    ln(398,102,461,88,ink,2);ln(500,136,461,88,ink,2);
    ln(448,131,461,88,ink,3);disk(461,88,5,ink);
    for(let x of [309,531,614,587,284]){
      let y=213+r(27);
      b(x,y-42,7,48,ink);b(x-9,y-23,22,5,ink);b(x-10,y-34,5,15,ink);b(x+11,y-30,4,12,ink)
    }
  }
  function signals(p,t,out){
    let value=out[p>=.57?1:0], cl=value==='class 1'?1:value==='class 0'?0:2;
    for(let j=0;j<2;j++){
      const x=j?562:338,y=j?52:41,c=j?'#73eafa':'#fff295';
      disk(x,y,2,c);glow(x,y,13,c+'99');
      for(let a=0;a<3;a++){
        let l=(((a+t*.85)%3)/3);
        if(cl!==2 || l<.42){
          disk(x+(461-x)*l,y+(88-y)*l,2,c);
          glow(x+(461-x)*l,y+(88-y)*l,8,c+'88')
        }
      }
      if(cl===j)glow(461,88,38,c+'cf')
    }
    if(cl===2){ln(454,80,468,94,'#ff4545',3);ln(468,80,454,94,'#ff4545',3)}
    for(let j=0;j<5;j++)b(425+j*11,202,6,6,['#fff295','#73eafa','#ff6548'][cl]);
  }
  [sunset,city,polar,radio][film]();
  let bank;
  if(film===0){
    bank=makeCanvas();bank.width=W;bank.height=H;g=bank.getContext('2d');foreground()
  }
  g=canvas.getContext('2d',{alpha:false});g.imageSmoothingEnabled=false;
  return function draw(p,t,fix,value,out){
    g.drawImage(back,0,0);
    if(film===0)track(p,t,fix,value);
    else [null,marquee,windows,signals][film](p,t,out);
  }
}
if(typeof module!=='undefined')module.exports=projector;
