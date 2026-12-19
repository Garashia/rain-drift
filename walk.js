'use strict';
let player={x:0,z:20,angle:0,phase:0,walk:0,ground:0,run:0},yaw=0,pitch=-.09,camDist=4.4,portraitMode=false,moveVX=0,moveVZ=-1,runToggle=false;
let focusTarget=null,active=null,lineIndex=0,keys=new Set(),moveId=null,dragId=null,stickX=0,stickY=0,dx=0,dy=0;
let qualityTick=0,qualityTotal=0,last=performance.now(),muted=true,audio=null,master=null,notes={};
try{notes=JSON.parse(localStorage.getItem('rain-drift-notes')||'{}')||{}}catch{}
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches,ripples=[];
function blocked(x,z,r=.26,height=1.35){
 for(let c of colliders){if(height!==1.35&&c.h+.10<height)continue;if(abs(x-c.x)<c.w/2+r&&abs(z-c.z)<c.d/2+r)return true}
 for(let d of doors){
  let p=rotate(sub(V(x,0,z),d.p),-d.a);
  if(abs(p[2]-.26)<.09+r&&abs(p[0])<2.55+r&&abs(p[0])>doorGap(d)-r)return true
 }
 return false
}
function groundAt(x,z){
 const sh=stationHeight(x,z);if(sh!==null)return sh;
 for(let s of shops){let p=rotate(sub(V(x,0,z),s.at(0,0,0)),-s.a);if(abs(p[0])<6.43&&p[2]<-.06&&p[2]>-8.45)return .09;}
 if(x>30&&x<46&&z>-19.5&&z<-.5)return .09;
 if(abs(x)>8.5&&abs(z-1)<3.55)return .05;
 if(abs(x)>5.68&&abs(x)<7.92&&z>-59&&z<41)return .15;
 if(abs(x)<7.5&&z>-55&&z<-45)return .10;
 return 0;
}
function nearObject(){
 let best=null,dist=2.9;
 for(let o of landmarks){let d=hypot(player.x-o.p[0],player.z-o.p[2]);if(d<dist){ // Reject interactions through walls.
  let good=true;for(let j=1;j<8;j++){const a=j/8;if(d*(1-a)<.55)break;if(blocked(player.x+(o.p[0]-player.x)*a,player.z+(o.p[2]-player.z)*a,.02,1.2)){good=false;break}}
  if(good){best=o;dist=d}}
 }return best
}
function getArea(){
 if(inStation(player.x,player.z))return player.z>-78?'雨街中央駅':'中央駅・ホーム';
 for(let s of shops){const p=rotate(sub(V(player.x,0,player.z),s.at(0,0,0)),-s.a);if(abs(p[0])<6.45&&p[2]<-.12&&p[2]>-8.45)return s.name}
 return player.x<-28?'宵灯市場':player.x>28?'水脈広場':player.z<-42?'雨の記念広場':abs(player.x)>16.3?'裏通り':'雨路通り'
}
function clear(){keys.clear();stickX=stickY=0;moveId=null;dragId=null;$('nub').style.transform=''}
function openTalk(){
 if(active){advance();return}if(portraitMode)return;
 focusTarget=nearObject();if(!focusTarget)return;
 active=focusTarget;clear();lineIndex=0;$('speaker').textContent=focusTarget.name;$('message').textContent=focusTarget.lines[0];$('continue').textContent=focusTarget.lines.length>1?'次へ　›':'閉じる';$('dialogue').hidden=false;document.body.classList.add('reading');
 notes[focusTarget.id]={title:focusTarget.name,text:focusTarget.lines.join(' ')};try{localStorage.setItem('rain-drift-notes',JSON.stringify(notes))}catch{}
}
function dismiss(){active=null;$('dialogue').hidden=true;document.body.classList.remove('reading')}
function advance(){if(!active)return;if(++lineIndex>=active.lines.length){dismiss();return}$('message').textContent=active.lines[lineIndex];$('continue').textContent=lineIndex===active.lines.length-1?'閉じる':'次へ　›'}
$('run').onclick=()=>{runToggle=!runToggle;$('run').setAttribute('aria-pressed',String(runToggle))};
$('interact').onclick=openTalk;$('continue').onclick=advance;$('dismiss').onclick=dismiss;
function togglePortrait(){portraitMode=!portraitMode;clear();yaw=portraitMode?player.angle+PI:player.angle;pitch=portraitMode?0:-.09;$('portrait').setAttribute('aria-pressed',String(portraitMode));document.body.classList.toggle('portrait',portraitMode);$('portrait').textContent=portraitMode?'♙':'◎'}
$('portrait').onclick=togglePortrait;
$('resetCam').onclick=()=>{if(portraitMode)togglePortrait();yaw=player.angle;pitch=-.09};$('help').onclick=()=>{clear();$('guide').showModal()};$('closeGuide').onclick=()=>$('guide').close();
$('home').onclick=()=>{player.x=0;player.z=20;player.angle=yaw=0;pitch=-.09;player.ground=groundAt(player.x,player.z);player.walk=player.run=0;resetGait();if(portraitMode)togglePortrait();$('guide').close()};
$('journal').onclick=()=>{clear();$('count').textContent=Object.keys(notes).length+' / '+landmarks.length+' 件の記録';$('entries').replaceChildren(...Object.values(notes).map(n=>{const el=document.createElement('article'),b=document.createElement('b'),t=document.createElement('span');b.textContent=n.title;t.textContent=n.text;el.append(b,t);return el}));$('notes').showModal()};$('closeNotes').onclick=()=>$('notes').close();
function startAudio(){try{
 audio??=new AudioContext();if(!master){master=audio.createGain();master.gain.value=0;master.connect(audio.destination);let n=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate);const a=n.getChannelData(0);let l=0;for(let i=0;i<a.length;i++){l=.92*l+.08*(Math.random()*2-1);a[i]=l+.18*(Math.random()*2-1)}const src=audio.createBufferSource(),filter=audio.createBiquadFilter();filter.type='lowpass';filter.frequency.value=1300;src.buffer=n;src.loop=true;src.connect(filter);filter.connect(master);src.start();for(let f of [55,82.4,110]){let o=audio.createOscillator(),g=audio.createGain();o.frequency.value=f;o.type='sine';g.gain.value=.024;o.connect(g);g.connect(master);o.start()}}audio.resume();master.gain.setTargetAtTime(muted?0:.19,audio.currentTime,.15)
 }catch{}}
