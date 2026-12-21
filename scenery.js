// Each quadrant is an original spray of foliage with a transparent silhouette.
// The atlas is built once, so it also works offline without an image request.
function crownAtlas(){
 const sheet=document.createElement('canvas');sheet.width=sheet.height=1024;
 const c=sheet.getContext('2d'),tau=2*Math.PI;
 let seed=31;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 function stroke(x,y,X,Y,width,tint){
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=tint;c.stroke();
 }
 function leaf(x,y,a,size,light){
  c.save();c.translate(x,y);c.rotate(a);c.scale(size,size*(.38+.42*r()));
  const m=light*(.63+.55*r());
  c.fillStyle='rgb('+[68*m,139*m,55*m].map(Math.round).join(',')+')';
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.25,-.48,.78,-.49,1,0);
  c.bezierCurveTo(.67,.26,.29,.51,0,0);c.fill();
  c.fillStyle='rgba(235,255,130,.19)';c.beginPath();c.moveTo(0,0);c.bezierCurveTo(.25,-.48,.78,-.49,1,0);c.fill();
  stroke(0,0,.87,0,.024,'#d0e589aa');c.restore();
 }
 function blossom(x,y,size,light){
  c.save();c.translate(x,y);c.rotate(tau*r());c.scale(size,size*(.5+.5*r()));
  const shade=r(),pink=[255,86+121*shade,141+87*shade];
  for(let i=0;i<5;i++){
   c.rotate(tau/5);c.fillStyle='rgb('+pink.map(n=>Math.round(n*light*(.94+r()*.12))).join(',')+')';
   c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-.85,-.59,-.4,-1.29,0,-.91);
   c.bezierCurveTo(.44,-1.23,.77,-.61,0,0);c.fill();
   stroke(0,0,0,-.42,.093,'#cc396aaa');
  }
  c.fillStyle='#ffe6a5';c.beginPath();c.arc(0,0,.138,0,tau);c.fill();c.restore();
 }
 for(let tile=0;tile<4;tile++){
  c.save();c.translate((tile%2)*512,Math.floor(tile/2)*512);
  c.beginPath();c.rect(3,3,506,506);c.clip();
  const pink=tile%2===0;
  for(let j=0;j<24;j++){
   const a=j*2.4,d=65+135*r(),x=256+Math.cos(a)*d,y=251+Math.sin(a)*d*.89;
   const light=.57+.27*j/24+.36*(1-y/512);
   stroke(256,300,x,y,3.5,'#573831');
   for(let k=0;k<6;k++){
    const b=2.4*k+a,l=24+35*r(),X=x+Math.cos(b)*l,Y=y+Math.sin(b)*l;
    stroke(x,y,X,Y,1.8,'#694134');
    for(let n=0;n<5;n++){
     const A=b+2.4*n,R=28*r(),u=X+Math.cos(A)*R,v=Y+Math.sin(A)*R;
     if(pink&&r()>(tile===0?.014:.065))blossom(u,v,9+10*r(),light);
     else leaf(u,v,A,27+r()*28,light*(tile===3?.8:1.1));
    }
   }
  }
  c.restore();
 }
 return sheet;
}

