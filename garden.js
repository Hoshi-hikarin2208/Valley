// Change this line to personalize the final reveal.
const dedication = "All Yours M'lday.";
const $ = selector => document.querySelector(selector);
const canvas = $('#lights'), ctx = canvas.getContext('2d');
const intro=$('main'),timeLabel=$('time'),bloom=$('#bloom'),soft=bloom.getContext('2d');
let reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
let scriptLayer, width, height, targets=[], reveal=14600;
const phone=matchMedia('(any-pointer:coarse)').matches||innerWidth<700;
let lightMode=phone,savePower=false,chase=false,landAt=-5;
const airState=new Float32Array([0,1,0,0]);
let solarClock=0;
const field=$('#field'),render=meadow(field);
const rand=Math.random, sin=Math.sin, cos=Math.cos;
const flies=Array.from({length:410},()=>[rand(),rand(),rand()*7,rand()*1.7+.5]);

// Sample the lettering once per resize. Each point has its own flight path.
function resize(){
  verseAnchor=null;
  width=innerWidth; height=innerHeight;
  const ratio=Math.min(lightMode?1.25:2,devicePixelRatio);
  const scale=Math.min(ratio,Math.sqrt((lightMode?(savePower?230000:450000):2073600)/(width*height)));
  field.width=width*scale;field.height=height*scale;
  canvas.width=width*ratio; canvas.height=height*ratio;
  canvas.style.width=width+'px'; canvas.style.height=height+'px';
  ctx.scale(ratio,ratio);
  bloom.width=Math.ceil(width/5);bloom.height=Math.ceil(height/5);
  const k=Math.min(width*.73/900,height*.82/900);
  targets=[];
  function point(x,y,heart=false,delay=1.45+2.45*(x+450)/900+rand()*.21){
    targets.push([width/2+x*k,height*.343+y*k,rand()*width,height*(.42+rand()*.55),rand()*6,delay,heart]);
  }
  // Draw the type and sample the same lettering for the sparkling reveal.
  scriptLayer=document.createElement('canvas');
  scriptLayer.width=1800;scriptLayer.height=760;
  const pen=scriptLayer.getContext('2d');
  pen.textAlign='center';pen.fillStyle='#fffbea';
  pen.font='italic 210px Garden, serif';
  pen.fillText(dedication,900,442,1710);
  const pixels=pen.getImageData(0,0,1800,760).data;
  for(let y=230;y<545;y+=8)for(let x=0;x<1800;x+=8)
   if(pixels[4*(1800*y+x)+3]>100)point(x/2-450,y/2-190);
  let order=0;
  for(const [x,y,r] of [[-.28,.094,3.6],[.1,.08,3],[.01,.155,2],[-.395,.255,2.45],[.396,.36,3],[-.21,.462,2.7],[.23,.452,2.5]]){
    for(let i=0;i<66;i++){
      const a=i*2*Math.PI/66;
      point(x*Math.min(width*.98,height)/k+r*16*sin(a)**3,(y-.343)*height/k-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)),true,order*.27+i/116);
    }
    order++;
  }
}
window.addEventListener('resize',resize);
document.fonts.load('italic 250px Garden').then(resize);
resize();
const glow=document.createElement('canvas');
glow.width=glow.height=48;
const g=glow.getContext('2d'),gradient=g.createRadialGradient(24,24,0,24,24,24);
gradient.addColorStop(0,'white');gradient.addColorStop(.12,'#fffbd4');
gradient.addColorStop(.23,'#ffd68688');gradient.addColorStop(1,'#ff997300');
g.fillStyle=gradient;g.fillRect(0,0,48,48);
const pink=glow.cloneNode(),pg=pink.getContext('2d');
pg.drawImage(glow,0,0);pg.globalCompositeOperation='source-in';pg.fillStyle='#ffade1';pg.fillRect(0,0,48,48);
// Glittering hearts in assorted shapes. Each sprite is drawn once, then reused.
function heartSprite(sx,sy,skew,style,hue,pearl){
  const c=document.createElement('canvas');c.width=c.height=128;
  const h=c.getContext('2d'),pts=[],N=140;
  for(let i=0;i<=N;i++){
    const a=i/N*2*Math.PI,hx=16*sin(a)**3,hy=-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a));
    pts.push([64+(hx*sx+hy*skew)*2.6,60+hy*sy*2.6]);
  }
  const trace=()=>{h.beginPath();pts.forEach(([x,y],i)=>i?h.lineTo(x,y):h.moveTo(x,y));h.closePath()};
  h.lineJoin='round';
  if(style!=='line'){
    trace();h.fillStyle=`hsla(${hue},100%,80%,.28)`;
    h.shadowColor=`hsla(${hue},100%,72%,.9)`;h.shadowBlur=14;h.fill();
  }
  if(style!=='fill'){
    trace();h.shadowColor=`hsla(${hue},100%,74%,.95)`;h.shadowBlur=10;
    h.strokeStyle=`hsla(${hue},95%,82%,.55)`;h.lineWidth=2.4;h.stroke();
    h.shadowBlur=0;
    for(const [x,y] of pts){
      if(rand()<.55){
        h.fillStyle=`hsla(${hue+rand()*30-15},100%,${80+rand()*18}%,${.5+rand()*.5})`;
        h.beginPath();h.arc(x+(rand()-.5)*3,y+(rand()-.5)*3,.8+rand()*1.5,0,2*Math.PI);h.fill();
      }
    }
  }
  if(pearl){
    const [x,y]=pts[N/2];
    h.shadowColor=`hsla(${hue},100%,80%,.9)`;h.shadowBlur=8;
    h.fillStyle=`hsla(${hue},60%,88%,.92)`;h.beginPath();h.arc(x,y,4.4,0,2*Math.PI);h.fill();
  }
  return c;
}
const heartHues=[326,338,312,282,24,44];
const heartSprites=Array.from({length:12},(_,i)=>heartSprite(
  .72+rand()*.33,.7+rand()*.55,(rand()-.5)*.4,['both','line','fill','line'][i%4],heartHues[i%6],rand()<.5));
