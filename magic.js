function waveAmount(){
 if(reduced)return 0;
 return Math.sin(Math.PI*smooth(ageOf('lanterns')/1.6));
}
const heartShape=new Path2D('M0 1 C-.3 .65 -1 .23 -1 -.36 C-1 -.99 -.29 -1.1 0 -.53 C.29 -1.1 1 -.99 1 -.36 C1 .23 .3 .65 0 1');
const blossomShape=new Path2D('M0 1 Q-1.2 -.2 -.38 -1 L0 -.67 L.32 -1 Q1.15 -.35 0 1');
function drawMagic(world){
 const c=ctx,w=width,h=height,kind=climate.mode;
 const t=reduced?0:world,fract=x=>x-Math.floor(x);
 c.save();c.globalCompositeOperation='source-over';
 if(kind==='meteor'&&!reduced){
  for(let i=0;i<5;i++){
   const f=fract(t*.13+i*.217)*4;
   if(f>1)continue;
   const x=w*(fract(i*.618+Math.floor(t*.13+i*.217)*.371)+.13)-h*.52*f,y=h*(.02+.31*f+.032*i);
   const g=c.createLinearGradient(x,y,x+h*.25,y-h*.15);
   g.addColorStop(0,'#fff8db');g.addColorStop(.32,'#ffc4e2aa');g.addColorStop(1,'#a6ccff00');
   c.globalAlpha=sin(f*Math.PI);c.strokeStyle=g;c.lineWidth=1.8;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+h*.25,y-h*.15);c.stroke();
   light(x,y,13,sin(f*Math.PI));
  }
 }
 if(['snow','sakura','love'].includes(kind)){
  const snow=kind==='snow',love=kind==='love';
  for(let i=0;i<(reduced?20:snow?175:64);i++){
   const d=fract(i*.754877)+.22,age=fract(i*.38197+t*(love?.047:.095)*d);
   const x=w*fract(i*.618+t*d*(snow?.013:love?.009:.044)+.038*sin(t*d+i));
   const y=h*(love?1-age:age),r=(snow?2.9:8)*d;
   c.save();c.translate(x,y);c.rotate(sin(t*d*2+i)*(love?.26:1.3));
   c.globalAlpha=(love?.53:.82)*Math.min(1,age*9,(1-age)*9);
   c.fillStyle=snow?'#fffaff':['#ffb5ce','#fff0df','#fa789c','#ffcfda'][i%4];
   if(snow){
    c.beginPath();c.arc(0,0,r,0,6.29);c.fill();
    if(d>1){c.strokeStyle='#ffffffbb';c.lineWidth=.8;for(let j=0;j<3;j++){
     c.rotate(Math.PI/3);c.beginPath();c.moveTo(-6,0);c.lineTo(6,0);c.stroke();
    }}
   }else{
    c.scale(r*(love?1:.21+.79*Math.abs(cos(i+t*1.8))),r);c.fill(love?heartShape:blossomShape);
   }
   c.restore();
  }
 }
 const age=clock-lovePulse;
 if(age>=0&&age<3){
  const f=age/3;
  c.globalAlpha=smooth(f*6)*(1-smooth((f-.6)/.4));
  c.translate(w*.5,h*(reduced?.36:.58-.31*smooth(f*1.55)));
  const size=Math.min(w,h)*.007;
  c.fillStyle='#ffbed1';c.shadowColor='#f43f79';c.shadowBlur=7;
  for(let i=0;i<32;i++){
   const a=i*Math.PI/16,r=size*(reduced?1:.22+.78*smooth(f*2.7)+.12*sin(15*f));
   c.save();c.translate(r*16*sin(a)**3,-r*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a)));
   c.scale(size,size);c.fill(heartShape);c.restore();
  }
 }
 c.restore();
}
startTogether();
requestAnimationFrame(draw);
