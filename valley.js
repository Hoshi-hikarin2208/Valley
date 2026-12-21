// Sky sprites are painted once at high resolution, then occluded by the 3D terrain.
const festivalLamp=document.createElement('canvas');
festivalLamp.width=festivalLamp.height=192;
{
 const c=festivalLamp.getContext('2d');
 c.translate(96,96);
 const halo=c.createRadialGradient(0,0,5,0,0,96);
 halo.addColorStop(0,'#ffdd86c2');halo.addColorStop(.34,'#ff95234a');halo.addColorStop(1,'#ff763100');
 c.fillStyle=halo;c.fillRect(-96,-96,192,192);
 const paper=c.createLinearGradient(0,-36,0,33);
 for(const [u,col] of [[0,'#ffa54d'],[.31,'#ff6530'],[.78,'#ffbc46'],[1,'#fffee4']])paper.addColorStop(u,col);
 c.fillStyle=paper;c.beginPath();c.moveTo(-17,-34);c.quadraticCurveTo(-30,-27,-17,27);
 c.lineTo(17,27);c.quadraticCurveTo(30,-27,17,-34);c.closePath();c.fill();
 c.fillStyle='#ffeea9';c.fillRect(-17,22,34,3);
 c.fillStyle='#993f21';c.fillRect(-17,26,34,3);c.fillRect(-16,-34,32,2);
 c.fillStyle='#fffbd1';c.beginPath();c.ellipse(0,19,6,9,0,0,6.29);c.fill();
}
function skyLanterns(c,w,h,path){
 const permanent=climate.mode==='lantern',age=ageOf('lanterns');
 const time=following()?pair.target.worldTime:clock;
 c.save();
 for(let j=0;j<(lightMode?36:64);j++){
  const continuous=permanent&&(!activeMoment('lanterns')||j%2===0);
  const f=continuous?((reduced?0:time*.026)+j*.618034)%1:(age-j*.139)/25;
  if(f<=0||f>=1)continue;
  const a=j*2.39996-path.yaw+.064*sin(j+f*6);
  const depth=cos(a);
  if(depth<.17)continue;
  const x=w/2+.89*h*sin(a)/depth;
  if(x<-.12*h||x>w+.12*h)continue;
  const p=reduced?.27+.46*(j*.457%1):f;
  const y=h*(path.horizon-(.025+p*(.43+.09*sin(j)))/depth);
  const size=h*(.052+.074*(j*.771%1))*(1-.54*p)/depth;
  if(y<-size)continue;
  c.save();c.translate(x,y);c.rotate(.13*sin(p*12+j));
  c.globalAlpha=smooth(f*8)*smooth((1-f)*5)*(.86+.1*sin(p*43+j));
  c.drawImage(festivalLamp,-size*.5,-size*.5,size,size);c.restore();
 }
 c.restore();
}
const mapleLeaf=new Path2D('M0 1 L-.08 .4 -1 .17 -.63 -.12 -.81 -.57 -.26 -.42 0 -1 .27 -.42 .85 -.65 .66 -.13 1 .21 .06 .4 Z');
function valleyLight(path,time){
 const c=ctx,w=width,h=height,m=climate.mode,t=reduced?0:time;
 c.save();c.globalCompositeOperation='source-over';
 if($('#cinema').checked&&!savePower){
  const rim=c.createRadialGradient(w*.5,h*.45,h*.12,w*.5,h*.45,Math.hypot(w,h)*.57);
  rim.addColorStop(0,'#43183300');rim.addColorStop(.64,'#43183308');rim.addColorStop(1,'#1b102d52');
  c.globalAlpha=1;c.fillStyle=rim;c.fillRect(0,0,w,h);
 }
 if(m==='lilac'||m==='maple'||m==='frost'){
  const mist=c.createLinearGradient(0,0,0,h);
  mist.addColorStop(0,m==='maple'?'#ff7d3745':m==='frost'?'#81caff3b':'#b454f25e');
  mist.addColorStop(.7,'#ffbbd400');c.globalAlpha=1;c.fillStyle=mist;c.fillRect(0,0,w,h);
 }
 if(m==='rays'||($('#cinema').checked&&!savePower&&night<.15&&climate.fx[0]<.4)){
  const a=airState[3]*2*Math.PI;
  const heading=(-Math.min(.31,w/h*.245)*sin(a)+.026*sin(.072*airState[0]))/.89-path.yaw;
  const x=cos(heading)>0?w*.5+.89*h*Math.tan(heading):-2*h;
  const y=h*(path.horizon-.141-.163*cos(a)-.014*sin(.087*airState[0]));
  const alpha=m==='rays'?.21:.075;
  c.globalCompositeOperation='lighter';
  if(x>-h&&x<w+h){
   const gradient=c.createLinearGradient(x,y,x+.3*h,y+.79*h);
   gradient.addColorStop(0,'#ffdd98');gradient.addColorStop(1,'#ffa36200');c.fillStyle=gradient;
   for(let i=0;i<7;i++){
    const off=(.17*i-.19+.065*sin(i*4+t*.19))*h;
    c.globalAlpha=alpha*(.54+.31*sin(i*7+t*.4));
    c.beginPath();c.moveTo(x,y);c.lineTo(x+off,y+h);c.lineTo(x+off+h*(.06+.055*sin(i)),y+h);c.fill();
   }
  }
 }
 if(m==='drizzle'){
  c.globalCompositeOperation='screen';c.globalAlpha=.23;
  const r=h*.59;c.lineWidth=h*.006;
  for(let i=0;i<6;i++){
   c.strokeStyle=['#fd716a','#ffb86b','#ffde72','#79dca1','#6ab8ef','#d38ffe'][i];
   c.beginPath();c.arc(w*.59,h*(path.horizon+.29),r-h*.006*i,Math.PI,2*Math.PI);c.stroke();
  }
 }
 if(['maple','stars','gold','frost','lilac'].includes(m)){
  const autumn=m==='maple',sky=m==='stars';
  c.globalCompositeOperation=autumn?'source-over':'lighter';
  for(let i=0;i<(lightMode?40:88);i++){
   const d=.35+i*.771%1,f=(i*.618034+t*d*(autumn?.091:sky?0:.026))%1;
   const x=w*((i*.41421+.016*t*d+.06*sin(i+t*.49)+1)%1);
   const y=h*(sky?f*Math.max(.06,path.horizon):autumn?f:1-f);
   c.save();c.translate(x,y);
   c.globalAlpha=(.65+.28*sin(t*2.1+i))*smooth(f*12)*smooth((1-f)*12);
   if(autumn){
    c.rotate(i+t*d);c.scale(9*d,10*d);c.fillStyle=['#e67429','#f5ae37','#c94331'][i%3];c.fill(mapleLeaf);
   }else if(m==='gold'){light(0,0,7*d,c.globalAlpha)}
   else{
    c.fillStyle=m==='lilac'?'#f5b1ff':'#bce5ff';
    c.rotate(.24*t+i);c.fillRect(-.6,-4*d,1.2,8*d);c.fillRect(-3*d,-.6,6*d,1.2);
   }
   c.restore();
  }
 }
 c.restore();
}
// Adjust only the 3D drawing buffer. Keep the HUD and pointer coordinates at CSS scale.
let pixelFactor=1,frameSum=0,frameCount=0;
function adjustResolution(ms){
 if($('#quality').value!=='auto'||paused||ms<=0||ms>240)return;
 frameSum+=ms;if(++frameCount<72)return;
 const mean=frameSum/frameCount;frameCount=frameSum=0;
 const old=pixelFactor;
 if(mean>(lightMode?46:28))pixelFactor=Math.max(.62,pixelFactor-.12);
 else if(mean<(lightMode?35:19))pixelFactor=Math.min(1,pixelFactor+.06);
 if(old!==pixelFactor){
  const scale=Math.min(devicePixelRatio,lightMode?1.25:2,Math.sqrt((lightMode?450000:2073600)/(width*height)))*pixelFactor;
  field.width=width*scale;field.height=height*scale;
 }
}