// Every heart has its own size, speed, sway and start delay, so they rise at different moments.
const risers=Array.from({length:44},()=>({
  u:rand(),size:.5+rand()*.9,speed:.045+rand()*.07,delay:rand()*5,sprite:Math.floor(rand()*12),
  phase:rand()*7,sway:10+rand()*30,spin:(rand()-.5)*.9,tilt:(rand()-.5)*.8
}));
function drawHearts(t){
  const base=76*Math.min(1,Math.max(.62,width/1000));
  ctx.globalCompositeOperation='source-over';
  for(const p of risers){
    const age=t-p.delay;
    if(age<0)continue;
    const sz=base*p.size,travel=height+2*sz,period=travel/(p.speed*height);
    const cycle=Math.floor(age/period),f=age/period-cycle;
    const y=height+sz-f*travel;
    const x=((p.u+cycle*.382)%1)*width+p.sway*sin(age*.7+p.phase);
    ctx.globalAlpha=.85*Math.min(1,f*20)*Math.min(1,(1-f)*6)*(.75+.25*sin(age*2.3+p.phase));
    ctx.save();
    ctx.translate(x,y);
    ctx.rotate(p.tilt+.3*sin(age*.9+p.phase)+age*p.spin*.15);
    ctx.drawImage(heartSprites[p.sprite],-sz/2,-sz/2,sz,sz);
    ctx.restore();
  }
  ctx.globalCompositeOperation='lighter';
}
let runMix=0,travelX=0,travelZ=1;
let mode='menu',px=0,pz=0,stride=0,pace=0;
let altitude=0,velocity=0;
function jump(){
 if(mode==='walking'&&!paused&&!sitting&&!duo.kind&&altitude===0&&velocity===0)velocity=4.7;
}
let held=null,slot=1,lastWheel=-Infinity;
function selectSlot(n){
 if(slot!==n)swapStart=clock;slot=n;
 $('#flowerSlot').setAttribute('aria-pressed',String(n===1));
 $('#lampSlot').setAttribute('aria-pressed',String(n===2));
}
function updateFlowerIcon(){
 const name=held?flowerNames[held.type]:'Empty flower slot';
 $('#flowerSlot').title=name+' · 1';
 $('#flowerSlot').setAttribute('aria-label',name);
 const icon=$('#flowerIcon').getContext('2d');
 icon.clearRect(0,0,144,144);
 if(!held)return;
 icon.save();icon.translate(56,119);icon.rotate(.24);icon.scale(355,355);
 drawPickedFlower(icon,held,0);icon.restore();
}
$('#flowerSlot').onclick=()=>selectSlot(1);
$('#lampSlot').onclick=()=>selectSlot(2);
const lampIcon=$('#lampIcon').getContext('2d');
lampIcon.save();lampIcon.translate(76,133);lampIcon.scale(.36,.36);
drawLantern(lampIcon,0);lampIcon.restore();
window.addEventListener('wheel',e=>{
 if(mode!=='walking'||sitting||paused||player.open||roomPanel.open||$('#gardenMenu').open||e.ctrlKey||!e.deltaY)return;
 if(e.timeStamp-lastWheel>160){selectSlot(3-slot);lastWheel=e.timeStamp}
});
const flowerNames=['Rose','Poppy','Daisy','Tulip','Lily','Sunflower','Peony','Cornflower','Cosmos','Bellflower','Marigold','Dahlia','Iris','Daffodil','Coneflower','Forget-me-not',...extraBlooms.map(sp=>sp.name)];
function targetFlower(x,y,padding=6){
 let best=null,score=Infinity;
 for(const f of pickable){
  const distance=Math.hypot(x-f.x,y-f.y);
  if(distance>f.r+padding||harvested.has(f.key))continue;
  const rank=distance/(f.r+padding)+.22*f.depth;
  if(rank<score){best=f;score=rank}
 }
 return best;
}
function pickFlower(x,y,padding){
 if(paused||mode!=='walking')return;
 if(tapButterfly(x,y))return;
 const bloom=targetFlower(x,y,padding);
 if(!reduced&&clock-swingStart>.36)swingStart=clock;
 if(!bloom){scatter(x,y);return}
 if(!reduced)pluckStart=clock;
 harvested.add(bloom.key);transmit({event:'picked',keys:[bloom.key]});
 held={...bloom,at:clock};
 selectSlot(1);updateFlowerIcon();
 notice(flowerNames[bloom.type]+' picked');
}
function start(next){
 setQuiet(false);verseAnchor=null;
 sitting=third=overhead=false;phaseOffset=0;$('#dayChoice').value='auto';$('#benchControls').hidden=true;
 if(next==='walking'){resetFestival();lovePulse=swapStart=-10}
 if(next==='walking'&&!following()){harvested.clear();if(pair.host)transmit({event:'resetField'})}
 pickable.length=0;held=null;selectSlot(1);updateFlowerIcon();
 document.body.classList.toggle('inReach',false);
 $('#message').textContent='';
 altitude=velocity=0;
 if(next!=='walking'){unlockMouse();if(typeof orbiting!=='undefined'&&orbiting)orbit(false);if(typeof leavePose==='function')leavePose()}
 swingStart=pluckStart=-1;
 wishStart=-100;mode=next;solarClock=elapsed=clock=look=pitch=yaw=tilt=px=pz=stride=pace=0;
 runMix=travelX=0;travelZ=1;paused=ended=false;clearInput();
 document.body.className=mode;
 $('#mode').hidden=$('#pause').hidden=false;
 $('#mode').textContent=mode==='walking'?'Film':'Skip';
 $('#pause').textContent='Pause';
 if(next==='walking')notice(matchMedia('(any-pointer:coarse)').matches?'Follow the lanterns and tap Sit on bench':'E to sit on the hill · T to invite or meet');
 else notice('');
 syncMusic();
 if(next==='walking'&&matchMedia('(any-pointer:fine)').matches)lockMouse();
}
function light(x,y,r,alpha,heart=false){
  ctx.globalAlpha=alpha;
  ctx.drawImage(heart?pink:glow,x-r,y-r,2*r,2*r);
}
let last=-33,elapsed=0,clock=0,paused=false,dusk=0,night=0,ended=false;
let dx=0,dz=0;
const keys=new Set();
let yaw=0,tilt=0,look=0,pitch=0,drag;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
// A contracting arc leads into two low, banked passes over the blooms.
function flight(seconds,still=false){
  const t=still?0:seconds;
  const u=Math.min(t,17);
  const lift=still?0:1-smooth(u/4.6);
  const arc=1.24*lift*lift;
  const cruise=1.17*(u-Math.max(0,u-13.4)**2/7.2);
  const settle=smooth((t-13)/4.6);
  const sweep=(1-lift)*(1-settle);
  const drift=still?0:settle;
  const z=cruise-11*lift*cos(arc)+.22*drift*sin(.49*t);
  const side=-11*lift*sin(arc)+sweep*(1.12*sin(.98*t-4.8)+.3*sin(1.52*t))+.24*drift*sin(.52*t);
  const yaw=arc+sweep*(.17*cos(.48*cruise)+.38*cos(.98*t-4.35))+.021*drift*cos(.52*t);
  const bank=.081*sin(lift*Math.PI)+.051*sweep*sin(.97*t-4.35);
  const height=1.16+6.9*lift+sweep*(.12+.159*cos(1.55*t)+.028*sin(2.24*t))+.021*drift*sin(t*.85);
  const horizon=.388-.234*lift-.072*sin((t-4)*1.17)*sweep+.172*settle+.007*drift*sin(.65*t);
  return {z,height,horizon,yaw,side,bank};
}
// World-space camera keys, in seconds, with tangent-matched position and aim.
// Start above the orchard, follow the path and settle at the hilltop.
function gardenFilm(seconds,loop=false){
 const keys=[
  [0,-10.4,-3.6,8.8,1.24,.16,0],
  [2.5,-5.1,-4.9,6.55,.57,.22,.072],
  [5,-.64,-1.64,3.3,.185,.31,-.035],
  [6.45,.07,1.23,2.57,.02,.362,-.035],
  [7.3,.16,2.78,2.19,.01,.38,-.04],
  [9.4,2.76,5.82,2.04,-.64,.48,-.061],
  [11.6,3.07,8.24,1.57,-.16,.5,.063],
  [13.8,1.06,9.64,1.32,.24,.54,.046],
  [16.9,-.37,11.36,1.37,-.04,.513,-.014],
  [20.8,.08,12.4,1.51,0,.497,0]
 ];
 // Keep the introductory flyover, then bank back across the ridge.
 // The last key shares both position and velocity with the first.
 if(loop)keys.push(
  [24,2.14,15.06,3.57,1.38,.355,-.064],
  [27.8,3.15,11.13,3.93,3.68,.272,-.036],
  [31,.38,9.76,2.39,3.23,.31,.018],
  [34,-2.74,8.78,2.27,2.36,.337,.063],
  [37,-4.36,4.7,2.58,1.29,.316,.06],
  [40,-1.33,2.66,2.2,.37,.31,.023],
  [43,2.64,2.29,3.78,-.59,.247,-.038],
  [46,1.34,-3.2,6.74,-.23,.165,.032],
  [49,-7.46,-3.06,9.2,.76,.155,.035],
  [50.8,-11.6,-3.18,9.47,1.42,.15,-.038],
  [52,...keys[0].slice(1)]
 );
 const t=loop?Math.max(0,seconds)%52:Math.min(20.8,Math.max(0,seconds));
 let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;
 const a=keys[i],b=keys[i+1],before=keys[i-1]||a,after=keys[i+2]||b;
 const dt=b[0]-a[0],u=(t-a[0])/dt;
 function value(k){
  const m=dt*(b[k]-before[k])/(b[0]-before[0]);
  const n=after===b?(loop?dt*(keys[1][k]-keys[0][k])/keys[1][0]:0):dt*(after[k]-a[k])/(after[0]-a[0]);
  return a[k]+(b[k]-a[k])*smooth(u)+u*(1-u)*(m*(1-u)-n*u);
 }
 const z=value(2);
 return {z,side:value(1)-.54*sin(.48*z),height:value(3),yaw:value(4),horizon:value(5),bank:value(6)};
}

