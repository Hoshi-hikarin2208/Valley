// Timed lines can be [seconds, text], {time, text}, or standard LRC.
function parseWords(value){
 const timed=[],plain=[];
 if(Array.isArray(value)){
  for(const item of value){
   if(typeof item==='string'){plain.push(item);continue}
   const seconds=Number(item?.time??item?.[0]),text=item?.text??item?.[1];
   if(Number.isFinite(seconds)&&seconds>=0&&typeof text==='string')timed.push([seconds,text]);
  }
 }else if(typeof value==='string'){
  const offset=Number(value.match(/\[offset:([+-]?\d+)\]/i)?.[1]||0)/1000;
  for(const row of value.split(/\r?\n/)){
   const tags=[...row.matchAll(/\[(\d+):(\d{1,2}(?:\.\d+)?)\]/g)];
   const words=row.replace(/\[[^\]]+\]/g,'').trim();
   if(!tags.length&&words)plain.push(words);
   for(const tag of tags)timed.push([Math.max(0,60*Number(tag[1])+Number(tag[2])+offset),words]);
  }
 }
 return timed.length?timed.sort((a,b)=>a[0]-b[0]):plain.filter(s=>s.trim());
}
function currentLine(lines,seconds,duration){
 if(!lines?.length||!Number.isFinite(seconds))return '';
 if(typeof lines[0]==='string'){
  if(!Number.isFinite(duration)||duration<=0)return '';
  return lines[Math.min(lines.length-1,Math.floor(seconds/duration*lines.length))]||'';
 }
 let low=0,high=lines.length;
 while(low<high){
  const mid=(low+high)>>1;
  if(lines[mid][0]<=seconds)low=mid+1;else high=mid;
 }
 return low?lines[low-1][1]:'';
}
function editableWords(lines){
 return (lines||[]).map(item=>{
  if(typeof item==='string')return item;
  const n=Math.round(item[0]*1000);
  return '['+String(Math.floor(n/60000)).padStart(2,'0')+':'+((n%60000)/1000).toFixed(3).padStart(6,'0')+'] '+item[1];
 }).join('\n');
}
function playlistRows(json){
 const list=Array.isArray(json)?json:json?.songs;
 if(!Array.isArray(list))throw Error('Expected a list of songs');
 const rows=[];
 for(const item of list){
  const file=typeof item==='string'?item:item?.file;
  if(typeof file!=='string'||!file.trim()||/[\\/:]/.test(file)||!/[.](mp3|m4a|aac|ogg|wav|flac|opus|webm)$/i.test(file))continue;
  rows.push({file,title:String(item.title||file.replace(/\.[^.]+$/,'')),lyrics:parseWords(item.lyrics)});
 }
 if(!rows.length)throw Error('No audio files in playlist');
 return rows;
}