// A personal camera track. It leaves player positions and the partner's view untouched.
let orbiting=false,orbitStart=0;
function orbit(on){
 if(menuPanel.open)menuPanel.close();
 unlockMouse();clearInput();orbiting=on;orbitStart=clock;
 setQuiet(on);document.body.classList.toggle('orbit',on);verseAnchor=null;
}
$('#orbit').onclick=()=>{if(!paused&&!overhead)orbit(true)};
function framePortrait(path){
 const t=reduced?0:clock-orbitStart;
 const center=duo.kind==='hands'?leaderPose():null;
 const x=sitting?0:center?center.x+.43*cos(center.yaw):px;
 const z=sitting?6:center?center.z-.43*sin(center.yaw):pz;
 const a=(sitting?0:duo.kind?leaderPose().yaw:look)+Math.PI+.16+t*.126;
 let r=(width<height?4.8:3.96)+.44*sin(t*.33);
 // Pull the camera forward if the orbit would cross a trunk.
 for(const [u,v,H] of trunks){
  const side=(u-x)*cos(a)-(v-z)*sin(a),d=(x-u)*sin(a)+(z-v)*cos(a);
  if(d>0&&d<r+.55&&Math.abs(side)<.32+.045*H)r=Math.max(2.56,Math.min(r,d-.52));
 }
 const X=x-r*sin(a),Z=z-r*cos(a);
 const eye=1.42+.29*cos(t*.27),focus=sitting?.9:1.04;
 path.yaw=a;path.z=Z;path.side=X-.54*sin(.48*Z);path.bank=.007*sin(t*.21);
 path.height=ground(x,z)+eye-ground(X,Z);
 path.horizon=.56-.89*(eye-focus)/r;
}