// Atmospheric presets blend continuously. The host selects the shared weather.
const weatherModes={
 drizzle:[.28,.06,.09,0,0,.12],gold:[0,.045,.15,0,0,0],maple:[0,.065,.5,0,0,.08],
 frost:[0,.22,.045,0,.19,.14],rays:[0,.075,.07,0,0,.025],lantern:[0,.02,.1,0,0,0],
 lilac:[0,.28,.12,0,.34,.1],stars:[0,.01,.03,0,.12,0],clear:[0,0,0,0,0,0],rain:[.63,.17,.26,0,0,.59],fog:[0,.96,.04,0,0,.28],
 snow:[0,.33,.13,0,0,.33],sakura:[0,.08,.47,0,0,.06],meteor:[0,0,.09,0,.22,0],love:[0,.23,.08,0,0,.09],wind:[0,.04,1,0,0,.12],storm:[1,.27,.92,1,0,.92],aurora:[0,.035,.2,0,1,0]};
const weatherChoice=$('#weather'),skyBirds=document.createElement('canvas'),flock=skyBirds.getContext('2d');
let stormTime=0,rumbleAt=-1,soundscape=null;
let boltNumber=0,nextStrike=3,boltAge=99;
let boltAim=null,strikePower=1;
function lightning(c,w,h,path,flash){
 // Reuse the same fork geometry throughout each flash.
 let seed=4223+boltNumber*1979;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 c.save();c.globalCompositeOperation='lighter';c.lineJoin=c.lineCap='round';
 c.globalAlpha=Math.min(1,flash*2.6);
 const bias=(rand()-.5)*.57*w;
 boltAim??=path.yaw+Math.atan(bias/(h*.89));
 const angle=boltAim-path.yaw;
 if(Math.cos(angle)<.1){c.restore();return}
 const x0=w*.5+h*.89*Math.tan(angle),top=h*(path.horizon-.62);
 function bloom(x,y,r){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'#d5ecffba');g.addColorStop(.26,'#9baeff66');g.addColorStop(1,'#677aff00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
 }
 function branch(x,y,dx,dy,levels,scale){
  const points=[[x,y],[x+dx,y+dy]];
  for(let pass=0;pass<levels;pass++){
   for(let i=points.length-1;i>0;i--){
    const a=points[i-1],b=points[i];
    points.splice(i,0,[(a[0]+b[0])/2+(rand()-.5)*scale,(a[1]+b[1])/2+(rand()-.5)*scale*.21]);
   }
   scale*=.55;
  }
  return points;
 }
 const trunk=branch(x0,top,h*(rand()-.5)*.37,h*.63,7,h*.23);
 const bolts=[trunk];
 for(let j=0;j<8;j++){
  const [x,y]=trunk[36+Math.floor(rand()*68)];
  bolts.push(branch(x,y,h*(j%2?1:-1)*(.055+.119*rand()),h*(.06+.13*rand()),4,h*.059));
 }
 bloom(...trunk[58],h*.39);bloom(...trunk[105],h*.155);
 for(const fork of bolts.slice(1)){
  const [x,y]=fork[9];bolts.push(branch(x,y,(rand()-.5)*h*.14,h*.055,3,h*.028));
 }
 for(const [wide,tint] of [[26,'#697aff0c'],[11,'#708bff18'],[4,'#90bcff65'],[1.7,'#fbfeff']]){
  for(let j=0;j<bolts.length;j++){
   c.beginPath();c.strokeStyle=tint;c.lineWidth=Math.max(.36,wide*(j>8?.19:j?.4:1)*h/660);
   for(const [x,y] of bolts[j])c.lineTo(x,y);
   c.stroke();
  }
 }
 c.restore();
}
// The translucent tail is drawn once. A brighter rounded head catches light.
function rainSprite(){
 const sprite=document.createElement('canvas');sprite.width=24;sprite.height=128;
 const c=sprite.getContext('2d'),g=c.createLinearGradient(0,0,0,128);
 g.addColorStop(0,'#abcfff00');g.addColorStop(.57,'#cce9ff66');g.addColorStop(.91,'#ecf9ffca');g.addColorStop(1,'#bbeaff55');
 c.fillStyle=g;c.beginPath();c.moveTo(11,0);c.quadraticCurveTo(6,85,4,114);
 c.bezierCurveTo(3,132,21,132,20,114);c.lineTo(13,0);c.closePath();c.fill();
 c.fillStyle='#ffffffd9';c.beginPath();c.ellipse(9,115,2,6,.04,0,Math.PI*2);c.fill();
 return sprite;
}
let rainImage,driftTime=0;
function rainfall(c,w,h,path,t,rain,gust){
 if(rain<.02)return;
 rainImage??=rainSprite();
 const count=Math.round(Math.min(1080,w*h/875)*rain*(reduced?.32:1));
 const slope=.045+.24*gust+.033*sin(t*1.49);
 c.save();c.translate(w*.5,h*.5);c.rotate(-Math.atan(slope)-path.bank);
 const W=w+h*.45,H=h+w*.38;
 for(let i=0;i<count;i++){
  const r=(i*.754877666)%1;
  const speed=.35+.89*r;
  const phase=i*.41421+t*speed;
  const y=phase%1;
  const x=(i*.618034+.018*sin(t*.93+i)+driftTime*(.05+.065*r)-path.yaw*.46);
  const u=(x-Math.floor(x)-.5)*W,v=(y-.5)*H;
  const len=h*(.011+.045*r*r),wide=(1.05+2.52*r*r)*Math.max(.81,h/800);
  c.globalAlpha=(.3+.54*r)*Math.min(1,y*9,(1-y)*9);
  c.drawImage(rainImage,u,v,wide,len);
 }
 c.restore();
}

