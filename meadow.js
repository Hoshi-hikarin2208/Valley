const climate={fx:[0,0,0,0],mood:[0,0,0],mode:"clear"};
'use strict';
// Coordinates are in metres. Positive Z points along the walk.
// Hit testing uses the projected bloom, including the current wind and contact bend.
let heldGeometry;
// name, petal profile, count, width, centre radius, centre height, stalk, scale, tilt, palette
const extraBlooms=[
 ['Anemone','silk',8,.46,.25,.19,1,.95,.92,'ef255e a55eff fff5df'],
 ['Black-eyed Susan','ray',13,.19,.32,.28,1.13,.89,.9,'ffba05 ff7221 ffee65'],
 ['Chrysanthemum','curl',34,.15,.12,.52,1,1,.85,'fff9e9 fd8aa3 f5bd22'],
 ['Lavender','spire',28,.14,.06,.16,1.25,.88,.22,'8155ef c19bff 7053d2'],
 ['Hibiscus','ruffle',5,.62,.13,.32,1.12,1.12,.86,'ff2a4e ff8946 ffbada'],
 ['Buttercup','cup',5,.46,.22,.2,.78,.75,.8,'ffe21a ffb10b fff889'],
 ['Star jasmine','pinwheel',5,.26,.1,.13,1,.76,.78,'fffdf2 ffe2bc ffdcee'],
 ['Aster','needle',26,.115,.21,.15,1.05,.93,.9,'9761ff d87fff f7ccff'],
 ['Ranunculus','shell',27,.47,.13,.44,.87,.94,.63,'ffa466 fd4761 ffe8c4'],
 ['Morning glory','trumpet',5,.56,.08,.09,1.05,.92,.86,'3d7bff e357ae 8550ff'],
 ['Carnation','frill',19,.53,.11,.4,.96,.93,.78,'ed2351 ffa2c3 fff0ec'],
 ['Lupine','spire',34,.24,.07,.15,1.28,1.07,.18,'525bdc df5299 ffe194'],
 ['Zinnia','tiers',24,.26,.23,.36,.96,.97,.8,'fc4e27 ff2785 e7ee64'],
 ['Primrose','heart',5,.52,.17,.17,.75,.76,.9,'fff18b ff72a3 938eff'],
 ['Crocus','goblet',6,.31,.1,.47,.72,.81,.28,'ffc010 9255ee eadbff'],
 ['Garden pink','fringe',5,.49,.1,.16,.93,.84,.91,'f71d82 ffbacc f8eee4'],
 ['Magnolia','scoop',9,.43,.16,.46,1.07,1.15,.45,'ffdae9 fffdf6 fc87ad'],
 ['Gazania','stripe',16,.185,.22,.19,.85,1,.88,'ff7515 ffe135 ff627c'],
 ['Hydrangea','cluster',13,.18,.06,.12,1.08,1.09,.62,'78a9ff d3a9ff ff9fc9'],
 ['Plumeria','spiral',5,.39,.11,.13,1,.94,.82,'ffebd5 fff8b3 ffa2bf'],
 ['Columbine','spurs',10,.27,.15,.25,1.14,1,.65,'7362f6 f05261 f7abdd'],
 ['Scabiosa','cushion',14,.24,.42,.32,1.17,.88,.75,'8c88ff cf69a8 ebc2ff'],
 ['Verbena','cluster',8,.22,.05,.11,.9,.84,.84,'ff3b69 ae40f5 fdbbce'],
 ['Spider lily','ribbon',8,.1,.08,.13,1.18,1.04,.72,'ff3818 fff6db ff9966'],
 ['Camellia','camellia',20,.51,.14,.32,1.08,1.11,.72,'ff3956 ffcadb fff0e6'],
 ['Lotus','lotus',16,.32,.24,.27,.96,1.21,.57,'ff98c3 fff4f4 ffc977'],
 ['Snowdrop','drop',6,.28,.085,.08,.69,.73,.28,'fffffa f3faff e9ffd4'],
 ['Mexican sunflower','ray',11,.31,.25,.28,1.24,1.03,.98,'ff681a ffac18 ff3822'],
 ['Delphinium','spire',23,.28,.07,.11,1.37,.98,.19,'433ddd 46afff dab9ff'],
 ['Orchid','orchid',6,.44,.19,.19,1.05,1.13,1.07,'df52fa fff4ef ff7fc5'],
 ['Hollyhock','ruffle',7,.55,.14,.24,1.29,1.14,.88,'932343 ff588c f9c197'],
 ['Phlox','cluster',10,.23,.07,.15,.89,.95,.77,'ed5daa c8abff fff4eb'],
 ['Freesia','funnel',6,.39,.095,.28,1,.95,.8,'ffbd17 fff6db e76ba6'],
 ['Coreopsis','notch',8,.37,.21,.18,.95,.87,.9,'ffbc05 ff7633 ffee5c'],
 ['Edelweiss','star',11,.175,.24,.22,.72,.78,.7,'fffbe8 f1fff2 fff6cd'],
 ['Sweet William','fringe',7,.39,.15,.2,.88,.8,.86,'c71145 ff5992 fff9ef'],
 ['Moonflower','moon',5,.65,.09,.27,1.11,1.15,.67,'fffdf4 dbeaff e1d7ff fff4ca'],
 ['Flame lily','flame',6,.21,.095,.12,1.24,1.13,.79,'ff3917 ff8427 ffca33 ff2861'],
 ['Passionflower','corona',10,.22,.27,.32,1.09,1.18,.8,'9a66fd f5d3fe 5668ff ff95cb'],
 ['Fuchsia','skirts',8,.26,.12,.13,1.23,.92,.37,'fa1873 932cd6 ff808e ce3664'],
 ['Calendula','sunburst',27,.138,.23,.2,.93,.95,.91,'ff9213 ffc327 f75e16 fff19b'],
 ['Balloon flower','balloon',5,.51,.11,.28,.85,.97,.59,'6d5ce6 92b4ff ffccea fcfaff'],
 ['Paperwhite','paper',6,.28,.145,.27,.92,.9,.78,'fffffd fff3ce fff7e6 f5f6ff'],
 ['Gardenia','fold',17,.46,.09,.39,.94,1.07,.65,'fffde4 fff6cc fff4e7 ffe4ed'],
 ['Meadow saffron','chalice',6,.28,.13,.49,.72,.89,.34,'d781eb f2b8ff b272ea e56bba'],
 ['Pincushion protea','pin',35,.073,.3,.31,1.18,1.07,.69,'ff862b fe5030 fdd439 f95573'],
 ['Borage','borage',5,.36,.17,.17,.9,.83,.95,'5179ff 77afff a26edd fff6ff'],
 ['Sea holly','bract',15,.13,.34,.5,1.1,.92,.75,'648cdb 7847cb a5dcea 4664c3'],
 ['Lisianthus','silkwave',16,.53,.12,.27,1.1,1.04,.76,'9f6eff f291bc fff4da 7b65cf'],
 ['Tiare','twist',7,.31,.13,.16,.88,.89,.73,'fffcec fffcca fff7f4 fce6e4'],
 ['Chocolate cosmos','velvet',8,.35,.24,.2,1.14,.94,.88,'851934 972648 b33946 7a2357'],
 ['Queen Anne’s lace','cluster',21,.133,.08,.12,1.32,1.13,.68,'fffbe9 fdf5fb f2efff fff1e6'],
 ['Sweetheart','valentine',5,.52,.16,.17,.92,1.05,.88,'dc1846 ff587f ffa5b7 fff4ea'],
 ['Starlight','comet',10,.19,.16,.16,1.17,1.08,.79,'606ee7 e7eaff 81d6fa b685fa'],
 ['Silk fan','fan',6,.6,.13,.24,1.08,1,.81,'fc7e52 f7ce69 e0549b ffa4e2'],
 ['Butterfly pea','wings',4,.52,.14,.23,1.13,1.05,.99,'4536bc 937fea 479dfa acd5ff'],
 ['Coral fountain','fountain',14,.121,.16,.16,1.21,1,.68,'ef4239 ff915e ffce81 fa628b'],
 ['Honey curl','coil',8,.225,.19,.18,1,1.02,.77,'f89119 f9cc43 ffecc1 ff5b30'],
 ['Crystal crown','crystal',12,.21,.14,.14,.91,.96,.83,'7de2dd 92b4ff f3fcff d19eff'],
 ['Moon sail','sail',3,.69,.18,.25,1.17,1.1,.8,'fdf4db e0c1ff ffa7d8 a4d4ff']
].map(([name,profile,count,width,size,cy,height,scale,tilt,palette])=>({
 name,profile,count,width,size,cy,height,scale,tilt,palette,k:14,
 lo:count>16?Math.ceil(count*.55):count,
 part:['Anemone','Black-eyed Susan','Gazania','Chocolate cosmos','Borage','Sea holly'].includes(name)?4:3
}));