$('audio').onclick=()=>{muted=!muted;$('audio').textContent=muted?'♪':'♫';$('audio').setAttribute('aria-pressed',String(!muted));startAudio()};
const stick=$('stick'),nub=$('nub');
function stickMove(e){
 const r=stick.getBoundingClientRect(),x=(e.clientX-r.x-r.width/2)/(r.width*.35),y=(e.clientY-r.y-r.height/2)/(r.height*.35),d=max(1,hypot(x,y));stickX=x/d;stickY=y/d;nub.style.transform='translate('+stickX*r.width*.33+'px,'+stickY*r.height*.33+'px)';
}
stick.onpointerdown=e=>{if(active||moveId!==null)return;e.preventDefault();moveId=e.pointerId;stick.setPointerCapture(e.pointerId);stickMove(e)};
stick.onpointermove=e=>{if(e.pointerId===moveId)stickMove(e)};
stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=e=>{if(e.pointerId===moveId){moveId=null;stickX=stickY=0;nub.style.transform=''}};
front.onpointerdown=e=>{if(active||dragId!==null)return;e.preventDefault();dragId=e.pointerId;dx=e.clientX;dy=e.clientY;front.setPointerCapture(e.pointerId)};
front.onpointermove=e=>{if(e.pointerId!==dragId)return;yaw-=(e.clientX-dx)*.006;pitch=clamp(pitch+(e.clientY-dy)*.004,-.62,.46);dx=e.clientX;dy=e.clientY};
front.onpointerup=front.onpointercancel=front.onlostpointercapture=e=>{if(e.pointerId===dragId)dragId=null};
window.addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)){if(!active&&!$('guide').open&&!$('notes').open){e.preventDefault();keys.add(e.code)}}if(e.code==='ShiftLeft'||e.code==='ShiftRight'){keys.add(e.code);e.preventDefault()}if(e.repeat)return;if(e.code==='KeyE'&&!$('guide').open&&!$('notes').open)openTalk();if(e.code==='KeyV')togglePortrait();if(e.code==='KeyR')$('resetCam').click();if(e.code==='Escape'&&active)dismiss()});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',clear);window.addEventListener('resize',()=>{clear();resize()});window.addEventListener('contextmenu',e=>e.preventDefault());
const map=$('map'),mg=map.getContext('2d');
function minimap(){
 const f=2.0,cx=85-player.x*f,cy=85-player.z*f;mg.clearRect(0,0,170,170);mg.fillStyle='#0a151fdd';mg.fillRect(0,0,170,170);
 mg.fillStyle='#233744';mg.fillRect(cx-11,cy-116,22,196);mg.fillRect(cx-96,cy-5,192,14);for(let l of districtLots){mg.fillStyle=l.x<0?'#69574e':'#405e70';mg.fillRect(cx+(l.x-l.w/2)*f,cy+(l.z-l.d/2)*f,l.w*f,l.d*f)}for(let s of shops){mg.fillStyle='#52616a';mg.fillRect(cx+(s.side<0?s.x-8.5:s.x)*f,cy+(s.z-6.45)*f,17,25.8);mg.fillStyle='#'+s.color.toString(16).padStart(6,'0');mg.fillRect(cx+s.x*f-2,cy+s.z*f-4,4,8)}
 stationMap(mg,cx,cy,f);mg.fillStyle='#93b7b8';for(let o of landmarks){mg.beginPath();mg.arc(cx+o.p[0]*f,cy+o.p[2]*f,notes[o.id]?1.8:2.7,0,TAU);mg.fill()}
 mg.save();mg.translate(85,85);mg.rotate(player.angle);mg.fillStyle='#9afff3';mg.beginPath();mg.moveTo(0,-7);mg.lineTo(5,5);mg.lineTo(0,2);mg.lineTo(-5,5);mg.closePath();mg.fill();mg.restore();mg.fillStyle='#c5dcdf';mg.font='10px sans-serif';mg.fillText('N',8,13)
}
function update(dt){
 let mx=stickX+(keys.has('KeyD')||keys.has('ArrowRight')?1:0)-(keys.has('KeyA')||keys.has('ArrowLeft')?1:0),mz=stickY+(keys.has('KeyS')||keys.has('ArrowDown')?1:0)-(keys.has('KeyW')||keys.has('ArrowUp')?1:0);
 if(active||$('guide').open||$('notes').open||$('stationDialog').open)mx=mz=0;
 if(portraitMode)mx=mz=0;let l=hypot(mx,mz);if(l>1){mx/=l;mz/=l;l=1}
 const v=rotate(V(mx,0,mz),yaw);
 let oldX=player.x,oldZ=player.z,turn=0;
 let requested=l>.04?l:0;
 player.walk+=(requested-player.walk)*min(1,dt*(requested>0?5:9));
 if(requested>.04){let a=atan2(v[0],-v[2]);turn=atan2(sin(a-player.angle),cos(a-player.angle));player.angle+=turn*min(1,dt*11);moveVX=v[0]/l;moveVZ=v[2]/l;$('hint').style.opacity='0';}
 let wantingRun=(runToggle||keys.has('ShiftLeft')||keys.has('ShiftRight'))&&requested>.04;
 player.run+=(Number(wantingRun)-player.run)*min(1,dt*(wantingRun?4.8:7));
 let speed=(1.9+2.35*player.run)*player.walk*dt;
 $('run').setAttribute('aria-pressed',String(runToggle||keys.has('ShiftLeft')||keys.has('ShiftRight')));
 if(player.walk>.025&&!active&&!portraitMode&&!$('guide').open&&!$('notes').open){
   let mx=moveVX*speed,mz=moveVZ*speed;
   // Substep collision at sprint speed; no tunnelling through door/wall.
   let count=max(1,Math.ceil(speed/.075));for(let i=0;i<count;i++){if(!blocked(player.x+mx/count,player.z))player.x+=mx/count;if(!blocked(player.x,player.z+mz/count))player.z+=mz/count;}
 }
 let traveled=hypot(player.x-oldX,player.z-oldZ);player.phase+=traveled*TAU/(.98+player.run*.86);player.ground+=(groundAt(player.x,player.z)-player.ground)*min(1,dt*16);
 animateGait(dt,traveled,turn);
 const forward=V(sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)),focus=V(player.x,player.ground+(portraitMode?(avatarReady?1.62:1.62):1.16),player.z),desired=add(sub(focus,mul(forward,portraitMode?(portrait?.70:.82):camDist+player.run*.25)),V(0,portraitMode?.025:.56));
 let safe=desired;
 // Camera sweeps along the ray towards the character to stay inside rooms.
 for(let k=1;k<=24;k++){let p=mix(focus,desired,k/24);if(blocked(p[0],p[2],.12,p[1])||trainCameraBlocked(p[0],p[1],p[2])){safe=mix(focus,desired,max(.08,(k-2)/24));break}}
 cam=safe;const aim=norm(sub(focus,cam));axes(atan2(aim[0],-aim[2]),Math.asin(aim[1]));
 focusTarget=active||portraitMode?null:nearObject();$('target').hidden=!focusTarget;$('interact').disabled=!focusTarget;
 if(focusTarget){$('targetKind').textContent=focusTarget.kind;$('targetName').textContent=focusTarget.name;$('targetDist').textContent=hypot(player.x-focusTarget.p[0],player.z-focusTarget.p[2]).toFixed(1)+' m';$('interact').querySelector('b').textContent=focusTarget.kind}
 else $('interact').querySelector('b').textContent='調べる';$('area').textContent=getArea();
}
function weather(){
 pen.clearRect(0,0,W,H);
 if(calm||inStation(player.x,player.z)||shops.some(s=>getArea()===s.name))return;
 pen.lineWidth=.75;for(let i=0;i<175;i++){let seed=(sin(i*79.3)*2189%1+1)%1,x=((i*97.2-time*(83+seed*40))%W+W)%W,y=((i*47.8+time*(390+seed*410))%H+H)%H;pen.strokeStyle='rgba(178,221,232,'+(.025+seed*.11)+')';pen.beginPath();pen.moveTo(x,y);pen.lineTo(x-2-seed*3,y+6+seed*11);pen.stroke()}
}
function frame(t){
 const rawDt=max(.001,(t-last)/1000),dt=clamp(rawDt,0,.05);last=t;time+=dt;qualityTick++;qualityTotal+=rawDt;
 if(qualityTick===60){const fps=qualityTick/max(.01,qualityTotal);let q=clamp(quality+(fps<32?-.11:fps>54?.06:0),.52,1);if(abs(q-quality)>.01){quality=q;resizeScene()}qualityTick=qualityTotal=0}
 update(dt);stationSchedule();refreshStationBoard();doorParts(dt);drawPeople();cityMotion();render();weather();minimap();requestAnimationFrame(frame)
}
$('stationGo').onclick=()=>{clear();player.x=0;player.z=-55.7;player.angle=yaw=0;pitch=.07;player.ground=groundAt(player.x,player.z);player.walk=player.run=0;resetGait();if(portraitMode)togglePortrait();$('guide').close();};
$('stationBoard').onclick=()=>{clear();$('stationDialog').showModal();refreshStationBoard()};$('stationClose').onclick=()=>$('stationDialog').close();
$('roster').replaceChildren(...fleet.map(d=>{let el=document.createElement('div');el.className='roster-item';el.style.setProperty('--train','#'+d.accent.toString(16).padStart(6,'0'));el.textContent=d.name+' · '+d.type;return el}));
resize();buildCity();loadAvatar();update(0);stationSchedule();requestAnimationFrame(frame);
