// Timed performances use the host's clock. A new guest receives their current ages.
const menuPanel=$('#gardenMenu');
const lengths={show:23,lanterns:34,dance:12,twirl:2.4,flutter:8};
const since={show:-50,lanterns:-50,dance:-50,twirl:-50,flutter:-50};
const glints=[],butterflies=[],caught=new Set(),popped=new Set();
function newMoment(key){
 if(key==='show')popped.clear();
 if(key==='flutter'){
  caught.clear();butterflies.length=0;
  notice('Catch three butterflies to light up the sky');
 }
}
function catchOne(id){
 if(!activeMoment('flutter')||!Number.isInteger(id)||id<0||id>=12||caught.has(id))return;
 caught.add(id);
 if(caught.size<=3)notice(caught.size===3?'Three wishes for the sky ♡':caught.size+' of 3 butterflies');
 if(caught.size===3&&!following())beginMoment('show',false,-1);
}
function tapButterfly(x,y){
 if(!activeMoment('flutter')||paused)return false;
 let best=null,dist=35;
 for(const item of butterflies){
  const d=Math.hypot(item.x-x,item.y-y);
  if(d<dist&&!caught.has(item.id)){best=item;dist=d}
 }
 if(!best)return false;
 scatter(best.x,best.y);
 if(following())transmit({event:'caught',id:best.id});
 else catchOne(best.id);
 return true;
}
function launchSound(i,seconds){
 const id=-1-i;
 if(popped.has(id))return;
 popped.add(id);
 if(!soundscape||!$('#nature').checked||paused||reduced)return;
 const {ac,buf}=soundscape,start=ac.currentTime;
 const jet=ac.createBufferSource(),band=ac.createBiquadFilter(),gain=ac.createGain();
 jet.buffer=buf;band.type='bandpass';band.Q.value=2.8;
 band.frequency.setValueAtTime(190,start);
 band.frequency.exponentialRampToValueAtTime(1050+90*(i%5),start+seconds*.69);
 band.frequency.exponentialRampToValueAtTime(530,start+seconds);
 gain.gain.setValueAtTime(.001,start);
 gain.gain.exponentialRampToValueAtTime(.15,start+.045);
 gain.gain.exponentialRampToValueAtTime(.056,start+seconds*.73);
 gain.gain.exponentialRampToValueAtTime(.001,start+seconds);
 jet.connect(band);band.connect(gain);gain.connect(ac.destination);
 jet.start(start,0,seconds);jet.onended=()=>{jet.disconnect();band.disconnect();gain.disconnect()};
}
function fireworkSound(i){
 if(popped.has(i))return;
 popped.add(i);
 if(!soundscape||!$('#nature').checked||paused||reduced)return;
 const {ac,buf}=soundscape,now=ac.currentTime;
 const noise=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
 noise.buffer=buf;filter.type='lowpass';
 filter.frequency.setValueAtTime(1400,now);filter.frequency.exponentialRampToValueAtTime(90,now+.18);
 gain.gain.setValueAtTime(.001,now);gain.gain.exponentialRampToValueAtTime(.23,now+.018);
 gain.gain.exponentialRampToValueAtTime(.001,now+.86);
 noise.connect(filter);filter.connect(gain);gain.connect(ac.destination);noise.start(now,i%4,.9);
 // A second, softer reflection from the valley wall and a low pitched thump.
 const echo=ac.createDelay(.4),wet=ac.createGain();
 echo.delayTime.value=.176+.047*(i%4);wet.gain.value=.21;
 gain.connect(echo);echo.connect(wet);wet.connect(ac.destination);
 const bass=ac.createOscillator(),body=ac.createGain();
 bass.frequency.setValueAtTime(124,now);bass.frequency.exponentialRampToValueAtTime(47+i%8,now+.115);
 body.gain.setValueAtTime(.001,now);body.gain.exponentialRampToValueAtTime(.071,now+.012);
 body.gain.exponentialRampToValueAtTime(.001,now+.58);
 bass.connect(body);body.connect(ac.destination);bass.start(now);bass.stop(now+.62);
 // A cloud of short, irregular snaps follows the pressure wave.
 if(!savePower&&(i%3===1||rockets[i]?.finale)){
  const crack=ac.createBufferSource(),high=ac.createBiquadFilter(),level=ac.createGain();
  crack.buffer=buf;high.type='highpass';high.frequency.value=2350;
  level.gain.value=0;
  for(let j=0;j<12;j++){
   const at=now+.83+j*.055+.019*sin(i+3.71*j);
   level.gain.setValueAtTime(.001,at);
   level.gain.linearRampToValueAtTime(.021+.009*cos(j*5+i),at+.002);
   level.gain.exponentialRampToValueAtTime(.001,at+.018);
  }
  crack.connect(high);high.connect(level);level.connect(ac.destination);
  crack.start(now+.8,0,.77);
  crack.onended=()=>{crack.disconnect();high.disconnect();level.disconnect()};
 }
 noise.onended=()=>{gain.disconnect();echo.disconnect();wet.disconnect()};
}
function resetFestival(){
 for(const key in since)since[key]=-50;
 caught.clear();popped.clear();butterflies.length=glints.length=0;landAt=-5;chase=frontView=false;
}
function ageOf(name){return clock-since[name]}
function activeMoment(name){return ageOf(name)>=0&&ageOf(name)<lengths[name]}
function momentState(){
 const result={showId:playingShow};if(activeMoment('show'))result.site=showSite;
 for(const key in since)if(activeMoment(key))result[key]=ageOf(key);
 if(activeMoment('flutter'))result.caught=[...caught];
 return result;
}
function syncMoments(state){
 if(!state||typeof state!=='object'||pair.host)return;
 for(const key in since){
  const n=state[key];
  if(!Number.isFinite(n)||n<0||n>=lengths[key])continue;
  if(key==='show'&&validShow(state.showId)&&(!activeMoment('show')||state.showId!==playingShow)){
   chooseShow(state.showId);stageShow(state.site);
  }
  if(!activeMoment(key))newMoment(key);
  if(!activeMoment(key)||Math.abs(ageOf(key)-n)>.35)since[key]=clock-n;
  if(key==='flutter'&&Array.isArray(state.caught))for(const id of state.caught.slice(0,12))catchOne(id);
 }
}
function beginMoment(key,fromGuest=false,id=sequence.selectedIndex,site=null){
 if(!Object.hasOwn(lengths,key)||mode!=='walking'||paused||activeMoment(key))return;
 if(sitting&&['dance','twirl'].includes(key)&&!fromGuest)return;
 if(following()&&!fromGuest){transmit({event:'moment',key,id,site:key==='show'?siteForCamera():null});return}
 if(key==='show'){chooseShow(id===-1?randomProgramme():id);stageShow(site)}
 newMoment(key);since[key]=clock;
 if(pair.host)sendState();
}
function festivalKey(key){
 const shortcuts={KeyQ:'menu',KeyF:'surprise',KeyJ:'dance',KeyX:'twirl',KeyU:'flutter'};
 if(key==='KeyN'&&!sitting){$('#faceView').click();return true}
 if(key==='KeyC'&&!sitting){$('#view').click();return true}
 if(key==='KeyY'){$('#orbit').click();return true}
 if(!Object.hasOwn(shortcuts,key))return false;
 $('#'+shortcuts[key]).click();return true;
}
function updateActivities(){
 for(const id of ['twirl','dance','view','faceView','home'])$('#'+id).disabled=sitting;
 for(const key in since)$('#'+key).disabled=activeMoment(key)||paused||(sitting&&['twirl','dance'].includes(key));
 $('#randomShow').disabled=$('#show').disabled;
 $('#orbit').disabled=paused;
}
function openGarden(){
 unlockMouse();clearInput();refreshPoses();updateActivities();
 $('#faceView').textContent=frontView?'Leave front view':'Front view';
 $('#view').textContent=chase&&!frontView?'First person':'Chase camera';
 $('#tip').textContent=phone?'Drag to look. Push the stick past its ring to run. Tap flowers to pick them or tap empty space for sparks.':'Q opens this menu. C changes view. N shows your face. F starts fireworks. J dances, X twirls and U releases butterflies.';
 menuPanel.showModal();
}
$('#menu').onclick=openGarden;
$('#closeMenu').onclick=()=>menuPanel.close();
menuPanel.onclick=e=>{if(e.target===menuPanel){
 const b=menuPanel.getBoundingClientRect();
 if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)menuPanel.close();
}};
for(const key in since)$('#'+key).onclick=()=>{if(menuPanel.open)menuPanel.close();beginMoment(key)};
let frontView=false,returnChase=false;
$('#faceView').onclick=()=>{
 if(menuPanel.open)menuPanel.close();
 if(!frontView)returnChase=chase;
 frontView=!frontView;chase=frontView||returnChase;verseAnchor=null;
};
$('#view').onclick=()=>{if(menuPanel.open)menuPanel.close();chase=frontView||!chase;frontView=false;verseAnchor=null};
$('#surprise').onclick=()=>{
 if(activeMoment('show')||paused)return;
 beginMoment('show',false,-1);
};
$('#floatNow').onclick=()=>beginMoment('lanterns');
$('#randomShow').onclick=()=>{menuPanel.close();$('#surprise').click()};
for(const tab of ['sky','pair','lens'])$('#'+tab+'Tab').onclick=()=>{
 for(const name of ['sky','pair','lens']){
  $('#'+name+'Page').hidden=name!==tab;$('#'+name+'Tab').setAttribute('aria-pressed',String(name===tab));
 }
};
$('#replayFilm').onclick=()=>{menuPanel.close();start('film')};
for(const id of ['wide','home','quiet']){
 const button=$('#'+id),action=button.onclick;
 button.onclick=e=>{menuPanel.close();action(e)};
}
$('#quality').onchange=e=>{
 const value=e.target.value;pixelFactor=1;frameCount=frameSum=0;
 savePower=value==='light';lightMode=savePower||value==='auto'&&phone;
 resize();
};
function bodyView(){return mode==='walking'&&!sitting&&(orbiting||duo.kind||chase||activeMoment('dance')||activeMoment('twirl'))}
function poseMotion(){
 const dance=activeMoment('dance')?ageOf('dance'):0;
 const spin=activeMoment('twirl')?ageOf('twirl'):0;
 const intensity=reduced?0:smooth(dance/.6)*smooth((12-dance)/.7);
 const turn=reduced?0:smooth(spin/2.4);
 return {sway:sin(dance*4.2)*intensity,groove:intensity,beat:sin(dance*8.4)*intensity,
 turn:2*Math.PI*turn,spread:sin(Math.PI*turn),breathing:reduced?0:sin(clock*2.45)};
}
// Positive on ascent, negative on descent. The short landing pulse survives
// the switch back to grounded physics and is included in peer snapshots.
function jumpMotion(){
 const age=clock-landAt;
 return {vertical:altitude?velocity/4.7:0,
  impact:age>=0&&age<.34?smooth(age/.078)*(1-smooth((age-.078)/.262)):0};
}
function myPose(){
 return {...jumpMotion(),x:px,z:pz,yaw:look,style:myLook(),stride,pace,runMix,travelX,travelZ,jump:altitude,lantern:slot===2,
 bloom:slot===1&&held?held.color:null,wave:waveAmount(),reach:Math.sin(Math.PI*smooth((clock-pluckStart)/.68))};
}
function walkCamera(path){
 if(!bodyView())return;
 if(frontView&&!duo.kind&&!orbiting){
  const angle=yaw+.21,radius=width<height?3.03:2.65;
  const X=px+radius*sin(angle),Z=pz+radius*cos(angle);
  path.side=X-.54*sin(.48*Z);path.z=Z;path.yaw=angle+Math.PI;
  path.height=ground(px,pz)+1.32+altitude*.55-ground(X,Z);
  path.bank=0;path.horizon=.39+pitch*.34;
  return;
 }
 const radius=width<height?3.9:3.25;
 const X=px-radius*sin(yaw),Z=pz-radius*cos(yaw);
 path.side=X-.54*sin(.48*Z);path.z=Z;
 path.height=ground(px,pz)+1.94+altitude*.4-ground(X,Z);
 path.bank=0;path.horizon=.32+pitch*.48;
}
function scatter(x,y){
 if(reduced)return;
 if(glints.length>=5)glints.shift();
 glints.push({x,y,t:clock});
}
const colorsOfNight=['#ffabc7','#ffe2a4','#adf4ed','#e0baff','#ff926d'];
function nightMix(){
 if(!activeMoment('show'))return 0;
 const age=ageOf('show');
 return smooth(age/1.6)*smooth((23-age)/2.2);
}
function drawFestival(){
 const c=ctx,w=width,h=height;
 if(menuPanel.open)updateActivities();
 c.save();
 $('#showTitle').style.opacity=activeMoment('show')?String(smooth(ageOf('show')/.5)*smooth((3.3-ageOf('show'))/.9)):'0';
 $('#floatNow').classList.toggle('active',activeMoment('lanterns'));
 $('#surprise').classList.toggle('active',activeMoment('show'));
 
 butterflies.length=0;
 if(activeMoment('flutter')){
  const t=ageOf('flutter');
  c.globalCompositeOperation='source-over';
  for(let i=0;i<12;i++){
   if(caught.has(i))continue;
   const p=(t-i*.084)/6.5;if(p<=0||p>=1)continue;
   const s=reduced?.22+.58*(i%4)/4:p,k=(9+7*sin(i*7)**2)*(1.4-s);
   const x=w*(.52+.38*sin(i*31)*smooth(s*2)+.045*cos(s*13+i)),y=h*(.79-.69*s+.07*sin(12*s+i));
   butterflies.push({id:i,x,y});
   c.save();c.translate(x,y);
   c.rotate(.36*sin(i+8*s));c.scale(k*(reduced?.76:.19+.81*Math.abs(sin(t*11+i))),k);
   c.globalAlpha=smooth(p*8)*smooth((1-p)*5);
   for(const sign of [-1,1]){
    c.scale(sign,1);c.fillStyle=colorsOfNight[i%5];c.beginPath();
    c.moveTo(0,0);c.bezierCurveTo(.7,-1.28,1.6,-.91,.76,0);c.bezierCurveTo(1,.7,.16,.93,0,0);c.fill();
    c.fillStyle='#69354c';c.beginPath();c.arc(.73,-.41,.13,0,6.29);c.fill();c.scale(sign,1);
   }
   c.fillRect(-.07,-.37,.14,.84);c.restore();
  }
 }
 for(let i=glints.length-1;i>=0;i--){
  const q=glints[i],f=(clock-q.t)/.94;
  if(f>1){glints.splice(i,1);continue}
  for(let j=0;j<13;j++){
   const a=j*2.4,r=(38+21*sin(j*7))*Math.sqrt(f);
   light(q.x+cos(a)*r,q.y+sin(a)*r-32*f,6*(1-f)+2,.86*(1-f),j%3===0);
  }
 }
 c.restore();
}