const orchard=[
 // X, Z, height, blossom
 [-6.3,12,4.85,true],[6.65,12.9,5.6,false],[-8.7,14.3,6.9,false],[9.9,14.4,5.8,true],
 [-7.8,-3,5.9,false],[7.5,-4.1,5.3,true],[-12,4,6.4,true],[12,4,7.1,false],
 [-4.4,19.8,5.1,false],[4.5,21,4.6,true],[-12,25,6.4,true],[13,25,6.9,false],
 [-3.9,-10,5.8,true],[4.9,-11,6.7,false]
];
// Open sightlines above the main path, groves on either side.
const groves=[];
for(let i=0;i<126;i++){
 const t=i*2.399963,d=10+42*((i*71%127)/127);
 const x=d*Math.sin(t),z=6+d*Math.cos(t);
 if(Math.abs(x)<4||Math.abs(z-3.65-.16*Math.abs(x)-.41*Math.sin(.76*x))<1.6||
    orchard.some(([a,b])=>Math.hypot(a-x,b-z)<3.2)||groves.some(([a,b])=>Math.hypot(a-x,b-z)<3.4))continue;
 groves.push([x,z,3.8+2.5*(.5+.5*Math.sin(i*57)),i%4]);
}
const trunks=[...orchard,...groves];
const lampPosts=[[-1.14,1.15],[1.46,2.49],[-5.8,4.45],[5.8,4.45],[-1.85,-3],[1.6,-6]];
const mainPath=z=>.59*Math.sin(.58*z);
function pathDistance(x,z){
 const spur=Math.abs(z-3.65-.16*Math.abs(x)-.41*Math.sin(.76*x));
 const clearing=Math.hypot(x*.78,z-5.94);
 return Math.min(Math.max(Math.abs(x-mainPath(z))-.78,z-6),spur-.5,clearing-1.31);
}
function ground(x,z){
 const r=x*x+(z-6)**2;
 const roll=.45*Math.sin(.32*x+.27*z)+.36*Math.cos(.39*z-.21*x)+.16*Math.cos(.83*x+.56*z);
 const hill=Math.min(1,Math.max(0,(r-90)/660));
 const rise=hill*hill*(3-2*hill)*(2.55+1.33*Math.sin(x*.15+z*.088)+1.08*Math.cos(z*.196-x*.06)+.52*Math.sin(.24*x-.27*z));
 return .7+rise-(1-Math.exp(-Math.max(0,r-3)/76))*(2.85+roll);
}
// Coat, hair, scarf and trim. The first two are the default pair.
const fairyLights=[];
const wishLights=new Float32Array(15*4);
const outfits=[
 [[.075,.46,.44],[.19,.095,.085],[.96,.38,.21],[1,.86,.63]],
 [[.87,.26,.45],[.32,.14,.12],[1,.68,.69],[1,.89,.75]],
 [[.36,.28,.68],[.11,.085,.17],[.72,.58,1],[1,.81,.46]],
 [[.93,.56,.18],[.44,.215,.085],[.18,.61,.53],[1,.92,.77]]
];
let outfit=-1,wishStart=-100;
const myLook=()=>outfit<0?Number(!!pair.remote&&!pair.host):outfit;
function scenery(avatar,pose=null,rose=false){
 const data=[];
 const point=(p,c,m)=>data.push(...p,...c,m);
 function quad(a,b,c,d,tint,m=0){
  for(const p of [a,b,c,a,c,d])point(p,tint,m);
 }
 function box(x,y,z,w,h,d,col,m=0){
  const v=[];
  for(let i=0;i<8;i++)v.push([x+(i&1?.5:-.5)*w,y+(i&2?h:0),z+(i&4?.5:-.5)*d]);
  for(const [a,b,c,e,s] of [[0,1,3,2,.87],[4,6,7,5,.94],[0,4,5,1,.47],[2,3,7,6,1.18],[0,2,6,4,1],[1,5,7,3,.69]])
   quad(v[a],v[b],v[c],v[e],col.map(n=>n*s),m);
 }
 const base=ground(0,6);
 if(!avatar)fairyLights.length=0;
 if(avatar==='wish'){
  // Paper lantern with a warm core, folded ribs and a tassel.
  for(const [y,h,r,R] of [[0,.08,.095,.15],[.08,.205,.15,.137],[.285,.055,.137,.092]])
   taper(0,y,0,h,r,R,[1,.52,.15],10,-2);
  for(const y of [0,.34])taper(0,y,0,.018,.105,.105,[.65,.22,.09],10);
  box(0,-.08,0,.01,.08,.01,[1,.6,.18]);
  box(0,-.13,0,.028,.057,.028,[1,.24,.21]);
  return new Float32Array(data);
 }
 if(avatar){
  const style=outfits[pose?.style]?pose.style:Number(rose);
  const [coat,hair,scarf,cuff]=outfits[style],long=style%2;
  const skin=[1,.713,.54],jeans=[.145,.173,.29],boot=[.25,.13,.135],eye=[.105,.049,.089];
  const shine=hair.map(v=>v*1.38),cream=[1,.945,.79],gold=[1,.69,.2];
  const standing=pose&&!pose.sit,step=standing?Math.sin(pose.stride)*pose.pace:0;
  const motion=standing?poseMotion():null;
  if(standing&&(pose.carry||pose.passenger||pose.hand))Object.assign(motion,{groove:0,beat:0,sway:0,turn:0,spread:0});
  function rotatePart(from,to,u,v,x,y,angle){
   const c=Math.cos(angle),s=Math.sin(angle);
   for(let i=from;i<to;i+=7){
    const a=data[i+u]-x,b=data[i+v]-y;
    data[i+u]=x+a*c-b*s;data[i+v]=y+a*s+b*c;
   }
  }
  const piece=(x,y,z,w,h,d,col,leg=false)=>{
   box(x,y+(standing&&!leg?.25+.025*step*step:0),z,w,h,d,col,3);
  };
  piece(0,.52,0,.47,.58,.31,coat);
  piece(0,.55,0,.48,.036,.325,cuff);
  piece(0,.57,.159,.025,.4,.012,coat.map(v=>v*.68));
  for(const y of [.63,.74,.85])piece(0,y,.172,.029,.032,.018,gold);
  // Embroidered heart, knit collar and scarf tails.
  const stitch=(X,Y,Z,k,C)=>{
   for(const [dy,w,x] of [[0,1,0],[1,3,0],[2,5,0],[3,5,0],[4,2,-1.5],[4,2,1.5]])
    piece(X+k*x,Y+dy*k,Z,w*k,k,.014,C);
  };
  stitch(-.12,.8,.166,.023,cuff);
  piece(0,.97,0,.51,.116,.369,scarf);
  piece(0,1.044,0,.522,.043,.374,cuff);
  piece(.15,.765,.182,.098,.259,.043,scarf);
  piece(.15,.784,.184,.1,.027,.045,cuff);
  piece(-.135,.76,-.185,.122,.25,.042,scarf);
  piece(-.135,.797,-.186,.123,.023,.047,cuff);
  stitch(.061,.68,-.164,.033,cuff);
  const eyes=[];
  const headStart=data.length;
  piece(0,1.075,.03,.442,.406,.404,skin);
  piece(0,1.421,.027,.493,.115,.465,hair);
  piece(0,1.509,.003,.39,.059,.381,shine);
  piece(0,1.124,-.15,.464,.329,.126,hair);
  for(let j=-3;j<=3;j++){
   const h=[.149,.083,.053,.079,.119,.168,.185][long?3-j:3+j];
   piece(j*.062,1.476-h,.234,.064,h,.046,j%3?hair:shine);
   piece(j*.063,1.407,-.218,.062,.111-.014*Math.abs(j),.018,j%3?hair:shine);
  }
  for(const s of [-1,1]){
   piece(s*.218,1.22,.04,.067,.235,.336,hair);
   piece(s*.231,1.176,.108,.054,.078,.088,skin);
   piece(s*.236,1.155,.15,.031,.044,.031,gold);
   if(long){
    piece(s*.194,.93,-.124,.112,.428,.212,hair);
    piece(s*.205,.986,-.231,.054,.335,.037,shine);
    piece(s*.212,1.06,.166,.059,.268,.092,hair);
   }
   const x=s*.106,startEye=data.length;
   piece(x,1.214,.24,.053,.082,.024,eye);
   piece(x,1.215,.254,.041,.032,.008,[.46,.21,.14]);
   piece(x-.009,1.265,.255,.022,.023,.01,cream);
   eyes.push([startEye,data.length]);
   piece(s*.147,1.187,.238,.079,.031,.014,[1,.423,.443]);
   piece(s*.112,1.317,.24,.077,.013,.018,hair);
   if(long)piece(s*.139,1.276,.246,.026,.015,.012,eye);
   piece(s*.034,1.165,.242,.018,.018,.012,[.5,.14,.155]);
  }
  piece(0,1.153,.242,.057,.014,.012,[.5,.14,.155]);
  if(long){
   // Satin bow and a five-petal hair clip.
   for(const s of [-1,1])piece(s*.079,1.228,-.254,.124,.126,.068,scarf);
   piece(0,1.247,-.278,.082,.084,.067,cuff);
   for(let i=0;i<5;i++)piece(.2+.058*Math.cos(i*1.257),1.368+.058*Math.sin(i*1.257),.262,.064,.065,.047,cream);
   piece(.2,1.364,.289,.063,.067,.044,gold);
  }else{
   piece(-.178,1.477,.073,.06,.13,.058,hair);
   piece(-.13,1.557,.068,.09,.052,.058,shine);
   piece(.176,1.392,.262,.103,.026,.017,gold);
  }
  const headEnd=data.length;
  for(const s of [-1,1]){
   if(standing){
    if(pose?.passenger){
     // Bent knees and calves extend over the supporting forearm.
     piece(s*.104,.68,.24,.185,.19,.55,jeans,true);
     piece(s*.104,.37,.49,.18,.4,.19,jeans,true);
     piece(s*.104,.29,.55,.19,.14,.28,boot,true);
     piece(s*.29,.89,.12,.14,.35,.17,coat);
     piece(s*.29,.86,.25,.14,.13,.29,coat);
     piece(s*.29,.86,.43,.12,.12,.15,skin);
     continue;
    }
    const jump=reduced?0:Math.min(1,pose.jump*2);
    const kick=s*step+.44*s*motion.sway+jump*s*.53;
    const bend=.48*Math.max(0,-s*Math.cos(pose.stride))*pose.pace+.64*jump+.18*motion.groove;
    const thigh=data.length;
    piece(s*.106,.385,0,.19,.406,.21,jeans,true);
    const shin=data.length;
    piece(s*.106,.12,0,.18,.32,.18,jeans,true);
    piece(s*.106,.02,.034,.2,.13,.28,boot,true);
    rotatePart(shin,data.length,1,2,.41,0,bend);
    rotatePart(thigh,data.length,1,2,.77,0,-.49*kick-.38*bend);
    if(pose.hand===s){
     piece(s*.3,.75,.01,.14,.32,.18,coat);
     piece(s*.34,.59,.07,.15,.22,.18,coat);
     piece(s*.38,.56,.1,.14,.08,.16,cuff);
     piece(s*.414,.48,.12,.116,.116,.15,skin);
     continue;
    }
    if(pose.carry){
     piece(s*.3,.72,.08,.15,.35,.23,coat);
     piece(s*.3,.65,.28,.165,.16,.44,coat);
     piece(s*.3,.66,.506,.16,.15,.08,cuff);
     piece(s*.3,.67,.592,.14,.145,.124,skin);
     continue;
    }
    const wave=s===1&&!reduced?(pose.wave||0):0;
    const reach=s===1?(pose.reach||0):0;
    const arm=data.length;
    piece(s*.296,.79,0,.15,.29,.205,coat);
    const elbow=data.length;
    piece(s*.296,.62,0,.145,.2,.19,coat);
    piece(s*.296,.574,0,.155,.08,.2,cuff);
    piece(s*.296,.465,.015,.14,.13,.165,skin);
    if(s===1&&pose.lantern){
     piece(.296,.374,.05,.03,.15,.03,hair);
     piece(.296,.35,.05,.2,.04,.2,hair);
     piece(.296,.19,.05,.16,.16,.16,[1,.76,.24]);
     piece(.296,.16,.05,.2,.04,.2,hair);
    }
    if(s===1&&pose.bloom){
     piece(.335,.41,.092,.023,.43,.021,[.24,.55,.18]);
     for(let j=0;j<7;j++){
      const t=j*Math.PI*2/7;
      piece(.335+.075*Math.cos(t),.806+.074*Math.sin(t),.092,.07,.073,.049,pose.bloom);
     }
     piece(.335,.803,.113,.081,.082,.061,[1,.73,.13]);
    }
    rotatePart(elbow,data.length,1,2,1.05,0,-.14-.31*pose.pace-.69*wave-.46*motion.groove);
    rotatePart(arm,data.length,1,2,1.26,0,.51*s*step-1.24*reach-.45*wave-.3*jump);
    const lift=1.47*motion.spread+.96*motion.groove+.36*s*motion.sway+.81*jump;
    rotatePart(arm,data.length,0,1,s*.296,1.26,s*(lift+wave*(2.03+.25*Math.sin(clock*12))));
   }else{
    piece(s*.105,.5,.19,.19,.16,.59,jeans);
    piece(s*.105,.15,.41,.18,.38,.17,jeans);
    piece(s*.105,.035,.47,.2,.14,.3,boot);
    piece(s*.287,.69,.01,.14,.38,.25,coat);
    piece(s*.105,.168,.497,.181,.035,.018,cuff);
    piece(s*.105,.116,.608,.113,.022,.038,cream);
    if(pose?.together&&s*pose.x<0){
     piece(s*.316,.68,.15,.185,.14,.235,coat);
     piece(s*.356,.674,.284,.146,.143,.073,cuff);
     piece(s*.389,.675,.374,.092,.123,.136,skin);
     continue;
    }
    piece(s*.287,.68,.17,.14,.14,.3,coat);
    piece(s*.287,.68,.29,.145,.145,.06,cuff);
    piece(s*.287,.67,.37,.13,.13,.115,skin);
   }
  }
  if(pose?.together&&!standing){
   const lean=pose.rest?.49:Math.sign(pose.x)*.123;
   if(pose.rest)rotatePart(0,headEnd,0,1,0,.54,.31);
   for(let i=headStart;i<headEnd;i+=7){
    const x=data[i],y=data[i+1]-1.08;
    data[i]=x*Math.cos(lean)-y*Math.sin(lean);
    data[i+1]=1.08+x*Math.sin(lean)+y*Math.cos(lean);
   }
  }
  if(standing){
   rotatePart(0,headEnd,0,1,0,.8,.115*motion.sway+.03*step);
   rotatePart(0,headEnd,1,2,.8,0,.1*pose.pace+.065*(pose.reach||0));
   rotatePart(headStart,headEnd,0,2,0,0,.21*motion.sway+.052*motion.breathing);
   for(let i=0;i<headEnd;i+=7)data[i+1]+=.01*motion.breathing+.035*motion.beat;
  }
  const a=standing?pose.yaw+motion.turn+.18*motion.sway:0,X=pose?.x||0,Z=standing?pose.z:6;
  const groundY=standing?(pose.level??ground(X,Z))+pose.jump:base;
  if(pose?.passenger){
   for(let i=0;i<data.length;i+=7){
    const y=data[i+1]-.76,x=data[i],z=data[i+2];
    data[i]=z*.82-y*.57-.1;
    data[i+1]=1.04+.82*y+.57*z+.02*motion.breathing;
    data[i+2]=.435-x;
   }
  }
  for(let i=0;i<data.length;i+=7){
   const x=data[i],z=data[i+2];
   data[i]=X+x*Math.cos(a)+z*Math.sin(a);data[i+1]+=groundY;data[i+2]=Z+z*Math.cos(a)-x*Math.sin(a);
  }
  // Pack a world-space eyelid pivot for each eye, even on tilted heads.
  for(const [start,end] of eyes){
   const pivot=data[start+1]+.026;
   for(let i=start;i<end;i+=7)data[i+6]=-20-pivot;
  }
  return new Float32Array(data);
 }
 // Terrain triangles share the same elevation and pathway boundaries as plant placement.
 function floorVertex(x,z){
  point([x,ground(x,z)-.012,z],[pathDistance(x,z),0,0],1);
 }
 for(let i=-76;i<76;i++)for(let j=-44;j<128;j++){
  const a=i*.25,b=j*.25;
  floorVertex(a,b);floorVertex(a+.25,b);floorVertex(a,b+.25);
  floorVertex(a+.25,b);floorVertex(a+.25,b+.25);floorVertex(a,b+.25);
 }
 const teak=[.64,.319,.16],iron=[.19,.16,.19];
 for(const s of [-1,1]){
  for(const u of [-1,1])box(s*.86,base-.035,6+u*.21,.085,.5,.09,iron);
  box(s*.86,base+.392,6,.09,.07,.64,iron);
  box(s*.86,base+.43,5.75,.07,.71,.07,iron);
  box(s*1,base+.43,6.18,.055,.25,.065,iron);
  box(s*1,base+.68,6,.09,.05,.63,teak);
 }
 for(let i=0;i<4;i++){
  box(0,base+.45,5.79+i*.146,2.14,.06,.13,teak.map(v=>v*(1+.07*(i%2))));
  box(0,base+.618+i*.14,5.74,2.14,.118,.062,teak.map(v=>v*(1+.08*(i%2))));
  for(const s of [-1,1])box(s*.862,base+.669+i*.14,5.704,.02,.02,.02,iron);
 }
 // Roses and trailing olive leaves on both faces of the bench.
 for(const side of [-1,1]){
  const z=5.74+side*.057;
  for(let j=-17;j<=17;j++){
   const x=j*.058,y=base+1.062-.115*Math.abs(Math.sin(x*3.21));
   box(x,y,z,.078,.024,.031,[.18,.36,.18]);
   box(x+.015,y+.027*(j%2?1:-1),z+.018*side,.043,.047,.036,[.43,.6,.215]);
   if(j%3===0){
    for(let k=0;k<5;k++)box(x+.04*Math.cos(k*1.257),y+.04*Math.sin(k*1.257),z+.04*side,.051,.055,.044,j%2?[1,.42,.54]:[1,.81,.72]);
    box(x,y,z+.063*side,.048,.048,.039,[1,.71,.29],2);
   }
  }
 }
 for(const [j,w,x] of [[0,1,0],[1,3,0],[2,5,0],[3,7,0],[4,7,0],[5,3,-2],[5,3,2]]){
  box(x*.046,base+.68+j*.046,5.694,w*.046,.046,.03,[1,.65,.31]);
  box(x*.036,base+.71+j*.036,5.674,w*.036,.036,.02,[.95,.19,.35]);
 }
 // Cast iron, gilded collars, curved brackets and hexagonal glass.
 const gold=[.98,.61,.2],black=[.12,.115,.17],bronze=[.48,.25,.12];
 function taper(x,y,z,h,r,R,col,n=8,m=0){
  function at(i,t){
   const a=i*2*Math.PI/n,w=t?R:r;
   return [x+w*Math.cos(a),y+h*t,z+w*Math.sin(a)];
  }
  for(let i=0;i<n;i++)quad(at(i,0),at(i+1,0),at(i+1,1),at(i,1),col.map(c=>c*(.88+.21*Math.sin(2*Math.PI*i/n))),m);
 }
 function branch(a,b,r,R,col){
  const pt=(i,p,w)=>[p[0]+w*Math.cos(i*Math.PI/3),p[1],p[2]+w*Math.sin(i*Math.PI/3)];
  for(let i=0;i<6;i++)quad(pt(i,a,r),pt(i+1,a,r),pt(i+1,b,R),pt(i,b,R),col.map(v=>v*(.78+.08*i)));
 }
 // Scalloped bistro lights between tree trunks on each side of the hill.
 for(const side of [-1,1]){
  const A=orchard[side<0?6:7],B=orchard[side<0?0:1],C=orchard[side<0?4:5];
  for(const end of [B,C]){
   const pos=t=>[A[0]+(end[0]-A[0])*t,base+2.92-.82*Math.sin(t*Math.PI),A[1]+(end[1]-A[1])*t];
   for(let j=1;j<=48;j++){
    const [x,y,z]=pos(j/48);
    branch(pos((j-1)/48),[x,y,z],.012,.012,bronze);
    if(j%3)continue;
    const h=j%2?.14:.28;
    fairyLights.push(x,y-h-.05,z,.34);
    box(x,y-h,z,.015,h,.015,bronze);
    taper(x,y-h-.089,z,.099,.052,.036,gold,7,2);
    taper(x,y-h-.133,z,.047,.009,.052,gold,7,2);
   }
  }
 }
 for(const [x,z] of lampPosts){
  const y=ground(x,z),s=Math.sign(x),a=x-s*.46;
  for(const [h,H,r,R,c] of [[-.09,.22,.19,.18,black],[.13,.06,.2,.19,gold],[.19,.33,.15,.1,black],[.52,.07,.12,.09,bronze],[.59,1.87,.072,.044,black],[2.46,.11,.09,0,gold]])
   taper(x,y+h,z,H,r,R,c);
  for(const h of [.61,1.86,2.29,2.43])taper(x,y+h,z,.036,.086,.086,gold);
  box(x-s*.24,y+2.34,z,.62,.055,.075,black);
  for(let i=0;i<12;i++){
   const u=i*Math.PI/24;
   box(x-s*.41*(1-Math.cos(u)),y+1.95+.39*Math.sin(u),z,.064,.068,.045,bronze);
  }
  taper(a,y+2.19,z,.17,.012,.012,gold);
  taper(a,y+2.11,z,.107,.202,.026,black,6);
  taper(a,y+2.09,z,.025,.206,.206,gold,6);
  taper(a,y+1.83,z,.26,.106,.157,[1,.85,.35],6,2);
  for(let j=0;j<6;j++){
   const c=Math.cos(j*Math.PI/3),b=Math.sin(j*Math.PI/3);
   branch([a+.11*c,y+1.82,z+.11*b],[a+.16*c,y+2.1,z+.16*b],.013,.016,black);
  }
  taper(a,y+1.75,z,.084,.018,.14,black,6);
  taper(a,y+1.81,z,.024,.14,.14,gold,6);
  taper(a,y+1.695,z,.06,0,.039,gold);
 }
 let seed=713;
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 // A tapering limb uses rings perpendicular to its axis, including on low boughs.
 function limb(A,B,r,R,segments){
  const [dx,dy,dz]=B.map((v,i)=>v-A[i]),a=Math.atan2(dz,dx),b=Math.atan2(Math.hypot(dx,dz),dy);
  const C=Math.cos(a),S=Math.sin(a),u=Math.sin(b),v=Math.cos(b);
  function vertex(p,w,i){
   const t=2*Math.PI*i/segments,s=w*Math.sin(t),c=w*Math.cos(t);
   return [p[0]-s*S+c*v*C,p[1]-c*u,p[2]+s*C+c*v*S];
  }
  for(let k=0;k<segments;k++){
   const g=.75+.3*Math.cos(2*Math.PI*(k+.5)/segments+a);
   quad(vertex(A,r,k),vertex(A,r,k+1),vertex(B,R,k+1),vertex(B,R,k),[.35*g,.213*g,.173*g],4);
  }
 }
 function spray(x,y,z,w,angle,tilt,tile,lum){
  const C=Math.cos(angle),S=Math.sin(angle),t=Math.cos(tilt),s=Math.sin(tilt);
  function v(i,j){
   const a=w*(i-.5),b=w*(.5-j);
   point([x+C*a-S*b*s,y+b*t,z+S*a+C*b*s],[i,j,lum],5+tile);
  }
  v(0,0);v(1,0);v(1,1);v(0,0);v(1,1);v(0,1);
 }
 for(const [x,z,H,pink] of orchard){
  const y=ground(x,z),a=rand()*6.28,W=H*(pink?.58:.48),stem=H*.048;
  const curve=f=>[x+.045*H*Math.sin(f*8)*Math.cos(a),y+H*f,z+.04*H*Math.sin(f*7)*Math.sin(a)];
  for(let j=0;j<7;j++){
   const b=j*.898,d=.47+rand()*.41,X=x+d*Math.sin(b),Z=z+d*Math.cos(b);
   limb(curve(.079),[X,ground(X,Z)-.09,Z],stem*.79,.035,6);
  }
  for(let j=0;j<8;j++)limb(curve(j*.1-.036),curve(j*.1+.064),stem*(1.23-.14*j),stem*(1.09-.14*j),10);
  const count=H>6?15:13;
  for(let j=0;j<count;j++){
   const f=j/(count-1),dir=a+j*2.39996+.32*rand(),radius=W*Math.sqrt(1-f)*(.63+.29*rand());
   const base=curve(.264+.37*f),Y=y+H*((pink?.63:.56)+(.32*f)+.09*rand());
   const at=(d,h,b)=>[x+d*Math.cos(b),h,z+d*Math.sin(b)];
   const knee=at(radius*.43,base[1]+(Y-base[1])*.39,dir-.24);
   const fork=at(radius*.78,base[1]+(Y-base[1])*.77,dir+.11);
   limb(base,knee,stem*(.58-.26*f),stem*.32,7);
   limb(knee,fork,stem*.35,stem*.17,6);
   for(let k=-2;k<=2;k++){
    const angle=dir+k*.31,reach=radius+W*(rand()-.4)*.36;
    const tip=at(reach,Y+(rand()-.54)*H*.17,angle);
    const root=Math.abs(k)===2?knee:fork;
    limb(root,tip,stem*.155,.014,4);
    const size=W*(.31+.2*rand());
    for(let l=0;l<(phone?4:7);l++){
     const t=l*2.4+dir,d=size*Math.sqrt(rand())*.67,h=(rand()-.44)*size*.88;
     const X=tip[0]+Math.cos(t)*d,Z=tip[2]+Math.sin(t)*d;
     const lum=.44+.42*f+.47*h/size+.24*rand()-.24*(X-x)/W;
     spray(X,tip[1]+h,Z,size*(.67+.48*rand()),t+rand(),(rand()-.5)*2.93,
      (pink?0:1)+(rand()<.48?2:0),lum);
    }
   }
  }
 }
 // Farther trees use fewer limbs and broader sprays to keep the skyline soft.
 for(let j=0;j<(phone?15:26);j++){
  const a=j*2.39996,d=16+rand()*11,x=d*Math.cos(a),z=6+d*Math.sin(a);
  if(Math.abs(x)<5.5||pathDistance(x,z)<1||orchard.some(([X,Z])=>Math.hypot(X-x,Z-z)<3.1))continue;
  const h=2.5+rand()*3.6,y=ground(x,z),pink=rand()<.28;
  limb([x,y-.23,z],[x,y+h*.72,z],.17,.075,6);
  for(let k=0;k<8;k++){
   const t=k*2.4,r=h*.32*Math.sqrt(k/8),X=x+r*Math.sin(t),Y=y+h*(.92-.041*k),Z=z+r*Math.cos(t);
   limb([x,y+h*.36,z],[X,Y,Z],.082,.025,4);
   for(let m=0;m<9;m++)spray(X+(rand()-.5)*h*.32,Y+(rand()-.5)*h*.27,Z+(rand()-.5)*h*.32,
     h*(.26+rand()*.24),m*2.4,rand()*2.7-1.35,(pink?0:1)+(m%2)*2,.83-.055*k+.15*rand());
  }
 }
 for(const [x,z,H,kind] of groves){
  const y=ground(x,z),w=H*.23;
  limb([x,y-.25,z],[x,y+.82*H,z],.18,.046,6);
  if(kind===0){
   // Tiers of blue-green evergreen branches.
   for(let j=0;j<5;j++)taper(x,y+H*(.23+j*.135),z,H*.35,w*(1.19-.175*j),.02,[.07+.02*j,.255+.035*j,.205+.021*j],8);
  }else if(kind===1){
   // Narrow, tall cypresses.
   taper(x,y+.19*H,z,.4*H,w*.35,w*.58,[.145,.38,.195],8);
   taper(x,y+.59*H,z,.62*H,w*.58,.01,[.19,.43,.225],8);
   for(let m=0;m<11;m++)spray(x,y+H*(.37+.055*m),z,w*1.38,m*2.4,.13,1,.85);
  }else{
   // Pendulous willows and broad double-flowering cherry canopies.
   const willow=kind===2;
   for(let m=0;m<10;m++){
    const a=m*2.4,r=w*(1.1+.41*Math.sin(m)),X=x+Math.cos(a)*r,Z=z+Math.sin(a)*r,Y=y+H*(.75+.08*Math.cos(m*3));
    limb([x,y+H*.43,z],[X,Y,Z],.089,.03,4);
    for(let k=0;k<4;k++){
     const dy=willow?-.104*H*k:.12*H*Math.sin(k*2+m);
     spray(X+.16*Math.sin(k*7),Y+dy,Z+.21*Math.sin(m*k),w*(willow?1.14:1.67),a+k*1.44,willow?.17:k*.5,Number(willow)+2*(m%2),.91+.14*Math.cos(m)-.055*k);
    }
   }
  }
 }
 return new Float32Array(data);
}