function weatherSound(){
 if(!$('#nature').checked||!window.AudioContext)return;
 if(soundscape){soundscape.ac.resume();return}
 let ac;
 try{ac=new AudioContext()}catch{return}
 const buf=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
 const a=buf.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const noise=ac.createBufferSource();noise.buffer=buf;noise.loop=true;
 function layer(freq){
  const filter=ac.createBiquadFilter(),gain=ac.createGain();
  filter.type='lowpass';filter.frequency.value=freq;gain.gain.value=0;
  noise.connect(filter);filter.connect(gain);gain.connect(ac.destination);return gain.gain;
 }
 soundscape={ac,buf,rain:layer(4300),wind:layer(270),thunder:layer(108),crack:layer(1280),echo:layer(225)};
 noise.start();ac.resume();
}
$('#nature').onchange=weatherSound;
weatherChoice.onchange=()=>{
 if(weatherChoice.disabled)return;
 climate.mode=weatherChoice.value;stormTime=0;rumbleAt=-1;boltAge=99;nextStrike=3;
 weatherChoice.blur?.();weatherSound();
};
function updateClimate(dt,walking){
 const guest=!!(pair.remote?.walking&&!pair.host);
 weatherChoice.disabled=guest;
 if(guest&&weatherModes[pair.target.weather]&&climate.mode!==pair.target.weather){
  climate.mode=pair.target.weather;stormTime=0;rumbleAt=-1;boltAge=99;nextStrike=3;
 }
 if(weatherChoice.value!==climate.mode)weatherChoice.value=climate.mode;
 const values=weatherModes[walking?climate.mode:'clear'],k=1-Math.exp(-dt*1.85);
 for(let i=0;i<4;i++)climate.fx[i]+=(values[i]-climate.fx[i])*k;
 climate.mood[0]+=(values[4]-climate.mood[0])*k;
 climate.mood[2]+=(values[5]-climate.mood[2])*k;
 const [rain,fog,wind,storm]=climate.fx;
 driftTime+=dt*wind;
 climate.drift=driftTime;climate.soft=reduced;
 climate.shutter=(climate.shutter||.028)*.9+.1*Math.min(.052,.015+dt*.67);boltAge+=dt;
 if(values[3]){
  stormTime+=dt;
  if(stormTime>=nextStrike){
   boltAge=0;boltNumber++;boltAim=null;strikePower=.62+.38*Math.random();nextStrike=stormTime+7+6*Math.random();
   rumbleAt=clock+.45+(1-strikePower)*5;
  }
 }else{boltAge=99;stormTime=0;rumbleAt=-1}
 climate.mood[1]=reduced||$('#noFlash').checked?0:storm*.74*strikePower*Math.exp(-boltAge*3.85);
 if(soundscape){
  const {ac,rain:r,wind:w,thunder:b,crack,echo}=soundscape,now=ac.currentTime;
  const volume=$('#nature').checked&&!paused&&!document.hidden&&walking?1:0;
  r.setTargetAtTime(volume*rain*.16,now,.22);
  w.setTargetAtTime(volume*wind*(.34+.11*Math.sin(clock*.83)),now,.28);
  if(rumbleAt>=0&&clock>=rumbleAt){
   // Short broadband snap followed by rolling bass and distant echoes.
   const power=storm*volume*strikePower;
   for(const [gain,peak,delay,rise,decay] of [[crack,.39,0,.007,.077],[b,1.49,.033,.042,.87],[echo,.68,.36,.074,.47],[echo,.42,.97,.08,.87],[b,.82,1.34,.17,.73],[echo,.28,1.95,.12,.76],[b,.46,2.46,.26,.94]]){
    const at=now+delay;
    gain.setTargetAtTime(peak*power,at,rise);
    gain.setTargetAtTime(0,at+rise*3.5,decay);
   }
   rumbleAt=-1;
  }
  if(!volume||!values[3])for(const gain of [b,echo,crack]){gain.cancelScheduledValues(now);gain.setTargetAtTime(0,now,.09)}
 }
}
function skyPass(path,t,night){
 const flash=climate.mood[1];
 const floating=mode==='walking'&&(activeMoment('lanterns')||climate.mode==='lantern');
 if(!floating&&(night>=.55||climate.fx[3]>.45)&&flash<.02)return null;
 const w=Math.max(1,Math.min(lightMode?850:1400,Math.round(width*Math.min(lightMode?.8:1.25,1400/height)))),h=Math.max(1,Math.round(w*height/width));
 if(skyBirds.width!==w||skyBirds.height!==h){skyBirds.width=w;skyBirds.height=h}
 flock.clearRect(0,0,w,h);
 if(climate.fx[3]<.45)drawWildlife(flock,w,h,t,path,night,0,'birds');
 if(floating)skyLanterns(flock,w,h,path);
 if(flash>.02)lightning(flock,w,h,path,flash);
 return skyBirds;
}
function weatherParticles(path,t){
 const [rain,,gust]=climate.fx;
 if(rain<.025&&gust<.12)return;
 ctx.save();ctx.globalCompositeOperation='source-over';ctx.lineCap='round';
 if(!climate.gpuRain)rainfall(ctx,width,height,path,t,rain,gust);
 if(gust>.18&&rain<.15&&!reduced)for(let i=0;i<65*gust;i++){
  const a=t*(.11+.063*gust)+i*.732,r=height*(.0018+.0016*(1+sin(i)));
  ctx.save();ctx.translate((a%1*1.16-.08)*width,height*(.44+.51*sin(i*54)+.067*cos(a*14+i)));
  ctx.rotate(a*24+i);ctx.globalAlpha=.62*gust;ctx.fillStyle=i%3?'#ffd4de':'#cec56a';
  ctx.beginPath();ctx.ellipse(0,0,r*1.8,r*(.22+.58*Math.abs(sin(i+t*4))),0,0,Math.PI*2);ctx.fill();ctx.restore();
 }
 ctx.restore();
}