const pickable=[], harvested=new Set();
function recordBloom(p,key,x,y,r,depth){
 if(x < -r||y < -r||x>innerWidth+r||y>innerHeight+r)return;
 pickable.push({key,x,y,r,depth,type:p.type,color:p.data.slice(8,11)});
}
function meadow(surface) {
const gl=surface.getContext('webgl2',{alpha:false,antialias:!phone});
const {sin,cos,PI,pow}=Math, tau=2*PI;
let seed=2047;
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const mix=(a,b,t)=>a+(b-a)*t;
function ease(x){x=Math.min(1,Math.max(x,0));return x*x*(3-2*x)}
const trail=z=>.54*sin(.48*z);
const land=ground;
// 0-8 are the original blooms; the rest feed the new tulips, lilies, sunflowers and peonies.
const colors=[
 [1,.19,.42],[1,.62,.73],[.86,.026,.11],[1,.72,.49],[1,.36,.19],[1,.91,.77],[.65,.47,1],[1,.38,.66],[1,.68,.14],
 [1,.42,.5],[1,.84,.2],[.93,.2,.55],
 [1,.68,.84],[1,.96,.94],
 [1,.76,.1],[.98,.46,.1],
 [.82,.2,.38],[.76,.5,1],
 [.23,.4,1],[.53,.79,1],[1,.46,.65],[1,.96,.87],
 [.52,.28,1],[.37,.73,1],[1,.32,.06],[1,.81,.24],
 [.84,.16,.65],[1,.58,.32],[.43,.19,.91],[.36,.64,1],
 [1,.91,.13],[1,.97,.83],[.97,.24,.44],[.6,.2,.82],[.18,.71,1],[1,.42,.74]
];
// Flower species: 0 rose, 1 poppy, 2 daisy, 3 tulip, 4 lily, 5 sunflower, 6 peony, 7 cornflower, 8 cosmos, 9 bellflower, 10 marigold, 11 dahlia, 12 iris, 13 daffodil, 14 coneflower, 15 forget-me-not.
const kinds=[0,0,0,1,1,2,2,1,2,3,3,3,4,4,5,5,6,6,7,7,8,8,9,9,10,10,11,11,12,12,13,13,14,14,15,15];
const shuffle=[0,28,18,3,9,30,20,12,5,26,24,14,34,1,7,22,16,32,10,6,21,13,31,2,19,4,29,15,23,35,8,17,27,25,33,11];
for(const [i,sp] of extraBlooms.entries()){
 for(const hex of sp.palette.split(' ')){
  colors.push([0,2,4].map(a=>parseInt(hex.slice(a,a+2),16)/255));
  kinds.push(i+16);
  shuffle.splice((colors.length*37)%shuffle.length,0,colors.length-1);
 }
}
const plants=[];
for(let j=0;j<336;j++)for(let i=0;i<132;i++){
  let x=(i+rand())*.255-16.83,z=((j<256?j:j-336)+rand())*.212-1;
  const lane=Math.abs(x-trail(z));
  const patch=sin(x*.86+z*.93)+sin(z*1.8-x*.7);
  const variety=rand()<.68?shuffle[Math.min(colors.length-1,Math.floor((patch+2)*colors.length/4))]:Math.floor(rand()*colors.length);
  const type=kinds[variety],extra=extraBlooms[type-16];
  let h=(.53+.4*rand()+.08*sin(x*3+z))*mix(.52,1,ease((lane-.08)*2.6))*(extra?.height??[1,1,1,1,1.04,1.25,1,1.12,1.16,1.04,.86,1.12,1.2,.94,1.15,.81][type]);
  let r=(.095+rand()*.105)*(extra?.scale??[1,.84,.61,.8,.9,.95,.88,.8,.93,.82,.89,1.03,.92,.86,.93,.66][type]);
  if(lane<.21)r*=.56;
  plants.push({x,z,h,r,type,data:[x,land(x,z),z,h,r,rand()*tau,(.32+rand()*.87)*(extra?.tilt??[1,1,1,.4,.75,1,1,.8,.82,.52,.9,.8,.36,.85,.91,1][type]),rand(),...colors[variety],0,0]});
}
plants.push(...plants.splice(0,256*132));
// Tile the original field in both directions. Only visit rows and columns inside the view bounds.
const springs=new Map();
let previous=0;
function visit(clock,x,z,yaw,spread,range,walking,emit){
 pickable.length=0;
 const dt=Math.min(.1,Math.max(0,clock-previous)); previous=clock;
 const ca=cos(yaw),sa=sin(yaw);
 const behind=walking===true&&bodyView(),playerX=behind?px:x,playerZ=behind?pz:z;
 if(!walking)springs.clear();
 // Track contact even behind the camera, so a quick turn shows the stems recovering.
 for(const [key,v] of springs){
   v.tx=v.tz=0;
   if(Math.hypot(v.x-playerX,v.z-playerZ)>4)springs.delete(key);
 }
 function scan(x0,x1,z0,z1,callback){
  for(let j=Math.floor((z0+1)/.212);j<=Math.floor((z1+1)/.212);j++){
   const row=((j+80)%336+336)%336*132;
   const shift=Math.floor((j+80)/336)*71.232;
   for(let i=Math.floor((x0+16.83)/.255);i<=Math.floor((x1+16.83)/.255);i++){
    const p=plants[row+(i%132+132)%132];
    callback(p,p.x+Math.floor(i/132)*33.66,p.z+shift,i,j);
   }
  }
 }
 if(walking===true)scan(playerX-1.4,playerX+1.4,playerZ-1.4,playerZ+1.4,(p,X,Z,i,j)=>{
   const a=X-playerX,b=Z-playerZ,d=Math.hypot(a,b);
   const force=.63*ease((1.34-d)/.89);
   if(!force)return;
   const key=i+','+j;
   let v=springs.get(key);
   if(!v)springs.set(key,v={x:X,z:Z,u:0,w:0,du:0,dw:0});
   const lateral=Math.tanh((a*ca-b*sa)*10);
   v.tx=force*(.8*lateral*ca+.32*a/(d+.01));
   v.tz=force*(-.8*lateral*sa+.32*b/(d+.01));
 });
 for(const v of springs.values()){
   const n=Math.ceil(dt*120);
   for(let k=0;k<n;k++){
    const step=dt/n,rate=v.tx||v.tz?23:9;
    v.du+=((v.tx-v.u)*rate*rate-1.32*rate*v.du)*step;
    v.dw+=((v.tz-v.w)*rate*rate-1.32*rate*v.dw)*step;
    v.u+=v.du*step;v.w+=v.dw*step;
   }
 }
 const rx=range*spread*Math.abs(ca),rz=range*spread*Math.abs(sa);
 scan(x+Math.min(0,range*sa-rx)-1,x+Math.max(0,range*sa+rx)+1,
      z+Math.min(0,range*ca-rz)-1,z+Math.max(0,range*ca+rz)+1,(p,X,Z,i,j)=>{
   const dx=X-x,dz=Z-z,depth=dz*ca+dx*sa,across=dx*ca-dz*sa;
   if(depth>range||depth<.05||Math.abs(across)>depth*spread+1)return;
   if(walking&&(pathDistance(X,Z)<0))return;
   const dist=dx*dx+dz*dz;
   const near=behind?(X-playerX)**2+(Z-playerZ)**2<17:dist<17;
   const key=walking&&(near||harvested.size)?i+','+j:null;
   if(key&&harvested.has(key))return;
   const v=near?springs.get(key):null;
   emit(p,X,Z,depth,across,dist,v?v.u:0,v?v.w:0,key);
 });
}
const specs=[
 {k:0,count:26,lo:11,width:.63,size:.105,cy:.48,part:3},                                   // rose
 {k:1,count:9,lo:9,width:.48,size:.255,cy:.19,part:3},                                     // poppy
 {k:1,count:14,lo:14,width:.205,size:.255,cy:.19,part:3},                                  // daisy
 {k:2,count:6,lo:6,width:.34,size:.07,cy:.16,part:3},                                      // tulip
 {k:3,count:6,lo:6,width:.33,size:.09,cy:.22,part:3},                                      // lily
 {k:4,count:26,lo:14,width:.2,size:.42,cy:.13,part:4},                                     // sunflower
 {k:0,count:22,lo:12,width:.5,size:.15,cy:.33,part:3,shrink:.55,l0:.13,l1:.42,ruffle:2.4}, // peony
 {k:5,count:15,lo:10,width:.21,size:.26,cy:.32,part:4}, // cornflower
 {k:6,count:8,lo:8,width:.42,size:.22,cy:.16,part:3}, // cosmos
 {k:7,count:5,lo:5,width:.48,size:.09,cy:.33,part:3}, // bellflower
 {k:8,count:28,lo:14,width:.31,size:.17,cy:.6,part:3}, // marigold
 {k:9,count:36,lo:18,width:.205,size:.12,cy:.55,part:3}, // dahlia
 {k:10,count:6,lo:6,width:.41,size:.09,cy:.22,part:3}, // iris
 {k:11,count:6,lo:6,width:.36,size:.13,cy:.12,part:3}, // daffodil
 {k:12,count:15,lo:11,width:.18,size:.34,cy:.44,part:4}, // coneflower
 {k:13,count:5,lo:5,width:.55,size:.21,cy:.18,part:3}, // forget-me-not
 ...extraBlooms
];
// Build curved, double-sided petal surfaces and their normals at three levels of detail.
function geometry(species,lod){
 const vertices=[],indices=[];
 function grid(nx,ny,part,fn){
  const start=vertices.length/9;
  for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
   const u=i/nx,v=j/ny,p=fn(u,v),du=fn(u+.001,v),dv=fn(u,v+.001);
   const [a,b,c]=du.map((x,k)=>x-p[k]),[d,e,f]=dv.map((x,k)=>x-p[k]);
   const n=[b*f-c*e,c*d-a*f,a*e-b*d],len=Math.hypot(...n)||1;
   vertices.push(...p,...n.map(x=>x/len),part,v,u);
   const s=start+i+j*(nx+1);
   if(i*j)indices.push(s-nx-2,s-nx-1,s,s-nx-2,s,s-1);
  }
 }
 function polar(a,r,w,y){return [cos(a)*r-sin(a)*w,y,sin(a)*r+cos(a)*w]}
 if(lod<2){
  grid(lod?3:6,lod?2:5,0,(u,v)=>polar(u*tau,.006,0,v));
  for(let i=0;i<(lod?5:10);i++){
   const angle=i*2.4,base=.08+i*(lod?.14:.07);
   grid(lod?1:2,lod?2:5,1,(u,v)=>polar(angle,v*.19,(u-.5)*.079*sin(v*PI),base+.17*v+.064*sin(PI*v)+.027*Math.abs(u-.5)));
  }
 }
 for(let i=0;i<[17,7,2][lod];i++){
  const a=i*2.4,b=.19*rand(),l=.28+.51*rand();
  grid(1,lod?1:3,0,(u,v)=>polar(a,b+.17*v*v,(u-.5)*(.014+.008*rand())*(1.01-v),v*l));
 }
 if(lod===2){
  grid(10,1,2,(u,v)=>polar(u*tau,v*(.85+.13*cos(5*u*tau)),0,.24*v+.14*cos(5*u*tau)*v));
 }else{
  const sp=specs[species],k=sp.k;
  const count=lod?sp.lo:sp.count;
  if(sp.profile==='spire'||sp.profile==='cluster'){
   const top=sp.profile==='spire'?1.09:.56;
   grid(6,3,5,(u,v)=>polar(tau*u,.042-.019*v,0,top*v));
  }
  for(let i=0;i<count;i++){
   const q=i/count,ring=i%2,layered=k===0;
   const shrink=sp.shrink||.78,ruf=sp.ruffle||1;
   let angle=i*2.39996;
   if(k===2||k===3||k>=5&&k<=7||k>=10)angle=i*tau/count+(k===3?.1:0);
   if(k===14&&['pin','fold','sunburst','silkwave','camellia','curl','shell','frill','tiers','spire'].includes(sp.profile))angle=i*2.39996;
   if(k===4)angle=Math.floor(i/2)*2*tau/count+ring*tau/count;
   const length=layered?1-shrink*q:k===4?(ring?.88:1)-.05*rand():1-.12*rand();
   const width=sp.width*length*(k===4?sp.count/count:1)*(k===3?(ring?1.12:.94):1);
   const lift=layered?(sp.l0||.19)+(sp.l1||.58)*q:.09+.23*rand();
   if(sp.profile==='cluster'){
    // A domed group of tiny four-petalled florets.
    const a=i*2.39996,r=.81*Math.sqrt(q),cx=r*cos(a),cz=r*sin(a),cy=.56-.48*r*r;
    if(!lod)grid(4,2,5,(u,v)=>[cx*v+.022*cos(tau*u),cy*v,cz*v+.022*sin(tau*u)]);
    for(let j=0;j<4;j++)grid(lod?2:4,lod?2:4,2,(u,v)=>{
     const [x,y,z]=polar(a+j*PI/2,.28*v,sp.width*(2*u-1)*sin(2.72*v),.11*v);
     return [cx+x,cy+y-.48*(cx*x+cz*z),cz+z];
    });
    if(!lod)grid(5,2,3,(u,v)=>[cx+.046*sin(v*PI)*cos(tau*u),cy+.056*cos(v*PI),cz+.046*sin(v*PI)*sin(tau*u)]);
    continue;
   }
   grid(lod?3:11,lod?3:7,2,(u,v)=>{
    const w=2*u-1;
    let radius,span,y;
    if(k===14){
     const bell=sin(PI*v),edge=w*w,rim=v**5;
     radius=.06+.9*v;span=width*w*sin(2.45*v);y=.1*v+.13*edge*v+.07*bell;
     switch(sp.profile){
      case 'valentine':span=width*w*sin(2.25*v);radius-=rim*(.24*Math.exp(-22*edge)+.17*edge);y+=.13*edge*v;break;
      case 'comet':span=width*w*bell**2;radius*=ring?.52:1.16;y+=ring*.42*v-.15*rim;break;
      case 'fan':span=width*w*v;radius-=.13*edge*rim;y+=.095*v*cos(15*w)+.21*v*v;break;
      case 'wings':span=width*w*sin(2.8*v);radius*=ring?.64:1.1;y+=.36*v+.31*w*v*(ring?-1:1);break;
      case 'fountain':radius=.64*(1-cos(v*2.1));span=width*w*bell;y=.82*sin(2.9*v)+.12*ring*v;break;
      case 'coil':radius=.08+.77*v+.16*sin(5*v);span=width*w*bell+.39*v*v;y=.19*v+.18*sin(6*v)+.25*edge*v;break;
      case 'crystal':radius*=ring?.52:.88;span=width*w*(1-Math.abs(2*v-1));y=.18*v+.56*ring*v+.15*Math.abs(w)*bell;break;
      case 'sail':span=width*w*sin(2.49*v);y=.24*v+.49*w*v+.36*bell;radius-=.22*edge*v;break;
      case 'moon':radius=.052+.935*v**2;span=.728*radius*w;y=.73*v-.21*rim+.16*edge*v+.07*w*v;break;
      case 'flame':radius=.16+.69*sin(2.72*v);span=width*w*bell+.066*sin(12*v)*bell;y=.96*v-.32*bell+.079*w*sin(15*v);break;
      case 'corona':radius=.1+.93*v;span=width*w*sin(PI*v**1.15);y=.16*bell-.15*rim+.08*ring;break;
      case 'skirts':radius=ring?.31*sin(v*2.56):.66*v;span=w*width*bell;y=ring?-1.07*v:-.63*bell+.2*v;break;
      case 'sunburst':radius=.18+(.91-.49*q)*v;span=width*w*sin(v*2.68);y=.07+.43*v*q+.04*sin(7*w)*rim;break;
      case 'balloon':radius=.07+.8*v;span=width*w*sin(PI*v**1.68);y=.6*v*v+.21*edge*bell;break;
      case 'paper':radius=.05+.96*v;span=width*w*bell;y=.01+.18*edge*bell+.08*ring+.11*rim;break;
      case 'fold':radius=(1-.68*q)*sin(v*1.8);span=(width*w*bell+.29*v*v)*(1-.4*q);y=.16*v+.34*q+.14*w*bell+.17*edge*v;break;
      case 'chalice':radius=.05+.57*sin(v*1.39);span=width*w*sin(PI*v**1.13);y=1.14*v+.07*ring-.19*rim;break;
      case 'pin':radius=.19+(1-.91*q)*v*.93;span=width*w*(.2+.77*rim);y=.37*v+.55*q*v+.16*sin(4*v);break;
      case 'borage':radius=.09+.96*v;span=width*w*sin(PI*v**.64);y=.29*bell-.18*rim+.13*edge;break;
      case 'bract':radius=.21+.76*v;span=width*w*bell*(1+.34*cos(27*v));y=.18*ring-.22*rim+.12*edge*bell;break;
      case 'silkwave':radius=(.87-.51*q)*v;span=width*w*sin(2.44*v);y=.33*v+.37*q+.13*sin(9*w+i)*v*v+.19*edge*v;break;
      case 'twist':radius=.04+.92*v;span=width*w*bell-.31*v*v;y=.09*v+.21*w*bell+.11*rim;break;
      case 'velvet':radius=.13+.88*v-.11*rim*(edge+Math.abs(sin(6*w)));span=width*w*sin(v*2.25);y=.12+.23*rim+.11*edge;break;
      case 'camellia':radius=(1-.68*q)*Math.sin(1.93*v);span=width*w*(1-.55*q)*sin(2.5*v);y=.39*q+.27*v*v+.17*edge*bell;break;
      case 'lotus':radius=(ring?.55:1.04)*v;span=width*w*bell;y=.07+v*v*(ring?.94:.43)+.16*edge*bell;break;
      case 'drop':radius=.055+.37*v;span=width*w*bell;y=-.91*v+.08*bell;break;
      case 'orchid':radius=(i===0?.66:1)*v;span=width*w*sin(PI*v**1.49)*(ring?.71:1);y=i===0?.06-.41*rim:.19*bell+.23*ring*v+.13*edge*v;break;
      case 'funnel':radius=.09+.78*v**2;span=width*w*v;y=.92*v-.21*rim+.12*edge*v;break;
      case 'notch':radius-=rim*(.16*edge+.1*cos(9*w));span=width*w*sin(2.01*v);y+=.09*rim;break;
      case 'star':radius*=ring?.68:1;span=width*w*sin(PI*v**.76);y=.09+.25*ring*v+.065*edge*bell;break;
      case 'silk':radius-=.19*edge*rim;y+=.07*rim*sin(w*6+i)+.07*ring;break;
      case 'ray':radius=.23+.77*v;span=width*w*sin(PI*v**.65);y=.07+.06*bell-.22*rim;break;
      case 'curl':radius=(1-.8*q)*sin(v*2.15);span=width*w*bell;y=.12+.55*q+.43*rim+.14*edge*bell;break;
      case 'spire':{
       const f=(1-.72*q)*(species===19?.7:1);
       radius=.03+f*.62*v;span=w*width*f*sin(v*2.67);y=1.04*q+f*(.23*v+.19*bell+.08*edge);break;
      }
      case 'ruffle':radius-=.21*rim*edge;y+=.13*v*sin(9*w+i)+.18*rim;span+=.14*v*v;break;
      case 'cup':radius=.05+.77*v-.14*edge*rim;y=.06+.43*v*v+.12*edge;break;
      case 'pinwheel':span=w*width*bell+.46*v*v;y+=.14*w*bell;break;
      case 'needle':span=w*width*sin(PI*v**.68);radius*=ring?.84:1;y+=ring*.21*v;break;
      case 'shell':radius=(1-.68*q)*sin(v*2.22);span*=1-.52*q;y=.13*q+.44*v+.19*q*bell+.14*edge*v;break;
      case 'trumpet':radius=.06+.89*v*v-.12*edge*rim;span=.68*radius*w;y=.83*v-.18*rim+.05*edge;break;
      case 'frill':radius=(1-.67*q)*v-.075*rim*cos(16*w);span*=1-.6*q;y=.21*q+.32*v+.12*v*sin(14*w+i);break;
      case 'tiers':radius=(1-.57*q)*v;span*=1-.34*q;y=.35*q+.13*v+.11*edge;break;
      case 'heart':radius-=rim*(.2*edge+.15*Math.exp(-22*edge));span=width*w*sin(2.08*v);break;
      case 'goblet':radius=.035+.39*sin(2.03*v);span=width*w*bell;y=1.07*v+.08*edge*bell;break;
      case 'fringe':radius-=rim*(.14*Math.abs(sin(12*w))+.14*edge);span=width*w*v;break;
      case 'scoop':radius=(ring?.53:.91)*v;span=width*w*bell;y=.04+v*v*(ring?.93:.52)+.18*edge*bell;break;
      case 'stripe':span=width*w*sin(PI*v**.56);y+=.22*rim+.095*ring;break;
      case 'spiral':span=width*w*sin(2.51*v)+.33*v*v;y+=.23*w*v;radius-=.16*edge*rim;break;
      case 'spurs':radius=(ring?.58:1.08)*v;span=width*w*bell;y=ring?.54*v:.22*bell-.29*rim;break;
      case 'cushion':radius=.28+.62*v-.11*rim*cos(5*w);y=.12-.16*v+.1*edge;break;
      case 'ribbon':radius=sin(v*2.32);span=w*width*bell+.34*v*v;y=.36*bell-.39*rim+.08*sin(13*v+i);break;
     }
    }else if(k===9){
     // Nested quills with rolled edges and gradually shorter inner petals.
     radius=.08+(1-.85*q)*v;
     span=width*w*sin(PI*v**.65)*(1-.48*q)*(lod?1.45:1);
     y=.1+.38*q+(.1+.28*q)*v+.15*w*w*sin(v*PI)+.09*v**4;
    }else if(k===10){
     radius=ring?.08+.38*sin(v*2.63):.06+.94*v;
     span=width*w*sin(PI*v**.78)*(ring?.76:1);
     y=ring?.94*v+.14*sin(v*PI):.36*sin(v*PI)-.22*v+.07*sin(11*w)*v;
    }else if(k===11){
     radius=.08+.94*v;
     span=width*w*sin(PI*v**.74);
     y=.13*v+.12*w*w*v+.065*ring;
    }else if(k===12){
     radius=.2+.74*v;
     span=width*w*sin(PI*v**.6);
     y=.14-.46*v*v+.045*sin(w*PI);
    }else if(k===13){
     radius=.05+.91*v*(1-.28*w*w);
     span=width*w*sin(2.32*v);
     y=.06+.16*v+.11*w*w-.07*cos(w*PI)*v**5;
    }else if(k===5){
     // Fringed outer petals around a raised dark centre.
     radius=.14+.84*v-.14*v**4*Math.abs(sin(w*PI*2));
     span=w*width*(.3+v)*(lod?1.45:1);
     y=.12+.32*v+.07*ring+.1*w*w*v;
    }else if(k===6){
     radius=.08+.91*v-.08*v**5*(1+cos(w*PI*3));
     span=width*w*sin(2.13*v);
     y=.05+.13*v+.15*w*w*v+.04*sin(w*7+i)*v;
    }else if(k===7){
     radius=.09+.34*v+.34*v**4-.1*w*w*v;
     span=width*w*(.16+.84*v);
     y=1.04*v-.31*v**5-.13*w*w*v;
    }else if(k===8){
     radius=(.08+.87*v)*(1-.77*q);
     span=width*w*(1-.55*q)*sin(2.27*v);
     y=.08+.49*q+.21*v+.12*sin(PI*v)+.08*v*sin(9*w+i);
    }else if(k===2){
     // Tulip: an upright cup of overlapping petals.
     radius=length*(.07+.46*sin(2.55*v))*(1-.25*w*w);
     span=width*w*(.3+.7*sin(2.8*v))*(1-.5*v*v*v);
     y=.66*v+.06*sin(PI*v)+.05*w*w*v+.03*ring;
    }else if(k===3){
     // Lily: six pointed petals that curl back at the tips.
     radius=1.1*length*(.05+.95*v);
     span=width*w*sin(PI*Math.pow(v,.75));
     y=.1+.62*v-.8*v*v+.12*w*w*v+.035*ring;
    }else if(k===4){
     // Sunflower: two rings of ray petals around a dark seed disc.
     radius=length*(.34+.66*v);
     span=width*w*sin(PI*Math.pow(v,.55));
     y=.09+.03*ring+.05*sin(PI*v)-.06*v*v+.02*w*w;
    }else{
     // Rose, peony, poppy and daisy share the layered-petal formula.
     radius=length*(.035+v*(1-.26*w*w))*(layered?1-.32*q*v:1);
     span=width*w*(.08+.96*sin(2.36*v));
     const wave=(sin(12*w+i)*.026+cos(6*w+i)*.041)*ruf;
     y=lift*v+.23*w*w*v+.09*sin(v*PI)+v*v*wave+.055*q+(layered?.18*q*sin(PI*v):.035*sin(i*32.2)*w);
    }
    const tip=v*v*v;
    y+=.042*tip*sin(w*9+i*.8)+.038*w*w*sin(v*PI);
    if(layered){y+=.09*tip*(1-q)*cos(PI*w)}
    const twist=(layered?.31:.07)*v*sin(i+species*.8);
    return polar(angle+twist,radius,span,y);
   });
  }
  if(sp.profile==='corona')for(let j=0;j<(lod?18:45);j++){
   grid(2,lod?2:6,j%3?4:3,(u,v)=>polar(j*2.39996,.19+.47*v,.014*(2*u-1),.13+.17*sin(v*PI)+.054*sin(10*v+j)));
  }
  if(sp.profile==='paper')grid(20,5,3,(u,v)=>polar(tau*u,.16+.095*v*v,0,.088+.34*v+.03*sin(11*tau*u)));
  if(k===11)grid(lod?16:48,6,3,(u,v)=>polar(tau*u,.2+.17*v*v+.035*v*sin(10*tau*u),0,.1+.55*v+.048*v*sin(8*tau*u)));
  if(k===12)grid(22,7,4,(u,v)=>polar(tau*u,.35*v,0,.44-.36*v*v));
  // Fine pollen tips and filaments follow the same head transforms as the petals.
  if(!lod&&[1,2,4,5,7,8,9,20,21,30,36,37,39,52,53,54,57,60,62,65].includes(species)){
   const n=k===3?6:14;
   for(let m=0;m<n;m++){
    const ang=m*tau/n;
    const radius=sp.size*.8,top=sp.cy+([20,39,53].includes(species)?.55:k===3?.29:.05)+.035*sin(ang*5);
    grid(3,2,3,(u,v)=>polar(ang,radius*(.4+.6*v)+.009*cos(tau*u),.009*sin(tau*u),sp.cy-.12+(top-sp.cy+.12)*v));
    grid(5,3,3,(u,v)=>polar(ang,radius+.03*cos(tau*u)*sin(PI*v),.027*sin(tau*u)*sin(PI*v),top+.033*cos(PI*v)));
   }
  }
  if(!['spire','cluster'].includes(sp.profile))grid(lod?8:24,lod?3:7,sp.part,(u,v)=>polar(tau*u,sp.size*sin(v*PI*.5),0,sp.cy-v*v*.145+.025*cos(12*tau*u)*sin(19*v)));
 }
 return {vertices,indices};
}
heldGeometry=species=>geometry(species,0);
if(!gl)return fallback(surface,visit,trail,land,ease);
const shared=`#version 300 es
precision highp float;
uniform vec4 cam; // position and yaw
uniform vec4 lens; // horizon, vertical focal length, aspect and clock
uniform vec3 light;
uniform float lamp;
uniform float phaseDay;
uniform vec4 weather; // precipitation, fog, gusts, storm
uniform vec3 burstLight;
uniform float showDim;
uniform vec4 atmosphere; // shared clock, motion, moon cycle, daylight phase
float canopyWind(vec3 p){
 float t=atmosphere.x;
 float wave=sin(t*1.56-p.x*.72-p.z*.49)+.36*sin(t*2.61+p.y*2.1);
 float gust=.77+.23*sin(t*.57-p.x*.34+p.z*.21);
 return atmosphere.y*(.084+.246*weather.z)*wave*gust;
}
uniform vec3 skyMood; // aurora, lightning, cloud cover
float upland(float x,float z){
 float h=smoothstep(90.,750.,x*x+(z-6.)*(z-6.));
 return h*(2.55+1.33*sin(.15*x+.088*z)+1.08*cos(.196*z-.06*x)+.52*sin(.24*x-.27*z));
}
vec3 air(vec3 rgb,float distanceToEye){
 float density=weather.y*.078+weather.x*.018;
 vec3 vapour=mix(vec3(.78,.78,.82),vec3(.19,.215,.32),light.y);
 vapour=mix(vapour,vec3(.21,.25,.37),weather.w*.69);
 return mix(rgb*mix(vec3(1.),vec3(.59,.69,.88),skyMood.z),vapour,1.-exp(-density*max(0.,distanceToEye-1.)))+skyMood.y*vec3(.32,.35,.47);
}
vec2 celestial(){
 float angle=6.283185*phaseDay;
 return vec2(-min(.31,lens.z*.245)*sin(angle)+.026*sin(.072*atmosphere.x),
             .141+.163*cos(angle)+.014*sin(.087*atmosphere.x));
}
vec2 moonPath(){
 float angle=6.283185*phaseDay;
 return vec2(min(.31,lens.z*.245)*sin(angle)+.076*sin(.049*atmosphere.x),
             .135-.166*cos(angle)+.022*cos(.059*atmosphere.x));
}
vec3 palette(vec3 a,vec3 b,vec3 c){return mix(mix(a,b,light.x),c,light.y);}
float wick(float key){
 float t=lens.w;
 return .91+.078*sin(4.1*t+key)+.061*sin(8.3*t+key*2.)+.048*sin(12.1*t+sin(t*3.)+key);
}
float lamplight(vec2 p){
 vec2 a=p-vec2(-.68,1.15),b=p-vec2(1.,2.49),d=vec2(abs(p.x)-5.34,p.y-4.45);
 vec2 e=p-vec2(-1.39,-3.),f=p-vec2(1.14,-6.);
 return wick(1.15)/(1.+dot(a,a))+wick(2.49)/(1.+dot(b,b))+wick(4.45)/(1.+dot(d,d))+wick(-3.)/(1.+dot(e,e))+wick(-6.)/(1.+dot(f,f));
}
float treeShade(vec2 p){
 vec2 d=vec2(abs(p.x-.43)-6.5,p.y-12.12);
 return 1.-smoothstep(1.35,3.2,length(d)+.22*sin(8.*p.x)*cos(11.*p.y));
}
vec3 mist(){return palette(vec3(1.,.75,.52),vec3(1.,.45,.46),vec3(.25,.25,.41));}
`;
function program(vertex,fragment){
 const p=gl.createProgram();
 for(const [type,code] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
  const s=gl.createShader(type); gl.shaderSource(s,shared+code);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
  gl.attachShader(p,s);
 }
 gl.linkProgram(p); if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
 const airTime=gl.getUniformLocation(p,'atmosphere');
 const dim=gl.getUniformLocation(p,'showDim');
 const burst=gl.getUniformLocation(p,'burstLight');
 const uAnchor=gl.getUniformLocation(p,'anchor'),uStyle=gl.getUniformLocation(p,'styling'),uWeather=gl.getUniformLocation(p,'weather'),uSky=gl.getUniformLocation(p,'skyMood');
 const loc=['cam','lens','light','lamp','phaseDay'].map(k=>gl.getUniformLocation(p,k));
 return (c,l,t,lit=false,phase=0,anchor,style)=>{gl.useProgram(p);gl.uniform4fv(airTime,airState);gl.uniform1f(dim,mode==='walking'?nightMix():0);gl.uniform3fv(burst,rocketLight);if(anchor){gl.uniform4fv(uAnchor,anchor);gl.uniform4fv(uStyle,style)}gl.uniform4fv(uWeather,climate.fx);gl.uniform3fv(uSky,climate.mood);gl.uniform1f(loc[4],phase);gl.uniform1f(loc[3],lit?1:0);gl.uniform4fv(loc[0],c);gl.uniform4fv(loc[1],l);gl.uniform3fv(loc[2],t)};
}
const sky=program(`
out vec2 uv;
void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,.99999,1.);}`,`
in vec2 uv;out vec4 result;
float hash(vec2 p){vec3 q=fract(p.xyx*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float noise(vec2 p){
 vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
 float co=cos(light.z),si=sin(light.z);
 vec2 screen=mat2(co,-si,si,co)*((uv-.5)*vec2(lens.z,1.));
 vec2 p=screen+vec2(0.,lens.x-.5);
 // Project a panoramic sky so landmarks return after each complete turn.
 float heading=cam.w+atan(screen.x,lens.y);
 vec2 circle=vec2(sin(heading),cos(heading));
 p.x=lens.y*atan(circle.x,circle.y);
 float a=max(0.,p.y);
 float morning=smoothstep(.5,.75,phaseDay);
 float amber=(1.-light.y)*(.65+.35*light.x);
 vec2 sun=celestial();
 float d=length(p-sun);
 float time=atmosphere.x;
 vec3 horizon=mix(vec3(1.,.78,.48),vec3(1.,.49,.38),light.x);
 vec3 high=mix(vec3(.16,.48,.76),vec3(.23,.105,.42),light.x);
 high=mix(high,vec3(.37,.51,.81),morning*.78);
 vec3 c=mix(horizon,high,1.-exp(-4.15*a));
 c=mix(c,mix(vec3(.27,.19,.44),vec3(.008,.014,.092),1.-exp(-6.5*a)),light.y);
 // High wisps and a lower bank of rose-lit clouds.
 float windClock=time*.043+weather.z*1.6*sin(time*.17);
 vec2 q=vec2(circle.x*3.1+windClock,p.y*12.+circle.y*1.7+.14*sin(.19*time+heading*3.));
 vec2 silk=vec2(circle.x*5.7-time*.074,a*21.+circle.y*3.6);
 float wisps=smoothstep(.52,.81,noise(silk+.32*noise(q*2.))+noise(silk*2.7)*.19)*smoothstep(.09,.37,a);
 float broad=noise(q);
 float n=.54*broad+.26*noise(q*2.1+.32*broad)+.13*noise(q*4.3)+.07*noise(q*9.);
 float clouds=smoothstep(.45,.72,n)*smoothstep(.025,.24,a);
 vec3 cloud=mix(vec3(1.,.64,.59),vec3(.64,.39,.63),smoothstep(.08,.57,a));
 cloud=mix(cloud,vec3(.18,.14,.35),light.y);
 // Light catches the edge above each lower cloud layer.
 float rim=smoothstep(.43,.56,n)*(1.-smoothstep(.56,.68,n));
 float backlit=exp(-3.45*d);
 cloud+=vec3(1.,.72,.33)*rim*(.16+.73*backlit)*(1.-light.y);
 cloud-=vec3(.13,.09,.08)*smoothstep(.59,.79,n)*(1.-light.y);
 c=mix(c,cloud,.73*clouds+.23*wisps);
 float shafts=.54+.23*sin(34.*atan(p.y-sun.y,p.x-sun.x)+.08*time)
                 +.18*sin(58.*atan(p.y-sun.y,p.x-sun.x)-.06*time);
 c+=vec3(1.,.59,.24)*shafts*backlit*.21*amber*smoothstep(.08,.42,d);
 c+=vec3(1.,.56,.21)*amber*exp(-5.9*d)*(.82-.34*clouds);
 c+=vec3(1.,.71,.37)*amber*exp(-18.*d)*.82;
 c+=vec3(.69,.37,.12)*amber*exp(-18.*abs(a-sun.y))*(.12+.12*noise(q*3.));
 c+=vec3(.25,.135,.055)*smoothstep(.62,.82,n)*amber;
 // The star map rotates around a tilted pole independently of the moon.
 vec3 ray=normalize(vec3(circle.x,p.y/lens.y,circle.y));
 float spin=time*.011;
 vec3 pole=normalize(vec3(.32,.72,.56));
 vec3 starRay=ray*cos(spin)+cross(pole,ray)*sin(spin)+pole*dot(pole,ray)*(1.-cos(spin));
 vec2 heavens=vec2(atan(starRay.x,starRay.z),asin(clamp(starRay.y,-1.,1.)));
 float band=exp(-13.*abs(heavens.y-.35*sin(2.*heavens.x)-.29));
 float dust=noise(heavens*14.)*.65+.35*noise(heavens*69.);
 float lanes=noise(heavens*vec2(5.,24.)+dust*.71);
 float nebula=pow(max(0.,band),.65)*(.21+.79*dust)*smoothstep(.025,.23,a);
 c+=light.y*mix(vec3(.084,.195,.36),vec3(.39,.13,.32),lanes)*nebula*(.31+1.13*lanes);
 c+=light.y*vec3(.23,.21,.29)*band*band*smoothstep(.38,.81,dust);
 c+=light.y*vec3(.034,.098,.132)*exp(-12.*abs(a-.16))*(.5+.5*sin(heading*3.+.08*time));
 for(int layer=0;layer<2;layer++){
  vec2 cell=heavens*(layer==0?65.:137.);
  vec2 key=floor(cell);
  float id=hash(key);
  vec2 delta=fract(cell)-.5+.49*(vec2(hash(key+7.),hash(key+17.))-.5);
  float sparkle=exp(-dot(delta,delta)*(layer==0?44.:26.))*(.48+.52*id);
  float pulse=.69+.31*sin(id*251.+time*(1.3+1.5*hash(key+1.)));
  if(layer==0&&id>.989)sparkle+=.56*exp(-37.*min(abs(delta.x),abs(delta.y))-4.*length(delta));
  c+=mix(vec3(.53,.77,1.),vec3(1.,.86,.72),hash(key+8.))*light.y*step(.928-.07*band,id)*sparkle*pulse;
 }
 // Rare, warm guide stars with flaring diffraction spikes.
 if(light.y>.03){
  vec2 tile=heavens*14.,key=floor(tile);
  float id=hash(key+149.);
  vec2 v=fract(tile)-.5+.46*(vec2(hash(key+4.),hash(key+3.))-.5);
  float r=length(v),beat=.5+.5*cos(time*(1.+id)+id*193.);
  float rays=exp(-135.*min(abs(v.x),abs(v.y))-r*(26.-16.*beat));
  c+=mix(vec3(.52,.83,1.),vec3(1.,.82,.57),hash(key+19.))*step(.883,id)*light.y
     *(.54+.46*beat)*(1.4*exp(-1400.*r*r)+.72*rays+.23*exp(-14.*r))*(1.-.76*clouds);
 }
 float skyVeil=1.-.58*clouds-.17*wisps;
 float solar=(1.-smoothstep(.044,.046,d))*(1.-light.y);
 float bearing=atan(p.y-sun.y,p.x-sun.x);
 float corona=sin(11.*bearing+.72*time)*sin(17.*bearing-.53*time);
 c+=vec3(1.,.66,.19)*amber*exp(-48.*abs(d-.045))*(.6+.17*corona)*skyVeil;
 c=mix(c,mix(vec3(1.,.83,.53),vec3(1.,1.,.93),sqrt(max(0.,1.-d*d/.002025))),solar*skyVeil);
 vec2 lunar=(p-moonPath())/.036;
 float rMoon=length(lunar);
 float disc=(1.-smoothstep(.968,1.015,rMoon))*light.y;
 float visible=light.y*(1.-.93*showDim)*skyVeil;
 c+=visible*vec3(.38,.56,1.)*(.82*exp(-.42*rMoon)+.135*exp(-3.7*abs(rMoon-1.24)));
 if(disc>.001){
  float z=sqrt(max(0.,1.-dot(lunar,lunar)));
  float terminator=dot(vec3(lunar,z),vec3(sin(atmosphere.z),.14,cos(atmosphere.z)));
  float maria=.19*noise(lunar*3.+.45*noise(lunar*9.))+.075*noise(lunar*17.);
  vec3 moon=mix(vec3(.24,.31,.49),vec3(1.,.99,.92),smoothstep(-.05,.07,terminator));
  c=mix(c,moon*(1.-maria+.105*z),disc*skyVeil*(1.-.94*showDim));
 }
 // Two flowing sheets with independent folds and vertically stretched rays.
 if(light.y>.005){
  for(int k=0;k<2;k++){
   float layer=float(k),u=heading+time*(.073-.104*layer);
   float warp=u+.052*sin(8.*u+.67*time)+.045*sin(4.*u-.48*time);
   float hem=.29+.14*layer+.081*sin(5.*warp+.19*time)+.045*cos(9.*u-time*.33);
   float h=p.y-hem;
   float rays=.26+.54*noise(vec2(warp*92.,time*.35))+.2*noise(vec2(warp*237.,time*.59));
   float wave=exp(-abs(h)*(h<0.?38.:7.7))*rays;
   vec3 tint=mix(vec3(.045,.94,.65),vec3(.56,.16,.99),smoothstep(-.05,.18,h+.08*sin(6.*u+time*.45)));
   c+=tint*wave*light.y*(.24+skyMood.x*1.19)*smoothstep(.07,.22,a)*(1.-.84*disc);
  }
 }
 c=mix(c,cloud+vec3(.2,.21,.29)*exp(-6.*d),light.y*(.51*clouds+.23*wisps));
 // Distant peaks, lit rims, then darker foothills framing the meadow.
 for(int i=0;i<4;i++){
  float k=float(i);
  vec2 s=circle*(3.1+k*.92)+vec2(k*11.,0.);
  float ridges=.085*noise(s)+.042*noise(s*2.7)+.018*noise(s*6.3)+.009*noise(s*15.);
  float valley=.095*exp(-abs(p.x)*3.9);
  float peaks=1.-abs(sin(heading*5.+k*1.87+.29*sin(heading*11.)));
  float hill=.102-.04*k+ridges-valley+.024*sin(heading*9.+3.*k)+(.122-.035*k)*peaks*peaks;
  float lit=exp(-abs(p.x-sun.x)*3.);
  vec3 rock=mix(vec3(.58,.34,.46),vec3(.145,.135,.242),k/3.);
  rock+=vec3(.61,.37,.16)*lit*(1.-k*.24);
  rock=mix(rock,mix(vec3(.175,.16,.34),vec3(.048,.054,.14),k/3.),light.y);
  rock+=vec3(.22,.17,.17)*smoothstep(.106,.196,hill)*smoothstep(hill-.026,hill,a)*(1.-.7*light.y);
  float seam=.216+.019*sin(heading*42.+p.y*33.)+.008*sin(heading*137.);
  float face=.5+.5*sin(heading*67.+p.y*16.+k);
  rock*=.88+.16*face;
  rock=mix(rock,palette(vec3(1.,.89,.81),vec3(1.,.63,.58),vec3(.38,.44,.66))*(.82+.18*face),smoothstep(seam-.017,seam+.006,p.y)*.88);
  rock+=vec3(.07,.046,.06)*exp(-16.*abs(p.y-.025));
  c=mix(c,rock,1.-smoothstep(hill,hill+.002,p.y));
 }
 // Distant meadows break up the skyline beneath the mountain ridges.
 float ridgeline=-.048-.022*sin(heading*6.+.6)+.044*noise(circle*5.);
 if(p.y<ridgeline){
  vec3 farTint=palette(vec3(.43,.47,.26),vec3(.53,.22,.24),vec3(.11,.116,.225));
  c=mix(farTint,mist()*.86,smoothstep(0.,.073,ridgeline-p.y));
  c+=.045*noise(circle*69.+p.y*130.);
 }
 if(p.y<-.08){
  float depth=max(1.,cam.y+1.4)*lens.y/max(.001,-p.y);
  vec2 ray=vec2(screen.x/lens.y,1.);
  vec2 field=vec2(cam.x,cam.z)+mat2(cos(cam.w),-sin(cam.w),sin(cam.w),cos(cam.w))*ray*depth;
  float patchColor=noise(field*.76)+.42*hash(floor(field*19.));
  vec3 soil=palette(vec3(.115,.19,.08),vec3(.15,.08,.1),vec3(.023,.041,.082));
  vec3 petals=mix(vec3(.89,.17,.28),vec3(1.,.76,.65),smoothstep(.6,1.3,patchColor));
  vec3 distant=mix(soil,petals,smoothstep(.24,.8,patchColor));
  float high=smoothstep(1.4,5.,cam.y);
  float fog=1.-exp(-depth*mix(.021,.026,high));
  c=mix(c,mix(mix(distant,mist()*.86,fog),soil,smoothstep(.07,.22,-p.y)/(1.+high*depth*.8)),smoothstep(.08,.145,-p.y));
 }
 float veil=skyMood.z*smoothstep(.08,.59,n+.18)*smoothstep(-.08,.18,p.y);
 c=mix(c,mix(vec3(.17,.19,.29),vec3(.53,.55,.63),n)*(1.-light.y*.61),veil);
 c=air(c*(1.-showDim*.37),32.);
 result=vec4(c+burstLight*(.13+.38*clouds)+hash(gl_FragCoord.xy)*.009,1.);
}`);
const canopy=gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D,canopy);
gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,crownAtlas());
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
gl.generateMipmap(gl.TEXTURE_2D);
const terrain=program(`
layout(location=0) in vec3 position;
layout(location=1) in vec3 tint;
layout(location=2) in float material;
out vec3 world;out vec3 shade;flat out float kind;
void main(){
 world=position;shade=tint;kind=material;
 if(kind< -10.){
  float pivot=-20.-kind;
  float blink=smoothstep(.0,.073,abs(mod(lens.w+step(0.,world.x)*1.4,4.7)-2.15));
  world.y=pivot+(world.y-pivot)*(.14+.86*blink);kind=3.;
 }
 if(kind==1.){
  // Snap the entire ground grid to world coordinates. It always reaches
  // beyond the flower draw distance, even on the long south trail.
  vec2 local=position.xz*2.4+vec2(0.,-24.);
  vec2 border=max(abs(local)-36.,0.);
  vec2 p=local+sign(local)*border*border*vec2(.42,.17)+floor(cam.xz/4.)*4.;
  float x=p.x,z=p.y;
  float r=x*x+(z-6.)*(z-6.);
  float roll=.45*sin(.32*x+.27*z)+.36*cos(.39*z-.21*x)+.16*cos(.83*x+.56*z);
  world=vec3(x,.684+upland(x,z)-(1.-exp(-max(0.,r-3.)/76.))*(2.85+roll),z);
  float spur=abs(z-3.65-.16*abs(x)-.41*sin(.76*x));
  shade.x=min(min(max(abs(x-.59*sin(.58*z))-.78,z-6.),spur-.5),length(vec2(x*.78,z-5.94))-1.31);
 }
 if(kind>=5.){
  float t=atmosphere.x,motion=atmosphere.y;
  float gust=canopyWind(position);
  if(kind>=9.){
   float seed=tint.z,u=tint.x,v=tint.y;
   float theta=6.28318*fract(seed*43.123);
   float flex=motion*sin(t*(3.4+seed*3.7)+theta+position.z);
   float tilt=.32+.61*seed+flex*.49+gust*1.9;
   bool loose=kind==11.||kind==12.;
   bool willow=kind==13.;
   bool pink=kind==10.||kind==12.;
   float len=(pink?.115:willow?.345:.215)*(.76+.62*seed);
   if(loose){
    float cycle=fract(t*(.058+.041*seed)+seed*23.);
    float f=smoothstep(.22,1.,cycle);
    len*=smoothstep(0.,.09,cycle)*(1.-smoothstep(.84,1.,cycle));
    world+=vec3(f*(1.35+weather.z*3.6)+f*.84*sin(20.*cycle+theta),-f*(3.4+seed*2.1)+f*.23*sin(25.*cycle),f*.81*cos(13.*cycle+theta));
    theta+=f*16.;tilt+=f*21.;
   }
   if(willow)tilt=1.36+.19*flex+.71*gust;
   float hinge=theta+.23*flex+gust;
   vec3 tangent=vec3(cos(hinge)*cos(tilt),-sin(tilt),sin(hinge)*cos(tilt));
   vec3 side=vec3(-sin(hinge),0.,cos(hinge));
   float roll=seed*10.+.61*flex;
   vec3 broad=cos(roll)*side+sin(roll)*cross(side,tangent);
   world+=len*(v*tangent+u*(pink?.52:willow?.123:.31)*broad);
   world.x+=gust*(.19+.45*v);
   shade.z=.75+.25*sin(roll)+.16*flex;
  }else{
   float slip=kind==8.?1.74*shade.y:.28+.98*length(shade.xy-.5);
   world.x+=gust*slip;
   world.z+=.079*motion*slip*cos(1.32*t+position.z*.42);
   world.y+=.027*motion*sin(3.4*t+position.x*5.)*slip+.23*gust;
  }
 }
 vec3 rel=world-cam.xyz;
 float depth=dot(rel.xz,vec2(sin(cam.w),cos(cam.w)));
 float crosswise=dot(rel.xz,vec2(cos(cam.w),-sin(cam.w)));
 vec2 screen=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*
 (vec2(crosswise,rel.y)*2.*lens.y+vec2(0.,(1.-2.*lens.x)*depth));
 gl_Position=vec4(screen.x/lens.z,screen.y,depth*1.001-.085,depth);
}`,`
uniform sampler2D foliage;
in vec3 world;in vec3 shade;flat in float kind;out vec4 result;
float grain(vec2 p){return fract(sin(dot(p,vec2(41.3,91.7)))*12741.8);}
void main(){
 vec3 rgb=shade;
 vec2 p=world.xz;
 float dist=distance(world,cam.xyz);

 if(kind==1.){
  float grit=grain(floor(p*45.));
  float edge=smoothstep(-.05,.04,shade.x+.07*grain(floor(p*8.)));
  // Staggered sandstone with worn edges, seams, gravel and fallen petals.
  vec2 tile=p*vec2(2.25,3.28)+.037*vec2(sin(17.*p.y),sin(19.*p.x))+.034*grit;
  tile.x+=mod(floor(tile.y),2.)*.5;
  vec2 q=abs(fract(tile)-.5);
  float joint=length(max(q-.34,0.));
  float seed=grain(floor(tile));
  vec3 stone=mix(vec3(.66,.46,.32),vec3(.95,.78,.58),seed);
  stone*=1.-.23*smoothstep(.096,.143,joint);
  vec3 dirt=mix(vec3(.52,.34,.22),vec3(.78,.57,.39),grit);
  vec3 path=mix(stone,dirt,max(smoothstep(.131,.16,joint),smoothstep(-.25,-.09,shade.x+.11*seed)));
  if(grain(floor(p*19.))>.975)path=mix(path,vec3(1.,.61,.59),.89);
  rgb=mix(path,vec3(.24,.42,.154),edge)*(.87+.19*grit+.056*sin(9.*p.x+p.y));
  if(shade.x<0.&&grain(floor(p*7.))>.93)rgb*=.85;
  float shadow=length((p-vec2(.1,6.1))*vec2(.78,1.74));
  vec2 sc=p+vec2(.12*atmosphere.x,.09*sin(atmosphere.x));
  float pattern=sin(3.18*sc.x+sin(2.*sc.y))*cos(4.2*sc.y+.42*sin(sc.x*6.7));
  float pool=1.-smoothstep(1.,5.7,length(vec2(abs(p.x)-5.3,mod(p.y+4.,9.)-4.5)));
  rgb*=1.-.23*pool*smoothstep(-.4,.64,pattern)*(1.-light.y);
  rgb*=(.51+.49*smoothstep(.73,1.15,shadow))*(1.-.39*treeShade(p));
 }
 vec3 ambient=palette(vec3(1.,.96,.9),vec3(1.,.62,.51),vec3(.31,.38,.66));
 rgb*=ambient;
 if(kind==1.){
  vec3 norm=normalize(cross(dFdx(world),dFdy(world)));
  float slope=abs(dot(norm,normalize(vec3(-.56,.76,.39))));
  rgb*=.77+.32*slope;
  rgb+=vec3(.096,.065,.021)*smoothstep(.6,.97,slope)*(1.-light.y);
 }
 float glow=lamplight(p);
 rgb+=vec3(.64,.31,.069)*glow*(.13+.85*light.y+.22*light.x);
 if(kind==2.)rgb=mix(vec3(1.,.43,.045),vec3(1.,.97,.63),.47+.23*sin(world.y*21.)+.26*wick(world.z));
 if(kind==3.)rgb=mix(rgb,shade*vec3(1.,.93,.95),.24*light.x+.42*light.y);
 if(kind==-2.){
  float flame=.5+.5*sin(3.*lens.w+world.z*23.+world.y*9.);
  rgb=mix(vec3(1.,.32,.09),vec3(1.,.93,.54),.12+.87*flame);
 }
 if(kind==4.){
  vec2 fiber=vec2(world.x+world.z*.79+.024*sin(world.y*4.),world.y);
  float bark=grain(floor(fiber*vec2(41.,7.)))+.45*grain(floor(fiber*vec2(126.,21.)));
  rgb*=.66+.56*bark;
  rgb+=ambient*.075*smoothstep(.92,1.,grain(floor(fiber*vec2(10.,59.))));
 }
 if(kind>=9.){
  float u=shade.x,v=shade.y;
  bool pink=kind==10.||kind==12.;
  float edge=sin(3.14159*pow(v,pink?1.42:.81));
  if(abs(u)>edge)discard;
  vec3 blade=pink?vec3(1.,.33,.52):kind==13.?vec3(.39,.62,.135):vec3(.16,.51,.082);
  float vein=(1.-smoothstep(.01,.077,abs(u)))*(.84-.39*v);
  blade=mix(blade,pink?vec3(1.,.86,.77):vec3(.72,.88,.26),.51*v+.17*vein);
  rgb=blade*ambient*(shade.z+.22*step(0.,u)+.15*vein)+vec3(.25,.104,.033)*pow(v,4.)*(1.-light.y);
  rgb+=light.y*blade*vec3(.14,.08,.25);
 }else if(kind>=5.){
  float id=kind-5.;
  vec2 uv=(vec2(mod(id,2.),floor(id*.5))+.008+.984*shade.xy)*.5;
  float flutter=atmosphere.x*(2.63+.55*sin(world.z));
  vec2 tip=vec2(sin(16.*shade.y+flutter+world.z),cos(13.*shade.x+.57*flutter+world.x));
  uv+=tip*(.0026+.0038*weather.z)*atmosphere.y*smoothstep(.015,.23,length(shade.xy-.5));
  vec4 leaf=textureLod(foliage,uv,max(0.,log2(dist*.66)));
  if(leaf.a<.49)discard;
  vec3 tint=min(vec3(1.),leaf.rgb/max(.88,leaf.a));
  float rim=smoothstep(.19,.5,length(shade.xy-.5));
  vec3 sunlit=mix(vec3(1.13,1.07,.99),vec3(1.34,.86,.72),light.x);
  sunlit=mix(sunlit,vec3(.42,.5,.82),light.y);
  rgb=tint*sunlit*(shade.z+.09*rim+.07*sin(world.y*7.+world.z));
  float caress=smoothstep(-.47,.95,sin(.86*world.x+.75*world.z+.31*lens.w)+.5*cos(world.y*3.3+.4*lens.w));
  rgb+=vec3(.23,.128,.043)*rim*(1.-light.y)*(.31+caress);
  rgb+=vec3(.11,.142,.24)*light.y*rim*(.61+.4*caress);
  rgb+=vec3(.045,.043,.01)*caress*max(0.,shade.z-.29);
 }
 float haze=1.-exp(-.021*max(0.,dist-3.));
 if(kind>=4.)haze*=.58;
 if(kind==1.){
  haze=max(haze,smoothstep(51.,76.,dist));
  float wet=weather.x*(1.-smoothstep(-.24,.04,shade.x));
  if(wet>.001){
   vec2 cell=p*3.6,grid=floor(cell);
   float rainAge=fract(lens.w*1.6+grain(grid));
   float drop=length(fract(cell)-.5-.41*(vec2(grain(grid+3.),grain(grid+7.))-.5));
   float ripple=(1.-smoothstep(.004,.032,abs(drop-.31*rainAge)))*(1.-rainAge);
   float wetLight=.49+.24*sin(p.y*5.+sin(p.x*3.))+.27*cos(p.x*8.-p.y*.6)+.19*grain(floor(p*45.));
   vec3 reflection=mix(vec3(.17,.21,.29),vec3(.06,.09,.18),light.y);
   rgb=mix(rgb,rgb*.74+reflection*(.35+.55*wetLight)+.16*ripple,wet);
  }
  rgb+=vec3(.083,.086,.123)*light.y*(1.-smoothstep(-.12,.04,shade.x));
 }
 result=vec4(air(mix(rgb+burstLight*(.27+rgb*.55),mist()*.75,haze),dist),1.);
}`);
function scenicMesh(data,dynamic=false){
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const stream=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,stream);gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
 for(let i=0;i<3;i++){
  gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i===2?1:3,gl.FLOAT,false,28,12*i);
 }
 return (mesh=data)=>{
  gl.bindVertexArray(vao);
  gl.bindBuffer(gl.ARRAY_BUFFER,stream);if(dynamic)gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.DYNAMIC_DRAW);
  gl.drawArrays(gl.TRIANGLES,0,mesh.length/7);
 };
}
const drawLand=scenicMesh(scenery(false)),drawGuest=scenicMesh(scenery(true),true);

