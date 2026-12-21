// Only an accepted invitation links two players. The inviter leads the walk.
const duo={kind:'',leader:false,pending:'',offer:'',timer:0};
const poseText={hands:'Walk hand in hand?',rest:'Sit together at the bench and rest on a shoulder?',carry:'Let your partner carry you through the garden?'};
function refreshPoses(){
 const ready=!!pair.remote?.walking;
 for(const key in poseText)$('#'+key).disabled=!ready||!!duo.kind||!!duo.pending;
 $('#duoHint').textContent=duo.kind?'Either player can end the pose.':duo.pending?'Waiting for your partner…':ready?'Choose a pose to invite your partner.':'Both players need to be in the meadow.';
 $('#endPose').hidden=$('#releasePose').hidden=!duo.kind;
 $('#inviteHere').textContent=pair.remote?'Room':'Invite';
}
function leavePose(send=true){
 if(send&&(duo.kind||duo.pending||duo.offer))transmit({event:'duet',action:'end'});
 if(duo.kind==='carry'&&!duo.leader&&pair.remote){px+=.94*cos(pair.remote.yaw);pz-=.94*sin(pair.remote.yaw)}
 duo.kind=duo.pending=duo.offer='';clearTimeout(duo.timer);
 if($('#invitation').open)$('#invitation').close();
 document.body.classList.remove('linked','passenger');refreshPoses();
}
function linkPose(kind,leader){
 clearTimeout(duo.timer);duo.kind=kind;duo.leader=leader;duo.pending=duo.offer='';
 unlockMouse();clearInput();if(menuPanel.open)menuPanel.close();
 sitting=kind==='rest';third=sitting;overhead=false;altitude=velocity=pace=0;
 if(sitting){px=seatX();pz=6.17;look=Math.PI-.32;pitch=.04}
 else if(!leader){look=pair.remote.yaw;pitch=0}
 document.body.classList.add('linked');document.body.classList.toggle('passenger',!leader);lovePulse=clock;
 refreshPoses();seatUI();sendState();
}
function duetMessage(d){
 if(d.action==='end'){leavePose(false);return}
 if(!pair.remote||mode!=='walking'||!Object.hasOwn(poseText,d.kind))return;
 if(d.action==='accept'&&duo.pending===d.kind){linkPose(d.kind,true);return}
 if(d.action!=='ask'||duo.kind||duo.offer)return;
 if(duo.pending||paused||overhead){leavePose();transmit({event:'duet',action:'end'});return}
 if(orbiting)orbit(false);duo.offer=d.kind;unlockMouse();clearInput();
 $('#proposal').textContent=poseText[d.kind];
 $('#invitation').showModal();
}
for(const kind in poseText)$('#'+kind).onclick=()=>{
 if(!pair.remote?.walking||duo.kind||duo.pending)return;
 if(transmit({event:'duet',action:'ask',kind})){
  duo.pending=kind;refreshPoses();
  duo.timer=setTimeout(()=>{if(duo.pending)leavePose()},25000);
 }
};
$('#inviteHere').onclick=()=>{menuPanel.close();showRoom()};
$('#accept').onclick=()=>{
 const kind=duo.offer;
 if(kind&&transmit({event:'duet',action:'accept',kind})){
  $('#invitation').close();linkPose(kind,false);
 }
};
$('#decline').onclick=$('#invitation').oncancel=()=>leavePose();
$('#releasePose').onclick=$('#endPose').onclick=()=>leavePose();
function leaderPose(){
 const a=duo.leader?myPose():pair.remote;
 return {...a,jump:0,reach:0,wave:0,lantern:false,bloom:null};
}
function pairCamera(path){
 const p=leaderPose(),sep=duo.kind==='hands'?.86:0;
 if(!duo.leader){
  px=p.x+sep*cos(p.yaw);pz=p.z-sep*sin(p.yaw);stride=p.stride;pace=p.pace;
 }
 const radius=width<height?4.35:3.7;
 const x=p.x+sep*.5*cos(p.yaw)-radius*sin(yaw),z=p.z-sep*.5*sin(p.yaw)-radius*cos(yaw);
 path.z=z;path.side=x-.54*sin(.48*z);path.height=ground(p.x,p.z)+1.9-ground(x,z);
}
function linkedModels(){
 const p=leaderPose(),style=duo.leader?pair.remote.style:myLook();
 const near={...p,style};
 if(duo.kind==='hands'){
  p.hand=1;near.hand=-1;near.x+=.86*cos(p.yaw);near.z-=.86*sin(p.yaw);
  near.level=p.level=(ground(p.x,p.z)+ground(near.x,near.z))*.5;
 }else{p.carry=true;near.passenger=true;near.pace=0}
 return [scenery(true,p),scenery(true,near)];
}
