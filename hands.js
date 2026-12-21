// Camera-space voxel arm. A fixed elbow anchors the reach while the wrist rolls.
let swapStart=-10,swingStart=-1,pluckStart=-1;
function drawHands(c,w,h,stride,pace,time,night,flower,lantern=false){
 const phase=Math.max(0,Math.min(1,(time-swingStart)/.41));
 const pick=(time-pluckStart)/.68,grabbing=pick>=0&&pick<1;
 const reach=grabbing?smooth(pick/.36)*(1-smooth((pick-.41)/.59)):0;
 const curl=grabbing?(1-smooth((pick-.25)/.21))*reach:0;
 const pull=grabbing?Math.sin(Math.PI*smooth((pick-.44)/.56)):0;
 const punch=grabbing?0:Math.sin(Math.PI*Math.sqrt(phase))**2;
 const swing=pace*(reduced?0:1),run=runMix*swing;
 const sway=Math.sin(stride-.22)*swing,bob=Math.cos(stride*2-.35)*swing;
 const pump=Math.sin(stride-.44)*swing*(.72+.28*travelZ);
 const lag=Math.cos(stride-.67)*swing,lateral=travelX*swing;
 const wave=waveAmount(),flutter=wave*Math.sin(ageOf('lanterns')*4);
 const swap=reduced?0:Math.sin(Math.PI*smooth((clock-swapStart)/.48));
 const breath=.011*Math.sin(time*2.15)+.004*Math.sin(time*4.3-.5),float=.013*Math.sin(time*1.45);
 const {vertical,impact}=jumpMotion();
 const flight=reduced?0:vertical*smooth(altitude/.21);
 const jumpLift=reduced?0:Math.min(1,altitude*2);
 const landing=reduced?0:impact;
 const release=reduced?0:Math.sin(Math.PI*smooth(ageOf('flutter')/1.5));
 const flex=(!flower&&!lantern)?Math.max(wave,release,.56*jumpLift):0;
 const size=Math.min(w*.94,h);
 const roll=-.48+.26*flight+.1*landing-.14*pump*run-.105*lag+.085*lateral-.18*jumpLift+.26*release+.075*bob+.31*flutter+.13*swap+2*float+.14*sway-.38*punch-.32*reach+.12*pull;
 const yaw=-.31-.074*lag-.08*run+.12*flutter+float+.103*sway-.32*punch-.35*reach;
 const lift=.52+.16*flight+.1*pump*run+.082*pump+.052*run+.13*jumpLift+.23*release-.09*landing+.21*wave-.16*swap+.058*bob+breath+.1*punch+.026*reach+.12*pull;
 const C=Math.cos,S=Math.sin;
 const origin=[.424-.043*run*(1+pump)-.046*lag-.041*run+.024*lateral-.082*release-.04*jumpLift-.125*wave+.038*flutter+float+.032*sway-.04*punch-.124*reach,.483-.045*flight-.046*pump-.046*run*(1+pump)-.032*run-.11*release-.065*jumpLift+.048*landing-.135*wave+.085*swap+.023*bob+breath-.05*punch-.139*reach-.032*pull,.59+(.067+.054*run)*pump+.09*punch+.19*reach+.029*sway];
 const axis=[S(yaw)*C(lift),-S(lift),C(yaw)*C(lift)];
 const right=[C(yaw),0,-S(yaw)],down=[S(yaw)*S(lift),C(lift),C(yaw)*S(lift)];
 const u=right.map((v,i)=>v*C(roll)+down[i]*S(roll));
 const v=down.map((d,i)=>d*C(roll)-right[i]*S(roll));
 const dot=(a,b)=>a.reduce((sum,n,i)=>sum+n*b[i],0);
 const scale=.021;
 function project(x,y,z){
  const p=origin.map((n,i)=>n+scale*(u[i]*x+v[i]*y+axis[i]*z));
  return [p[0]/p[2],p[1]/p[2]];
 }
 c.save();c.translate(w/2,h/2);c.scale(size,size);
 c.globalCompositeOperation='source-over';c.globalAlpha=1;
 const faces=[];
 function block(x,y,z,a,b,d,material){
  const lo=[x,y,z],hi=[a,b,d];
  const basis=[u,v,axis];
  for(let i=0;i<3;i++){
   const eye=-dot(origin,basis[i])/scale;
   if(eye>=lo[i]&&eye<=hi[i])continue;
   const sign=eye<lo[i]?-1:1;
   const j=i===0?1:0,k=i===2?1:2;
   const pt=lo.slice();pt[i]=sign<0?lo[i]:hi[i];
   const width=hi[j]-lo[j],length=hi[k]-lo[k];
   const point=(a,b)=>{pt[j]=lo[j]+a;pt[k]=lo[k]+b;return project(...pt)};
   const normal=basis[i];
   const light=.84-.16*sign*normal[1]-.09*sign*normal[0]+.07*sign*normal[2];
   const depth=origin[2]+scale*basis.reduce((n,r,t)=>n+r[2]*(t===i?pt[t]:(lo[t]+hi[t])/2),0);
   faces.push({depth,paint(){
    function rect(x,y,a,b,rgb){
     const [r,g,bl]=rgb;
     c.fillStyle='rgb('+[r*light*(1-.45*night),g*light*(1-.38*night),bl*light*(1-.16*night)+night*23].map(Math.round).join(',')+')';
     c.beginPath();c.moveTo(...point(x,y));c.lineTo(...point(a,y));c.lineTo(...point(a,b));c.lineTo(...point(x,b));c.closePath();c.fill();
    }
    rect(0,0,width,length,material[0]);
    for(let col=0;col<width;col++)for(let row=0;row<length;row++){
     const hash=(col*73+row*43+col*row*17+i*11)%19;
     let color=hash<4?material[1]:hash>16?material[2]:null;
     if(i!==2&&material===cuff)color=row===0?gold:col%2?cuff[1]:cuff[0];
     if(i!==2&&material===sleeve){
      const dx=Math.abs(col-5),dy=Math.abs(row-(length-5));
      if(dx+dy===1||dx+dy===2&&dx*dy===0)color=cuff[0];
      if(dx+dy===0)color=gold;
      if(row===length-9)color=sleeve[2];
     }
     if(material===skin&&i!==2&&row===length-2&&col%2===0)color=skin[1];
     if(color)rect(col,row,col+1,row+1,color);
    }
   }});
  }
 }
 const thread=outfits[myLook()][0];
 const sleeve=[1,.85,1.17].map(m=>thread.map(c=>Math.round(255*m*c)));
 const cuff=[[255,235,199],[232,202,164],[253,222,182]],gold=[245,166,66];
 const skin=[[250,176,127],[234,149,106],[255,194,142]];
 block(-4,-4,15,4,4,24,skin);
 block(-5,-5,-3,5,5,13,sleeve);
 block(-5,-5,13,5,5,16,cuff);
 // A raised thumb and curled fingers give the fist a readable silhouette.
 block(-5-flex,-2,18,-3,2,22+flex,skin);
 for(let i=0;i<4;i++){
  const x=-4+i*2,open=Math.min(1,flex+curl),spread=(i-1.5)*.32*open;
  const bend=(1-open)*(.88+.1*S(time*3+i)+.2*swing*S(stride-.22*i)+.12*run);
  const tip=24.3+open*(4.6-.7*Math.abs(i-1))-(i===3?.6:0);
  block(x,-4.25,21.6,x+1.91,-1.5,23.35+open*2,skin);
  block(x+spread,-4.25+bend,22.9+open*2,x+1.86+spread,-.25+bend,tip,skin);
 }
 if(lantern){
  const grip=project(-2,-1,21);
  c.save();c.translate(...grip);c.rotate(-.25*flutter+.16*lag+.04*sway+.025*S(time*2.1)-punch*.21);
  c.scale(.001,.001);drawLantern(c,time,sway,punch);c.restore();
 }
 if(flower&&(!grabbing||pick>.3)){
  const grip=project(-2,-1,21);
  c.save();c.translate(...grip);
  c.rotate(-.24+.12*lag+.09*sway+.05*S(time*2)-punch*.3-.27*reach+.16*pull);
  const lift=reduced?1:smooth((time-flower.at)/.32);
  c.scale(.54+.46*lift,.54+.46*lift);
  drawPickedFlower(c,flower,night,time,sway,punch);
  c.restore();
 }
 faces.sort((a,b)=>b.depth-a.depth).forEach(face=>face.paint());
 c.restore();
}

