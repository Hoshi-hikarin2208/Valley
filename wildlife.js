// Sky flocks follow bearings. Butterflies occupy small patches of world space.
const wingColors=['#58faff','#ff7ace','#a793ff','#ffbb44','#72ffae','#ff7267'];
function drawWildlife(c,w,h,t,camera,night,x,pass='all'){
 const {sin,cos,PI}=Math;
 const f=.89*h, horizon=camera.horizon*h;
 const ca=cos(camera.yaw),sa=sin(camera.yaw);
 c.save();
 c.globalCompositeOperation='source-over';
 c.translate(w/2,h/2);c.rotate(-camera.bank);c.translate(-w/2,-h/2);
 if(pass!=='near'&&night<.55){
  for(let group=0;group<12;group++){
   const dir=group%2?1:-1;
   // Nearby pairs bank through loops while distant flocks cruise across the horizon.
   const near=group%3===0;
   const loop=t*.72+group*1.56;
   const bearing=group*PI/6+.08+dir*(near?.16*t+.36*sin(loop):t*.105+.11*sin(.49*t+group))-camera.yaw;
   for(let j=0;j<(near?2:5);j++){
    const a=bearing-dir*(near?.16:.068)*Math.ceil(j/2)+.018*sin(t*.94+j)+.012*cos(group+t*.6);
    if(cos(a)<.16)continue;
    const phase=group*2.7+j*1.34;
    const sx=w/2+f*Math.tan(a);
    const elevation=.175+(near?.085*sin(loop*1.8+j*.4):.066*sin(group*4+t*.49))+.025*(j%2?1:-1)*Math.ceil(j/2)+.016*sin(t*1.7+phase);
    const sy=horizon-f*elevation/cos(a);
    if(sx< -40||sx>w+40||sy< -30||sy>h+30)continue;
    const size=h*(near?.039+.014*cos(loop+j*.4):.018+.01*(.5+.5*cos(group*3+j*.35+t*.55)));
    const beat=t*((near?10:14)+1.7*cos(phase))+phase;
    const effort=.48+.52*smooth((cos(t*1.8+phase*.4)+.65)/.78);
    const flap=sin(beat)*effort;
    const wrist=sin(beat-.66)*effort;
    const bank=near?.61*sin(loop+j*.44):.39*sin(t*.84+phase*.3);
    c.save();c.translate(sx,sy-size*.06*flap);c.scale(size*dir,size);
    c.rotate(bank*.52);
    c.globalAlpha=(1-smooth(night/.55))*.91;
    function wing(side){
     const elbow=-.2-.37*flap+side*.28*bank;
     const tip=-.12-1.08*wrist+side*.45*bank;
     const reach=.94-.18*Math.abs(flap);
     c.save();c.scale(side,1);c.fillStyle=side<0?'#594159':'#302238';
     c.beginPath();c.moveTo(-.07,.02);
     c.quadraticCurveTo(.29,elbow-.13,.51,elbow);
     c.quadraticCurveTo(.74,elbow+.45*(tip-elbow),reach,tip);
     c.lineTo(reach-.14,tip+.04);
     c.lineTo(reach-.055,tip+.12);
     c.quadraticCurveTo(.65,tip*.56+elbow*.44+.24,.43,elbow+.23);
     c.lineTo(.06,.12);c.closePath();c.fill();c.restore();
    }
    wing(-1);
    c.fillStyle='#302238';
    c.save();if(near&&cos(loop)<-.62)c.scale(-1,1);c.beginPath();c.moveTo(-.49,.21);c.lineTo(-.27,.025);c.lineTo(-.51,-.08);
    c.quadraticCurveTo(-.21,.005,.12,-.09);
    c.quadraticCurveTo(.29,-.18,.32,-.06);
    c.lineTo(.51,-.018);c.lineTo(.3,.012);
    c.quadraticCurveTo(.1,.18,-.21,.093);c.closePath();c.fill();
    c.restore();wing(1);c.restore();
   }
  }
 }
 if(pass!=='birds'&&night>.22){
  const visible=[];
  const spacing=1.85;
  for(let i=Math.floor(x/spacing)-8;i<=Math.floor(x/spacing)+8;i++)
  for(let j=Math.floor(camera.z/spacing)-8;j<=Math.floor(camera.z/spacing)+8;j++){
   const id=i*47+j*131,phase=id*1.754;
   const orbit=t*(.83+.24*sin(id))+phase;
   // Long loops alternate with brief hovering over a flower.
   const roam=.5+.5*cos(.62*t+phase);
   const X=(i+.5)*spacing+(1.05+roam)*sin(orbit)+.48*cos(orbit*2.2+id);
   const Z=(j+.5)*spacing+(1.1+roam)*cos(orbit)+.55*sin(orbit*2.1+id);
   const Y=ground(X,Z)+1.21+.65*roam+.24*sin(phase*3)+.29*cos(orbit*1.7)+.105*sin(t*4.3+id);
   const depth=(X-x)*sa+(Z-camera.z)*ca;
   if(depth<.6||depth>13)continue;
   const sx=w/2+f*((X-x)*ca-(Z-camera.z)*sa)/depth;
   const sy=horizon+f*(camera.height+ground(x,camera.z)-Y)/depth;
   if(sx< -80||sx>w+80||sy< -80||sy>h+80)continue;
   visible.push({sx,sy,depth,id,phase});
  }
  visible.sort((a,b)=>b.depth-a.depth);
  for(const {sx,sy,depth,id,phase} of visible){
   const size=Math.min(.0486*h,.0804*f/depth);
   const tint=wingColors[Math.abs(id)%wingColors.length];
   const alpha=smooth((night-.22)/.66)*smooth((depth-.6)/.9)*smooth((13-depth)/6);
   c.save();c.translate(sx,sy);const bank=.55*sin(t*1.65+phase)+.22*cos(t*.87+id);
   const beat=t*(15+3*cos(id))+phase+1.6*sin(t*2+phase);
   c.rotate(bank);
   c.scale(size,size);
   const aura=c.createRadialGradient(0,0,0,0,0,2.8);
   aura.addColorStop(0,tint);aura.addColorStop(1,tint+'00');
   c.globalAlpha=alpha*(.22+.09*sin(beat));c.fillStyle=aura;c.fillRect(-3,-3,6,6);
   c.globalAlpha=alpha;
   c.shadowColor=tint;c.shadowBlur=Math.min(9.6,size*.68);
   for(const side of [-1,1]){
    const spread=.09+.91*(.5+.5*sin(beat+side*.13));
    const lower=.12+.88*(.5+.5*sin(beat-.64+side*.15));
    c.save();c.scale(side*lower,1);c.rotate(.19*sin(beat-.5));
    const index=Math.abs(id)%wingColors.length;
    c.drawImage(wingPanel(index,true),-16/138,-160/138,192/138,320/138);
    c.restore();
    c.save();c.rotate(side*.15*cos(beat));c.scale(side*spread*(1+bank*side*.26),1-.12*cos(beat));
    c.drawImage(wingPanel(index,false),-16/138,-160/138,192/138,320/138);
    c.restore();
   }
   c.shadowBlur=0;
   c.strokeStyle='#fce6c9';c.lineWidth=.026;
   for(const s of [-1,1]){
    c.beginPath();c.moveTo(0,-.22);c.bezierCurveTo(0,-.49,s*.19,-.6,s*.23,-.6);c.stroke();
   }
   c.fillStyle='#221831';c.beginPath();c.ellipse(0,.02,.074,.40,0,0,2*PI);c.fill();
   c.fillStyle='#fff3b8';
   for(let n=0;n<5;n++){c.beginPath();c.arc(0,-.18+.092*n,.021,0,7);c.fill()}
   c.restore();
  }
 }
 c.restore();
}
// Paint the forewing and hindwing separately so they fold at different speeds.
const wingArt=new Map();
function wingPanel(index,lower){
 const key=index*2+Number(lower);
 if(wingArt.has(key))return wingArt.get(key);
 const tile=document.createElement('canvas');tile.width=192;tile.height=320;
 const c=tile.getContext('2d');
 c.translate(16,160);c.scale(138,138);
 const edge='#211633',accent=wingColors[index],second=wingColors[(index+2)%wingColors.length];
 const shape=new Path2D(lower?
  'M0 .02 C.44 -.21 .91 .02 .83 .31 Q.82 .49 .69 .54 Q.68 .67 .57 .69 L.51 .96 Q.43 .86 .42 .73 Q.24 .77 .15 .53 L0 .16Z':
  'M0 .14 C.01 -.28 .49 -.93 1.1 -.9 Q1.17 -.65 1.02 -.43 Q1.05 -.26 .91 -.19 Q.9 -.055 .68 .04 Q.38 .19 0 .14Z');
 const paint=c.createLinearGradient(0,0,lower?.72:1,lower?.62:-.54);
 paint.addColorStop(0,edge);paint.addColorStop(.23,second);paint.addColorStop(.58,accent);
 paint.addColorStop(.77,accent);paint.addColorStop(.92,edge);
 c.fillStyle=paint;c.fill(shape);c.strokeStyle=edge;c.lineWidth=.048;c.stroke(shape);
 c.save();c.clip(shape);
 const tips=lower?[[.79,.18],[.81,.34],[.7,.53],[.57,.69],[.43,.74],[.24,.62]]:[[.65,-.84],[1.1,-.9],[1.03,-.44],[.91,-.19],[.69,.04],[.47,.13]];
 for(const [x,y] of tips){
  c.strokeStyle='#271638b8';c.lineWidth=.018;c.beginPath();c.moveTo(0,.08);
  c.quadraticCurveTo(x*.54,y*.33,x,y);c.stroke();
 }
 function spot(x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,7);c.fill()}
 for(let j=0;j<9;j++){
  const a=j/8;
  const x=lower?.26+.49*Math.cos(a*1.51):.52+.49*Math.cos(a*1.4);
  const y=lower?.17+.47*Math.sin(a*1.51):-.77+.81*Math.sin(a*1.4);
  spot(x,y,.032,'#fff5c8');
 }
 const x=lower?.47:.73,y=lower?.41:-.51;
 spot(x,y,.125,edge);spot(x,y,.091,'#fff0bd');spot(x,y,.07,second);
 spot(x,y,.049,edge);spot(x-.018,y-.018,.018,'#fff');
 c.restore();
 wingArt.set(key,tile);return tile;
}
