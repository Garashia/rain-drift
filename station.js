'use strict';
// A fictional nocturnal terminal. Curved train shed, broad concourse, six
// tracks, five walkable island platforms, original industrial designs.
const stationTracks=[-18,-11,-4,4,11,18],stationPlatforms=[-21.8,-14.5,-7.5,0,7.5,14.5,21.8];
const st={front:-58,concourse:-68,head:-81,end:-148,half:25.5};
const PLATFORM_Y=1.05,TRACK_Y=.06,PLATFORM_Z=-78.8,GATE_Z=-72.4;
const gateCenters=[-18,-12,-6,0,6,12,18],gateOpening=new Map();
let stationTicket=false;
const widthOfPlatform=x=>abs(x)>20?3.55:3.15;
const stairs=stationTracks.map((x,i)=>{let p=stationPlatforms[i],edge=p+widthOfPlatform(p)/2;return {track:i,x,platform:p,edge,start:edge-1.48,end:edge+.12,z:-87.2-i%2*4.0,half:1.05}});
const SWHITE=0xb5c7ce,SFRAME=0x536f81,SGOLD=0xe5bb79,SCYAN=0x64e9f5;
const fleet=[
 // name, class, shell, stripe, glazing, nose length, body height, car length, coaches, design
 ['R01 ループ','普通',0xa1b5ba,0x46d1b2,0x8bdad8,1.15,3.05,12,3,'metro'],
 ['R02 アーバン','普通',0x596b98,0xffc181,0xe3d7a3,1.65,3.20,12,3,'commuter'],
 ['R03 リバー','普通',0xc3d4d9,0x8c9cff,0x9ad9ff,2.05,3.08,13,3,'regional'],
 ['X01 オーロラ','特急',0xc9e4e9,0x45edf4,0x8cdee8,4.4,3.05,15,3,'arrow'],
 ['X02 レイヴン','特急',0x26384e,0xf39667,0xd3b39b,3.1,3.25,15,3,'faceted'],
 ['X03 朱雀','特急',0x973a52,0xf8d384,0xeac58b,3.7,3.18,14,3,'classic'],
 ['X04 ミラージュ','特急',0x8eabc6,0xe680fa,0xe2d5ff,5.2,2.85,15,3,'hover'],
 ['X05 ヘリオス','特急',0xc4ad74,0x49e5de,0xffe6a1,2.0,4.15,14,3,'double'],
 ['X06 ナイトブルーム','特急',0x4e3568,0xe98bcc,0xedc1ea,3.8,3.30,15,3,'panorama'],
 ['X07 白銀','特急',0xb7c6d2,0x92adff,0xc4e5ff,4.8,3.08,15,3,'blade'],
 ['X08 リヴァイアサン','特急',0x34545c,0x8bedb7,0xbef1c5,2.8,4.1,14,3,'double'],
 ['X09 コメット','特急',0xe0b7a2,0xef705f,0xf2d3b1,5.5,2.80,15,3,'needle'],
 ['X10 アーク','特急',0x344763,0xffc45b,0xf0d9aa,3.3,3.40,14,3,'sleeper'],
 ['X11 スペクトラ','特急',0x6b8fa8,0x58eddc,0x8ff4f3,4.2,3.35,14,3,'panorama'],
 ['X12 クロノス','特急',0xa69e9a,0xf9bd71,0xf9d994,2.7,3.6,14,3,'classic'],
 ['X13 エクリプス','特急',0x263341,0xb083ff,0x9dc5f5,4.8,3.12,15,3,'blade'],
 ['X14 セレス','特急',0xd4d6df,0xf388b0,0xfbe2f5,3.4,3.28,14,3,'observation'],
 ['Z01 月の冠','激レア',0x262332,0xffd382,0xf4deb1,4.7,3.45,15,3,'crown'],
 ['Z02 深海彗星','激レア',0x145b76,0x67fff0,0x8cdfed,5.8,3.12,16,3,'abyss'],
 ['Z03 白夜鳳凰','激レア',0xe7ded7,0xff5c9b,0xffb6c7,4.5,4.15,15,3,'phoenix']
].map((a,i)=>({id:i,name:a[0],type:a[1],body:a[2],accent:a[3],glass:a[4],nose:a[5],height:a[6],len:a[7],cars:a[8],style:a[9],rare:i>=17,destination:['雨路環状線','水脈広場','東雲河岸','極光港','鴉ヶ丘','朱雀門','蜃気楼砂丘','日輪高原','夜花庭園','銀嶺空港','海底回廊','彗星岬','方舟研究都市','光彩湾','時鐘都市','蝕月ターミナル','星海展望台','月冠観測基地','深海天文市','白夜浮遊庭園'][i]}));
const trainBatches=[],trainState=[],seenTrains=new Set();
let railDecalTexture;
function buildRailDecals(){
 const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=896;let g=canvas.getContext('2d');
 for(let d of fleet){
  let x=d.id%5*256,y=floor(d.id/5)*128;g.save();g.translate(x,y);
  g.fillStyle='#111e2b';g.fillRect(0,0,256,128);
  let accent='#'+d.accent.toString(16).padStart(6,'0');
  g.fillStyle=accent;g.fillRect(0,0,6,128);g.fillRect(12,100,232,3);
  g.font='bold 34px sans-serif';g.fillStyle='#e8f4f5';g.fillText(d.name.split(' ')[0],15,41);
  g.fillStyle=accent;g.font='bold 20px sans-serif';g.fillText(d.name.split(' ')[1],15,72);
  g.font='12px sans-serif';g.fillStyle='#9bb6c4';g.fillText(d.rare?'LIMITED · RAIN RAIL':'RAIN RAIL · '+(d.id<3?'LOCAL':'EXPRESS'),15,91);
  g.fillRect(16,110,72,3);for(let k=0;k<14;k++)g.fillRect(132+k*7,109,k%3===0?4:2,9);
  g.restore();
 }
 const signs=[['きっぷ・入場券','TICKETS'],['自動改札','GATES'],['1–6 番線','PLATFORMS'],['係員用階段','STAFF ACCESS'],['発着案内','DEPARTURES'],['地下街 B1','UNDERGROUND'],['展望階 2F','SKY WALK'],['ホーム 1F','PLATFORMS'],['展望ブリッジ','SKY BRIDGE'],['雨音ギャラリー','RAIN GALLERY'],['夜光ラウンジ','NIGHT LOUNGE'],['地下商店街','MARKET'],['記憶書房','MEMORY BOOKS'],['雨路珈琲','RAIN COFFEE'],['ロッカー','LOCKERS']];
 for(let i=0;i<signs.length;i++){g.save();g.translate(i%5*256,512+floor(i/5)*128);g.fillStyle='#122934';g.fillRect(0,0,256,128);g.fillStyle=i===3?'#e7b873':'#9df3ee';g.fillRect(8,7,240,4);g.textAlign='center';g.font='bold 36px sans-serif';g.fillText(signs[i][0],128,57,240);g.font='bold 16px sans-serif';g.fillStyle='#d1e5e7';g.fillText(signs[i][1],128,94,240);g.restore();}
 railDecalTexture=tex();gl.bindTexture(gl.TEXTURE_2D,railDecalTexture);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,canvas);
 gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
}
function trainDecal(d,x,y,z,w,h){
 let side=Math.sign(x);
 quad(V(x,y+h/2,z+side*w/2),V(x,y+h/2,z-side*w/2),V(x,y-h/2,z-side*w/2),V(x,y-h/2,z+side*w/2),0xffffff,-14,0,{u:(d.id%5+.008)/5,v:(floor(d.id/5)+.012)/7,sw:.984/5,sh:.976/7});
}
function stationLabel(x,y,z,w,h,id){
 stationB(x,y,z-.05,w+.08,h+.08,.10,0x0d222e,-4);
 quad(V(x-w/2,y+h/2,z+.012),V(x+w/2,y+h/2,z+.012),V(x+w/2,y-h/2,z+.012),V(x-w/2,y-h/2,z+.012),0xffffff,-14,0,{u:(id%5+.008)/5,v:(4+floor(id/5)+.012)/7,sw:.984/5,sh:.976/7});
}
const stationB=(x,y,z,w,h,d,c,m=0)=>box(V(x,y,z),w,h,d,c,0,0,m);
function stBeam(a,b,w,c,m=0){
 // cross-section truss in an arbitrary plane; avoids zero-length line3
 let d=norm(sub(b,a)),p=mix(a,b,.5),ref=abs(d[1])>.90?V(1,0,0):V(0,1,0),r=norm(cross3(d,ref)),u=norm(cross3(d,r)),v=mul(d,len(sub(b,a))*.5);
 panel(p,mul(r,w),v,c,m);panel(p,mul(u,w),v,c,m);
}
function stArc(x,z){return V(x,7.2+10.8*sqrt(max(0,1-(x/26)**2)),z)}
function stationSign(x,y,z,w,h,t=19,c=0xffffff){
 stationB(x,y,z-.055,w+.13,h+.12,.12,0x101e2b,-4);
 panel(V(x,y,z+.018),V(w/2,0,0),V(0,h/2,0),c,1,t);
}
function platformNumber(x,y,z,n,w=2.7){
 stationB(x,y,z-.07,w,1.04,.15,0x142c42,-4);
 let bits=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'][n];
 const coords={a:[0,.34,.36,.055],g:[0,0,.36,.055],d:[0,-.34,.36,.055],f:[-.20,.17,.055,.32],b:[.20,.17,.055,.32],e:[-.20,-.17,.055,.32],c:[.20,-.17,.055,.32]};
 for(let k of bits){let [dx,dy,ww,hh]=coords[k];stationB(x+dx,y+dy,z,ww,hh,.024,0xe3f9ff,-7);}
 stationB(x,y-.48,z,w,.045,.035,SCYAN,-7);
}
function buildStation(){
 batch=fixed;zone=-1;
 // Public ticket hall, separate fare boundary and gently rising paid concourse.
 stationB(0,.045,-64,49,.09,13,0x63717c,-5);
 stationB(0,.085,-72,50,.17,4,0x536675,-5);
 quad(V(-25,.17,-74),V(25,.17,-74),V(25,PLATFORM_Y,-78.8),V(-25,PLATFORM_Y,-78.8),0x687a85,-5);
 buildTicketHall();
 for(let x=-23;x<=23;x+=4.6){
  stationB(x,.177,-72,.045,.012,3.5,0x99b3bb);
  stationB(x,.178,-63,.10,.013,8.6,SCYAN,-7)
 }
 for(let z=-78;z>-147;z-=4){stationB(0,.015,z,50,.03,4,0x25333d,-3)}
 // Deep track beds are accessible in this fictional game only via the dedicated stairs.
 for(let x of stationTracks){

  stationB(x,.03,-113.5,3.35,.06,69,0x252b30,-3);
  for(let u of [-.79,.79]){
   stationB(x+u,.13,-113.5,.09,.11,69,0x92a4af,-2);
   stationB(x+u,.083,-113.5,.22,.09,69,0x37424d,-2);
  }
  for(let z=-79;z>-148;z-=1.15)stationB(x,.075,z,2.4,.12,.25,0x6f6560,-3);
  stationB(x,.40,-79.5,2.55,.70,.48,0x6b7884,-2);
  // Protective railing at the terminal head, no direct drop from the paid concourse.
  for(let dx of [-1.36,0,1.36])stationB(x+dx,PLATFORM_Y+.48,PLATFORM_Z+.04,.075,.96,.075,SFRAME,-2);
  stationB(x,PLATFORM_Y+.94,PLATFORM_Z+.04,2.8,.07,.075,SWHITE,-2);
  stationB(x,PLATFORM_Y+.46,PLATFORM_Z+.04,2.8,.055,.065,SFRAME,-2);
  stationB(x,PLATFORM_Y+.015,PLATFORM_Z+.20,2.8,.035,.18,SGOLD,-7);
  for(let u of [-.95,.95])stationB(x+u,.76,-79.5,.18,.22,.16,0xeda56f,-7);
 }
 for(let x of stationPlatforms){
  let w=widthOfPlatform(x),step=stairs.find(q=>q.platform===x),left=x-w/2,right=x+w/2;
  const slab=(lo,hi,zlo,zhi)=>{if(hi>lo&&zhi>zlo)stationB((lo+hi)/2,PLATFORM_Y/2,(zlo+zhi)/2,hi-lo,PLATFORM_Y,zhi-zlo,0x687a85,-5)};
  const edge=(xx,zlo,zhi)=>{
   if(zhi<=zlo)return;
   stationB(xx,PLATFORM_Y+.025,(zlo+zhi)/2,.16,.05,zhi-zlo,SGOLD,-7);
   stationB(xx-Math.sign(xx-x)*.20,PLATFORM_Y+.014,(zlo+zhi)/2,.19,.028,zhi-zlo,0xc5ac76,-3);
   // Recessed platform fascia with a bright coping and darker concrete face.
   stationB(xx+Math.sign(xx-x)*.10,PLATFORM_Y-.13,(zlo+zhi)/2,.055,.17,zhi-zlo,0xb7c0bf,-3);
  };
  if(step){
   let zlo=step.z-step.half,zhi=step.z+step.half;
   slab(left,right,-148,zlo);slab(left,right,zhi,PLATFORM_Z);slab(left,step.start,zlo,zhi);
   edge(right-.10,-148,zlo);edge(right-.10,zhi,PLATFORM_Z);
   for(let k=0;k<6;k++){
    let xa=step.start+(step.end-step.start)*k/6,xb=step.start+(step.end-step.start)*(k+1)/6,h=PLATFORM_Y-(PLATFORM_Y-TRACK_Y)*(k+1)/6;
    if(h>TRACK_Y+.006)stationB((xa+xb)/2,h/2,step.z,xb-xa,h,step.half*2,0x717f87,-3);
    stationB(xb-.025,h+.012,step.z,.05,.023,step.half*2,SGOLD,-7);
   }
   for(let side of [-1,1]){
    let zz=step.z+side*(step.half+.06);
    stBeam(V(step.start,PLATFORM_Y+.85,zz),V(step.end,TRACK_Y+.85,zz),.045,SWHITE,-2);
    for(let k of [0,.5,1]){
     let xx=step.start+(step.end-step.start)*k,h=PLATFORM_Y+(TRACK_Y-PLATFORM_Y)*k;
     stationB(xx,h+.42,zz,.065,.84,.065,SFRAME,-2);
    }
   }
   stationLabel(step.start-.30,PLATFORM_Y+2.22,step.z+.95,1.55,.74,3);
   interactable('調べる','係員用階段',V(step.start-.36,PLATFORM_Y,step.z),['ゲーム内の専用階段。線路との高低差を段で移動できます。','現実の線路には入らないでください。']);
  }else{slab(left,right,-148,PLATFORM_Z);edge(right-.10,-148,PLATFORM_Z);}
  edge(left+.10,-148,PLATFORM_Z);
  for(let z=-83;z>-144;z-=8){
   if(step&&abs(z-step.z)<2.2)continue;
   stationB(x,PLATFORM_Y+.019,z,w-.42,.025,.035,0x374955);
   if(abs(x)>20||z%16===-3){
    stationB(x,PLATFORM_Y+.26,z,.65,.48,1.7,0x263b49,-2);stationB(x,PLATFORM_Y+.56,z,.76,.10,1.73,0x8ca1a8,-4);rectCollider(x,z,.76,1.73,PLATFORM_Y+.7);
   }
  }
  for(let z of [-92,-115,-137]){
   for(let u of [-.65,.65]){stationB(x+u,(PLATFORM_Y+5)/2,z,.11,5-PLATFORM_Y,.11,SFRAME,-2);rectCollider(x+u,z,.13,.13,5)}
   stationB(x,5.04,z,2.65,.18,7.7,0x2b485a,-2);
   stationB(x,4.91,z,2.32,.055,7.0,0x9dfaff,-7);
   platformNumber(x,3.6,z+.35,stationPlatforms.indexOf(x)+1);
  }
 }
 // Main shed: continuous 52m span with steel arches, segmented glazing,
 // dark-turquoise roof skins and longitudinal light ribs.
 for(let zi=0;zi<12;zi++){
  let z=-60-zi*7.45;
  for(let j=0;j<20;j++){
   let x=-25.5+j*2.55,x2=x+2.55;
   let p=stArc(x,z),q=stArc(x2,z);
   stBeam(p,q,.12,SWHITE,-2);
   if(zi<11){
    let r=stArc(x2,z-7.45),t=stArc(x,z-7.45);
    quad(add(p,V(0,.17)),add(q,V(0,.17)),add(r,V(0,.17)),add(t,V(0,.17)),j%4===1?0x3a657a:0x224052,-4);
    stBeam(p,t,.045,0x587a93,-2);
    if(j%4===1)stBeam(add(p,V(0,-.18)),add(t,V(0,-.18)),.065,0x87dce8,-7);
    if(j%5===2)stBeam(add(p,V(0,-.35)),add(r,V(0,-.35)),.05,0x6a90a7,-2)
   }
  }
  for(let s of [-1,1]){
   stationB(s*25.3,3.6,z,.55,7.2,.72,SFRAME,-2);rectCollider(s*25.3,z,.65,.8,8);
   stBeam(V(s*25.2,5.8,z),stArc(s*20.4,z),.115,SWHITE,-2);
  }
 }
 for(let s of [-1,1]){
  stationB(s*25.65,2.05,-104,.45,4.1,87,0x394c59,-3);rectCollider(s*25.65,-104,.45,90,10)
  for(let z=-62;z>-146;z-=4){
   stationB(s*25.63,5.6,z,.12,2.9,3.7,0x31566e,-4);
   stationB(s*25.4,7.0,z,.10,.12,3.85,SCYAN,-7);
   stationB(s*25.45,5.2,z,.25,3.1,.16,0x7b929c,-2)
  }
 }
 // Grand front facade, sculpted portal, clock and two station towers.
 for(let side of [-1,1]){
  stationB(side*20.2,6.7,-59.5,10.4,13.4,5.7,0x334859,-3);rectCollider(side*20.2,-59.5,10.4,5.7,13.4);
  stationB(side*20.2,14.2,-59.5,7.5,1.6,4.8,0x536c7b,-2);
  stationB(side*20.2,15.15,-59.5,7.0,.18,4.4,SGOLD,-7);
  for(let i=0;i<4;i++){stationB(side*(16.1+i*2.1),7,-56.54,.45,10.2,.18,0x8297a4,-2);stationB(side*(16.1+i*2.1+.75),7.0,-56.54,.66,8.8,.08,0x447d91,-4);}
  stationB(side*13.6,3.2,-58.8,1.1,6.4,2,0x788b95,-2);rectCollider(side*13.6,-58.8,1.1,2,6.4)
 }
 for(let j=0;j<20;j++){
  let x=-14+j*1.4,x2=x+1.4,py=6.8+6.0*sqrt(max(0,1-(x/14.1)**2)),qy=6.8+6.0*sqrt(max(0,1-(x2/14.1)**2));
  stBeam(V(x,py,-56.7),V(x2,qy,-56.7),.20,SWHITE,-2);
  stBeam(V(x,py-.32,-56.65),V(x2,qy-.32,-56.65),.055,SCYAN,-7);
  quad(V(x,6.5,-58.7),V(x2,6.5,-58.7),V(x2,qy,-58.7),V(x,py,-58.7),0x416377,-4)
 }
 stationB(0,6.1,-59,27.0,.30,3.7,0x415d6b,-2);
 stationB(0,5.93,-57.25,27,.07,.15,SCYAN,-7);
 stationSign(0,5.1,-56.95,7.5,2.2,19,V(.95,1.05,1.1));
 // Big clock with luminous ticks, clear concourse sight lines.
 for(let i=0;i<72;i++){
  let a=i*TAU/72,b=(i+1)*TAU/72;
  stBeam(V(1.38*cos(a),9.25+1.38*sin(a),-57.9),V(1.38*cos(b),9.25+1.38*sin(b),-57.9),.055,SGOLD,-7);
 }
 for(let i=0;i<12;i++){
  let a=i*TAU/12;stBeam(V(1.12*cos(a),9.25+1.12*sin(a),-57.85),V(1.28*cos(a),9.25+1.28*sin(a),-57.85),.030,0xeff5da,-7);
 }
 stBeam(V(0,9.25,-57.8),V(-.55,9.8,-57.8),.045,0xeaffff,-7);
 stBeam(V(0,9.25,-57.8),V(-1.0,9.02,-57.8),.025,0xeaffff,-7);
 // Concourses: freestanding illuminated timetable wall, service desks,
 // luggage racks, repeat signs and floor wayfinding.
 stationB(0,6.0,-74.7,18,.35,.9,0x384d60,-2);
 stationLabel(0,5.25,-74.15,5.0,1.35,2);
 for(let i=0;i<6;i++){
  let x=stationTracks[i];
  stationB(x,4.7,-77.2,3.15,.22,.32,0x536b7c,-2);
  stationB(x,4.55,-77.05,2.8,.08,.12,i===1||i===4?SGOLD:SCYAN,-7);
  platformNumber(x,3.95,-76.92,i+1);
 }
 for(let s of [-1,1]){
  stationB(s*19.9,1,-69,4.2,2,2.0,0x384f61,-3);rectCollider(s*19.9,-69,4.2,2,2.2);
  stationB(s*19.9,2.05,-69,4.5,.12,2.2,0x8b9ba9,-2);
  stationSign(s*19.9,2.7,-67.9,3.8,.95,12);
  for(let i=0;i<4;i++){let x=s*(9.0+i*3.5);
   stationB(x,.36,-66.6,.86,.65,1.2,0x3a5466,-2);rectCollider(x,-66.6,.86,1.2,1);
   stationB(x,.75,-66.6,.95,.13,1.3,0x8197a6,-4)
  }
 }
 // Rail tunnels and a luminous terminal wall; trains recede behind the wall.
 stationB(0,7.7,-148.5,51,3.7,.65,0x304653,-3);
 for(let x of stationPlatforms){stationB(x,3.0,-148.5,2.9,6,.6,0x304653,-3);stationB(x,6.1,-148.2,2.9,.16,.2,SCYAN,-7)}
 rectCollider(0,-147.8,52,.7,20);
 interactable('調べる','中央駅・発着案内',V(0,.2,-69.5),['普通列車は4線、特急は2線。各車両は順に入線し、停車してから折り返します。','駅の「発着案内」から各ホームの現在の車両を確認できます。']);
 for(let i=0;i<stationPlatforms.length;i++){
  let x=stationPlatforms[i];interactable('調べる','ホーム '+(i+1),V(x,PLATFORM_Y,-80.2),['黄色い線の内側から列車を眺めよう。','普通3形式・特急14形式・激レア3形式のオリジナル車両が発着します。']);
 }
 buildFleet();
}
// Train shells are lofted from cross sections, not rectangular blocks.
// Each variant has unique nose profile, height, glazing, livery and equipment.
function trainRing(z,w,y0,h,shape){
 let c=shape==='faceted'?.72:shape==='classic'?.80:.86;
 let ring=[[-w*.70,y0],[-w,y0+.30],[-w,y0+h*.69],[-w*c,y0+h*.89],[-w*.51,y0+h],[w*.51,y0+h],[w*c,y0+h*.89],[w,y0+h*.69],[w,y0+.30],[w*.70,y0]];
 return ring.map(([x,y])=>V(x,y,z))
}
function shellStrip(a,b,col){
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],b[i],b[j],a[j],material(col,i===4?1.12:i===0||i===8?.86:.98),-10)}
}
function trainCap(r,c){let center=V(0,(r[0][1]+r[4][1])*.5,r[0][2]);for(let i=0;i<r.length;i++)quad(center,r[i],r[(i+1)%r.length],center,c,-10)}
function tb(x,y,z,w,h,d,c,m=0){box(V(x,y,z),w,h,d,c,0,0,m)}
function trainWindow(x,y,z,w,h,shine,edge=0x142b3c,style=0){
 // Individually UV-mapped convex seal and pane, not an emissive painted rectangle.
 let side=Math.sign(x),fx=x+side*.043;
 tb(x,y,z,.055,h+.09,w+.09,edge,-8);
 let a=V(fx,y+h/2,z+side*w/2),b=V(fx,y+h/2,z-side*w/2),c=V(fx,y-h/2,z-side*w/2),d=V(fx,y-h/2,z+side*w/2);
 quad(a,b,c,d,shine,style?-12:-11);
 tb(fx+side*.006,y+h*.49,z,.018,.026,w,0x8b9ca6,-2);
}
function carEquipment(def,z,first,last){
 const H=def.height,roof=.48+H;
 // bogies, visible wheels, couplings and underfloor equipment
 for(let k of [-1,1]){let zz=z+k*def.len*.31;tb(0,.32,zz,2.2,.48,1.65,0x222d39,-2);
  for(let x of [-.93,.93])for(let q of [-.51,.51]){
   // disc wheel polygon in yz plane
   let p=V(x,.24,zz+q);for(let j=0;j<10;j++){let a=j*TAU/10,b=(j+1)*TAU/10;quad(p,add(p,V(0,.26*cos(a),.26*sin(a))),add(p,V(0,.26*cos(b),.26*sin(b))),p,0x74828d,-2)}
  }
 }
 tb(0,.40,z,1.9,.26,def.len*.54,0x273541,-2);
 if(def.style!=='hover'&&def.style!=='needle'&&!first){
  tb(0,roof+.035,z,1.4,.17,1.35,0x506675,-2);
  stBeam(V(-.55,roof+.12,z-.5),V(.55,roof+.9,z+.36),.035,0x96aeb7,-2);
  stBeam(V(.55,roof+.9,z+.36),V(-.55,roof+1.22,z-.43),.035,0x96aeb7,-2);
  tb(0,roof+1.25,z-.43,1.6,.055,.16,SGOLD,-2);
 }else if(!first){tb(0,roof+.13,z,1.38,.24,3.0,def.accent,-4);}
 if(!last){tb(0,1.7,z-def.len*.5-.17,2.26,2.25,.36,0x192632,-8);tb(0,.50,z-def.len*.5-.25,.65,.24,.55,0x4d5864,-2)}
}
function trainCar(def,index){
 const w=['double','phoenix'].includes(def.style)?1.48:1.39,base=.48,H=def.height,L=def.len,front=-index*(L+.43),end=front-L,first=index===0,last=index===def.cars-1;
 const nose=first?def.nose:0,tail=last?min(def.nose,2.6):0;
 let sections=[];
 if(first){
  // front tip and curved windshield shoulder, unique slope for each family
  let tips=def.style==='metro'||def.style==='commuter'? .78:['needle','abyss'].includes(def.style)?.18:.38;
  let profile=def.style==='classic'?[0,.23,.55,1]:[0,.18,.42,.68,1];
  for(let p of profile){
   let width=w*(tips+(1-tips)*sin(p*PI*.5)),h=H*(.58+.42*sin(p*PI*.5)),y=base+(1-p)*.15;
   if(def.style==='crown')width=w*(.42+.58*sin(p*PI*.5));if(def.style==='phoenix')h=H*(.69+.31*sin(p*PI*.5));if(def.style==='faceted')width=w*(tips+(1-tips)*p);
   sections.push(trainRing(front-p*nose,width,y,h,def.style))
  }
 }else sections.push(trainRing(front,w,base,H,def.style));
 sections.push(trainRing(end+tail,w,base,H,def.style));
 if(tail>0){sections.push(trainRing(end-tail*.0,w*.73,base+.12,H*.84,def.style))}
 for(let i=0;i<sections.length-1;i++)shellStrip(sections[i],sections[i+1],def.body);
 trainCap(sections[0],def.body);trainCap(sections.at(-1),def.body);
 // Continuous stripe, side windows, unique paint patterns, service doors
 let start=front-nose-.38,stop=end+tail+.35,span=start-stop,mid=(start+stop)/2;
 for(let s of [-1,1]){
  let x=s*(w+.016);
  let stripeY=base+H*(def.style==='classic'?.31:.22);
  tb(x,stripeY,mid,.045,def.style==='blade'?.105:.18,span,def.accent,-10);
  tb(x,base+.23,mid,.05,.12,span,0x334453,-2);
  let windows=def.style==='metro'?7:def.style==='panorama'?3:def.style==='sleeper'?5:6;
  for(let k=0;k<windows;k++){
   let zz=stop+(k+.5)*span/windows,ww=span/windows*(def.style==='panorama'?.89:.72);
   if(['double','phoenix'].includes(def.style)){trainWindow(x,base+H*.36,zz,ww,.65,def.glass,0x142b3c,def.id%2);trainWindow(x,base+H*.67,zz,ww,.66,def.glass,0x142b3c,def.id%2);}
   else trainWindow(x,base+H*.64,zz,ww,['panorama','abyss','crown'].includes(def.style)?1.02:.72,def.glass,0x142b3c,def.id%2);
  }
  for(let zz of [start-.70,stop+.75]){
   tb(x*1.017,base+H*.51,zz,.045,H*.56,1.02,material(def.body,.74),-2);
   trainWindow(x*1.027,base+H*.63,zz,.62,.70,def.glass,0x142b3c,def.id%2);
   tb(x*1.033,base+H*.34,zz,.030,.10,.45,def.accent,-7);
   tb(x*1.034,base+H*.43,zz,.036,.07,.06,0xc5dfeb,-2)
  }
  trainDecal(def,x*1.025,base+H*.39,mid,1.26,.56);
  // Lower service vents and riveted seams, chrome accents.
  tb(x*1.022,base+.47,mid,.035,.22,min(span*.29,2.7),0x435563,-13);
  for(let zz of [start-.15,stop+.15])tb(x*1.018,base+H*.35,zz,.026,H*.64,.024,0x334554,-2);
  if(def.rare){
   tb(x*1.024,base+H*.84,mid,.035,.055,span,def.accent,-7);
   tb(x*1.023,base+.28,mid,.075,.065,span,def.accent,-7);
   for(let k=0;k<5;k++){let z=mid+(k-2)*.32;tb(x*1.025,base+H*.36,z,.028,.14,.11,def.accent,-7);}
   if(def.style==='abyss')tb(x*1.05,base+.19,mid,.21,.14,span,0x3a9fb4,-10);
  }
  if(def.style==='hover'||def.style==='needle')tb(s*(w+.12),base+.30,mid,.26,.14,span,def.accent,-7);
  if(def.style==='classic')tb(x*1.016,base+H*.84,mid,.04,.075,span,SGOLD,-7);
  if(def.style==='blade')tb(x*1.012,base+H*.83,mid,.06,.09,span,def.accent,-7);
 }
 if(first){
  // Cab glass shares the actual loft profile, lifted from the shell.
  let n=def.nose,tip=sections[0],tw=abs(tip[2][0]),th=tip[4][1]-tip[0][1],ty=tip[0][1],zz=front+.035;
  quad(V(-tw*.86,ty+th*.49,zz),V(tw*.86,ty+th*.49,zz),V(tw*.64,ty+th*.84,zz),V(-tw*.64,ty+th*.84,zz),0x101e2b,-4);
  quad(V(-tw*.76,ty+th*.53,zz+.01),V(tw*.76,ty+th*.53,zz+.01),V(tw*.57,ty+th*.80,zz+.01),V(-tw*.57,ty+th*.80,zz+.01),0x407a90,-4);
  for(let j=0;j<sections.length-3;j++){
   let r=sections[j],q=sections[j+1];if(j===0&&def.nose<2.2)continue;
   if(j>=3)break;
   let a=add(r[4],V(0,.035,.008)),b=add(r[5],V(0,.035,.008)),c=add(q[5],V(0,.035,.008)),d=add(q[4],V(0,.035,.008));
   quad(a,b,c,d,0x1e3a4f,-4);
   for(let side of [0,1]){let k=side?5:4,h=side?6:3;quad(add(r[k],V(0,.039,0)),add(q[k],V(0,.039,0)),add(q[h],V(side?.027:-.027,.027,0)),add(r[h],V(side?.027:-.027,.027,0)),0x27495c,-4);}
  }
  stBeam(V(0,ty+th*.53,zz+.025),V(0,ty+th*.80,zz+.025),.016,0x102435,-4);
  for(let s of [-1,1]){
   // headlamps on curved cheeks and front light strip
   let a=V(s*w*.46,base+.53,front-.10),b=V(s*w*.79,base+.84,front-n*.31);
   stBeam(a,b,.085,0xe6feff,-7);stBeam(add(a,V(0,-.17,0)),add(b,V(0,-.17,0)),.036,def.accent,-7);
   tb(s*w*.31,base+.43,front+.03,.22,.17,.08,def.accent,-7)
  }
  tb(0,base+.28,front+.045,w*.82,.10,.09,0xd1e9ee,-7);
  if(def.rare){
   let t=sections[0],tipw=abs(t[2][0]);
   for(let side of [-1,1]){
    stBeam(V(side*tipw*.92,ty+th*.34,front+.05),V(side*w*.72,base+H*.24,front-n*.83),.06,def.accent,-7);
    if(def.style==='phoenix')stBeam(V(side*w*.78,base+H*.80,front-n*.72),V(side*w*1.02,base+H*.97,front-n-1.0),.14,def.accent,-10);
   }
   tb(0,ty+th*.36,front+.063,tipw*.36,.09,.06,def.accent,-7);
  }
  if(def.style==='observation')tb(0,base+H*.92,front-n*.95,1.1,.29,.62,def.accent,-7)
 }
 if(last){for(let s of [-1,1])tb(s*.55,base+.62,end-.035,.20,.11,.08,0xff524f,-7);}
 if(def.rare){let roof=base+H,midz=front-L/2;
   if(def.style==='crown')for(let k=0;k<5;k++){let zz=midz+(k-2)*.65;tb(0,roof+.14,zz,1.06,.18,.22,def.accent,-2);}
   if(def.style==='abyss')for(let side of [-1,1]){tb(side*.64,roof+.12,midz,.16,.20,L*.44,def.accent,-7);}
   if(def.style==='phoenix')for(let side of [-1,1]){stBeam(V(side*.38,roof,midz+1.7),V(side*1.18,roof+.59,midz-1.6),.10,def.accent,-10);tb(side*.78,roof+.10,midz,.09,.13,3.3,def.accent,-7);}
 }
 carEquipment(def,front-L/2,first,last);
}
function buildFleet(){
 buildRailDecals();const old=batch;for(let t of fleet){batch=new Batch();for(let i=0;i<t.cars;i++)trainCar(t,i);batch.send();trainBatches.push(batch)}
 batch=old;
}
const railSeed=Math.random()*10000;
function fractRail(x){return x-floor(x)}
function stationSchedule(now=time){
 // 4 ordinary tracks, 2 express tracks. Initial phases staggered; every
 // train pulls in, dwells, and reverses out of the terminal.
 for(let i=0;i<stationTracks.length;i++){
  let express=i===1||i===4,period=express?30:22,phaseOffset=[7,10,13,4,16,19][i];
  let t=now+phaseOffset,cycle=floor(t/period),phase=t%period,arr=express?7:5,dwell=express?16:12,depart=period-arr-dwell;
  // Each express departure has a 3% one-off chance, per train rotation cycle.
  let rnd=fractRail(sin(cycle*81.71+i*192.77+railSeed)*43758.5453);
  let id=express?(rnd<.03?17+floor(rnd/.01):3+((cycle*2+(i===4?1:0))%14)):(cycle+i)%3;
  let off=phase<arr?74*(1-(phase/arr)**.54):phase<arr+dwell?0:74*((phase-arr-dwell)/depart)**1.65;
  let state=phase<arr?'入線中':phase<arr+dwell?'停車中':'発車中';
  let previous=trainState[i];
  trainState[i]={i,id,x:stationTracks[i],z:st.head-off,previousZ:previous?.z??st.head-off,state,remain:Math.ceil(phase<arr?arr-phase:phase<arr+dwell?arr+dwell-phase:period-phase),express,phase};
  if(stationFloor!==-1&&inStation(player.x,player.z)&&phase>=arr&&phase<arr+dwell&&abs(player.x-stationTracks[i])<8&&player.z<tFrontLimit(trainState[i])&&player.z>trainState[i].z-(fleet[id].len+.43)*fleet[id].cars-4)seenTrains.add(id)
 }
}
function tFrontLimit(t){return t.z+4}
function trainTarget(){
 if(stationFloor!==1||grandStair||!inStation(player.x,player.z))return null;
 let best=null,dist=3.25;
 for(let t of trainState){
  if(t.z<-148)continue;
  let d=fleet[t.id],z=clamp(player.z,t.z-(d.len+.43)*d.cars,t.z),x=t.x+(player.x<t.x?-1.47:1.47);
  let dd=hypot(player.x-x,player.z-z);
  if(dd<dist){dist=dd;best={kind:'調べる',name:d.name+(d.rare?' ✦':''),p:V(x,1.4,z),id:'train-'+d.id,lines:[d.type+' ｜ '+d.destination+' 行き（'+(t.i+1)+'番線）', d.rare?'非常に珍しい特別編成。':'雨街中央駅から '+d.destination+' へ向かう '+d.name+'。']}}
 }
 return best;
}
function drawStationTrains(){
 if(cam[2]>-34)return;
 bind(world,4,railDecalTexture,'railDecals');
 for(let t of trainState){if(!t||t.z<-150)continue;gl.uniform3f(loc(world,'trainOffset'),t.x,0,t.z);trainBatches[t.id].draw();}
 gl.uniform3f(loc(world,'trainOffset'),0,0,0);
}
function inStation(x,z){return abs(x)<25.4&&z<-58&&z>-148}
function trainCameraBlocked(x,y,z){
 for(let t of trainState){let d=fleet[t.id];if(abs(x-t.x)<1.64&&y>.05&&y<d.height+.66&&z<t.z+.25&&z>t.z-(d.len+.43)*d.cars-.25)return true}
 return false;
}
function stationHeight(x,z){
 if(!inStation(x,z))return null;
 if(z>-70)return .09;if(z>-74)return .17;
 if(z>PLATFORM_Z)return .17+(PLATFORM_Y-.17)*clamp((-74-z)/4.8);
 for(let q of stairs)if(abs(z-q.z)<q.half&&x>=q.start&&x<q.end){
  let k=clamp(floor((x-q.start)/(q.end-q.start)*6)+1,1,6);
  return PLATFORM_Y-(PLATFORM_Y-TRACK_Y)*k/6;
 }
 for(let p of stationPlatforms)if(abs(x-p)<=widthOfPlatform(p)/2)return PLATFORM_Y;
 return TRACK_Y;
}
function railLane(x,z){
 if(z>PLATFORM_Z||z<-148)return -1;
 for(let i=0;i<stationTracks.length;i++){
  let l=stationPlatforms[i],r=stationPlatforms[i+1];
  if(x>l+widthOfPlatform(l)/2&&x<r-widthOfPlatform(r)/2)return i;
 }
 return -1;
}
function stationTraversalAllowed(x,z,nx,nz){
 if(!inStation(x,z)&&!inStation(nx,nz))return true;
 // Gate only in the actual station; a pass is required on entry, free exit.
 if((z>GATE_Z&&nz<=GATE_Z)||(z<GATE_Z&&nz>=GATE_Z)){
  let lane=gateCenters.find(g=>abs(nx-g)<.55);
  if(lane===undefined||z>GATE_Z&&!stationTicket){if(z>GATE_Z&&!stationTicket)showStationPrompt('券売機で入場券を発行してください');return false;}
 }
 let a=railLane(x,z),b=railLane(nx,nz);
 if(a!==b){
  let k=a>=0?a:b,q=stairs[k];
  if(!q||abs(nz-q.z)>q.half-.22||abs(z-q.z)>q.half-.22||min(nx,x)<q.start-.25||max(nx,x)>q.end+.28)return false;
 }
 // Stair flights have a side wall; entering the steps sideways is impossible.
 let h=stationHeight(x,z),nh=stationHeight(nx,nz);
 if(h!==null&&nh!==null&&abs(h-nh)>.255)return false;
 return true;
}
function showStationPrompt(msg){let el=$('stationPrompt');el.textContent=msg;el.hidden=false;stationPromptUntil=time+1.8}
let stationPromptUntil=0;
function buildTicketHall(){
 // Barrier wall and seven lanes, ticket machines before it.
 let last=-25.4;
 for(let x of gateCenters){
  let l=x-.85,r=x+.85;
  if(l>last){stationB((last+l)/2,.72,GATE_Z,l-last,1.1,.40,0x344c58,-2);rectCollider((last+l)/2,GATE_Z,l-last,.42,1.27);}
  for(let side of [-1,1]){
   stationB(x+side*.88,.69,GATE_Z,.50,1.04,1.30,0x899ba3,-2);rectCollider(x+side*.88,GATE_Z,.5,1.3,1.23);
   stationB(x+side*.88,1.24,GATE_Z+.22,.39,.06,.36,0x1c3441,-4);
  }
  last=r;
 }
 if(last<25.4){stationB((last+25.4)/2,.72,GATE_Z,25.4-last,1.1,.40,0x344c58,-2);rectCollider((last+25.4)/2,GATE_Z,25.4-last,.42,1.27);}
 stationLabel(0,3.6,GATE_Z+.30,3.2,1.0,1);
 for(let side of [-1,1]){
  stationLabel(side*5.2,3.20,-66.4,2.8,1.12,0);
  for(let j=0;j<3;j++){
   let x=side*(2.9+j*1.65),z=-66.9;
   stationB(x,1.02,z,.99,1.86,.76,0x788d99,-2);rectCollider(x,z,.99,.76,1.98);
   stationB(x,1.40,z+.39,.80,.63,.06,0x103644,-4);
   stationB(x,1.40,z+.43,.66,.46,.035,0x65d3cf,-7);
   stationB(x,.92,z+.43,.49,.11,.085,0x142d38,-4);
   stationB(x,.71,z+.44,.45,.10,.065,0x121c25,-8);
   stationB(x,.72,z+.49,.21,.035,.02,0xe6eee1,-7);
   interactable('発券','入場券の券売機',V(x,.9,z+.59),['雨街中央駅・構内見学用の無料入場券。','改札に入場券をかざすとゲートが開きます。'],{ticket:true});
  }
 }
 stationLabel(0,3.9,-63.8,3.4,1.18,4);
}
function gateParts(dt){
 batch=movable;zone=-1;
 for(let x of gateCenters){
  let near=abs(player.x-x)<1.2&&abs(player.z-GATE_Z)<2.1,allowed=stationTicket||player.z<GATE_Z;
  let open=near&&allowed,amount=clamp((gateOpening.get(x)??0)+(open?1:-1)*dt*6);gateOpening.set(x,amount);
  for(let side of [-1,1]){
   let px=x+side*(.30+.30*amount);
   stationB(px,.79,GATE_Z,.54,.58,.065,open?0x348873:0x984d51,-4);
   stationB(x+side*.88,1.28,GATE_Z+.24,.28,.035,.23,allowed?0x62e4b5:0xffa472,-7);
  }
 }
}

