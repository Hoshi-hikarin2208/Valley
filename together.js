// Optional two-person session. The solo game has no network dependency.
const pair={host:false,peer:null,link:null,remote:null,target:null,room:'',generation:0,last:0,phase:0};
const roomPanel=$('#roomPanel');
const inviteCode=()=>new URLSearchParams(location.hash?.slice(1)||'').get('garden')||'';
const validRoom=s=>/^[a-f0-9]{24}$/i.test(s);
const seatX=()=>pair.remote?(pair.host?-.43:.43):0;
function panelStatus(msg){$('#roomStatus').textContent=msg}
function updateRoom(){
 const ready=!!pair.remote,busy=!!pair.peer;
 $('#hostRoom').hidden=$('#joinRow').hidden=busy;
 $('#leaveRoom').hidden=!busy;
 $('#shareRow').hidden=!pair.host||!pair.room;
 $('#meet').hidden=!ready;$('#give').hidden=!ready;
 $('#together').textContent=ready?'♡ Together':busy?'♡ Waiting':'♡ Invite';
 $('#compass').hidden=!ready;
 if(!ready){$('#dayChoice').disabled=false;leavePose(false)}
 if(sitting)px=seatX();
}
function closeRoom(message='You are playing solo.'){
 pair.generation++;clearTimeout(pair.timeout);
 const old=pair.peer;
 pair.peer=pair.link=pair.remote=pair.target=null;
 pair.host=false;pair.room='';pair.phase=0;
 old?.destroy();resetDuet();
 updateRoom();panelStatus(message);
}
function showRoom(){
 if(player.open)return;
 unlockMouse();clearInput();
 if(!roomPanel.open)roomPanel.showModal();
}
$('#together').onclick=showRoom;
$('#closeRoom').onclick=()=>roomPanel.close();
$('#leaveRoom').onclick=()=>closeRoom();
$('#copyRoom').onclick=async()=>{
 const input=$('#inviteLink');
 try{await navigator.clipboard.writeText(input.value);panelStatus('Link copied. Send it to your partner and keep this tab open.')}
 catch{input.focus();input.select();panelStatus('Copy the selected invitation link.')}
};
function loadPeer(){
 if(window.Peer||window.peerjs?.Peer)return Promise.resolve();
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script');
  script.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';
  script.onload=resolve;script.onerror=reject;document.head.append(script);
 });
}
function transmit(data){
 if(!pair.link?.open)return false;
 try{pair.link.send(data);return true}catch{return false}
}
function sendState(){
 if(!pair.link?.open)return;
 transmit({event:'pose',moments:pair.host&&mode==='walking'?momentState():null,style:typeof myLook==='function'?myLook():Number(!pair.host),x:px,z:pz,yaw:look%(2*Math.PI),jump:altitude,sit:sitting,walking:mode==='walking',
  bloom:held&&slot===1?held.color:null,reach:typeof pluckStart==='number'?Math.sin(Math.PI*Math.min(1,Math.max(0,(clock-pluckStart)/.68))):0,
  ...jumpMotion(),stride,pace,runMix,travelX,travelZ,wave:waveAmount(),worldTime:clock,weather:typeof climate==="undefined"?"clear":climate.mode,phase:pair.phase,lantern:slot===2});
}
function receive(data){
 if(!data||typeof data!=='object')return;
 if(['score','privateSong','beat','sound'].includes(data.event)){receiveMusic(data);return}
 if(data.event==='resetField'&&!pair.host){harvested.clear();return}
 if(data.event==='picked'&&Array.isArray(data.keys)){
  for(const key of data.keys.slice(0,300))if(typeof key==='string'&&/^-?[0-9]{1,7},-?[0-9]{1,7}$/.test(key))harvested.add(key);
  return;
 }
 if(data.event==='lanterns'&&!pair.host&&Number.isFinite(data.age)&&data.age>=0&&data.age<29){wishStart=clock-data.age;return}
 if(data.event==='caught'&&pair.host&&pair.remote?.walking){catchOne(data.id);return}
 if(data.event==='moment'&&pair.host&&pair.target?.walking&&typeof data.key==='string'){beginMoment(data.key,true,data.id,data.site);return}
 if(data.event==='duet'){duetMessage(data);return}
 if(data.event==='wish'){
  if(mode==='walking'&&pair.remote?.sit&&clock-wishStart>=8){
   wishStart=clock;notice('Someone made a wish with you ♡');
  }
  return;
 }
 if(data.event==='gift'){
  if(!Number.isInteger(data.type)||!flowerNames[data.type]||!Array.isArray(data.color)||data.color.length!==3||
   !data.color.every(n=>Number.isFinite(n)&&n>=0&&n<=1)||mode!=='walking')return;
  held={type:data.type,color:data.color,at:clock};updateFlowerIcon();selectSlot(1);
  lovePulse=clock;notice('A '+flowerNames[data.type].toLowerCase()+' for you ♡');return;
 }
 if(data.event!=='pose'||![data.x,data.z,data.yaw,data.jump,data.stride,data.pace,data.phase].every(Number.isFinite)||
  Math.max(Math.abs(data.x),Math.abs(data.z))>100000||Math.abs(data.yaw)>7||data.phase<0||data.phase>1)return;
 const unit=n=>Number.isFinite(n)?Math.max(-1,Math.min(1,n)):0;
 const pose={vertical:unit(data.vertical),impact:Math.max(0,unit(data.impact)),runMix:Math.max(0,unit(data.runMix)),travelX:unit(data.travelX),travelZ:unit(data.travelZ??1),style:Number.isInteger(data.style)&&data.style>=0&&data.style<4?data.style:Number(pair.host),x:data.x,z:data.z,yaw:data.yaw,jump:Math.max(0,Math.min(1,data.jump)),
  sit:data.sit===true,walking:data.walking===true,stride:data.stride,pace:Math.max(0,Math.min(1,data.pace)),
  bloom:Array.isArray(data.bloom)&&data.bloom.length===3&&data.bloom.every(n=>Number.isFinite(n)&&n>=0&&n<=1)?data.bloom:null,
  reach:Number.isFinite(data.reach)?Math.min(1,Math.max(0,data.reach)):0,
  wave:Number.isFinite(data.wave)?Math.min(1,Math.max(0,data.wave)):0,received:performance.now(),worldTime:Number.isFinite(data.worldTime)?data.worldTime:0,phase:data.phase,weather:Object.hasOwn(weatherModes,data.weather)?data.weather:'clear',lantern:data.lantern===true};
 const first=!pair.remote;
 if(first||pose.sit!==pair.remote.sit||Math.hypot(pose.x-pair.remote.x,pose.z-pair.remote.z)>4)pair.remote={...pose};
 pair.target=pose;
 if(!pose.walking&&duo.kind)leavePose(false);
 if(first){
  resetDuet();
  if(!pair.host){
   song.pause();enabled=false;external=false;
   if(pose.walking&&mode!=='walking'){roomPanel.close();start('walking')}
  }
  sendState();syncField();broadcastMusic();updateRoom();panelStatus('Connected. Choose Meet at the bench to find each other.');
  notice('Your partner is here ♡');
 }
 syncMoments(data.moments);
}
function connectChannel(link,gen){
 if(!link||pair.link){link?.close();return}
 pair.link=link;
 const active=()=>gen===pair.generation&&pair.link===link;
 link.on('open',()=>{
  if(!active())return;
  clearTimeout(pair.timeout);sendState();
  pair.timeout=setTimeout(()=>{if(active()&&!pair.remote)closeRoom('No reply. Try a fresh invitation.')},12000);
 });
 link.on('data',data=>{if(active())receive(data)});
 const lost=()=>{
  if(!active())return;
  clearTimeout(pair.timeout);pair.link=pair.remote=pair.target=null;
  notice('Your partner left the garden.');
  if(pair.host){shareFiles.checked=false;resetDuet();updateRoom();panelStatus('Waiting for your partner to reconnect.')}
  else closeRoom('Disconnected. Try Join again while the host is online.');
 };
 link.on('close',lost);link.on('error',lost);
}
async function enterRoom(host){
 let code=$('#joinCode').value.trim();
 if(!host){
  if(code.includes('#'))code=new URLSearchParams(code.split('#')[1]).get('garden')||'';
  if(!validRoom(code)){panelStatus('Paste the full invite link or room code.');return}
 }else code=Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
 closeRoom('Connecting…');const gen=pair.generation;
 const fail=msg=>{if(gen===pair.generation)closeRoom(msg)};
 pair.timeout=setTimeout(()=>fail('Connection timed out. Check both tabs and try again on another network.'),25000);
 try{
  await loadPeer();if(gen!==pair.generation)return;
  const PeerClient=window.Peer||window.peerjs.Peer;
  const id='everbloom-'+code.toLowerCase();
  const peer=host?new PeerClient(id,{secure:true}):new PeerClient({secure:true});
  pair.peer=peer;pair.host=host;resetDuet();updateRoom();
  peer.on('open',()=>{
   if(gen!==pair.generation)return;
   if(host){
    clearTimeout(pair.timeout);pair.room=code;
    $('#inviteLink').value=location.href.split('#')[0]+'#garden='+code;
    panelStatus('Send this invitation to one person. Keep the garden open.');
    updateRoom();
   }else if(!pair.link)connectChannel(peer.connect(id,{reliable:true,serialization:'json'}),gen);
  });
  peer.on('connection',link=>{
   if(host&&gen===pair.generation&&!pair.link)connectChannel(link,gen);
   else link.on('open',()=>link.close());
  });
  peer.on('disconnected',()=>{
   if(peer===pair.peer&&!peer.destroyed){
    try{peer.reconnect()}catch{if(!pair.remote)fail('Please create a new invitation.')}
   }
  });
  peer.on('error',e=>{
   if(gen!==pair.generation||pair.remote)return;
   fail(e.type==='peer-unavailable'?'Host not found. Ask them to open their garden and share a new link.':'Connection failed. Try again or switch networks.');
  });
 }catch{fail('Online mode could not load. Check internet access and try again.')}
}
$('#hostRoom').onclick=()=>enterRoom(true);
$('#joinRoom').onclick=()=>{weatherSound();enterRoom(false)};
$('#meet').onclick=()=>{
 if(duo.kind)leavePose();
 if(!pair.remote)return;
 if(mode!=='walking')$('#walk').click();
 if(paused)$('#pause').click();
 unlockMouse();clearInput();roomPanel.close();
 if(!sitting){px=seatX();pz=4.95;toggleSeat()}
 sendState();notice('Waiting on the hill ♡');
};
let lovePulse=-20;
$('#give').onclick=()=>{
 if(!held||mode!=='walking'){panelStatus('Pick a flower first, then choose Give flower.');return}
 if(!pair.remote?.walking){panelStatus('Wait for your partner to enter the meadow.');return}
 if(transmit({event:'gift',type:held.type,color:held.color})){
  held=null;updateFlowerIcon();lovePulse=clock;roomPanel.close();notice('Flower sent ♡');
 }
};
function updatePair(dt,phase){
 pair.phase=phase;
 if(!pair.remote)return phase;
 const p=pair.remote,q=pair.target,k=1-Math.exp(-dt*14);
 for(const key of ['x','z','jump','pace','reach','stride','wave','vertical','impact','runMix','travelX','travelZ'])p[key]+=(q[key]-p[key])*k;
 p.yaw+=Math.atan2(Math.sin(q.yaw-p.yaw),Math.cos(q.yaw-p.yaw))*k;
 if(!pair.host&&q.walking&&!p.walking&&mode!=='walking'){roomPanel.close();start('walking');followBeat()}
 p.style=q.style;p.sit=q.sit;p.walking=q.walking;p.lantern=q.lantern;p.bloom=q.bloom;
 const distance=Math.hypot(px-p.x,pz-p.z);
 const bearing=Math.atan2(p.x-px,p.z-pz)-yaw;
 const arrow=['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(bearing*4/Math.PI)%8+8)%8];
 const label=!p.walking?'♡ Watching the film':sitting&&p.sit?'♡ Side by side':arrow+'  '+distance.toFixed(1)+' m · Together';
 if($('#compass').textContent!==label)$('#compass').textContent=label;
 $('#dayChoice').disabled=!pair.host&&p.walking;
 return !pair.host&&p.walking?q.phase:phase;
}
function startTogether(){
 const code=inviteCode();
 if(validRoom(code)){$('#joinCode').value=code;showRoom();panelStatus('Someone saved you a seat. Choose Join to enter their garden.')}
 setInterval(sendState,100);
}

$('#compass').onclick=showRoom;

// Project lantern blooms in world space, then trace a shared constellation.
function drawRomance(path,t,night,phase){
 const f=.89*height,x=path.side+.54*sin(.48*path.z),y=ground(x,path.z)+path.height;
 const ca=cos(path.yaw),sa=sin(path.yaw);
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const [X,Z] of lampPosts){
  const a=X-Math.sign(X)*.46-x,b=Z-path.z,d=a*sa+b*ca;
  if(d<.6||d>18)continue;
  const u=width/2+f*(a*ca-b*sa)/d,v=height*path.horizon+f*(y-ground(X,Z)-1.98)/d;
  const pulse=.91+.078*sin(4.1*t+Z)+.061*sin(8.3*t+2*Z)+.048*sin(12.1*t+sin(t*3)+Z);
  const intensity=(.14+.48*night+.18*dusk)*pulse;
  const radius=f/d;
  light(u,v,radius*(.71+.24*pulse),intensity);
  light(u,v,.31*radius,intensity*.86);
  for(let j=0;j<5;j++){
   const rise=(j*.2+t*.29+Z+12)%1;
   light(u+.12*radius*sin(5*j+t*1.56),v-radius*(.14+rise*.68),Math.min(9,.026*radius),intensity*Math.sin(Math.PI*rise));
  }
 }
 if(!reduced){
  ctx.save();ctx.globalCompositeOperation='source-over';
  ctx.fillStyle=night>.6?'#e4bcff':'#ffb3bf';
  for(let i=0;i<55;i++){
   const X=12*((i*.618+t*.036)%1)-6+.42*sin(t+i),Z=2+10*((i*.419)%1);
   const Y=4.1*(1-(i*.51+t*.093)%1)+.25*sin(t*2+i);
   const d=(X-x)*sa+(Z-path.z)*ca;
   if(d<1||Y<ground(X,Z)+.15)continue;
   const k=f/d;
   ctx.save();ctx.translate(width/2+k*((X-x)*ca-(Z-path.z)*sa),height*path.horizon+k*(y-Y));
   ctx.rotate(t*1.5+i);ctx.globalAlpha=.63*smooth(d-1);
   ctx.beginPath();ctx.ellipse(0,0,k*.022,k*(.003+.01*Math.abs(sin(t*3+i))),0,0,Math.PI*2);ctx.fill();ctx.restore();
  }
  ctx.restore();
 }
 if(night>.3){
  const k=(t%13)/1.8;
  if(k<1){
   const u=width*(.25+.44*k),v=height*(.03+.17*k);
   for(let i=0;i<32;i++)light(u-i*width*.003,v-i*height*.00116,4,night*(1-i/32)*sin(Math.PI*k));
  }
 }
 const close=sitting&&pair.remote?.sit,age=clock-lovePulse;
 if(!overhead&&(close||(age>=0&&age<3))){
  const s=Math.min(width,height)*.058*(1+.035*sin(2*t)),h=height*(close?.112:.37-age*.065);
  ctx.strokeStyle='#ffe4db';ctx.lineWidth=1;ctx.beginPath();
  for(let i=0;i<=32;i++){
   const a=Math.PI*i/16,u=width/2+s*sin(a)**3,v=h-s*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16;
   ctx.lineTo(u,v);
   if(!(i%2))light(u,v,8+2*sin(i+t*3),close?.94:1-age/3,true);
  }
  ctx.globalAlpha=close?.55:.7*(1-age/3);ctx.stroke();
 }
 ctx.restore();
}