// Reveal the current cue from playback time so scrubbing also updates the letters.
function lyricFrame(lines,time,duration){
 const text=currentLine(lines,time,duration);
 if(!text)return {text:'',progress:0};
 const plain=typeof lines[0]==='string';
 let i=plain?Math.min(lines.length-1,Math.floor(time/duration*lines.length)):0;
 if(!plain)while(i+1<lines.length&&lines[i+1][0]<=time)i++;
 const start=plain?duration*i/lines.length:lines[i][0];
 const end=plain?duration*(i+1)/lines.length:lines[i+1]?.[0]??(Number.isFinite(duration)?duration:start+5);
 return {text,index:i,progress:Math.max(0,Math.min(1,(time-start)/Math.max(.1,end-start)))};
}
// One world anchor per timed cue. Turning never moves an existing line.
let pendingVerse=null,verseAnchor=null,verseRevision=0;
const lettering=document.createElement('canvas');
function paintLyric(frame,still){
 if(!frame.text){pendingVerse=verseAnchor=null;return}
 pendingVerse={...frame,still};
}
function makeLettering(text,compact){
 const c=lettering.getContext('2d');
 const font='italic 76px Garden, Georgia, serif';
 c.font=font;
 const limit=compact?720:1210,lines=[];
 let row='';
 for(const word of text.trim().split(/\s+/)){
  if(row&&c.measureText(row+' '+word).width>limit){lines.push(row);row=''}
  if(c.measureText(word).width>limit){
   for(const ch of word){if(c.measureText(row+ch).width>limit){lines.push(row);row=''}row+=ch}
  }else row+=(row?' ':'')+word;
 }
 if(row)lines.push(row);
 lettering.width=Math.ceil(Math.max(180,...lines.map(l=>c.measureText(l).width)))+164;
 lettering.height=86*lines.length+74;
 c.font=font;c.textBaseline='middle';c.textAlign='center';c.lineJoin='round';
 for(let i=0;i<lines.length;i++){
  const x=lettering.width/2,y=i*86+81;
  c.shadowColor='#261134';c.shadowBlur=13;c.shadowOffsetY=4;
  c.strokeStyle='#422036cc';c.lineWidth=7;c.strokeText(lines[i],x,y);
  c.shadowOffsetY=0;c.shadowColor='#ffbf66';c.shadowBlur=12;c.fillStyle='#fff7d6';
  c.fillText(lines[i],x,y);c.shadowBlur=0;c.fillText(lines[i],x,y);
 }
 for(const x of [38,lettering.width-38]){
  const y=lettering.height/2;
  c.fillStyle='#ffedab';c.shadowBlur=9;c.beginPath();
  for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?4:15;c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*1.38)}
  c.closePath();c.fill();
 }
 verseRevision++;
}
function placeVerse(x,y,z,yaw,horizon,aspect,view,placement){
 if(!pendingVerse)return null;
 const {text,index,progress,still}=pendingVerse;
 const side=placement==='side'||(placement==='alternate'&&index%2===1);
 const compact=aspect<1||side;
 const id=[text,index,view,placement,compact].join('|');
 if(!verseAnchor||verseAnchor.id!==id){
  makeLettering(text,compact);
  const depth=side?8:27;
  let offset=(side?(index%2?1:-1)*.212:.026*Math.sin(index*2.4))*aspect*depth/.89;
  const flying=view==='air'||view==='film';
  const slope=flying?(horizon-(side?.29:.185))/.89:side?Math.max(-.06,Math.min(.4,(horizon-.161)/.89)):Math.max(.16,Math.min(.41,(horizon-.18)/.89));
  const span=Math.min(lettering.width/980*(side?.84:.91),aspect*(side?.49:.85),.29*lettering.width/lettering.height);
  // Choose a clear side once per line, avoiding nearby lanterns.
  if(side&&typeof lampPosts!=='undefined'){
   const obstruction=sign=>lampPosts.reduce((sum,[u,v])=>{
    const dx=u-x,dz=v-z,d=dx*Math.sin(yaw)+dz*Math.cos(yaw);
    if(d<.1||d>=depth||ground(u,v)+2.5<y+d*(slope-.09))return sum;
    const delta=Math.abs((dx*Math.cos(yaw)-dz*Math.sin(yaw))/d-sign*offset/depth);
    return sum+Math.max(0,.54*span/.89+.23/d-delta);
   },0);
   if(obstruction(-1)<obstruction(1))offset*=-1;
  }
  verseAnchor={id,X:x+depth*Math.sin(yaw)+offset*Math.cos(yaw),Y:y+depth*slope,Z:z+depth*Math.cos(yaw)-offset*Math.sin(yaw),span:span*depth/.89};
 }
 const {X,Y,Z,span}=verseAnchor;
 const pop=still?1:Math.min(1,progress*9),k=1-(1-pop)**3;
 const size=span*(.76+.24*k+.046*Math.sin(Math.PI*pop));
 return {anchor:[X,Y+span*(still?0:.024*(k-1)+.009*Math.sin(progress*3)),Z,size],
   ratio:lettering.height/lettering.width,alpha:still?1:Math.min(1,.13+pop*2,(1-progress)*8),progress:still?1:progress,revision:verseRevision};
}
function flatVerse(c,w,h,x,y,z,yaw,horizon,v){
 if(!v)return;
 const [X,Y,Z,size]=v.anchor,d=(X-x)*Math.sin(yaw)+(Z-z)*Math.cos(yaw);
 if(d<.2)return;
 const f=h*.89/d,a=w/2+f*((X-x)*Math.cos(yaw)-(Z-z)*Math.sin(yaw)),b=h*horizon+f*(y-Y);
 c.save();c.globalAlpha=v.alpha;c.drawImage(lettering,a-size*f/2,b-size*f*v.ratio/2,size*f,size*f*v.ratio);c.restore();
}