const flowers=program(`
layout(location=0) in vec3 pos;
layout(location=1) in vec3 normal;
layout(location=2) in vec3 detail;
out vec4 surfaceInfo;
layout(location=3) in vec4 root;
layout(location=4) in vec4 traits;
layout(location=5) in vec3 pigment;
layout(location=6) in vec2 contact;
out vec3 color;
mat2 rot(float t){return mat2(cos(t),sin(t),-sin(t),cos(t));}
void main(){
 float phase=traits.y;
 // Broad gusts cross the meadow. Taller stalks catch more wind.
 float t=lens.w;
 float wave=1.64*t-.91*root.x-.58*root.z+.45*sin(t*.66+.22*root.z);
 float local=phase+t*(2.1+.75*traits.w);
 float gust=.64+.34*sin(.59*t-.33*root.z-.19*root.x)+.2*sin(1.19*t-.7*root.x);
 float breeze=.24+gust*(.84*sin(wave)+.28*sin(1.8*wave+.5))+.13*sin(local+root.z);
 float ripple=sin(4.3*t+phase+wave*.45);
 float flex=(.54+.35*traits.w)*(.57+.64*root.w);
 vec2 bend=flex*vec2(.24*breeze,.096*breeze+.054*cos(wave*.87+phase*.4)+.021*ripple);
 bend*=1.+1.24*weather.z;
 bend+=contact;
 bend/=max(1.,length(bend)/.86);
 vec3 p=pos,N=normal;
 float part=detail.x,v=detail.y;
 bool head=part>1.5;
 float h=head?1.:pos.y;
 if(head){
  p*=traits.x;
  // Outer petals flex in the breeze and open as the wave reaches them.
  float open=.5+.5*sin(t*1.73+phase-root.z*.91);
  float rim=v*v*step(part,2.5);
  float flutter=(.045*ripple*(.6+pos.x)+.09*(1.-open)+.026*sin(6.*t+pos.z*11.+phase))*rim;
  p.xz*=1.+(.095*open-.043)*rim;
  N.y+=.12*rim*ripple;
  p.y+=traits.x*flutter;
  mat2 tilt=rot(-traits.z+.22*breeze+.082*ripple);
  p.yz=tilt*p.yz;N.yz=tilt*N.yz;
  mat2 turn=rot(.86*sin(phase)+.15*sin(wave+phase));
  p.xz=turn*p.xz;N.xz=turn*N.xz;
  mat2 nod=rot(-1.48*bend.x);
  p.xy=nod*p.xy;N.xy=nod*N.xy;
  p.y+=root.w;
 }else{
  p.y*=root.w;
  p.x+=.029*h*sin(local+pos.z*12.)*abs(pos.x)*6.;
  mat2 spin=rot(phase);
  p.xz=spin*p.xz; N.xz=spin*N.xz;
 }
 // Bend around anchored roots and shorten the vertical span as the stalk leans.
 p.xz+=h*h*root.w*bend;
 p.y-=.66*root.w*h*h*h*dot(bend,bend);
 p+=root.xyz-cam.xyz;
 p.xz=rot(cam.w)*p.xz;
 float z=p.z;
 vec2 frame=rot(light.z)*(p.xy*2.*lens.y+vec2(0.,(1.-2.*lens.x)*z));
 gl_Position=vec4(frame.x/lens.z,frame.y,z*1.001-.085,z);
 vec3 sun=normalize(vec3(-.7,.69,.32));
 float diffuse=abs(dot(N,sun));
 float edge=pow(max(0.,1.-abs(dot(normalize(N),normalize(p)))),3.);
 vec3 base;
 if(head){
  vec3 bloom=mix(pigment,pigment*vec3(1.,.63,.85),traits.w);
  base=part>3.5?mix(vec3(.1,.05,.025),vec3(.5,.28,.07),v*v):part>2.5?vec3(1.,.61,.08)*(.63+.5*v):mix(bloom*vec3(.48,.23,.38),bloom,smoothstep(0.,.72,v))+.125*pow(v,7.);
  base*=.69+.38*diffuse+.14*edge+.048*sin(wave);
  base+=vec3(.25,.14,.071)*diffuse*v*v;
  float translucence=max(0.,dot(normalize(p),normalize(vec3(.24,.35,1.))));
  base+=vec3(1.,.57,.22)*(.06+.17*edge)*translucence*v*(1.-light.y);
  base+=.055*vec3(1.,.7,.52)*pow(v,5.);
  float cluster=.5+.5*sin(root.x*3.+root.z*1.7);
  float start=.1+.32*traits.w+.39*cluster;
  float glow=smoothstep(start,start+.19,light.y)*(.57+.43*cluster)*(.88+.12*sin(t*1.6+phase));
  base*=1.-.55*light.y*(1.-glow);
  base=mix(base*mix(vec3(1.),vec3(1.,.65,.78),light.x),base*vec3(1.17,.92,1.54)+vec3(.26,.15,.32)*(edge+pow(v,5.))+vec3(1.,.83,.45)*pow(1.-v,3.),glow);
 }else{
  base=mix(vec3(.039,.105,.049),vec3(.49,.74,.195),(.25+.75*diffuse)*h*(.53+.46*traits.w));
  base*=palette(vec3(1.),vec3(.88,.57,.52),vec3(.29,.39,.82));
 }
 if(part>4.5)base=vec3(.16,.39,.095)*(.6+.4*diffuse);
 base*=1.-.39*treeShade(root.xz);
 if(abs(root.x)<8.&&abs(root.z)<9.)base+=vec3(.43,.17,.032)*lamplight(root.xz)*(.12+light.y);
 // Local inverse-square falloff from the lamp held just in front of the camera.
 vec3 ray=p-vec3(.29,-.17,.48);
 float pool=lamp*(.38+.62*light.y)*wick(.72)/(1.+1.4*dot(ray,ray));
 base+=pool*(base*vec3(.84,.39,.06)+vec3(.42,.22,.048));
 surfaceInfo=vec4(detail.z,v,part,1.-smoothstep(1.8,4.5,length(p)));
 color=mix(base,mist()*.86,clamp(1.-exp(-mix(.021,.026,smoothstep(1.4,5.,cam.y))*max(0.,length(p)-1.)),0.,1.));
 color=air(color,length(p));
}`,`in vec3 color;
in vec4 surfaceInfo;
out vec4 result;
void main(){
 vec3 rgb=color;
 float u=surfaceInfo.x,v=surfaceInfo.y,part=surfaceInfo.z,nearby=surfaceInfo.w;
 if(nearby>.001 && part>1.5 && part<2.5){
  float w=u*2.-1.;
  float ridge=abs(w)+.045*sin(v*5.+3.*w);
  float veins=pow(max(0.,cos(35.*ridge+v*2.6+1.3*sin(v*4.))),10.);
  float midrib=exp(-abs(w)*21.);
  float silk=.5+.5*cos(86.*w+v*7.);
  rgb+=nearby*(.074*midrib+.019*silk)*vec3(1.,.73,.62)*sin(3.14159*v);
  float rim=smoothstep(.91,1.,max(abs(w),v));
  float heart=1.-smoothstep(.0,.46,v);
  rgb+=nearby*(vec3(.16,.067,.012)*heart+vec3(.19,.136,.114)*rim+
    vec3(.078,.049,.051)*veins*sin(v*3.14159)-.068*rgb*ridge);
 }else if(nearby>.001 && part>2.5){
  float grains=sin(u*113.097+v*11.)*sin(v*26.);
  rgb+=nearby*vec3(.24,.135,.028)*smoothstep(.1,.88,grains);
 }else if(nearby>.001 && part>.5){
  rgb+=nearby*vec3(.049,.093,.022)*(1.-smoothstep(.0,.055,abs(u-.5)));
 }
 result=vec4(rgb+burstLight*(.15+rgb*.59),1.);
}`);
function model(species,lod){
 const {vertices,indices}=geometry(species,lod);
 const vao=gl.createVertexArray();gl.bindVertexArray(vao);
 const buffer=()=>gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 function attr(id,size,stride,offset,divisor){
  gl.enableVertexAttribArray(id);gl.vertexAttribPointer(id,size,gl.FLOAT,false,stride*4,offset*4);gl.vertexAttribDivisor(id,divisor);
 }
 buffer();gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
 attr(0,3,9,0,0);attr(1,3,9,3,0);attr(2,3,9,6,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const instances=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,instances);
 attr(3,4,13,0,1);attr(4,4,13,4,1);attr(5,3,13,8,1);attr(6,2,13,11,1);
 let data=new Float32Array(128*13);
 let offset=0;
 return {push(row){
  if(offset===data.length){const larger=new Float32Array(data.length*2);larger.set(data);data=larger}
  data.set(row,offset);offset+=13;
 },render(){
  if(!offset)return;
  gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,instances);
  gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,offset),gl.DYNAMIC_DRAW);
  gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,offset/13);
  offset=0;
 }};
}
// Transparent sky pass before the depth-tested landscape. Lyric quads are
// drawn after the flowers, using exactly the same camera and depth mapping.
const sprites=program(`
uniform vec4 anchor;
uniform vec4 styling;
out vec2 uv;
void main(){
 uv=vec2(float(gl_VertexID%2),float(gl_VertexID/2));
 vec2 q=vec2(uv.x-.5,.5-uv.y);
 if(styling.w<.5){gl_Position=vec4(q*2.,.99999,1.);return;}
 vec3 rel=anchor.xyz-cam.xyz;
 float d=dot(rel.xz,vec2(sin(cam.w),cos(cam.w)));
 float a=dot(rel.xz,vec2(cos(cam.w),-sin(cam.w)));
 vec2 p=(vec2(a,rel.y)+q*anchor.w*vec2(1.,styling.x))*2.*lens.y+vec2(0.,(1.-2.*lens.x)*d);
 p=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*p;
 gl_Position=vec4(p.x/lens.z,p.y,min(d*1.001-.085,d*.99999),d);
}`,`
in vec2 uv;uniform sampler2D art;uniform vec4 styling;out vec4 result;
void main(){
 vec4 ink=texture(art,uv);
 float glint=exp(-80.*pow(abs(uv.x-styling.z*1.6+.18),2.));
 ink.rgb+=vec3(.17,.19,.28)*glint*styling.w;
 result=vec4(ink.rgb,ink.a*styling.y*(1.-(1.-styling.w)*min(.95,weather.y*.86+weather.x*.44)*(1.-weather.w)));
}`);
const birdMap=gl.createTexture(),wordMap=gl.createTexture();
let printed=-1;
function overlay(image,verse,c,l,t){
 const map=verse?wordMap:birdMap;
 gl.bindVertexArray(null);gl.bindTexture(gl.TEXTURE_2D,map);
 if(!verse||printed!==verse.revision){
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
  if(verse)printed=verse.revision;
 }
 sprites(c,l,t,false,0,verse?.anchor||[0,0,0,0],verse?[verse.ratio,verse.alpha,verse.progress,1]:[1,1,0,0]);
 gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 gl.depthMask(false);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);gl.depthMask(true);
 gl.disable(gl.BLEND);gl.bindTexture(gl.TEXTURE_2D,canopy);
}