let third=false,sitting=false,overhead=false,viewStart=0,phaseOffset=0;
function closeToSeat(){return Math.hypot(px,pz-6)<2.5}
function toggleSeat(){
 if(mode!=='walking'||paused||(!sitting&&!closeToSeat()))return;
 if(duo.kind)leavePose();
 if(sitting&&$('#dayChoice').value!=='auto')phaseOffset=Number($('#dayChoice').value)-elapsed/120;
 sitting=!sitting;third=overhead=false;clearInput();
 px=seatX();pz=sitting?6.17:4.94;
 look=yaw=tilt=pitch=altitude=velocity=pace=0;
 if(sitting)unlockMouse();
 else if(matchMedia('(any-pointer:fine)').matches)lockMouse();
 seatUI();
}
function toggleAerial(){
 if(!sitting||paused)return;
 unlockMouse();clearInput();third=false;overhead=!overhead;viewStart=clock;
 look=pitch=0;verseAnchor=null;$('#aerial').blur?.();seatUI();
}
function seatUI(){
 document.body.classList.toggle('seated',sitting);
 document.body.classList.toggle('flying',overhead);
 const show=mode==='walking'&&!paused&&(!duo.kind||sitting)&&!overhead&&(sitting||closeToSeat());
 $('#benchControls').hidden=!show;
 const label=sitting?'Stand up':matchMedia('(any-pointer:coarse)').matches?'Sit on bench':'Sit on bench · E';
 if($('#sit').textContent!==label)$('#sit').textContent=label;
 $('#third').hidden=!sitting;
 const angleLabel=third?'Seat view':phone?'Third person':'Third person · C';
 if($('#third').textContent!==angleLabel)$('#third').textContent=angleLabel;
 $('#wish').disabled=clock-wishStart<8;
 $('#wish').hidden=$('#lookbook').hidden=!sitting;
 $('#aerial').hidden=$('#dayChoice').hidden=!sitting;
 const cameraLabel=overhead?'Seat view':'Aerial view';
 if($('#aerial').textContent!==cameraLabel)$('#aerial').textContent=cameraLabel;
}
function benchCamera(path){
 path.bank=0;path.yaw=look;
 path.horizon=.55+pitch;path.height=1.26;
 if(!overhead&&!third)return;
 if(overhead){
  Object.assign(path,gardenFilm((clock-viewStart)*(reduced?.42:1),true));
  return;
 }
 const angle=.32+look,r=innerWidth<innerHeight?5:3.56;
 const X=-r*Math.sin(angle),Z=6-r*Math.cos(angle),H=ground(0,6)+2.04;
 path.z=Z;path.side=X-.54*Math.sin(.48*Z);path.yaw=angle;
 path.height=H-ground(X,Z);
 path.horizon=.602-.89*(H-ground(0,6)-.83)/r+pitch;
}
// Reduced-detail projection for browsers without WebGL2. Reuse the same geometry.
let fallbackObjects;
function drawOverlook(c,w,h,x,y,z,yaw,horizon,night,guest,groundLayer){
 const ca=Math.cos(yaw),sa=Math.sin(yaw);
 function project(X,Y,Z){
  const d=(X-x)*sa+(Z-z)*ca;
  if(d<.07)return null;
  const f=.89*h/d;
  return [w/2+f*((X-x)*ca-(Z-z)*sa),h*horizon+f*(y-Y),d];
 }
 function polygon(points,color){
  if(points.some(p=>!p))return;
  c.beginPath();for(const p of points)c.lineTo(p[0],p[1]);c.closePath();
  c.fillStyle=color;c.fill();
 }
 if(groundLayer){
  const sand=night>.6?'#674656':'#cb9162';

  for(let i=-40;i<40;i++){
   const off=z*2;

   for(const side of [0,1]){
    const a=(i+(side?x*2:off))*.5,b=a+.5;
    if(!side&&a>6)continue;
    const verts=[[a,-1],[a,1],[b,1],[b,-1]].map(([u,s])=>{
     const X=side?u:mainPath(u)+s*.72,Z=side?3.65+.16*Math.abs(u)+.41*Math.sin(.76*u)+s*.58:u;
     return project(X,ground(X,Z),Z);
    });
    polygon(verts,sand);
   }
  }
  return;
 }
 if(!fallbackObjects){
  // Bin static faces once instead of projecting the entire orchard every frame.
  const all=scenery(false),cells=new Map();
  for(let i=152*172*42;i<all.length;i+=42){
   const X=4*Math.floor(all[i]/4)+2,Z=4*Math.floor(all[i+2]/4)+2,id=X+','+Z;
   if(!cells.has(id))cells.set(id,{X,Z,faces:[]});
   const cell=cells.get(id);
   for(let k=i;k<i+42;k++)cell.faces.push(all[k]);
  }
  fallbackObjects=Array.from(cells.values(),({X,Z,faces})=>({X,Z,mesh:new Float32Array(faces)}));
 }
 const faces=[];
 const meshes=visitors(guest),fleet=wishMesh(clock);
 if(fleet)meshes.push(fleet);
 for(const cell of fallbackObjects){
  const dx=cell.X-x,dz=cell.Z-z,d=dx*sa+dz*ca;
  if(d< -6||d>(lightMode?28:46)||Math.abs(dx*ca-dz*sa)>Math.max(d,0)*w/(1.78*h)+7)continue;
  meshes.push(cell.mesh);
 }
 for(const data of meshes){
  for(let i=0;i<data.length;i+=42){
   const ps=[0,7,14,35].map(j=>project(data[i+j],data[i+j+1],data[i+j+2]));
   if(ps.some(p=>!p)||ps.every(p=>p[0]<0)||ps.every(p=>p[0]>w))continue;
   const material=data[i+6];
   if(material>=5){
    const tint=(material%2?[255,148,177]:[91,153,64]).map(n=>Math.floor(n*data[i+5]*(1-night*.52)));
    faces.push({ps,tint,d:ps.reduce((n,p)=>n+p[2],0),leaf:true});continue;
   }
   const tint=[0,1,2].map(j=>Math.round(255*data[i+3+j]*(data[i+6]===2?1:1-night*.45)));
   faces.push({ps,tint,d:ps.reduce((n,p)=>n+p[2],0)});
  }
 }
 faces.sort((a,b)=>b.d-a.d);
 for(const face of faces){
  const rgb='rgb('+face.tint.join(',')+')';
  if(!face.leaf){polygon(face.ps,rgb);continue}
  const [a,b,d]=face.ps;
  c.fillStyle=rgb;c.beginPath();c.ellipse((a[0]+d[0])/2,(a[1]+d[1])/2,Math.hypot(a[0]-b[0],a[1]-b[1])*.53,Math.hypot(b[0]-d[0],b[1]-d[1])*.4,Math.atan2(b[1]-a[1],b[0]-a[0]),0,Math.PI*2);c.fill();
 }
}

