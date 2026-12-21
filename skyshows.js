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
 ['Always, together','heart','rose',1,7,1]
];
const swatches=[
 'ffae47 fff3ba ff7652 ffe991','ff597e ffe0dc ff90bf ffc078','f7faff b3ddff dad1ff 7ab8ff',
 '6ef6d7 6bd6ff e5fff6 47deb1','ffaadf 86e4ff b596ff fff1ca','bf8cfa f4aff8 ffdfeb 969cff',
 '85edfb 8d97ff eff6ff 68e3af','ffebaf fffbe6 ecb574 ffcca2','ff8264 ffb391 ffdf99 f56eb3'
].map(s=>s.split(' ').map(h=>'#'+h));
let playingShow=0;
const sequence=$('#sequence');
for(const [i,row] of programmes.entries())sequence.add(new Option(String(i+1).padStart(2,'0')+'  ·  '+row[0],i));
sequence.selectedIndex=0;
function validShow(n){return Number.isInteger(n)&&n>=0&&n<programmes.length}
function chooseShow(n){
 playingShow=validShow(n)?n:0;
 $('#showTitle').textContent=programmes[playingShow][0];
}
function programme(id){
 const [,primary,secondary,formation,palette,tempo]=programmes[id],bursts=[];
 const rhythms=[[0,.87,1.7],[0,.13,1.64,1.77],[0,.36,.72,1.08,1.44],[0,.55,1.65,2.2],[0,1.52],[0,.72,1.05,2.25]];
 function shell(t,x,y,r,shape,index){
  const dots=[];
  for(let j=0;j<88;j++){
   const a=6.283185*(j*37%88)/88,C=cos(a),S=sin(a),s=sin(j*715.13+index*3.5),f=j/88;
   let u=C,v=S,d=1,fall=.136,drift=.044;
   switch(shape){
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
  bursts.push({t,x,y,r,dots,color:swatches[palette][index%4]});
 }
 for(let bar=0;bar<6;bar++){
  const timing=rhythms[tempo];
  for(let j=0;j<timing.length;j++){
   const f=j/(timing.length-1),n=bar*timing.length+j;
   const x=[.5+.31*sin(n*2.4),.5+(j%2?1:-1)*(.16+.1*sin(bar)),.5+(j%2?1:-1)*.185,
    .5+.31*cos(n*.84),.19+.62*(bar%2?1-f:f),.5+.25*sin(n*1.55)][formation];
   shell(bar*2.8+timing[j],x,.252+.055*cos(n*.93+formation),.095+.038*(.5+.5*sin(n*1.38)),(j+bar)%3?primary:secondary,n);
  }
 }
 for(let i=0;i<5;i++)shell(17+i*.33,.17+i*.165,.29-.065*sin(i*.785),.109,i%2?primary:secondary,i);
 shell(19.16,.5,.26,.19,primary,3);
 return bursts;
}
let scoreId=-1,skyScore=[];
function fireworks(c,t,w,h){
 if(scoreId!==playingShow){scoreId=playingShow;skyScore=programme(scoreId)}
 const still=reduced||$('#noFlash').checked,unit=Math.min(w,h);
 c.globalCompositeOperation='lighter';c.lineCap='round';
 for(let i=0;i<skyScore.length;i++){
  const b=skyScore[i],life=t-b.t;
  if(life<0||life>3.65)continue;
  const x=w*b.x,y=h*b.y,r=unit*b.r;
  c.strokeStyle=b.color;c.lineWidth=Math.max(1.25,unit/465);
  if(life<1){
   if(still)continue;
   c.globalAlpha=.83;c.beginPath();
   for(let k=0;k<9;k++){
    const p=Math.max(0,life-.016*k);
    c.lineTo(x+unit*.1*(1-p)*sin(i+1),y+(h*.53-y)*(1-p)**1.75);
   }
   c.stroke();light(x+unit*.1*(1-life)*sin(i+1),y+(h*.53-y)*(1-life)**1.75,9,.72);
   continue;
  }
  const a=life-1,tail=Math.max(0,a-.115);
  if(a<.22)fireworkSound(i);
  const fade=(still?.5*smooth(a/.4):.95)*(1-smooth((a-1)/1.58));
  if(!still)light(x,y,r,fade*.42*Math.exp(-4*a));
  const radius=still?.87:1-Math.exp(-2.8*a),before=still?.85:1-Math.exp(-2.8*tail);
  const gravity=still?0:a*a,prev=still?0:tail*tail;
  c.globalAlpha=fade;c.beginPath();
  const step=savePower?3:lightMode?2:1;
  for(let j=0;j<b.dots.length;j+=step){
   const [u,v,g,d]=b.dots[j+(step===2?((j/2)%2):0)];
   c.moveTo(x+r*(u*before+prev*d),y+r*(v*before+prev*g));
   c.lineTo(x+r*(u*radius+gravity*d)+.6,y+r*(v*radius+gravity*g)+.6);
  }
  c.stroke();
  if(!still&&!savePower)for(let j=0;j<88;j+=lightMode?19:9){
   const [u,v,g,d]=b.dots[j];
   light(x+r*(u*radius+gravity*d),y+r*(v*radius+gravity*g),6+2*sin(a*7+j),fade*(.55+.3*sin(a*9+j)));
  }
 }
}