// A small additive glow projected at each bulb, occluded by branches and flowers.
const halo=program(`
layout(location=0) in vec4 bulb;layout(location=1) in vec2 corner;
out vec2 uv;out float warmth;
void main(){
 vec3 rel=bulb.xyz-cam.xyz;
 vec2 axis=vec2(sin(cam.w),cos(cam.w));
 float d=dot(rel.xz,axis),a=dot(rel.xz,vec2(axis.y,-axis.x));
 uv=corner;
 vec2 p=(vec2(a,rel.y)+uv*bulb.w)*2.*lens.y+vec2(0.,(1.-2.*lens.x)*d);
 p=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*p;
 gl_Position=vec4(p.x/lens.z,p.y,d*1.001-.085,d);
 warmth=(.26+.24*light.y+.12*light.x)*(.9+.1*sin(lens.w*2.3+bulb.z*3.))*smoothstep(.5,2.,d)*(1.-smoothstep(14.,30.,d))*(1.-weather.y*.86);
}`,`in vec2 uv;in float warmth;out vec4 result;
void main(){
 float r=length(uv);
 float a=(exp(-4.7*r*r)+.8*exp(-24.*r*r))*(1.-smoothstep(.7,1.,r));
 result=vec4(1.,.46,.132,clamp(a*warmth,0.,1.));
}`);
const halos=gl.createVertexArray(),bulbs=gl.createBuffer();
gl.bindVertexArray(halos);gl.bindBuffer(gl.ARRAY_BUFFER,bulbs);
gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,4,gl.FLOAT,false,16,0);gl.vertexAttribDivisor(0,1);
gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
gl.enableVertexAttribArray(1);gl.vertexAttribPointer(1,2,gl.FLOAT,false,8,0);
const bulbData=new Float32Array(fairyLights.length+wishLights.length);
bulbData.set(fairyLights);
function drawHalos(c,l,t,active){
 if(active)bulbData.set(wishLights,fairyLights.length);
 const count=active?bulbData.length:fairyLights.length;
 halo(c,l,t);gl.bindVertexArray(halos);gl.bindBuffer(gl.ARRAY_BUFFER,bulbs);
 gl.bufferData(gl.ARRAY_BUFFER,bulbData,gl.DYNAMIC_DRAW);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ZERO,gl.ONE);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count/4);
 gl.disable(gl.BLEND);gl.depthMask(true);
}
// Distant flowers stay rooted to a world grid. One quad per bloom, no CPU streaming.
const vista=program(`
out vec2 uv;out vec3 tint;
void main(){
 vec2 cell=vec2(gl_InstanceID%${phone?224:384},gl_InstanceID/${phone?224:384})-${phone?112:192}.+floor(cam.xz*2.5);
 vec3 r=fract(vec3(cell.xyx)*vec3(.1031,.1030,.0973));
 r+=dot(r,r.yzx+33.33);r=fract((r.xxy+r.yzz)*r.zyx);
 vec2 point=(cell+r.xy)*.4,rel=point-cam.xz;
 vec2 axis=vec2(sin(cam.w),cos(cam.w));
 float d=dot(rel,axis),a=dot(rel,vec2(axis.y,-axis.x)),l=length(rel);
 gl_Position=vec4(2.,2.,2.,1.);
 if(l>${phone?44:75}.||d<${phone?17:29}.||abs(a)>d*(lens.z+.2)*.57+2.)return;
 float x=point.x,z=point.y;
 if((abs(x-.59*sin(.58*z))<.8&&z<6.)||abs(z-3.65-.16*abs(x)-.41*sin(.76*x))<.5)return;
 float roll=.45*sin(.32*x+.27*z)+.36*cos(.39*z-.21*x)+.16*cos(.83*x+.56*z);
 float y=.684+upland(x,z)-(1.-exp(-max(0.,x*x+(z-6.)*(z-6.)-3.)/76.))*(2.85+roll)+.62+.52*r.z-cam.y;
 uv=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
 float size=(.18+.135*r.y)*smoothstep(${phone?'17.,20.':'29.,32.'},d)*(1.-smoothstep(${phone?'37.,44.':'66.,75.'},l));
 vec2 p=vec2(a+.074*sin(x+z+lens.w*1.5),y)+uv*size*vec2(1.,.62);
 p=p*2.*lens.y+vec2(0.,(1.-2.*lens.x)*d);
 p=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*p;
 gl_Position=vec4(p.x/lens.z,p.y,d*1.001-.085,d);
 vec3 b=mix(vec3(.94,.24,.44),vec3(1.,.83,.66),r.x);
 b=mix(b,vec3(.65,.5,1.),smoothstep(.52,1.,r.y+.2*sin(x*.6+z*.4)));
 b*=palette(vec3(1.),vec3(1.,.68,.68),vec3(.86,.74,1.14));
 tint=air(mix(b,mist()*.86,1.-exp(-.021*l)),l);
}`,`in vec2 uv;in vec3 tint;out vec4 result;
void main(){
 if(dot(uv,uv)>.94)discard;
 result=vec4(tint*(1.+.11*uv.y),1.);
}`);
// Camera-relative wrap, world-space motion and a shutter-length trail per drop.
const rainPass=program(`
uniform vec4 anchor;
out vec2 uv;out float opacity;
void main(){
 float id=float(gl_InstanceID);
 vec3 r=fract(vec3(id)*vec3(.1031,.1030,.0973));
 r+=dot(r,r.yzx+33.33);r=fract((r.xxy+r.yzz)*r.zyx);
 float speed=4.7+3.2*fract(id*.75487766);
 vec3 vel=vec3(.24+weather.z*1.68,-speed,.19);
 vec3 rel=mod(r*24.+vec3(.24*lens.w+1.68*anchor.x,-speed*lens.w,.19*lens.w)-cam.xyz+12.,24.)-12.;
 vec2 axis=vec2(sin(cam.w),cos(cam.w));
 float dist=length(rel);
 opacity=weather.x*smoothstep(.7,2.3,dist)*(1.-smoothstep(7.,12.,dist))*(.57+.66*r.z);
 uv=vec2(gl_VertexID%2,gl_VertexID/2);
 rel-=vel*uv.y*anchor.y;
 float d=dot(rel.xz,axis),a=dot(rel.xz,vec2(axis.y,-axis.x));
 vec2 p=vec2(a,rel.y)*2.*lens.y+vec2(0.,(1.-2.*lens.x)*d);
 p.x+=(uv.x-.5)*(6.5*d/anchor.z+.014);
 p=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*p;
 gl_Position=vec4(p.x/lens.z,p.y,d*1.001-.085,d);
}`,`in vec2 uv;in float opacity;out vec4 result;
void main(){
 float x=(uv.x-.5)*(4.+uv.y*3.);
 float alpha=exp(-x*x)*smoothstep(0.,.09,uv.y)*pow(max(0.,1.-uv.y),1.17);
 result=vec4(vec3(.78,.9,1.)+.2*skyMood.y,alpha*opacity);
}`);
const sparks=program(`
uniform vec4 anchor;
layout(location=0)in vec4 head;
layout(location=1)in vec4 endPoint;
layout(location=2)in vec4 shade;
out vec2 local;
flat out vec4 color;
flat out vec2 sizes;
vec3 projectWorld(vec3 p){
 vec3 v=p-cam.xyz;
 float d=dot(v.xz,vec2(sin(cam.w),cos(cam.w)));
 vec2 q=vec2(dot(v.xz,vec2(cos(cam.w),-sin(cam.w))),v.y)*lens.y/max(.1,d)+vec2(0.,.5-lens.x);
 q=mat2(cos(light.z),sin(light.z),-sin(light.z),cos(light.z))*q;
 return vec3(q,d);
}
void main(){
 vec3 a=projectWorld(head.xyz),b=projectWorld(endPoint.xyz);
 vec2 delta=b.xy-a.xy;
 float len=length(delta);
 vec2 along=len<.000001?vec2(1.,0.):delta/len;
 float px=1./anchor.x;
 float width=max(px*.54,head.w*lens.y/max(.1,a.z));
 float pad=width*(shade.a<.5?2.25:shade.a<1.5?4.1:1.);
 float u=float(gl_VertexID%2),v=float(gl_VertexID/2);
 local=vec2(mix(-pad,len+pad,u),(v*2.-1.)*pad);
 vec2 q=a.xy+along*local.x+vec2(-along.y,along.x)*local.y;
 float depth=mix(a.z,b.z,u);
 color=vec4(shade.rgb*endPoint.a,shade.a);
 sizes=vec2(width,len);
 gl_Position=vec4(q*vec2(2./lens.z,2.)*depth,depth*1.001-.085,depth);
 if(min(a.z,b.z)<.35)gl_Position=vec4(2.,2.,2.,1.);
}`,`
in vec2 local;flat in vec4 color;flat in vec2 sizes;out vec4 result;
void main(){
 vec2 q=vec2(local.x-clamp(local.x,0.,sizes.y),local.y)/sizes.x;
 float r=dot(q,q);
 vec3 rgb;
 if(color.a<.5){
  rgb=color.rgb*(.87*exp(-2.9*r)+.16*exp(-.61*r));
 }else if(color.a<1.5){
  rgb=color.rgb*(1.31*exp(-2.4*r)+.26*exp(-.36*r)+.05*exp(-.15*r));
 }else{
  float plume=1.+.13*sin(14.*q.x+7.*q.y+lens.w)*sin(18.*q.y-lens.w);
  rgb=color.rgb*exp(-3.8*r)*plume*(1.-smoothstep(.64,1.,r));
 }
 result=vec4(rgb,0.);
}`);
const sparksVA=gl.createVertexArray(),streamSparks=gl.createBuffer();
gl.bindVertexArray(sparksVA);gl.bindBuffer(gl.ARRAY_BUFFER,streamSparks);
for(let i=0;i<3;i++){
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,48,i*16);gl.vertexAttribDivisor(i,1);
}
gl.bindVertexArray(null);
function drawSparks(c,l,t,h){
 if(!sparkCount)return;
 sparks(c,l,t,false,0,[h,0,0,0],[0,0,0,0]);
 gl.bindVertexArray(sparksVA);gl.bindBuffer(gl.ARRAY_BUFFER,streamSparks);
 gl.bufferData(gl.ARRAY_BUFFER,sparkData.subarray(0,sparkCount*12),gl.STREAM_DRAW);
 gl.depthMask(false);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
 gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,sparkCount);
 gl.disable(gl.BLEND);gl.depthMask(true);gl.bindVertexArray(null);
}

