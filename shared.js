// Host transport. Only playlist filenames are resolved against the local music folder.
let latest=null, outgoing=null, incoming=null, serial=0, blocked=false;
const following=()=>!!pair.remote&&!pair.host;
const shareFiles=$('#shareFiles'),maxBytes=24*1024*1024;
function resetDuet(){
 outgoing=incoming=latest=null;blocked=false;
 if(sharedTrack?.src.startsWith('blob:'))URL.revokeObjectURL(sharedTrack.src);
 if(sharedTrack){song.pause();enabled=false;source='';sharedTrack=null;status('Choose a song to play solo.')}
 for(const el of document.querySelectorAll('#songs,#previous,#next,#shuffle,#seek,#files,#applyWords,#words,#saveList'))el.disabled=following();
 $('#shareRowMusic').hidden=!pair.host;
 $('#listen').hidden=!following();
 if(!pair.peer)shareFiles.checked=false;
}
function broadcastMusic(){
 if(!pair.host||!pair.remote)return;
 const row=track(),local=row.src.startsWith('blob:');
 if(local&&(!shareFiles.checked||!row.audio||row.audio.size>maxBytes)){
  outgoing=null;transmit({event:'privateSong'});return;
 }
 if(!outgoing||outgoing.src!==row.src){
  const id=++serial;
  outgoing={id,src:row.src,lyrics:null};
  if(local)sendAudio(row.audio,outgoing);
 }
 if(outgoing.lyrics!==row.lyrics||outgoing.share!==shareFiles.checked){
  outgoing.share=shareFiles.checked;
  outgoing.lyrics=row.lyrics;
  const words=JSON.stringify(row.lyrics);
  transmit({event:'score',id:outgoing.id,file:local?null:row.file,title:row.title.slice(0,120),
    bytes:local?row.audio.size:0,lyrics:(!row.privateWords||shareFiles.checked)&&words.length<=32000?row.lyrics:[]});
 }
 transmit({event:'beat',id:outgoing.id,time:source===row.src?song.currentTime:0,playing:enabled&&!song.paused&&!song.ended&&!paused});
}
async function sendAudio(file,job){
 // Keep movement packets flowing during transfers.
 for(let i=0;i<file.size;i+=9000){
  const part=new Uint8Array(await file.slice(i,i+9000).arrayBuffer());
  while(job===outgoing&&pair.link?.dataChannel?.bufferedAmount>96000)await new Promise(r=>setTimeout(r,30));
  if(job!==outgoing||!shareFiles.checked||!transmit({event:'sound',id:job.id,data:btoa(String.fromCharCode(...part))}))return;
  await new Promise(r=>setTimeout(r,7));
 }
}
function followBeat(){
 if(!following()||!sharedTrack||!latest||blocked)return;
 const playing=latest.playing&&!paused&&!document.hidden;
 enabled=latest.playing;
 const time=latest.time+(playing?(performance.now()-latest.at)/1000:0);
 if(song.readyState&&Number.isFinite(song.duration)&&Math.abs(song.currentTime-time)>(playing?.38:.05))
  song.currentTime=Math.min(time,song.duration);
 if(!playing){song.pause();status('Paused · '+sharedTrack.title)}
 else if(song.paused&&!song.ended)syncMusic();
 else status('Together · '+sharedTrack.title);
}
function useSong(src){
 sharedTrack={...incoming,src};source=src;song.src=src;
 words.value=editableWords(sharedTrack.lyrics);verseAnchor=null;
 song.addEventListener('loadedmetadata',followBeat,{once:true});followBeat();
}
function receiveMusic(d){
 if(!following())return;
 if(d.event==='score'||d.event==='privateSong'){
  if(d.event==='score'&&incoming?.id===d.id){
   incoming.lyrics=parseWords(d.lyrics);
   if(sharedTrack){sharedTrack.lyrics=incoming.lyrics;words.value=editableWords(incoming.lyrics)}
   return;
  }
  song.pause();enabled=false;latest=null;
  if(sharedTrack?.src.startsWith('blob:'))URL.revokeObjectURL(sharedTrack.src);
  sharedTrack=incoming=null;source='';words.value='';
  if(d.event==='privateSong'){status('The host is playing a private track.');return}
  if(!Number.isSafeInteger(d.id)||typeof d.title!=='string')return;
  incoming={id:d.id,title:d.title.slice(0,120),lyrics:parseWords(d.lyrics)};
  if(d.file){
   try{const [row]=playlistRows([d.file]);useSong('music/'+encodeURIComponent(row.file))}catch{incoming=null}
  }else if(Number.isInteger(d.bytes)&&d.bytes>0&&d.bytes<=maxBytes){
   incoming.remaining=d.bytes;incoming.parts=[];status('Receiving · '+incoming.title);
  }
 }else if(incoming&&d.id===incoming.id){
  if(d.event==='beat'&&Number.isFinite(d.time)&&d.time>=0){
   latest={time:d.time,playing:d.playing===true,at:performance.now()};followBeat();
  }else if(d.event==='sound'&&incoming.remaining>0&&typeof d.data==='string'&&d.data.length<=12000){
   let bytes;try{bytes=Uint8Array.from(atob(d.data),c=>c.charCodeAt(0))}catch{return}
   if(!bytes.length||bytes.length>incoming.remaining)return;
   incoming.parts.push(bytes);incoming.remaining-=bytes.length;
   if(!incoming.remaining){
    const blob=new Blob(incoming.parts);delete incoming.parts;useSong(URL.createObjectURL(blob));
   }
  }
 }
}
shareFiles.onchange=broadcastMusic;
setInterval(broadcastMusic,650);
for(const event of ['playing','pause','seeked'])song.addEventListener(event,broadcastMusic);
document.addEventListener('pointerdown',()=>{if(blocked&&following()){blocked=false;followBeat()}},true);
function syncField(){
 if(!pair.host)return;
 transmit({event:'resetField'});
 const keys=[...harvested];
 for(let i=0;i<keys.length;i+=300)transmit({event:'picked',keys:keys.slice(i,i+300)});
 const age=clock-wishStart;
 if(age>=0&&age<29)transmit({event:'lanterns',age});
}