const seatedModels=new Map();
function visitors(guest){
 if(mode==='walking'&&pair.remote&&['hands','carry'].includes(duo.kind))return linkedModels();
 const group=[],connected=typeof pair!=='undefined'&&pair.remote;
 const together=!!(connected?.walking&&connected.sit&&sitting);
 function seated(x,style){
  const rest=duo.kind==='rest'&&x>0;
  const id=[x,style,together,rest].join('/');
  if(!seatedModels.has(id))seatedModels.set(id,scenery(true,{sit:true,x,style,together,rest}));
  group.push(seatedModels.get(id));
 }
 if(bodyView())group.push(scenery(true,myPose()));
 else if(guest)seated(connected?seatX():0,typeof pair==='undefined'?0:myLook());
 if(connected?.walking){
  const style=outfits[connected.style]?connected.style:Number(pair.host);
  if(connected.sit)seated(-seatX(),style);
  else group.push(scenery(true,{...connected,style}));
 }
 return group;
}
let paper,lanternFleet;
function wishMesh(time){
 const age=time-wishStart;
 if(age<0||age>29)return null;
 paper??=scenery('wish');
 lanternFleet??=new Float32Array(paper.length*15);
 for(let n=0;n<15;n++){
  const t=Math.max(0,age-n*.38);
  const k=Math.min(1,t*1.7,Math.max(0,(23-t)*.45));
  const x=(n%2?1:-1)*(.66+n*.25)+.32*Math.sin(t*.62+n);
  const z=8.8+n*.35+t*.54,y=1.48+t*(.49+.11*Math.sin(n*27))+.11*Math.sin(n+t*2);
  wishLights.set([x,y+k*.17,z,1.04*k],n*4);
  for(let i=0;i<paper.length;i+=7){
   const j=n*paper.length+i;
   lanternFleet[j]=x+paper[i]*k;lanternFleet[j+1]=y+paper[i+1]*k;lanternFleet[j+2]=z+paper[i+2]*k;
   for(let a=3;a<7;a++)lanternFleet[j+a]=paper[i+a];
  }
 }
 return lanternFleet;
}