// Depth-buffered item meshes, shared between the hand and the inventory thumbnails.
// Model units are roughly a petal length. The camera looks along positive Z.
const itemCache=new Map();
function itemMesh(flower){
 const key=flower?flower.type+'-'+flower.color.join(','):'lamp';
 if(itemCache.has(key))return itemCache.get(key);
 const points=[],faces=[];
 function vertex(x,y,z,rgb,lit=0){
  points.push(x,y,z,...rgb,lit);
  return points.length/7-1;
 }
 function grid(cols,rows,sample){

  for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
   const n=vertex(...sample(i/cols,j/rows));
   if(i&&j)faces.push(n-cols-2,n-cols-1,n,n-cols-2,n,n-1);
  }
 }
 function box(x,y,z,w,h,d,rgb,lit=0){
  const base=points.length/7;
  for(let i=0;i<8;i++)vertex(x+(i&1?w:0),y+(i&2?h:0),z+(i&4?d:0),rgb,lit);
  for(const [a,b,c,d] of [[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]])
   faces.push(base+a,base+b,base+c,base+a,base+c,base+d);
 }
 const {sin,cos,PI}=Math;
 if(flower){
  const {type,color}=flower;
  const bend=[19,27,42,44].includes(type)?-.17:[3,9,12,30,32].includes(type)?-.56:-1.08;
  const cy=cos(bend),sy=sin(bend);
  // Use the meadow's detailed blossom mesh, omitting ground grass and roots.
  const {vertices:g,indices}=heldGeometry(type);
  const map=[];
  for(let i=0;i<g.length;i+=9){
   const part=g[i+6],v=g[i+7],u=g[i+8];
   if(part<2)continue;
   const x=g[i],y=g[i+1],z=g[i+2];
   const ridge=Math.pow(Math.max(0,cos(24*(u-.5)+3*v)),6);
   const lum=(.51+.52*v+.12*ridge+.09*sin(u*PI))*(.81+.19*Math.abs(g[i+4]));
   const pollen=part===4?[110,55,32]:[255,174,32];
   const rgb=part===5?[71,144,52]:part===2?color.map((c,k)=>255*c*lum+(k===0?31:10)*(1-v)+42*v**5):
    pollen.map(c=>c*(.88+.18*cos(80*u+v*13)));
   map[i/9]=vertex(x,2.27+y*cy-z*sy,y*sy+z*cy,rgb);
  }
  for(let i=0;i<indices.length;i+=3)if(map[indices[i]]!==undefined)
   faces.push(map[indices[i]],map[indices[i+1]],map[indices[i+2]]);
  grid(10,10,(u,v)=>[.048*cos(u*2*PI)+.075*sin(v*PI),-.6+2.88*v,.048*sin(u*PI*2),[71,152,63]]);
  for(let i=0;i<3;i++){
   const a=.33+i*2.61;
   grid(8,12,(u,v)=>{
    const w=(2*u-1)*.31*sin(v*PI),r=.84*v;
    return [.06+r*cos(a)-w*sin(a),.65+i*.29+.44*v+.1*sin(PI*v)+.6*w*w,r*sin(a)+w*cos(a),
     u===.5?[156,203,71]:[47+v*39,115+55*v,60]];
   });
  }
 }else{
  // Stepped gunmetal housing, amber panes and copper trim.
  const iron=[54,59,80],rim=[104,119,135],brass=[219,131,52],dark=[32,31,46];
  const slab=(r,y,h,color)=>box(-r,y,-r,2*r,h,2*r,color);
  slab(.12,-.24,.97,iron);
  slab(.54,.59,.13,dark);slab(.71,.72,.16,iron);slab(.74,.88,.075,rim);
  slab(.66,.955,.067,brass);
  slab(.55,1.02,1.19,[255,159,29],1);
  for(const sx of [-1,1])for(const sz of [-1,1]){
   box(sx*.55-.077,1,sz*.55-.077,.154,1.24,.154,iron);
   for(const y of [1.03,2.08])box(sx*.55-.09,y,sz*.55-.09,.18,.105,.18,brass);
  }
  // Inset pixel mosaics are built on all four faces.
  for(let side=0;side<4;side++)for(let i=0;i<6;i++)for(let j=0;j<8;j++){
   const x=(i-3)*.155,y=1.02+j*.148;
   const hot=Math.abs(i-2.5)*.68+Math.abs(j-3.5)*.43+.33*sin(i*17+j*8+side);
   const tint=hot<1.12?[255,255,192]:hot<2?[255,216,77]:hot<2.6?[255,152,28]:[220,78,15];
   const z=side%2?.55:-.57;
   if(side<2)box(x,y,z,.156,.149,.02,tint,1);
   else box(z,y,x,.02,.149,.156,tint,1);
  }
  slab(.65,2.2,.084,brass);slab(.76,2.284,.12,iron);slab(.66,2.404,.1,rim);
  slab(.53,2.504,.15,iron);slab(.37,2.654,.09,dark);slab(.23,2.744,.1,brass);
  for(const x of [-.27,.16])box(x,2.82,-.065,.11,.36,.13,iron);
  // Brass corner studs and a heart-shaped filigree on each pane.
  for(const f of [-.596,.576]){
   for(const [a,b] of [[0,0],[-1,1],[1,1],[-2,2],[2,2],[-1,3],[1,3],[0,2]]){
    box(a*.12-.06,1.39+b*.12,f,.12,.12,.024,brass);
    box(f,1.39+b*.12,a*.12-.06,.024,.12,.12,brass);
   }
  }
  for(const x of [-.31,.12])box(x,2.86,-.096,.19,.08,.19,brass);
  box(-.27,3.18,-.065,.54,.11,.13,rim);
 }
 const mesh={points:new Float32Array(points),faces:new Uint16Array(faces),projected:new Float32Array(points.length/7*3)};
 itemCache.set(key,mesh);return mesh;
}
const itemCanvas=document.createElement('canvas');
itemCanvas.width=256;itemCanvas.height=384;
const itemCtx=itemCanvas.getContext('2d'),itemImage=itemCtx.createImageData(256,384);
const depthBuffer=new Float32Array(256*384);
function paintItem(c,flower,night,t,sway,punch){
 const {points:p,faces,projected:q}=itemMesh(flower);
 const angle=(flower?.24:.54)+.19*Math.sin(t*1.28)+.26*sway-.58*punch;
 const tilt=.19+.08*Math.cos(t*1.19)+.11*punch;
 const ca=Math.cos(angle),sa=Math.sin(angle),ct=Math.cos(tilt),st=Math.sin(tilt);
 const pixels=itemImage.data;
 pixels.fill(0);depthBuffer.fill(Infinity);
 for(let i=0,n=0;i<p.length;i+=7,n+=3){
  const x=p[i]*ca+p[i+2]*sa,z=p[i+2]*ca-p[i]*sa,y=p[i+1];
  const depth=10+z*ct-y*st;
  q[n]=128+850*x/depth;q[n+1]=321-850*(y*ct+z*st)/depth;q[n+2]=depth;
 }
 for(let f=0;f<faces.length;f+=3){
  const a=faces[f]*3,b=faces[f+1]*3,d=faces[f+2]*3;
  const x=q[a],y=q[a+1],z=q[a+2];
  const bx=q[b]-x,by=q[b+1]-y,bz=q[b+2]-z;
  const dx=q[d]-x,dy=q[d+1]-y,dz=q[d+2]-z;
  const area=bx*dy-dx*by;
  if(Math.abs(area)<.001)continue;
  const x0=Math.max(0,Math.ceil(Math.min(x,q[b],q[d]))),x1=Math.min(255,Math.max(x,q[b],q[d]));
  const y0=Math.max(0,Math.ceil(Math.min(y,q[b+1],q[d+1]))),y1=Math.min(383,Math.max(y,q[b+1],q[d+1]));
  const ia=faces[f]*7,ib=faces[f+1]*7,id=faces[f+2]*7;
  const nx=(by*dz-bz*dy)*85,ny=(bz*dx-bx*dz)*85;
  const diffuse=Math.abs(.44*nx+.71*ny+.55*area)/Math.hypot(nx,ny,area);
  const lit=p[ia+6],power=lit?.96+.105*Math.sin(5*t)+.071*Math.sin(11*t):.64+.52*diffuse;
  const r=power*(1-night*(lit?0:.24)),g=power*(1-night*(lit?0:.21)),bl=power*(1+night*(lit?0:.13));
  for(let row=y0;row<=y1;row++)for(let col=x0;col<=x1;col++){
   const u=((col-x)*dy-(row-y)*dx)/area,v=((row-y)*bx-(col-x)*by)/area,w=1-u-v;
   if(u<-.0001||v<-.0001||w<-.0001)continue;
   const pos=row*256+col,depth=z+u*bz+v*dz;
   if(depth>=depthBuffer[pos])continue;
   depthBuffer[pos]=depth;
   const j=pos*4;
   pixels[j]=(w*p[ia+3]+u*p[ib+3]+v*p[id+3])*r;
   pixels[j+1]=(w*p[ia+4]+u*p[ib+4]+v*p[id+4])*g;
   pixels[j+2]=(w*p[ia+5]+u*p[ib+5]+v*p[id+5])*bl;
   pixels[j+3]=255;
  }
 }
 itemCtx.putImageData(itemImage,0,0);
 c.drawImage(itemCanvas,-128,-321);
}
function drawPickedFlower(c,flower,night,t=0,sway=0,punch=0){
 c.scale(.001,.001);
 paintItem(c,flower,night,t,sway,punch);
}
function drawLantern(c,t,sway=0,punch=0){
 const pulse=.92+.08*Math.sin(t*4.1)+.066*Math.sin(t*8.3)+.034*Math.sin(t*12.1);
 const aura=c.createRadialGradient(0,-141,8,0,-141,177*pulse);
 aura.addColorStop(0,'#ffdf7ac9');aura.addColorStop(.42,'#ffae405c');aura.addColorStop(1,'#ff821100');
 c.fillStyle=aura;c.fillRect(-180,-321,360,360);
 paintItem(c,null,0,t,sway,punch);
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.24*pulse;
 c.fillStyle=aura;c.fillRect(-180,-321,360,360);c.restore();
}