let quiet=false;
function setQuiet(on){
 quiet=on;document.body.classList.toggle('quiet',on);clearInput();
 if(on)notice('');
}
$('#quiet').onclick=()=>setQuiet(true);
function draw(stamp){
  requestAnimationFrame(draw);
  if(document.hidden||stamp-last<(savePower?40:lightMode?31:15))return;
  adjustResolution(stamp-last);
  const dt=paused||document.hidden?0:Math.min(.1,(stamp-last)/1000);
  last=stamp;clock+=dt;
  if(!paused)elapsed+=dt;
  updateSky();
  const walking=mode==='walking',film=mode==='film';
  if(film&&elapsed>=20.8){
    elapsed=20.8;
    if(!ended){ended=true;$('#message').textContent=dedication;document.body.className='ended';$('#movie').textContent='Replay film';$('#mode').hidden=$('#pause').hidden=true}
  }
  const now=elapsed*1000;
  intro.style.opacity=mode==='menu'?1:film?1-smooth((elapsed-3.4)/1.7):0;
  // Free walking cycles through golden hour and moonlight every two minutes.
  const preset=$('#dayChoice').value;
  const speedControl=$('#skyRate'),rate=Number(speedControl.value);
  const linked=walking&&following()&&pair.target;
  speedControl.disabled=!!linked||(sitting&&preset!=='auto')||['gold','rays','drizzle','maple','lilac','aurora','meteor','stars','lantern','frost'].includes(climate.mode);
  solarClock+=dt*(Number.isFinite(rate)?rate:1);
  const localPhase=walking?(sitting&&preset!=='auto'?Number(preset):((solarClock/120+phaseOffset)%1+1)%1):0;
  let phase=updatePair(dt,localPhase);
  updateClimate(dt,walking);
  if(walking&&['aurora','meteor','stars','lantern','frost'].includes(climate.mode))phase=.5;
  if(walking&&['gold','rays','drizzle','maple','lilac'].includes(climate.mode))phase=climate.mode==='lilac'?.285:climate.mode==='maple'?.212:.085;
  if(walking&&(!pair.remote||pair.host))$('#dayChoice').disabled=['gold','rays','drizzle','maple','lilac'].includes(climate.mode)||['aurora','meteor','stars','lantern','frost'].includes(climate.mode);
  pair.phase=phase;
  if(walking){
   const lanternNight=activeMoment('lanterns')?smooth(ageOf('lanterns')/3)*smooth((34-ageOf('lanterns'))/3):0;
   phase+=(.5-phase)*Math.max(nightMix(),lanternNight*.92);
  }
  const sun=walking?(1-cos(phase*2*Math.PI))*.5:0;
  dusk=walking?smooth(sun*2):film?smooth((elapsed-5.4)/4.9):0;
  night=walking?smooth(sun*2-1):film?smooth((elapsed-10.15)/4.1):0;
  const path=film?gardenFilm(elapsed):flight(0,walking);
  if(walking&&!sitting){
    const step=1-Math.exp(-dt*14);
    look+=(+keys.has('ArrowRight')-keys.has('ArrowLeft'))*dt*1.8+edgeTurn*dt;
    look%=2*Math.PI;
    yaw=look;tilt=pitch;
    const a=+keys.has('KeyD')-keys.has('KeyA')+dx;
    const b=+keys.has('KeyW')-keys.has('KeyS')+dz+keys.has('ArrowUp')-keys.has('ArrowDown');
    const len=Math.hypot(a,b),speed=keys.has('ShiftLeft')||keys.has('ShiftRight')||sprinting?3.45:1.64;
    const travel=duo.kind&&!duo.leader?0:dt*speed/Math.max(1,len);
    const tx=px+(a*cos(yaw)+b*sin(yaw))*travel,tz=pz+(b*cos(yaw)-a*sin(yaw))*travel;
    const open=(x,z)=>!trunks.some(([X,Z,H])=>(x-X)**2+(z-Z)**2<(.19+.056*H)**2)&&!(Math.abs(x)<1.18&&Math.abs(z-6)<.49);
    const x0=px,z0=pz;
    if(open(tx,pz))px=tx;
    if(open(px,tz))pz=tz;
    const moved=Math.hypot(px-x0,pz-z0),speedNow=dt?moved/dt:0;
    if(dt>0){
     runMix+=(smooth((speedNow-1.64)/1.8)-runMix)*(1-Math.exp(-dt*7));
     if(moved>.0001){
      travelX+=(((px-x0)*cos(yaw)-(pz-z0)*sin(yaw))/moved-travelX)*step;
      travelZ+=(((px-x0)*sin(yaw)+(pz-z0)*cos(yaw))/moved-travelZ)*step;
     }
    }
    if(velocity||altitude){
     altitude+=velocity*dt-6*dt*dt;
     velocity-=12*dt;
     if(altitude<=0){altitude=velocity=0;landAt=clock}
    }else stride+=moved*(5.88-2.37*runMix);
    pace+=((reduced||altitude?0:Math.min(1,speedNow/1.47))-pace)*step;
    path.side=px-.54*sin(.48*pz);path.z=pz;path.yaw=yaw;
    path.height=1.29+altitude-(reduced?0:.065*sin(Math.PI*smooth((clock-landAt)/.27)))+(.017+.021*runMix)*pace*cos(stride*2-.28);
    path.bank=.008*pace*sin(stride);
    path.horizon=.375+tilt+.102*Math.max(0,Math.min(1,ground(px+3*sin(yaw),pz+3*cos(yaw))-ground(px,pz)));
  }
  if(walking){
   if(!sitting){walkCamera(path);if(duo.kind)pairCamera(path)}
   if(sitting){
    if(!overhead){
     look+=((+keys.has('ArrowRight')-keys.has('ArrowLeft'))*1.4+edgeTurn)*dt;
     pitch=Math.max(-.27,Math.min(.33,pitch+(+keys.has('ArrowUp')-keys.has('ArrowDown'))*dt*.54));
    }
    path.z=pz;path.side=px-.54*sin(.48*pz);benchCamera(path)}
   seatUI();
   if(orbiting)framePortrait(path);
  }
  viewBearing=path.yaw;
  const watching=walking&&activeMoment('show');
  if(watching){
   // Tilt up gently for the performance, preserving the player's free look.
   const showTime=ageOf('show');
   if(showLift===null)showLift=Math.max(0,Math.min(.41,.657-path.horizon));
   if(!reduced)path.horizon+=showLift*smooth(showTime/1.45)*smooth((23-showTime)/1.6);
   if(showSite&&!quiet&&!overhead){
    const diff=Math.atan2(showSite[0]-px,showSite[2]-pz)-path.yaw;
    const turnBack=Math.atan2(sin(diff),cos(diff));
    const arrow=$('#skyDirection');
    arrow.hidden=Math.abs(turnBack)<Math.atan(.52*width/height);
    const label=turnBack<0?'←  Fireworks':'Fireworks  →';
    if(!arrow.hidden&&arrow.textContent!==label)arrow.textContent=label;
   }else $('#skyDirection').hidden=true;
  }
  if(!watching)$('#skyDirection').hidden=true;
  fireworkFrame(watching?ageOf('show'):-1);
  const view=bodyView()?'body':film?'film':overhead?'air':third?'third':sitting?'seat':'walk';
  const cx=path.side+.54*sin(.48*path.z);
  const verse=overhead?null:placeVerse(cx,ground(cx,path.z)+path.height,path.z,path.yaw,path.horizon,width/height,view,$('#placement').value||'sky');
  const birds=skyPass(path,reduced?clock*.45:clock,night);
  const skyClock=linked&&Number.isFinite(linked.worldTime)?linked.worldTime+Math.min(.25,(performance.now()-linked.received)/1000):clock;
  airState[0]=reduced?0:skyClock;
  airState[1]=reduced?0:1;
  airState[2]=.47+airState[0]*.013;
  if(film)phase=.5*smooth((elapsed-4)/11);
  airState[3]=phase;
  render(clock,path.z,path.height,path.horizon,path.yaw,dusk,night,path.side,path.bank,walking||(film&&"film"),slot===2&&walking&&!sitting,overhead||third||orbiting,phase,birds,verse);
  bloom.style.opacity=.08+.055*dusk+.14*night;
  if(!savePower)soft.drawImage(field,0,0,bloom.width,bloom.height);else bloom.style.opacity=0;
  const minutes=Math.floor(1045+Math.min(16,elapsed)*13.8);
  timeLabel.textContent=Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')+(elapsed<8?' ☼':' ☾');
  timeLabel.style.opacity=+film*.85*smooth((elapsed-5)/1.2)*(1-smooth((elapsed-15.3)/1.2));
  const t=reduced?0:clock;
  ctx.clearRect(0,0,width,height);
  ctx.globalCompositeOperation='lighter';
  if(!walking)for(const [u,v,a,r] of flies){
    const y=1-(v+t*.013*r)%1;
    light(u*width+24*sin(t*.6+a),height*y,r*5,(.56+.43*sin(t*1.7+a*5))*(.115+.885*night)*(1-.68*smooth((elapsed-15)/3)));
  }
  if(walking&&!reduced&&climate.fx[3]<.45){
   // The fireflies hover above real flower beds and leave the view as you turn.
   const ca=cos(path.yaw),sa=sin(path.yaw),eye=ground(cx,path.z)+path.height;
   for(const [u,v,a,r] of flies){
    const dx=22*(u+Math.round(cx/22-u))-cx+.33*sin(a+t*.71);
    const dz=22*(v+Math.round(path.z/22-v))-path.z+.38*cos(a+t*.56);
    const d=dx*sa+dz*ca;
    if(d<.75||d>10)continue;
    const k=.89*height/d,x=width*.5+k*(dx*ca-dz*sa);
    if(x<0||x>width)continue;
    const y=height*path.horizon+k*(eye-ground(cx+dx,path.z+dz)-.73-.51*r-.21*sin(t*1.4+a));
    const alpha=(.13+.84*night)*(.57+.42*sin(a*7+t*1.97))*smooth((10-d)/4)*smooth(d-.75);
    light(x,y,Math.min(20,2+k*.048*r),alpha*(1-climate.fx[0]));
   }
  }
  if(climate.fx[3]<.45)drawWildlife(ctx,width,height,reduced?clock*.45:clock,path,night,cx,'near');
  if(walking||film)drawRomance(path,t,night,phase);
  if(walking){weatherParticles(path,t);valleyLight(path,t);drawFestival();drawMagic(pair.remote&&!pair.host?pair.target.worldTime+Math.min(.12,(performance.now()-pair.target.received)/1000):clock)}
  if(walking&&!sitting){
   document.body.classList.toggle('inReach',!!targetFlower(width/2,height/2));
   if(!quiet&&!bodyView())drawHands(ctx,width,height,stride,pace,t,night,slot===1?held:null,slot===2);
  }

  if(!film)return;
  drawHearts(clock);
  if(now<reveal)return;
  if(scriptLayer){
    const k=Math.min(width*.73/900,height*.82/900);
    const progress=Math.min(1,Math.max(0,(elapsed-16.95)/2.45));
    const left=width*.5-450*k,top=height*.343-190*k;
    ctx.save();
    ctx.beginPath();ctx.rect(left,top,900*k*progress,380*k);ctx.clip();
    ctx.globalAlpha=.93;
    ctx.shadowColor='#ffe2a4';ctx.shadowBlur=8;
    ctx.drawImage(scriptLayer,left,top,900*k,380*k);
    ctx.restore();
  }
  for(const [x,y,x0,y0,a,delay,heart] of targets){
    const f=reduced?1:Math.min(1,Math.max(0,((now-reveal)/1000-delay)/1.05));
    if(!f)continue;
    const p=(1-f)**3;
    light(x+(x0-x)*p+sin(a+t*2)*(p*95+.6),y+(y0-y)*p+cos(a+t*2)*(p*80+.6),
      Math.min(9,width*.014)*(heart?1.15:.74+.22*sin(a+t*3)),Math.min(1,f*3)*(.7+.29*cos(t*2+a))*(heart?1:1-.7*f),heart);
  }
}
let timer;
function notice(message){
 clearTimeout(timer);$('output').textContent=message;
 timer=setTimeout(()=>$('output').textContent='',4200);
}
const player=$('#player'),songs=$('#songs'),song=new Audio();
const skyLine=$('#skyLine'),seek=$('#seek'),words=$('#words'),showSky=$('#showSky');
let enabled=false,source='',customAvailable=false,external=false,tracks=[],modified=false;
song.volume=.65;
const stampTime=n=>Number.isFinite(n)?Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0'):'0:00';
$('#volume').oninput=e=>song.volume=Number(e.target.value)/100;
$('#placement').onchange=()=>{showSky.checked=true;verseAnchor=null;updateSky()};
$('#offset').oninput=()=>updateSky();
const shuffleToggle=$('#shuffle');
let queue=[],historyList=[];
function shuffleBag(except=-1){
 const indices=tracks.map((_,i)=>i).filter(i=>i!==except);
 for(let i=indices.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1));
  [indices[i],indices[j]]=[indices[j],indices[i]];
 }
 return indices;
}
shuffleToggle.onchange=()=>{queue=[];historyList=[]};
$('#previous').onclick=()=>{
 if(shuffleToggle.checked&&historyList.length){
  queue.unshift(songs.selectedIndex);songs.selectedIndex=historyList.pop();
 }else{songs.selectedIndex=(songs.selectedIndex+tracks.length-1)%tracks.length;queue=[]}
 song.currentTime=0;playSelected()
};
function status(text){
 $('#status').textContent=text;
 $('#play').textContent=sharedTrack?'Rejoin music':enabled?'Pause music':'Play';
}
let sharedTrack=null;
function track(){return sharedTrack||tracks[songs.selectedIndex]}
function redrawList(index=0){
 queue=[];historyList=[];songs.replaceChildren();
 for(const row of tracks)songs.add(new Option(row.title,row.src));
 songs.selectedIndex=Math.max(0,Math.min(index,tracks.length-1));
 words.value=editableWords(track()?.lyrics);
}
function install(rows){
 tracks=rows.map(row=>({...row,src:'music/'+encodeURIComponent(row.file)}));
 redrawList();
}
install(playlistRows(JSON.parse($('#defaultSongs').textContent)));
function updateSky(){
 const row=track();
 const playing=enabled&&!paused&&!song.paused&&!song.ended&&!external&&source===row?.src;
 const frame=showSky.checked&&playing?lyricFrame(row.lyrics,song.currentTime+Math.min(20,Math.max(-20,Number($('#offset').value)||0)),song.duration):{text:'',progress:0};
 if(overhead)frame.text='';
 if(frame.text!==skyLine.textContent)skyLine.textContent=frame.text;
 if(player.open){
  $('#elapsedTime').textContent=stampTime(song.currentTime);
  $('#totalTime').textContent=stampTime(song.duration);
 }
 paintLyric(frame,reduced);
 const position=source===row?.src&&Number.isFinite(song.duration)&&song.duration>0?100*song.currentTime/song.duration:0;
 if(Math.abs(Number(seek.value)-position)>.08)seek.value=position;
}
seek.oninput=()=>{
 if(source===track()?.src&&Number.isFinite(song.duration))song.currentTime=song.duration*Number(seek.value)/100;
 updateSky();
};
showSky.onchange=updateSky;
function syncMusic(){
 if(!enabled||paused||document.hidden){song.pause();updateSky();return}
 const row=track();
 if(!row)return;
 if(source!==row.src){source=row.src;song.src=source;skyLine.textContent=''}
 song.play().then(()=>{
  if(enabled&&source===row.src)status('Playing · '+row.title+(row.lyrics.length?'':' · Add lyrics below'));
 }).catch(error=>{
  if(error.name==='AbortError'||source!==row.src)return;
  enabled=false;updateSky();
  if(error.name==='NotAllowedError'){if(following()){blocked=true;notice('Tap to hear the garden music');status('Tap to join the music');return}notice('Press M and choose Play to enable sound');status('Choose Play to enable sound.');return}
  status('Could not play '+row.file+'. Choose the audio file from your device.');
 });
}
function playSelected(){
 external=false;enabled=true;modified=true;words.value=editableWords(track()?.lyrics);
 syncMusic();if(paused)status('Resume the garden to hear music.');
}
function nextTrack(){
 if(shuffleToggle.checked&&tracks.length>1){
  const last=songs.selectedIndex;
  historyList.push(last);if(historyList.length>128)historyList.shift();
  if(!queue.length)queue=shuffleBag(last);
  songs.selectedIndex=queue.shift();
 }else songs.selectedIndex=(songs.selectedIndex+1)%tracks.length;
 if(tracks.length===1)song.currentTime=0;
 playSelected();
}
song.onended=()=>{if(!following())nextTrack()};
$('#next').onclick=nextTrack;
songs.onchange=()=>{queue=[];historyList=[];playSelected()};
$('#play').onclick=()=>{
 if(following()){blocked=false;followBeat();return}
 if(!enabled)return playSelected();
 enabled=false;syncMusic();status('Music paused');
};
$('#applyWords').onclick=()=>{
 const row=track();if(!row)return;
 modified=true;row.privateWords=true;row.lyrics=parseWords(words.value);updateSky();
 status(row.lyrics.length?'Lyrics applied to '+row.title:'Lyrics removed');
};
$('#saveList').onclick=()=>{
 const list=tracks.map(({file,title,lyrics})=>({file,title,lyrics}));
 const url=URL.createObjectURL(new Blob([JSON.stringify(list,null,2)],{type:'application/json'}));
 const link=document.createElement('a');link.href=url;link.download='songs.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(url),30000);
};
const fileKey=name=>name.normalize('NFC').toLowerCase();
const stem=name=>fileKey(name).replace(/\.[^.]+$/,'');
async function importFiles(files){
 modified=true;
 const manifest=files.find(f=>/\.json$/i.test(f.name));
 const audio=files.filter(f=>f.type?.startsWith('audio/')||/\.(mp3|wav|ogg|m4a|flac|aac|opus|webm)$/i.test(f.name));
 const captions=files.filter(f=>/\.(lrc|txt)$/i.test(f.name));
 const rows=manifest?playlistRows(JSON.parse(await manifest.text())):[];
 const pairs=await Promise.all(captions.map(async f=>[stem(f.name),parseWords(await f.text())]));
 const selected=track(),old=tracks;
 if(manifest){
  tracks=rows.map(row=>({...row,privateWords:true,audio:old.find(s=>fileKey(s.file)===fileKey(row.file))?.audio,src:old.find(s=>fileKey(s.file)===fileKey(row.file))?.src||'music/'+encodeURIComponent(row.file)}));
 }
 for(const file of audio){
  const row=tracks.find(s=>fileKey(s.file)===fileKey(file.name));
  const url=URL.createObjectURL(file);
  if(row){if(row.src.startsWith('blob:'))URL.revokeObjectURL(row.src);row.src=url;row.audio=file}
  else tracks.push({title:file.name.replace(/\.[^.]+$/,''),file:file.name,audio:file,src:url,lyrics:[]});
 }
 let matched=0;
 for(const [name,lyrics] of pairs){
  const row=tracks.find(s=>stem(s.file)===name)||
   (pairs.length===1&&!manifest?(audio.length===1?tracks.find(s=>s.file===audio[0].name):!audio.length?selected:null):null);
  if(row){row.lyrics=lyrics;row.privateWords=true;matched++}
 }
 if(manifest){
  for(const item of old)if(item.src.startsWith('blob:')&&!tracks.some(s=>s.src===item.src))URL.revokeObjectURL(item.src);
 }
 const index=audio.length?tracks.findIndex(s=>fileKey(s.file)===fileKey(audio[0].name)):manifest?0:tracks.indexOf(selected);
 redrawList(index);
 if(audio.length||manifest)playSelected();
 else status(matched?'Lyrics loaded':'Choose an MP3 and matching LRC file.');
 updateSky();
}
$('#files').onchange=async e=>{
 const files=Array.from(e.target.files);e.target.value='';
 if(!files.length)return;
 try{await importFiles(files)}catch{status('Check the JSON format and audio filenames, then try again.')}
};
$('#spotify').onclick=()=>{if(following())return;external=true;enabled=false;syncMusic();status('Garden music paused for Spotify.')};
$('#music').onclick=()=>{
 if(player.open)return player.close();
 unlockMouse();clearInput();player.showModal();
};
$('#close').onclick=()=>player.close();
player.onclick=e=>{
 if(e.target!==player)return;
 const r=player.getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)player.close();
};
player.onclose=()=>{if(mode==='walking'&&!sitting)notice('Click the meadow to resume mouse-look')};
// Local file pages cannot reliably fetch JSON. Keep the bundled songs available
// and allow the same playlist to be imported via the file chooser.
async function loadPlaylist(){
 if(location.protocol!=='file:'){
  try{
   const response=await fetch('music/songs.json',{cache:'no-store'});
   if(!response.ok)throw Error();
   const rows=playlistRows(await response.json());
   if(!modified&&!source)install(rows);
  }catch{if(!modified)status('Using bundled songs. Check music/songs.json.')}
 }
 const localSong=new Audio();
 localSong.onloadedmetadata=()=>{
  if(modified||source||external)return;
  customAvailable=true;
  const i=tracks.findIndex(row=>row.file==='song.mp3');
  if(i<0)tracks.push({file:'song.mp3',src:'music/song.mp3',title:'My song',lyrics:[]});
  redrawList(i<0?tracks.length-1:i);
 };
 localSong.preload='metadata';localSong.src='music/song.mp3';
}
loadPlaylist();
$('#jump').onpointerdown=e=>{e.preventDefault();jump()};
$('#walk').onclick=()=>{
 weatherSound();if(following()){start('walking');blocked=false;followBeat();return}historyList=[];queue=shuffleToggle.checked?shuffleBag():[];
 songs.selectedIndex=queue.length?queue.shift():0;enabled=true;external=false;modified=true;
 words.value=editableWords(track().lyrics);
 song.currentTime=0;
 start('walking');
};
$('#wide').onclick=async()=>{
 try{
  if(document.fullscreenElement){
   screen.orientation?.unlock?.();
   await document.exitFullscreen();return;
  }
  if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();
  if(screen.orientation?.lock)await screen.orientation.lock('landscape');
  else if(innerWidth<innerHeight)notice('Rotate your phone for landscape view');
 }catch{notice('Rotate your phone for landscape view')}
};
function returnToGarden(){
 if(mode!=='walking'||sitting||overhead)return;
 clearInput();edgeTurn=0;
 px=pz=look=yaw=tilt=pitch=velocity=altitude=stride=pace=0;
 verseAnchor=null;pickable.length=0;seatUI();
 $('#home').blur?.();sendState();
 notice('Welcome back to the garden ♡');
}
$('#home').onclick=returnToGarden;
$('#lookbook').onchange=e=>{
 outfit=Number(e.target.value);e.target.blur?.();
 if(sitting&&!overhead){third=true;look=Math.PI-.32;pitch=0;seatUI()}
 sendState();
};
$('#wish').onclick=()=>{
 if(!sitting||overhead||paused)return;
 $('#wish').blur?.();
 if(clock-wishStart<8)return;
 wishStart=clock;third=false;look=0;pitch=.06;seatUI();
 sendState();transmit({event:'wish'});
};
$('#sit').onclick=toggleSeat;
$('#aerial').onclick=toggleAerial;
$('#third').onclick=()=>{if(sitting&&!paused){third=!third;overhead=false;look=pitch=0;seatUI()}};
$('#dayChoice').onchange=e=>{
 e.target.blur?.();
 phaseOffset=e.target.value==='auto'?0:Number(e.target.value)-solarClock/120;
 if(e.target.value!=='auto')phaseOffset=((phaseOffset%1)+1)%1;
};
$('#movie').onclick=()=>start('film');
$('#mode').onclick=()=>{
 if(mode==='walking')start('film');
 else{elapsed=clock=19.5;paused=false;$('#pause').textContent='Pause';syncMusic()}
};
$('#pause').onclick=()=>{
 if(quiet)setQuiet(false);
 paused=!paused;clearInput();
 if(paused)unlockMouse();
 else if(mode==='walking'&&matchMedia('(any-pointer:fine)').matches)lockMouse();
 $('#pause').textContent=paused?'Resume':'Pause';syncMusic();
};
window.addEventListener('keydown',e=>{
 if(player.open||roomPanel.open||$('#gardenMenu').open||$('#invitation').open)return;
 if(orbiting){if(e.code==='Escape'||e.code==='KeyY')orbit(false);return}
 if(overhead&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
  if(!e.repeat&&(e.key==='Escape'||e.code==='Escape'||e.code==='KeyV')){e.preventDefault?.();toggleAerial();return}
  if(e.code!=='KeyB')return;
 }
 if(e.code==='KeyK'&&duo.kind){leavePose();return}
 if(e.code==='KeyT'&&!e.ctrlKey&&!e.metaKey){showRoom();return}
 if(e.code==='Space'&&e.target?.tagName==='BUTTON'&&mode==='film'&&ended)return;
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.target?.tagName==='SELECT'&&e.code.startsWith('Arrow'))return;
 if(mode==='walking'&&festivalKey(e.code))return;
 if(e.code==='KeyG'&&mode==='walking'){returnToGarden();return}
 if(e.code==='KeyH'&&mode==='walking'){setQuiet(!quiet);return}
 if(e.code==='KeyB'&&mode==='walking'&&!weatherChoice.disabled){
  const options=Array.from(weatherChoice.options,o=>o.value);
  weatherChoice.value=options[(options.indexOf(climate.mode)+1)%options.length];
  weatherChoice.onchange();notice(weatherChoice.value);return
 }
 if(e.code==='KeyL'){
  const positions=['sky','side','alternate'],menu=$('#placement');
  menu.value=positions[(positions.indexOf(menu.value)+1)%positions.length];menu.onchange();return
 }
 if(sitting&&e.code.startsWith('Arrow')){keys.add(e.code);e.preventDefault?.();return}
 if(e.code==='KeyE'){toggleSeat();return}
 if(e.code==='KeyC'&&sitting){$('#third').click();return}
 if(e.code==='KeyV'&&sitting){toggleAerial();return}
 if(sitting&&e.code!=='KeyP'&&e.code!=='KeyM'&&e.code!=='KeyR')return;
 if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){
   if(mode!=='walking')return;
 }
 if(mode==='walking'&&['Digit1','Digit2','Numpad1','Numpad2'].includes(e.code))selectSlot(Number(e.code.slice(-1)));
 keys.add(e.code);
 if(e.code==='Space'&&mode==='walking'){e.preventDefault();jump()}
 if((e.code==='KeyP'||(mode==='film'&&e.code==='Space'))&&!$('#pause').hidden){e.preventDefault();$('#pause').click()}
 if(e.code==='Escape' && aiming()){unlockMouse();notice('Click the meadow to resume mouse-look')}
 if(e.code==='KeyR')start('film');
 if(e.code==='KeyM')$('#music').click();
});
window.addEventListener('keyup',e=>keys.delete(e.code));
let sprinting=false;
const stick=$('#stick');
let finger;
function releaseStick(){finger=null;sprinting=false;dx=dz=0;stick.classList.remove('running');stick.firstChild.style.transform='none'}
function clearInput(){keys.clear();drag=null;releaseStick()}
window.addEventListener('blur',()=>{clearInput();unlockMouse()});
document.addEventListener('visibilitychange',()=>{if(soundscape){if(document.hidden)soundscape.ac.suspend();else soundscape.ac.resume()}clearInput();if(mode!=='menu')syncMusic()});
stick.onpointerdown=e=>{
 if(paused||finger!=null)return;
 finger=e.pointerId;stick.setPointerCapture(finger);stick.onpointermove(e);
};
stick.onpointermove=e=>{
 if(finger!==e.pointerId)return;
 const box=stick.getBoundingClientRect(),a=e.clientX-box.left-box.width/2,b=e.clientY-box.top-box.height/2;
 const distance=Math.hypot(a,b);
 sprinting=distance>box.width*.57;stick.classList.toggle('running',sprinting);
 const r=Math.max(box.width*.34,distance);dx=a/r;dz=-b/r;
 stick.firstChild.style.transform='translate('+dx*box.width*.32+'px,'+(-dz*box.width*.32)+'px)';
};
stick.onpointercancel=stick.onlostpointercapture=stick.onpointerup=e=>{if(e.pointerId===finger)releaseStick()};
// Native relative motion is preferred. Embedded browsers can deny pointer lock.
let mouseMode='off',edgeTurn=0,requestNumber=0;
function aiming(){return mouseMode!=='off'}
function setMouseMode(value){
 mouseMode=value;
 edgeTurn=0;
 document.body.classList.toggle('aiming',aiming());
}
function unlockMouse(){
 requestNumber++;
 setMouseMode('off');
 if(document.pointerLockElement===field)document.exitPointerLock();
}
function fallbackMouse(){
 if(mouseMode!=='pending'||document.pointerLockElement===field)return;
 setMouseMode('edge');
 notice('Move to either edge to keep turning · Esc for menu');
}
function lockMouse(seatLook=false){
 if(mode!=='walking'||(sitting&&!seatLook)||overhead||paused||aiming()||roomPanel.open)return;
 const request=++requestNumber;
 setMouseMode('pending');
 if(!field.requestPointerLock)return fallbackMouse();
 try{
  const result=field.requestPointerLock();
  result?.catch(()=>{if(request===requestNumber)fallbackMouse()});
  setTimeout(()=>{if(request===requestNumber)fallbackMouse()},1200);
 }catch{fallbackMouse()}
}
function turn(x,y){
 look+=x;
 pitch=Math.max(-.47,Math.min(.58,pitch-y));
}
document.addEventListener('pointerlockerror',fallbackMouse);
document.addEventListener('pointerlockchange',()=>{
 if(document.pointerLockElement===field){
  if(!aiming()||paused||overhead||mode!=='walking')unlockMouse();
  else setMouseMode('locked');
 }else if(mouseMode==='locked'){
  setMouseMode('off');
  clearInput();
  notice('Click the meadow to resume mouse-look');
 }
});
document.addEventListener('mousemove',e=>{
 if(mode!=='walking'||paused||!aiming())return;
 if(document.pointerLockElement===field){
  turn(e.movementX*.00235,e.movementY*.0021);
 }else if(e.target===field){
  turn(e.movementX*.00235,e.movementY*.0021);
  const band=Math.min(42,width*.07);
  const distance=Math.min(e.clientX,width-1-e.clientX);
  edgeTurn=distance<band?(e.clientX<width/2?-1:1)*3.5*smooth(1-distance/band):0;
 }
});
document.addEventListener('mouseleave',()=>{edgeTurn=0});
field.onpointerdown=e=>{
 if(orbiting){orbit(false);return}
 if(overhead){if(e.pointerType==='touch'||e.pointerType==='pen')toggleAerial();return}
 if(quiet){setQuiet(false);unlockMouse();return}
 if(mode!=='walking'||paused||drag)return;
 if(e.pointerType==='mouse'&&activeMoment('flutter')&&!aiming()){
  tapButterfly(e.clientX,e.clientY);return;
 }
 if(sitting){
  if(overhead)return;
  if(e.pointerType==='mouse'){if(!aiming())lockMouse(true);return}
  field.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false};return
 }
 if(closeToSeat()&&e.pointerType==='mouse'&&e.button===0&&aiming()&&Math.cos(look-Math.atan2(-px,6-pz))>.77&&!targetFlower(width/2,height/2)){toggleSeat();return}
 if(e.pointerType==='mouse'){
  if(e.button!==0)return;
  if(!aiming()){lockMouse();return}
  pickFlower(width/2,height/2,6);
  return;
 }
 field.setPointerCapture(e.pointerId);drag={id:e.pointerId,x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,moved:false};
};
field.onpointermove=e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<9)return;
 drag.moved=true;
 turn((e.clientX-drag.x)*3/Math.min(width,900),(e.clientY-drag.y)/height);
 drag.x=e.clientX;drag.y=e.clientY;
};
field.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return;
 if(!drag.moved&&Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<9){
  if(sitting)tapButterfly(e.clientX,e.clientY);else pickFlower(e.clientX,e.clientY,15);
 }
 drag=null;
};
field.onlostpointercapture=field.onpointercancel=e=>{if(drag?.id===e.pointerId)drag=null};

start('film');