climate.gpuRain=true;
const NS=specs.length;
const batches=Array.from({length:2*NS+1},(_,i)=>model(i%NS,Math.floor(i/NS)));
return function render(clock,z,altitude,horizon,yaw,dusk,night,side=0,bank=0,walking=false,lit=false,guest=false,phase=0,birds=null,verse=null){
 const w=surface.width,h=surface.height,aspect=w/h;
 const x=trail(z)+side,y=land(x,z)+altitude;
 const c=[x,y,z,yaw],l=[horizon,.89,aspect,clock],t=[dusk,night,bank];
 gl.viewport(0,0,w,h);gl.clear(gl.DEPTH_BUFFER_BIT);gl.disable(gl.DEPTH_TEST);
 gl.bindVertexArray(null);sky(c,l,t,lit,phase);gl.drawArrays(gl.TRIANGLES,0,3);
 if(birds)overlay(birds,null,c,l,t);
 gl.enable(gl.DEPTH_TEST);
 if(walking){
  terrain(c,l,t,lit,phase);drawLand();
  if(walking===true){
   for(const mesh of visitors(guest))drawGuest(mesh);
   const fleet=wishMesh(clock);if(fleet)drawGuest(fleet);
  }
 }
 flowers(c,l,t,lit,phase);
 visit(clock,x,z,yaw,(aspect+Math.abs(bank))*.562,phone?20:32,walking,(plant,X,Z,depth,across,dist,u,v,key)=>{
  const distance=dist+(altitude-plant.h)**2;
  const row=plant.data;
  row[0]=X;row[2]=Z;row[1]=land(X,Z);row[11]=u;row[12]=v;
  if(walking===true&&key&&(bodyView()?(X-px)**2+(Z-pz)**2<10:dist<10)){
   const phase=row[5],seed=row[7],flex=(.54+.35*seed)*(.57+.64*plant.h);
   const wave=clock*1.64-X*.91-Z*.58+.45*sin(clock*.66+.22*Z);
   const gust=.64+.34*sin(.59*clock-.33*Z-.19*X)+.2*sin(1.19*clock-.7*X);
   const breeze=.24+gust*(.84*sin(wave)+.28*sin(1.8*wave+.5))+.13*sin(phase+clock*(2.1+.75*seed)+Z);
   let bx=flex*.24*breeze+u,bz=flex*(.096*breeze+.054*cos(wave*.87+phase*.4)+.021*sin(4.3*clock+phase+wave*.45))+v;
   bx+=(bx-u)*1.24*climate.fx[2];bz+=(bz-v)*1.24*climate.fx[2];
   const limit=Math.max(1,Math.hypot(bx,bz)/.86);
   bx/=limit;bz/=limit;
   const d=depth+plant.h*(bx*sin(yaw)+bz*cos(yaw));
   if(d>.15){
    const f=.89*innerHeight/d;
    const a=f*(across+plant.h*(bx*cos(yaw)-bz*sin(yaw)));
    const b=(horizon-.5)*innerHeight+f*(y-row[1]-plant.h*(1-.66*(bx*bx+bz*bz))-plant.r*.18);
    recordBloom(plant,key,innerWidth/2+a*cos(bank)+b*sin(bank),innerHeight/2+b*cos(bank)-a*sin(bank),plant.r*f,d);
   }
  }
  batches[distance>(lightMode?22:49)?2*NS:plant.type+(distance>(lightMode?2.9:4.6225)?NS:0)].push(row);
 });
 for(const batch of batches)batch.render();
 gl.bindVertexArray(null);
 vista(c,l,t);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,phone?224*224:384*384);
 if(walking)drawHalos(c,l,t,walking===true&&clock-wishStart>=0&&clock-wishStart<29);
 gl.bindVertexArray(null);
 if(climate.fx[0]>.01){
  rainPass(c,l,t,false,0,[climate.drift||0,climate.shutter||.028,h,1],[0,0,0,0]);
  gl.depthMask(false);gl.enable(gl.BLEND);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,climate.soft||lightMode?2900:9400);
  gl.disable(gl.BLEND);gl.depthMask(true);
 }
 if(walking===true)drawSparks(c,l,t,h);
 if(verse)overlay(lettering,verse,c,l,t);
};
}