function stationMap(mg,cx,cy,f){
 mg.fillStyle='#385667';mg.fillRect(cx-25.5*f,cy-148*f,51*f,90*f);
 mg.fillStyle='#688896';mg.fillRect(cx-25*f,cy-78*f,50*f,20*f);
 mg.fillStyle=stationTicket?'#65e7b1':'#dfac74';mg.fillRect(cx-25*f,cy+GATE_Z*f-1,50*f,2);
 for(let q of stairs){mg.fillStyle='#eabb69';mg.fillRect(cx+q.start*f,cy+(q.z-q.half)*f,(q.end-q.start)*f,q.half*2*f);}
 for(let x of stationTracks){mg.fillStyle='#121e28';mg.fillRect(cx+(x-1.65)*f,cy-148*f,3.3*f,69*f)}
 for(let t of trainState){if(t.z<-148)continue;mg.fillStyle=fleet[t.id].rare?'#f6a0ed':t.express?'#eebf75':'#70e4d8';mg.fillRect(cx+(t.x-1.1)*f,cy+(t.z-39)*f,2.2*f,39*f)}
}
function refreshStationBoard(){
 let btn=$('stationBoard');btn.hidden=!inStation(player.x,player.z);$('stationMapOpen').hidden=btn.hidden;$('stationTicket').hidden=btn.hidden;$('stationTicket').textContent=stationTicket?'入場券 ✓':'入場券 未発行';if(time>stationPromptUntil)$('stationPrompt').hidden=true;
 if($('stationMapDialog').open)fullStationMap();
 if(!$('stationDialog').open)return;
 const body=$('trainRows');body.replaceChildren(...trainState.map(t=>{
  let d=fleet[t.id],row=document.createElement('div');row.className='train-row';let color='#'+d.accent.toString(16).padStart(6,'0');
  row.innerHTML='<span class="track-num">'+(t.i+1)+'</span><span class="train-name"><b>'+d.name+'</b><small>'+d.type+' · '+d.destination+' 行き'+'</small></span><span class="train-state">'+t.state+'<small>'+t.remain+' 秒</small></span>';row.style.setProperty('--train',color);return row;
 }));
 $('trainCount').textContent=seenTrains.size+' / '+fleet.length+' 形式を観察';
}
