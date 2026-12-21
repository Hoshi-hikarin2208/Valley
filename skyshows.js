// Name, primary and secondary shell, launch formation, palette, rhythm.
const programmes=[
 ['First light','sun','ring',0,0,0],
 ['Rose window','rose','pearl',1,1,2],
 ['Twin hearts','heart','heart',2,1,1],
 ['Silver willow','willow','dew',3,2,4],
 ['Tidal pools','ring','orbit',4,3,3],
 ['Butterfly waltz','wing','daisy',5,4,5],
 ['Orchid veil','lily','willow',1,5,4],
 ['Starfall','star','rain',3,6,1],
 ['Citrus sky','wheel','sun',4,0,2],
 ['Sea glass','shell','pearl',0,3,5],
 ['Lavender lace','lace','rose',2,5,3],
 ['Northern crown','crown','fan',5,6,0],
 ['Dandelion wishes','dew','sun',3,7,5],
 ['Cherry festival','daisy','rain',4,1,1],
 ['Ribbon dance','spiral','wing',5,4,2],
 ['Golden arches','fan','crown',1,0,0],
 ['Water lilies','lotus','ring',2,3,4],
 ['Plum blossoms','plum','daisy',0,5,3],
 ['Starlit promise','heart','star',5,6,1],
 ['Champagne rain','rain','pearl',1,7,4],
 ['Velvet carousel','orbit','wheel',3,4,2],
 ['Blue hour','moon','dew',0,2,5],
 ['Coral garden','coral','shell',4,8,0],
 ['Constellations','diamond','star',2,2,3],
 ['Summer solstice','sun','lotus',5,8,1],
 ['Jade fountain','fan','willow',4,3,4],
 ['Peach sorbet','rose','spiral',3,8,5],
 ['Sweet pea','wing','heart',1,1,3],
 ['Celestial rings','orbit','moon',2,6,2],
 ['Dreamcatcher','lace','diamond',0,4,0],
 ['Amber orchard','plum','rain',5,0,4],
 ['Midnight tide','shell','wave',3,6,3],
 ['Ivory cathedral','crown','lace',2,7,0],
 ['Paper stars','star','wheel',4,5,5],
 ['Garden of light','lotus','coral',0,8,2],
 ['Always, together','heart','rose',1,7,1],
 ['Infinity vow','infinity','heart',6,9,6],
 ['Winter filigree','snowflake','pearl',7,10,7],
 ['Saturn rising','saturn','orbit',8,11,8],
 ['Persian garden','tulip','plum',9,12,9],
 ['Candlelight','candle','glitter',10,13,10],
 ['Opal plumage','peacock','fan',11,14,11],
 ['Floating diamonds','prism','dew',7,15,8],
 ['Swan feathers','feather','willow',6,10,11],
 ['Cathedral bells','bell','lace',10,11,7],
 ['Wisteria falls','cascade','lily',9,16,6],
 ['Cosmic helix','helix','spiral',8,14,9],
 ['Festival masks','mask','wing',11,17,10],
 ['Vermilion sun','eclipse','sun',8,18,7],
 ['Pearl necklace','necklace','pearl',6,19,10],
 ['Sapphire kaleidoscope','mandala','lace',11,15,6],
 ['Ribbon bow','bow','rose',7,9,9],
 ['Pink magnolias','magnolia','plum',10,12,11],
 ['Four leaf clover','clover','glitter',9,20,8],
 ['Compass of stars','compass','star',7,11,6],
 ['Silk parasols','parasol','rain',11,17,7],
 ['Firebird','phoenix','feather',8,18,10],
 ['String of wishes','kites','diamond',6,16,9],
 ['Afterglow','palm','cascade',9,13,11],
 ['Two become one','interlock','heart',10,19,8]
];
const swatches=[
 'ffae47 fff3ba ff7652 ffe991','ff597e ffe0dc ff90bf ffc078','f7faff b3ddff dad1ff 7ab8ff',
 '6ef6d7 6bd6ff e5fff6 47deb1','ffaadf 86e4ff b596ff fff1ca','bf8cfa f4aff8 ffdfeb 969cff',
 '85edfb 8d97ff eff6ff 68e3af','ffebaf fffbe6 ecb574 ffcca2','ff8264 ffb391 ffdf99 f56eb3',
 'ff438f ffc4de ffbd60 ff59d4','adf7ff 6998ff eafcff b3a6ff',
 'ffa556 78aafa fff4b8 aebcff','e0457d ff9784 fff1bc ff5cb7',
 'ff6d2b ffc761 fff5bf ff9b38','37ffe2 17a6ff a674ff 7bff79',
 '6d59ff 79cdff 4389ff f9e5ff','9b5eff e4bbff ff80c5 788eff',
 'ff3472 f19d32 78fff2 bc68ff','ff3825 ffa035 ffee69 ff5577',
 'fff6ed ffc2cd ffa96e fff5ae','aaff47 39efc4 f6ffd8 34cc8b'
].map(s=>s.split(' ').map(h=>'#'+h));
let playingShow=0;
// Only the room host draws from this bag, even when the guest taps the icon.
let unusedShows=[],previousShow=-1;
function randomProgramme(){
 if(!unusedShows.length){
  unusedShows=programmes.map((_,i)=>i);
  for(let i=unusedShows.length-1;i>0;i--){
   const j=Math.floor(Math.random()*(i+1));
   [unusedShows[i],unusedShows[j]]=[unusedShows[j],unusedShows[i]];
  }
  const end=unusedShows.length-1;
  if(unusedShows[end]===previousShow)[unusedShows[0],unusedShows[end]]=[unusedShows[end],unusedShows[0]];
 }
 return unusedShows.pop();
}
const sequence=$('#sequence');
for(const [i,row] of programmes.entries())sequence.add(new Option(String(i+1).padStart(2,'0')+'  ·  '+row[0],i));
sequence.selectedIndex=0;
function validShow(n){return Number.isInteger(n)&&n>=0&&n<programmes.length}
function chooseShow(n){
 playingShow=validShow(n)?n:0;previousShow=playingShow;
 const idx=unusedShows.indexOf(playingShow);if(idx>=0)unusedShows.splice(idx,1);
 sequence.selectedIndex=playingShow;refreshShowCard();
 $('#showTitle').textContent=programmes[playingShow][0];
}
function programme(id){
 const [,primary,secondary,formation,palette,tempo]=programmes[id],bursts=[];
 const rhythms=[[0,.87,1.7],[0,.13,1.64,1.77],[0,.36,.72,1.08,1.44],[0,.55,1.65,2.2],[0,1.52],[0,.72,1.05,2.25],
  [0,.22,1.56,2.14],[0,.76,.91,1.87,2.19],[0,.19,2.09],
  [0,.47,.93,1.42,1.87],[0,1.22,1.38,2.35],[0,.16,.31,1.73]];
 function shell(t,x,y,r,shape,index){
  const dots=[];
  for(let j=0;j<88;j++){
   const a=6.283185*(j*37%88)/88,C=cos(a),S=sin(a),s=sin(j*715.13+index*3.5),f=j/88;
   let u=C,v=S,d=1,fall=.136,drift=.044;
   switch(shape){
    case 'infinity':u=1.14*S;v=.61*sin(2*a);break;
    case 'snowflake':{const b=Math.floor(j%6)*Math.PI/3,l=.19+.84*f,z=j%5?.0:.14*sin(19*j);u=cos(b)*l-z*sin(b);v=sin(b)*l+z*cos(b);break}
    case 'saturn':u=C*(j%3?1.26:.54);v=S*(j%3?.19:.54)-.32*u;break;
    case 'tulip':u=.78*S*(.8-.29*C);v=.89*C+.35*Math.max(0,-C)*cos(5*a);break;
    case 'candle':u=.55*S*(.74+.41*C);v=C-.17*sin(2*a);break;
    case 'peacock':u=1.12*cos(Math.PI*f);v=.34-sin(Math.PI*f)*(.5+.8*(j%5)/4);break;
    case 'prism':u=.87*C;v=.94*S*(j%2?1:.34);break;
    case 'feather':u=.35*S+.63*C;v=C-.22*S+.18*sin(3*a);break;
    case 'bell':u=1.02*S*(.69+.4*C);v=Math.min(.63,C+.11*cos(3*a));break;
    case 'cascade':u=1.15*(2*f-1);v=-.54+.28*cos(4*Math.PI*f);fall=.59+.55*(.5+.5*s);break;
    case 'helix':u=.57*sin(4*Math.PI*f);v=2*f-1;break;
    case 'mask':u=S*1.11;v=.38*sin(2*a)-.5*S*S+.2;break;
    case 'eclipse':d=j%3?.72:1.04+.11*cos(11*a);break;
    case 'necklace':u=1.18*C;v=.48-.92*C*C+.09*sin(17*a);break;
    case 'mandala':d=.76+.19*cos(8*a)+.14*cos(16*a);break;
    case 'bow':u=1.16*S;v=.6*sin(2*a)+.32*S*S;break;
    case 'magnolia':d=.39+.64*Math.abs(sin(3.5*a));v*=.9;break;
    case 'clover':d=.24+.77*Math.sqrt(Math.abs(sin(2*a)));break;
    case 'compass':d=.28+.77*(.5+.5*cos(4*a))**7+.13*cos(8*a);break;
    case 'parasol':u=1.04*C;v=.13-.87*Math.abs(S)+.1*cos(10*a);break;
    case 'phoenix':u=1.19*S;v=.54-1.22*S*S+.2*cos(7*a);break;
    case 'kites':u=C*.68;v=S*(1.01+.33*S);d=1/(Math.abs(C)+Math.abs(S));break;
    case 'palm':{const b=(j%7-3)*.44;u=1.23*sin(b)*f;v=.18-f*cos(b)-.67*f+.43*f*f;fall=.82;break}
    case 'interlock':u=(j%2?-.43:.43)+.58*C;v=.59*S;break;
    case 'glitter':d=.4+.66*f;break;
    case 'heart':u=S**3;v=(-13*C+5*cos(2*a)+2*cos(3*a)+cos(4*a))/16;break;
    case 'sun':d=.86+.14*s;break;
    case 'rose':d=.65+.35*cos(5*a);break;
    case 'pearl':d=j%2?.56:1;break;
    case 'willow':d=.73+.27*s;fall=.46+.09*s;v=S*.76-.24;break;
    case 'dew':d=Math.sqrt(f);fall=.23;break;
    case 'orbit':v*=.34;u*=1.14;v+=u*(j%2?.46:-.46);break;
    case 'wing':d=.55+.49*Math.abs(sin(2*a));v*=.86;u*=1.24;break;
    case 'daisy':d=.33+.67*Math.abs(cos(4*a));break;
    case 'lily':d=.69+.25*cos(3*a);u+=.19*sin(a*2);break;
    case 'star':d=.41+.65*Math.pow(.5+.5*cos(5*a+1.57),3);break;
    case 'rain':u=s;v=-.49+.2*C;fall=.26+.29*f;break;
    case 'wheel':d=.32+.69*f;u=cos(a*11+3*f);v=sin(a*11+3*f);break;
    case 'shell':d=.74+.26*S;v=S*.91;break;
    case 'lace':d=.79+.19*sin(13*a);break;
    case 'crown':u=C;v=.31-.96*Math.abs(cos(3*a));break;
    case 'fan':u=sin(s*1.2);v=-cos(s*1.2);d=.5+.66*f;fall=.27;break;
    case 'spiral':u=cos(21*f);v=sin(21*f);d=f;break;
    case 'lotus':d=.38+.62*Math.abs(sin(5*a));v=.24-Math.abs(S)*1.25;break;
    case 'plum':d=.53+.41*Math.abs(cos(2.5*a));break;
    case 'moon':u=j%2?C:.32+.7*C;break;
    case 'coral':d=.68+.23*cos(7*a)+.13*s;fall=.22;break;
    case 'diamond':d=1/(Math.abs(C)+Math.abs(S));break;
    case 'wave':u=s;v=.4*sin(s*5)+.28*C;break;
   }
   dots.push([u*d,v*d,fall,drift+.018*s]);
  }
  bursts.push({t,x,y,r,shape,dots,color:swatches[palette][index%4]});
 }
 for(let bar=0;bar<6;bar++){
  const timing=rhythms[tempo];
  for(let j=0;j<timing.length;j++){
   const f=j/(timing.length-1),n=bar*timing.length+j;
   const x=[.5+.31*sin(n*2.4),.5+(j%2?1:-1)*(.16+.1*sin(bar)),.5+(j%2?1:-1)*.185,
    .5+.31*cos(n*.84),.19+.62*(bar%2?1-f:f),.5+.25*sin(n*1.55),
    .5+(j%2?1:-1)*(.34-.043*bar),.5+.32*cos(n*1.36),.5+.29*sin(j*2.09+bar*.61),
    .5+(f-.5)*.72,.5+(j%2?1:-1)*(.085+.215*f),.5+.32*sin(n*.86)][formation];
   const tier=(bar+id)%4;
   const level=[.334,.261,.187,.119][tier];
   const rise=formation%3===0?-.081*f:formation%3===1?.042*cos(n*1.8):.054*sin(3.14*f);
   const size=[.063,.097,.134,.159][(tier+j+tempo)%4]*(.91+.095*cos(n));
   shell(bar*2.8+timing[j],x,Math.max(.104,Math.min(.39,level+rise)),size,(j+bar)%3?primary:secondary,n);
  }
 }
 const ending=id%6;
 for(let i=0;i<5;i++){
  const u=[i,4-i,[0,4,1,3,2][i],[2,1,3,0,4][i],i,4-i][ending];
  const y=[.31-.12*sin(u*.785),.35-.044*u,.33-.057*(i%3),.16+.035*i,.16+.16*(i%2),.27+.095*cos(u*1.55)][ending];
  shell(16.97+i*(ending===2?.23:.336),.17+u*.165,y,.075+.015*(i%4),i%2?primary:secondary,i);
 }
 shell(19.14,.5,.214+.018*(id%4),.172+.009*(id%5),primary,3);
 return bursts;
}
// Coordinates of the firing line are fixed once, shared with late joiners.
let showSite=null,viewBearing=0,showLift=null;
const rocketLight=new Float32Array(3);
const sparkData=new Float32Array(12*22000);
let sparkCount=0,rockets=[];
function siteForCamera(){
 const angle=Number.isFinite(viewBearing)?viewBearing:look;
 return [px+36*sin(angle),ground(px,pz),pz+36*cos(angle),angle,Math.min(1,innerWidth/innerHeight)];
}
function validSite(s){
 return Array.isArray(s)&&s.length===5&&s[4]>.1&&s[4]<=1&&s.every(Number.isFinite)&&Math.abs(s[0])<100100&&Math.abs(s[2])<100100&&Math.abs(s[1])<16&&Math.abs(s[3])<1000;
}
function stageShow(site){
 showLift=null;
 showSite=validSite(site)?site:siteForCamera();
 const [X,Y,Z,yaw]=showSite,C=cos(yaw),S=sin(yaw);
 const palette=swatches[programmes[playingShow][4]].map(code=>[1,3,5].map(i=>(parseInt(code.slice(i,i+2),16)/255)**3.1));
 let seed=8453+playingShow*271;
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 rockets=programme(playingShow).map((b,i)=>{
  const depth=(random()-.4)*8,across=(b.x-.5)*47*showSite[4];
  const x=X+C*across+S*depth,z=Z-S*across+C*depth;
  const y=Y+Math.min(24-b.r*37,16.4+(.25-b.y)*45)+depth*.41;

  const color=palette[i%4],accent=palette[(i+1)%4];
  const willow=['willow','rain','dew'].includes(b.shape);
  const globe=willow||['sun','shell','glitter'].includes(b.shape);
  const finale=b.r>.17,R=b.r*55*(.69+.31*showSite[4]);
  const stars=[];
  const n=finale?242:globe?150:116;
  for(let j=0;j<n;j++){
   // Fibonacci directions for the shell, a tilted relief for shaped displays.
   const [u,v,fall]=b.dots[j%88],az=j*2.399963,sz=1-2*(j+.5)/n;
   const plane=Math.sqrt(1-sz*sz),q=random(),density=globe?.75+.29*random():.958+.077*random();
   const echoHeart=b.shape==='heart'&&j>=88;
   const core=j>=88&&!globe&&!echoHeart;
   const orbitingShell=['wheel','spiral','helix','mandala','orbit','saturn'].includes(b.shape);
   const split=['phoenix','peacock','infinity','interlock','bow','tulip','wing'].includes(b.shape);
   const spin=orbitingShell?(b.shape==='helix'?1.46:.51)*(i%2?1:-1):0;
   const rad=R*density*(core?.36:echoHeart?(j<176?.68:.91):1);
   const a=globe||core?plane*cos(az):u,h=globe||core?plane*sin(az):-v;
   const d=globe||core?sz:.19*u+.12*v+.17*sin(az)+.11*(q-.5);
   stars.push({spin,vx:rad*(a*C+d*S),vy:rad*h*(willow?.75:1),vz:rad*(d*C-a*S),
    k:1.78+.57*random(),delay:random()*.054+(echoHeart?.23:core?.16:0),life:(willow?2.15:1.37)+random()*.82,
    g:willow?1.24+.51*random():.71+.46*random()+fall*.48,wind:.37+.15*q,
    radius:.062+.055*q,color:split&&u<0?palette[(i+2)%4]:core||echoHeart||globe&&j%6===0?accent:color,phase:random()*6.283,
    crackle:(finale||i%3===1)&&j%8===0});
  }
  // A fan of launch tubes is closer than the break plane. Both the
  // exhaust and the shell follow this same world-space flight.
  const lean=(random()-.5)*2.4-.51*across,back=5+random()*4;
  const dx=lean*C-back*S,dz=-lean*S-back*C;
  const lift=i===0?1.93:finale?1.58:1.39+.32*random();
  const start=b.t+(i>0&&b.t<2.65?.65:0);
  const embers=[];
  for(let j=0;j<128;j++){
   const a=2.399963*j,speed=.23+random()*1.04;
   embers.push({at:lift*(j+.5)/128,vx:cos(a)*speed,vz:sin(a)*speed,
    vy:random()*1.6,life:.55+.83*random(),seed:random()*6.283});
  }
  return {x,y,z,C,S,base:ground(x+dx,z+dz)+.48,color,accent,stars,willow,finale,R,start,dx,dz,lift,embers};
 });
}
// Twelve floats per instance. A short line and a round spark use the same shader.
function spark(x,y,z,width,X,Y,Z,energy,r,g,b,kind=0){
 if(energy<=.004||sparkCount>=22000)return;
 let i=sparkCount++*12;
 sparkData[i++]=x;sparkData[i++]=y;sparkData[i++]=z;sparkData[i++]=width;
 sparkData[i++]=X;sparkData[i++]=Y;sparkData[i++]=Z;sparkData[i++]=energy;
 sparkData[i++]=r;sparkData[i++]=g;sparkData[i++]=b;sparkData[i]=kind;
}
// Sample at emission time, so falling cinders keep their identity across
// frames, quality switches, and clients joining in the middle of a show.
function liftShell(b,t,i){
 const {x,y,z,dx,dz,base,lift}=b;
 const age=t-lift;
 if(age>1.4)return;
 const head=Math.min(t,lift),height=y-base;
 const count=savePower?14:lightMode?23:38;
 let X,Y,Z;
 for(let j=0;j<=count;j++){
  const at=head-1.13*j/count;
  if(at<0)break;
  const p=at/lift,q=1-p,lag=t-at;
  const flutter=.073*sin(p*22+i)*sin(3.14159*p);
  const u=x+dx*q+flutter*b.C+.19*lag*lag;
  const v=base+height*p*(1.68-.68*p)-.87*lag*lag;
  const w=z+dz*q-flutter*b.S;
  if(!j&&age<0){
   const flare=1+.12*cos(39*t+i);
   spark(u,v,w,.205,u,v,w,2*flare,1,.91,.68,1);
   spark(u,v,w,1.31,u,v,w,.59*flare,1,.49,.08,2);
   spark(u,v,w,2.62,u,v,w,.12,1,.26,.04,2);
  }
  if(j){
   const burn=Math.exp(-lag*3.15)*smooth((1.13-lag)/.24);
   spark(u,v,w,.085-.035*lag,X,Y,Z,1.53*burn,1,.69,.26);
   if(!savePower)spark(u,v,w,.255,X,Y,Z,.33*burn,1,.35,.055);
  }
  if(!savePower&&j%3===1){
   const haze=.13+.68*lag;
   spark(u,v,w,haze,u,v,w,.084*smooth((1.47-lag)/.88),.89,.56,.34,2);
  }
  X=u;Y=v;Z=w;
 }
 for(let j=0;j<b.embers.length;j+=savePower?4:lightMode?2:1){
  const e=b.embers[j],u=t-e.at;
  if(u<0)break;
  if(u>e.life)continue;
  const p=e.at/lift,q=1-p;
  const X=x+dx*q+u*(e.vx+.31*u),Z=z+dz*q+u*e.vz;
  const Y=base+height*p*(1.68-.68*p)+u*(e.vy-2.61*u);
  const heat=(1-u/e.life)*(.74+.26*cos(e.seed+31*u));
  spark(X,Y,Z,.044+.018*heat,X-.038*e.vx,Y+.12*u,Z-.038*e.vz,heat*1.22,1,.35+.42*heat,.08,1);
 }
}
// The inner pistil is a separate sphere of fast white sparks, followed by
// slower colored stars. Golden fragments continue to fall as they burn out.
function breakShell(b,a,safe){
 if(a>1.65)return;
 const {x,y,z,R}=b;
 const n=savePower?16:lightMode?30:b.finale?96:56;
 const scale=R*(b.finale?.69:.52);
 for(let j=0;j<n;j++){
  const e=b.embers[j],u=a-.021*(j%4);
  if(u<=0||u>e.life)continue;
  const h=1-2*(j+.5)/n,angle=j*2.399963;
  const d=Math.sqrt(1-h*h),vx=d*cos(angle),vz=d*sin(angle);
  const speed=scale*(.78+.24*cos(e.seed));
  const r=speed*(1-Math.exp(-3.24*u)),tail=speed*(1-Math.exp(-3.24*Math.max(0,u-.115)));
  const X=x+vx*r,Y=y+h*r-1.33*u*u,Z=z+vz*r;
  const heat=smooth((e.life-u)/.62)*(safe?.48*smooth(u/.3):1);
  const [red,green,blue]=b.accent,hot=Math.exp(-5.7*u);
  spark(X,Y,Z,.068,x+vx*tail,y+h*tail-1.33*u*u+.21*u,z+vz*tail,
   .86*heat,red+hot,green+hot,blue+.72*hot);
  spark(X,Y,Z,.078,X,Y,Z,heat,red+.39,green+.26,blue+.11,1);
 }
}
function fireworkFrame(time){
 sparkCount=0;rocketLight.fill(0);
 if(time<0||time>=23||!rockets.length)return;
 const safe=reduced||$('#noFlash').checked;
 const samples=savePower?3:lightMode?5:8;
 for(let i=0;i<rockets.length;i++){
  const b=rockets[i],t=time-b.start;
  if(t<0||t>b.lift+3.55)continue;
  const {x,y,z}=b,[r,g,bl]=b.color;
  const a=t-b.lift;
  if(!reduced){
   if(t<.17)launchSound(i,b.lift-t);
   liftShell(b,t,i);
  }
  if(a<0)continue;
  if(!reduced)breakShell(b,a,safe);
  if(a>=.105&&a<.4)fireworkSound(i);
  const wash=safe?0:Math.exp(-4.7*a)*.17;
  for(let m=0;m<3;m++)rocketLight[m]=Math.min(.3,rocketLight[m]+wash*b.color[m]);
  if(!safe){
   const hot=Math.exp(-9*a);
   const shock=1-Math.exp(-8.5*a);
   spark(x,y,z,.53+shock*2.41,x,y,z,1.18*hot,1,.94,.71,1);
   spark(x,y,z,1.05+shock*b.R,x,y,z,.62*Math.exp(-4*a),1,.61,.31,2);
   spark(x,y,z,1.54,x,y,z,hot,1,.83,.51,1);
   spark(x,y,z,b.R*1.3,x,y,z,.28*Math.exp(-2.2*a),r,g,bl,2);
   // Individually curling, backlit pockets of smoke.
   if(!savePower)for(let j=0;j<7;j++){
    const u=x+a*.72+sin(j*2.4)*a*1.38,v=y+cos(j*2.4)*a*1.35+.34*a;
    spark(u,v,z+.75*sin(j),.69+a*1.62,u,v,z+.75*sin(j),.056*smooth(a/.26)*smooth((3.45-a)/2.6),.36+r,.28+g,.44+bl,2);
   }
  }
  const n=Math.min(b.stars.length,savePower?58:lightMode?96:250);
  for(let j=0;j<n;j++){
   // Interleave front and back sectors even on small budgets.
   const s=b.stars[Math.floor(j*b.stars.length/n)],age=a-s.delay;
   if(age<0||age>s.life+.49)continue;
   const [red,green,blue]=s.color;
   const span=(b.willow?1.19:.76)*(.83+.22*sin(s.phase));
   let X=0,Y=0,Z=0;
   const segments=reduced?0:samples;
   for(let k=0;k<=segments;k++){
    const f=k/samples,u=age-Math.min(age,span)*f;if(u<0)break;
    const e=reduced?.87:1-Math.exp(-s.k*u);
    const v=reduced?0:u*u;
    let vx=s.vx,vy=s.vy,vz=s.vz;
    if(s.spin&&!reduced){
     const theta=s.spin*(1-Math.exp(-1.4*u)),ca=cos(theta),sa=sin(theta);
     const lateral=vx*b.C-vz*b.S,change=lateral*(ca-1)-vy*sa;
     vx+=b.C*change;vz-=b.S*change;vy=vy*ca+lateral*sa;
    }
    const U=x+vx*e+s.wind*v+.05*e*sin(u*5+s.phase);
    const V=y+vy*e-s.g*v,W=z+vz*e;
    const life=smooth((s.life-u)/.69),heat=life*(safe?.6*smooth(u/.52):1);
    const gold=smooth((u-.44)/1.24);
    const flicker=safe?1:.81+.19*cos(27*u+s.phase);
    if(k===0){
     const size=s.radius*(lightMode?1.26:1);
     if(!savePower&&j%3===0)spark(U,V,W,size*6,U,V,W,.23*heat*flicker,red,green,blue,2);
     const white=safe?0:.77*Math.exp(-6*u);
     spark(U,V,W,size*1.23,U,V,W,heat*flicker*1.33,red+.115+white,green+.092+white,blue+.064+white,1);
     if(s.crackle&&!safe&&age>.95&&age<1.75){
      const h=age-.95;
      for(let l=0;l<6;l++){
       const theta=l*1.047+s.phase;
       const dx=cos(theta)*h*2.26,dy=sin(theta)*h*2.26-.86*h*h,dz=sin(theta*2+s.phase)*h*1.81;
       spark(U+dx,V+dy,W+dz,.061,U+dx*.79,V+dy*.79,W+dz*.79,.94*(1-h/.8),1,.69,.26,1);
      }
     }
    }else if(heat>0){
     const tail=(1-f*.95)**1.5*smooth(age/.18);
     // Grains are shed along the arc and retain some of the parent's momentum.
     if(!savePower&&!safe&&age>.26&&(j+k)%3===0){
      const drop=f*(age-u),jitter=sin(j*173+k*7);
      const sx=U+drop*.55*jitter,sy=V-1.66*drop*drop;
      spark(sx,sy,W,.044+.015*jitter,sx,sy-.058,W,.81*heat*(.56+.42*cos(17*age+s.phase+k)),1,.58,.16,1);
     }
     spark(U,V,W,s.radius*(.78-.38*f),X,Y,Z,heat*tail*.96,
      red+(1-red)*gold,green*(1-gold)+.46*gold,blue*(1-gold)+.09*gold);
     if(!savePower&&(k+j)%4===0)spark(U,V-.06*f,W,.037,U,V-.068*f,W,heat*tail*.81,1,.63,.19,1);
    }
    X=U;Y=V;Z=W;
   }
  }
 }
 if(time>22.32){
  const fade=smooth((23-time)/.68);
  for(let k=7;k<sparkCount*12;k+=12)sparkData[k]*=fade;
 }
}
// On Canvas-only devices use the same 3D trajectories and perspective division.
function flatDisplay(c,w,h,x,y,z,yaw,horizon){
 if(!sparkCount)return;
 const C=cos(yaw),S=sin(yaw),f=.89*h;
 c.save();c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let i=0;i<sparkCount*12;i+=12){
  const m=sparkData,dx=m[i]-x,dz=m[i+2]-z,d=dx*S+dz*C;
  if(d<1||m[i+11]===2)continue;
  const u=w*.5+f*(dx*C-dz*S)/d,v=h*horizon+f*(y-m[i+1])/d;
  if(u<0||u>w||v<0||v>h)continue;
  const ex=m[i+4]-x,ez=m[i+6]-z,D=ex*S+ez*C;
  if(D<1)continue;
  c.globalAlpha=Math.min(1,m[i+7]);c.strokeStyle='rgb('+[8,9,10].map(k=>Math.round(255*m[i+k])).join(',')+')';
  c.lineWidth=Math.max(.65,m[i+3]*f/d*1.4);
  c.beginPath();c.moveTo(u,v);c.lineTo(w*.5+f*(ex*C-ez*S)/D+.12,h*horizon+f*(y-m[i+5])/D+.12);c.stroke();
 }
 c.restore();
}

function refreshShowCard(){
 const [name,shape,accent,,palette]=programmes[sequence.selectedIndex]||programmes[0];
 $('#shellStyle').textContent=shape[0].toUpperCase()+shape.slice(1)+(accent===shape?'':'  ·  '+accent);
 const strip=$('#paletteStrip');strip.replaceChildren();
 for(const hex of swatches[palette]){
  const dot=document.createElement('i');dot.style.background=hex;dot.style.color=hex;strip.append(dot);
 }
}
sequence.onchange=refreshShowCard;
refreshShowCard();