// Canvas fallback for devices without a WebGL2 context. Project each plant at its own depth.
function fallback(surface,visit,trail,land,ease){
 const ctx=surface.getContext('2d'),{sin,cos}=Math;
 return (clock,z,alt,horizon,yaw,dusk,night,side=0,bank=0,walking=false,lit=false,guest=false,phase=0,birds=null,verse=null)=>{
  const w=surface.width,h=surface.height,sky=ctx.createLinearGradient(0,0,0,h*horizon);
  const blend=(a,b,c)=>'rgb('+a.map((v,i)=>Math.round((v+(b[i]-v)*dusk)*(1-night)+c[i]*night)).join(',')+')';
  sky.addColorStop(0,blend([167,105,87],[119,50,85],[16,19,52]));
  sky.addColorStop(1,blend([255,204,132],[255,129,128],[83,73,130]));
  ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);ctx.fillStyle=blend([57,88,45],[67,52,43],[19,32,50]);ctx.fillRect(0,h*horizon,w,h);
  // Lightweight moving sky for browsers without WebGL2.
  ctx.save();ctx.beginPath();ctx.rect(0,0,w,Math.max(0,h*horizon));ctx.clip();
  const projectSky=(bearing,elevation)=>{
   const a=bearing-yaw;
   return cos(a)>.1?[w/2+h*.89*Math.tan(a),h*(horizon-elevation/cos(a))]:null;
  };
  if(night>.02){
   for(let i=0;i<890;i++){
    const p=projectSky(i*2.39996+clock*.011,.07+.86*((i*.437)%1)+.06*sin(clock*.011+i));
    if(!p||p[0]<0||p[0]>w)continue;
    ctx.globalAlpha=night*(.57+.41*sin(clock*1.7+i*3));ctx.fillStyle='#ffefd9';
    ctx.fillRect(p[0],p[1],1+i%2,1+i%2);
   }
   ctx.globalCompositeOperation='lighter';
   for(let j=0;j<2;j++)for(let i=0;i<w;i+=4){
    const angle=yaw+Math.atan((i-w/2)/(.89*h)),t=clock*(j?-.38:.31);
    const y=h*(horizon-.32-.12*j+.092*sin(5*angle+t)+.034*sin(11*angle-t*1.4));
    const band=ctx.createLinearGradient(0,y-.22*h,0,y+.06*h);
    band.addColorStop(0,'#a257ff00');band.addColorStop(.56,'#9866ff77');band.addColorStop(.8,'#37ffd8cc');band.addColorStop(1,'#46ffd900');
    ctx.globalAlpha=night*(.16+.78*climate.mood[0])*(.77+.23*sin(i*.47+t*4));ctx.fillStyle=band;ctx.fillRect(i,y-.22*h,4,h*.28);
   }
   ctx.globalCompositeOperation='source-over';
  }
  const angleDay=phase*6.283185,tSky=airState[0],skySide=Math.min(.31,w/h*.245)*sin(angleDay);
  for(const [angle,elevation,a] of [[(-skySide+.026*sin(.072*tSky))/.89,.141+.163*cos(angleDay)+.014*sin(.087*tSky),1-night],[(skySide+.076*sin(.049*tSky))/.89,.135-.166*cos(angleDay)+.022*cos(.059*tSky),night]]){
   const center=projectSky(angle,elevation);if(!center)continue;
   ctx.globalAlpha=a;ctx.fillStyle='#fffadf';ctx.shadowColor='#fff5ce';ctx.shadowBlur=h*.045;
   ctx.beginPath();ctx.arc(center[0],center[1],h*.041,0,6.29);ctx.fill();
  }
  ctx.shadowBlur=0;
  for(let layer=0;layer<3;layer++){
   ctx.fillStyle=blend([163-29*layer,119-12*layer,139-14*layer],[158-33*layer,76,112],[48-9*layer,49-8*layer,89-12*layer]);
   ctx.globalAlpha=.87;ctx.beginPath();ctx.moveTo(0,h*horizon);
   for(let j=0;j<=w+6;j+=6){
    const a=yaw+Math.atan((j-w*.5)/(.89*h));
    ctx.lineTo(j,h*(horizon-.18+.052*layer+.055*Math.abs(sin(a*6+layer))+.017*sin(a*24+layer*4)+.006*cos(77*a)));
   }
   ctx.lineTo(w,h*horizon);ctx.fill();
  }
  for(let i=0;i<32;i++){
   const p=projectSky(i*2.4-clock*(.009+.006*(i%2)),.13+.44*((i*.36)%1));
   if(!p)continue;
   ctx.fillStyle=night>.5?'#574471':'#ffdcda';ctx.globalAlpha=.13+.14*climate.fx[0];
   for(let j=0;j<6;j++){
    ctx.beginPath();ctx.ellipse(p[0]+(j-3)*h*.066,p[1]+h*.025*sin(i+j),h*.14,h*.033,0,0,6.29);ctx.fill();
   }
  }
  ctx.restore();
  ctx.globalAlpha=1;ctx.shadowBlur=0;
  const cx=trail(z)+side,cy=land(cx,z)+alt;
  if(birds)ctx.drawImage(birds,0,0,w,h);
  if(walking===true)flatDisplay(ctx,w,h,cx,cy,z,yaw,horizon);
  flatVerse(ctx,w,h,cx,cy,z,yaw,horizon,verse);
  if(walking)drawOverlook(ctx,w,h,cx,cy,z,yaw,horizon,night,guest,true);
  const visible=[];
  visit(clock,cx,z,yaw,w/h*.562,14,walking,(p,X,Z,depth,across,dist,u,v,key)=>{
   if(depth>.16)visible.push({p,X,Z,depth,across,key,dist,push:u*cos(yaw)-v*sin(yaw)});
  });
  visible.sort((a,b)=>b.depth-a.depth);
  for(const {p,X,Z,depth,across,key,dist,push} of visible){
   const k=.89*h/depth,x=w/2+k*across;
   const y=h*horizon+k*(cy-land(X,Z)-p.h+.32*push*push+.032*sin(clock*2.3+p.data[5])),r=p.r*k*(1+.078*sin(clock*1.73+p.data[5]));
   const wind=sin(1.92*clock-p.x*1.24-p.z*.71)+.39*sin(2.86*clock+p.data[5]+p.z);
   const b=x+k*p.h*(.218*wind+push);
   if(walking===true&&key&&(bodyView()?(X-px)**2+(Z-pz)**2<10:dist<10))recordBloom(p,key,b*innerWidth/w,y*innerHeight/h,r*innerHeight/h,depth);
   ctx.strokeStyle=blend([86,119,41],[94,68,32],[37,64,69]);ctx.lineWidth=.034*k;
   ctx.beginPath();ctx.moveTo(x,y+k*p.h);ctx.quadraticCurveTo(x,y+.5*k*p.h,b,y);ctx.stroke();
   ctx.fillStyle='rgb('+p.data.slice(8,11).map((t,i)=>Math.min(255,Math.round(255*t+(lit?[65,34,4][i]/(1+depth*depth):0)))).join(',')+')';
   ctx.beginPath();
   const petals=extraBlooms[p.type-16]?.lo??[10,6,14,6,6,18,12,15,8,5,16,25,6,6,14,5][p.type];
   for(let j=0;j<petals;j++){
    const u=j*6.283185/petals+p.data[5]+.22*wind;ctx.moveTo(b,y);ctx.ellipse(b+r*.52*cos(u),y+r*.4*sin(u),r*.53,r*.28,u,0,6.29);
   }
   ctx.fill();ctx.beginPath();ctx.fillStyle='#ffca55';ctx.arc(b,y,.23*r,0,6.29);ctx.fill();
  }
  if(walking)drawOverlook(ctx,w,h,cx,cy,z,yaw,horizon,night,guest,false);
 };
}
