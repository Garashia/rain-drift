'use strict';
// Original indoor topology: same coordinate rectangles drive walking, model and floor maps.
const UPPER_Y=6.4,LOWER_Y=-4.2;
let stationFloor=1,grandStair=false,mapFloor=1,liftBusy=0;
const upperAreas=[
 {x0:-23.2,x1:23.2,z0:-85,z1:-78.8,name:'展望コンコース'},
 {x0:-23.2,x1:-22,z0:-78.8,z1:-74.7,name:'西階段踊り場'},
 {x0:18,x1:23.2,z0:-78.8,z1:-74.7,name:'東昇降機'},
 {x0:-22.6,x1:-20,z0:-119,z1:-85,name:'西連絡デッキ'},
 {x0:20,x1:22.6,z0:-119,z1:-85,name:'東連絡デッキ'},
 {x0:-20,x1:20,z0:-111,z1:-105,name:'展望ブリッジ'},
 {x0:-20,x1:20,z0:-119,z1:-115,name:'北連絡ブリッジ'}
];
const lowerAreas=[
 {x0:-23,x1:23,z0:-71,z1:-62,name:'東西地下通路'},
 {x0:-23,x1:-15,z0:-80,z1:-71,name:'西口ギャラリー'},
 {x0:15,x1:23,z0:-80,z1:-71,name:'東口ギャラリー'},
 {x0:-15,x1:15,z0:-80,z1:-75,name:'地下商店街'},
 {x0:-4,x1:4,z0:-75,z1:-71,name:'中央広場'}
];
const stairDef={lowX:-9.8,highX:-22.0,z:-76.65,w:2.7,bottom:.655,top:UPPER_Y,n:32};
const upperBlocks=[],lowerBlocks=[];
let basementBatch;
const stationPOI=[
 {f:1,x:0,z:-59,name:'南口・雨路通り',icon:'南'},
 {f:1,x:-5,z:-66,name:'券売機',icon:'券'},{f:1,x:5,z:-66,name:'券売機',icon:'券'},
 {f:1,x:0,z:GATE_Z,name:'改札',icon:'改'},
 {f:1,x:-14,z:-63.5,name:'地下連絡 西',icon:'EV'},{f:1,x:14,z:-63.5,name:'地下連絡 東',icon:'EV'},
 {f:1,x:-10,z:-76.65,name:'2F連絡階段',icon:'↑'},{f:1,x:21,z:-76.65,name:'2F昇降機',icon:'EV'},
 {f:2,x:-22,z:-76.65,name:'1F階段',icon:'↓'},{f:2,x:21,z:-76.65,name:'1F昇降機',icon:'EV'},
 {f:2,x:0,z:-82,name:'展望コンコース',icon:'展'},
 {f:2,x:0,z:-108,name:'展望ブリッジ',icon:'橋'},
 {f:2,x:0,z:-117,name:'北連絡ブリッジ',icon:'橋'},
 {f:-1,x:-14,z:-63.5,name:'西口昇降機',icon:'EV'},{f:-1,x:14,z:-63.5,name:'東口昇降機',icon:'EV'},
 {f:-1,x:0,z:-67,name:'東西地下通路',icon:'通'},
 {f:-1,x:-19,z:-76,name:'雨音ギャラリー',icon:'展'},
 {f:-1,x:19,z:-76,name:'夜光ラウンジ',icon:'休'},
 {f:-1,x:0,z:-78,name:'地下商店街',icon:'店'},
 {f:-1,x:-9,z:-69.8,name:'記憶書房',icon:'本'},{f:-1,x:9,z:-69.8,name:'雨路珈琲',icon:'珈'},{f:-1,x:0,z:-63,name:'コインロッカー',icon:'鍵'}
];
function insideAreas(areas,x,z,margin=0){return areas.some(a=>x>=a.x0+margin&&x<=a.x1-margin&&z>=a.z0+margin&&z<=a.z1-margin)}
function layerFloorY(){return stationFloor===2?UPPER_Y:stationFloor===-1?LOWER_Y:null}
function stairInside(x,z,margin=0){return x>=stairDef.highX-margin&&x<=stairDef.lowX+margin&&abs(z-stairDef.z)<=stairDef.w/2-margin}
function stairY(x){let d=stairDef,u=clamp((d.lowX-x)/(d.lowX-d.highX));return d.bottom+floor(u*d.n+.0001)/d.n*(d.top-d.bottom)}
function expandedGround(x,z){return grandStair?stairY(x):layerFloorY()}
function layerBlocked(x,z,r=.26,height=1.35){
 let blocks=stationFloor===-1?lowerBlocks:upperBlocks;
 if(grandStair)return false;
 if(stationFloor===1)return null;
 for(let o of blocks)if(abs(x-o.x)<o.w/2+r&&abs(z-o.z)<o.d/2+r)return true;
 return false;
}
function layerAllowed(x,z,nx,nz){
 let d=stairDef;
 if(grandStair){
  return (Math.abs(nz-d.z)<d.w/2-.20&&nx>=d.highX-.5&&nx<=d.lowX+.50);
 }
 if(stationFloor===2){
  if(insideAreas(upperAreas,nx,nz))return true;
  return stairInside(nx,nz,.02)&&x<=d.highX+.3&&abs(nz-d.z)<d.w/2-.20;
 }
 if(stationFloor===-1)return insideAreas(lowerAreas,nx,nz);
 // At ground level don't enter the stair flight from its sides; its base is open.
 if(stairInside(nx,nz,0)&&!stairInside(x,z,0))return x>=d.lowX-.02&&abs(nz-d.z)<d.w/2-.20&&stationTicket;
 return true;
}
function updateStationFloor(){
 let d=stairDef;
 if(grandStair){
  if(player.x<=d.highX-.02){grandStair=false;stationFloor=2;player.ground=UPPER_Y;resetGait()}
  else if(player.x>=d.lowX+.02){grandStair=false;stationFloor=1;resetGait()}
 }else if(stationFloor===1&&stairInside(player.x,player.z,0)&&stationTicket){grandStair=true}
 else if(stationFloor===2&&!insideAreas(upperAreas,player.x,player.z)&&stairInside(player.x,player.z,0)){grandStair=true}
}
function expandedName(){return grandStair?'中央駅・連絡階段':stationFloor===2?'中央駅・2F 展望回廊':stationFloor===-1?'中央駅・B1 地下街':null}
function levelObstacle(level,x,z,w,d){(level===2?upperBlocks:lowerBlocks).push({x,z,w,d})}
function buildLevelGeometry(areas,y,level){
 let xs=[...new Set(areas.flatMap(a=>[a.x0,a.x1]))].sort((a,b)=>a-b),zs=[...new Set(areas.flatMap(a=>[a.z0,a.z1]))].sort((a,b)=>a-b);
 let has=(i,j)=>i>=0&&i<xs.length-1&&j>=0&&j<zs.length-1&&insideAreas(areas,(xs[i]+xs[i+1])/2,(zs[j]+zs[j+1])/2);
 for(let i=0;i<xs.length-1;i++)for(let j=0;j<zs.length-1;j++)if(has(i,j)){
  let x=(xs[i]+xs[i+1])/2,z=(zs[j]+zs[j+1])/2,w=xs[i+1]-xs[i],d=zs[j+1]-zs[j];
  stationB(x,y-.18,z,w,.36,d,level===2?0x405966:0x566371,-5);
  if(level===-1){stationB(x,y+3.65,z,w,.17,d,0x324651,-3);stationB(x,y+.015,z,w-.12,.025,d-.12,0x63727e,-5)}
  // Perimeter only, keep contiguous halls truly connected.
  for(let [dx,dz] of [[-1,0],[1,0],[0,-1],[0,1]])if(!has(i+dx,j+dz)){
   let xx=x+dx*w/2,zz=z+dz*d/2,ww=dx?.12:w,dd=dz?.12:d;
   if(level===2){
    // Open stair head along the west landing boundary.
    if(dx===1&&Math.abs(xx-stairDef.highX)<.1&&zz>-79&&zz<-74)continue;
    stationB(xx,y+.10,zz,ww,.20,dd,SFRAME,-2);
    stationB(xx,y+1.02,zz,ww,.07,dd,SWHITE,-2);
    stationB(xx,y+.58,zz,ww,.045,dd,0x73a8b1,-2);
    for(let k=0;k<Math.ceil((dx?d:w)/2);k++){
      let u=(k+.5)/Math.ceil((dx?d:w)/2);
      stationB(xx+(dz?(u-.5)*w:0),y+.53,zz+(dx?(u-.5)*d:0),.07,1.06,.07,SFRAME,-2);
    }
   }else{stationB(xx,y+1.78,zz,dx?.25:w,3.56,dz?.25:d,0x374c58,-3);stationB(xx,y+2.8,zz,ww+.04,.07,dd+.04,0x71bad0,-7)}
  }
  // Overhead strips on B1, floor wayfinding on 2F.
  if(level===-1){stationB(x,y+3.49,z,Math.min(w*.75,7),.06,.20,0x88e9f2,-7);}
  else stationB(x,y+.018,z,Math.min(w*.72,4),.03,.075,SGOLD,-7);
 }
}
function liftModel(x,z,y,f,to,name){
 stationB(x,y+1.5,z,2.15,3,1.12,0x344d5d,-2);
 stationB(x,y+1.36,z+.575,1.70,2.55,.045,0x758c9a,-2);
 stationB(x,y+1.36,z+.61,.032,2.55,.055,0x223746,-8);
 stationB(x+1.0,y+1.25,z+.58,.19,.38,.075,0x264b55,-4);
 stationB(x+1.0,y+1.30,z+.63,.11,.11,.03,0x80f1d8,-7);
 stationLabel(x,y+3.32,z+.57,2.05,.72,to===-1?5:to===2?6:7);
 let p=V(x,y+1.2,z+.85);
 interactable('移動',name,p,['階を移動します。'],{stationLevel:f,lift:{to,x,z:z+1.48}});
 if(f===1)rectCollider(x,z,2.15,1.12,y+3);else levelObstacle(f,x,z,2.15,1.12);
}
function buildStationExpansion(){
 const old=batch;batch=fixed;zone=-1;
 buildLevelGeometry(upperAreas,UPPER_Y,2);
 // Long visible flight, paid hall to upper viewing deck.
 let d=stairDef;
 for(let i=0;i<d.n;i++){
  let xa=d.lowX-(d.lowX-d.highX)*i/d.n,xb=d.lowX-(d.lowX-d.highX)*(i+1)/d.n;
  let y=d.bottom+(d.top-d.bottom)*(i+1)/d.n;
  stationB((xa+xb)/2,y-.16,d.z,xa-xb,.32,d.w,0x7c8d95,-3);
  stationB(xa-.026,y+.015,d.z,.05,.03,d.w,SGOLD,-7);
 }
 for(let s of [-1,1]){
  let z=d.z+s*d.w/2;
  stBeam(V(d.lowX,d.bottom+1,z),V(d.highX,d.top+1,z),.05,SWHITE,-2);
  stBeam(V(d.lowX,d.bottom+.45,z),V(d.highX,d.top+.45,z),.035,SCYAN,-7);
  for(let i=0;i<=6;i++){let u=i/6,x=d.lowX+(d.highX-d.lowX)*u,y=d.bottom+(d.top-d.bottom)*u;stationB(x,y+.50,z,.075,1,.075,SFRAME,-2)}
 }
 // Visible bridge framework and observation furniture.
 for(let z of [-108,-117])for(let x of [-20,20]){
  stationB(x,3.6,z,.22,5.8,.26,SFRAME,-2);
  stBeam(V(x,UPPER_Y-.3,z),V(x*.70,UPPER_Y-1.18,z),.13,SFRAME,-2);
 }
 for(let x of [-14,-6,6,14]){
  stationB(x,UPPER_Y+.25,-83.9,2.5,.50,.75,0x344858,-2);
  stationB(x,UPPER_Y+.55,-83.9,2.55,.10,.82,0x8198a0,-4);levelObstacle(2,x,-83.9,2.5,.75)
 }
 stationLabel(0,UPPER_Y+2.6,-84,4.2,1.15,6);
 stationLabel(0,UPPER_Y+2.65,-109,4.5,1.1,8);
 stationLabel(-10,d.bottom+2.7,d.z+1.48,2.25,.86,6);
 liftModel(21,-77.4,stationHeight(21,-77.4),1,2,'展望階へ・東昇降機');
 liftModel(21,-77.4,UPPER_Y,2,1,'1Fホームへ・東昇降機');
 for(let side of [-1,1])liftModel(side*14,-64.35,.09,1,-1,(side<0?'西':'東')+'地下連絡昇降機');
 interactable('調べる','展望ブリッジ',V(0,UPPER_Y,-108),['雨街中央駅のすべての列車を上から見渡せます。','北連絡ブリッジから東西の回廊へ回れます。'],{stationLevel:2});
 interactable('調べる','北連絡ブリッジ',V(0,UPPER_Y,-117),['未来の列車と雨の光。駅の反対側にも歩いて移動できます。'],{stationLevel:2});
 // B1 physically located beneath the public concourse. Render its own batch.
 basementBatch=new Batch();batch=basementBatch;
 buildLevelGeometry(lowerAreas,LOWER_Y,-1);
 for(let side of [-1,1]){
  liftModel(side*14,-64.35,LOWER_Y,-1,1,(side<0?'西':'東')+'1F連絡昇降機');
  for(let k=0;k<2;k++){
   let x=side*(6+k*4.2);
   stationB(x,LOWER_Y+.25,-63.5,2.1,.5,.64,0x324955,-2);
   stationB(x,LOWER_Y+.55,-63.5,2.16,.1,.70,0x95a1a5,-4);levelObstacle(-1,x,-63.5,2.1,.7)
  }
  stationB(side*19,LOWER_Y+1.2,-79.25,6,2.4,.40,0x667780,-4);
  stationLabel(side*19,LOWER_Y+2.18,-78.98,3.8,.8,side<0?9:10);
  interactable('調べる',side<0?'雨音ギャラリー':'夜光ラウンジ',V(side*19,LOWER_Y+.7,-77.6),[side<0?'古い都市の写真を展示する地下ギャラリー。':'列車の待ち時間に休憩できる地下ラウンジ。'],{stationLevel:-1});
 }
 // Grounded retail façades, real relief details, lockers and architectural lighting.
 for(let side of [-1,1]){
  let x=side*9,z=-70.45,accent=side<0?0xe3a872:0x73d7ca;
  stationB(x,LOWER_Y+1.52,z,6.8,2.95,.46,0x293b48,-3);
  stationB(x,LOWER_Y+1.42,z+.255,6.35,1.85,.038,0x74888d,-4);
  stationB(x,LOWER_Y+.55,z+.38,6.35,.55,.19,0x41525e,-2);
  for(let j=0;j<11;j++){
   let xx=x-2.75+j*.55,c=[0xd9a174,0x92cbcc,0xab7c87,0xd2cabe][j%4];
   stationB(xx,LOWER_Y+1.05,z+.31,.34,.65,.08,c,-4);
   stationB(xx,LOWER_Y+1.89,z+.31,.25,.50,.08,c,-4);
  }
  for(let j of [-1,0,1])stationB(x+j*3.05,LOWER_Y+1.42,z+.43,.06,1.9,.07,SFRAME,-2);
  stationB(x,LOWER_Y+2.40,z+.42,6.40,.075,.07,accent,-7);
  stationLabel(x,LOWER_Y+2.82,z+.36,3.15,.78,side<0?12:13);
  levelObstacle(-1,x,z,6.8,.60);
  interactable('調べる',side<0?'記憶書房':'雨路珈琲',V(x,LOWER_Y+.8,z+.8),[side<0?'深夜の鉄道旅を記録した本が並ぶ。':'地下街の珈琲スタンド。雨音と焙煎の香りを楽しめる。'],{stationLevel:-1});
 }
 for(let k=0;k<8;k++){
  let x=(k-3.5)*.65,z=-62.6;
  stationB(x,LOWER_Y+.94,z,.62,1.82,.72,0x7e969f,-2);
  for(let q=0;q<3;q++){stationB(x,LOWER_Y+.38+.55*q,z-.38,.57,.49,.032,0x526976,-4);stationB(x+.16,LOWER_Y+.38+.55*q,z-.41,.09,.045,.045,SCYAN,-7)}
  levelObstacle(-1,x,z,.62,.72);
 }
 stationLabel(0,LOWER_Y+2.37,-63.02,2.6,.68,14);
 interactable('調べる','コインロッカー',V(0,LOWER_Y+.8,-63.25),['駅利用者向けの荷物ロッカー。'],{stationLevel:-1});
 for(let x of [-20,-12,-4,4,12,20]){
  stationB(x,LOWER_Y+3.37,-66.5,.16,.24,8.3,0x40596a,-2);
  stationB(x,LOWER_Y+3.21,-66.5,.085,.06,7.6,0x8fe0e3,-7);
 }
 for(let x of [-10,-5,0,5,10]){
  stationB(x,LOWER_Y+1.25,-79.2,3.7,2.5,.55,0x455c6a,-3);
  stationB(x,LOWER_Y+1.12,-78.85,3.25,.9,.12,0x182c3c,-4);
  for(let k=0;k<8;k++)stationB(x-1.35+k*.36,LOWER_Y+1.12,-78.77,.21,.48,.10,[0xe0ab74,0x8bd6d3,0x936f83][(k+Math.abs(x))%3],-4);
  levelObstacle(-1,x,-79.2,3.7,.8)
 }
 stationLabel(0,LOWER_Y+2.75,-70.75,4.8,1.15,5);
 stationLabel(0,LOWER_Y+2.75,-78.79,4.2,1.10,11);
 interactable('調べる','地下商店街',V(0,LOWER_Y+.8,-77.5),['地下通路は東西の昇降機とつながる。商店街とギャラリーを自由に歩けます。'],{stationLevel:-1});
 basementBatch.send();batch=old;
}
function enterLift(o){
 if(liftBusy>0)return;
 if(o.lift.to===2&&!stationTicket){showStationPrompt('入場券を発行して改札を通ってください');return;}
 clear();liftBusy=.65;$('liftFade').classList.add('show');$('liftFade').textContent='昇降機 '+(o.lift.to===-1?'B1F':o.lift.to+'F');
 const to=o.lift.to;
 setTimeout(()=>{
  stationFloor=to;grandStair=false;player.x=o.lift.x;player.z=o.lift.z;player.ground=groundAt(player.x,player.z);player.angle=yaw=o.lift.x<0?PI/2:-PI/2;pitch=-.09;player.walk=player.run=0;resetGait();mapFloor=to;
 },270);
 setTimeout(()=>{$('liftFade').classList.remove('show');liftBusy=0},690);
}
function resetStationFloor(){stationFloor=1;grandStair=false;mapFloor=1;liftBusy=0;$('liftFade').classList.remove('show')}
function drawFloorPlan(g,cx,cy,s,f,labels=false){
 if(f===1){
  stationMap(g,cx,cy,s);
  // Actual hall, paid concourse and ticket area.
  g.fillStyle='#536b78';g.fillRect(cx-25*s,cy-70*s,50*s,12*s);
  g.fillStyle='#376175';g.fillRect(cx-25*s,cy-78.8*s,50*s,6.4*s);
  for(let x of gateCenters){g.fillStyle=stationTicket?'#73f0b5':'#e3b479';g.fillRect(cx+(x-.60)*s,cy+GATE_Z*s-1,1.2*s,2)}
  for(let x of stationPlatforms){g.fillStyle='#768c98';let w=widthOfPlatform(x);g.fillRect(cx+(x-w/2)*s,cy-148*s,w*s,69.2*s)}
  for(let q of stairs){g.fillStyle='#f4c16f';g.fillRect(cx+q.start*s,cy+(q.z-q.half)*s,(q.end-q.start)*s,q.half*2*s)}
  if(labels){g.fillStyle='#e7f6f7';g.font='bold 10px sans-serif';g.textAlign='center';for(let i=0;i<stationTracks.length;i++)g.fillText(String(i+1),cx+stationTracks[i]*s,cy-141*s);}
 }else{
  let areas=f===2?upperAreas:lowerAreas;
  // The ground-floor outline gives a fixed spatial reference, not phantom walkable space.
  g.strokeStyle='#344b56';g.setLineDash([3,4]);g.strokeRect(cx-25.4*s,cy-148*s,50.8*s,90*s);g.setLineDash([]);
  for(let a of areas){g.fillStyle=f===2?'#3d7f8b':'#636a84';g.fillRect(cx+a.x0*s,cy+a.z0*s,(a.x1-a.x0)*s,(a.z1-a.z0)*s)}
  if(f===2){g.fillStyle='#e9b96b';g.fillRect(cx+stairDef.highX*s,cy+(stairDef.z-stairDef.w/2)*s,(stairDef.lowX-stairDef.highX)*s,stairDef.w*s)}
 }
 for(let o of stationPOI)if(o.f===f){let x=cx+o.x*s,y=cy+o.z*s;let r=labels?6:2.2;g.fillStyle='#142a36';g.fillRect(x-r,y-r,r*2,r*2);g.strokeStyle='#aff7e6';g.strokeRect(x-r,y-r,r*2,r*2);if(labels){g.font='bold 9px sans-serif';g.textAlign='center';g.fillStyle='#e7fbf9';g.fillText(o.icon,x,y+3);}}
}
function fullStationMap(){
 if(!$('stationMapDialog').open)return;
 const cv=$('stationPlan'),g=cv.getContext('2d'),w=cv.width,h=cv.height;g.clearRect(0,0,w,h);g.fillStyle='#0c1923';g.fillRect(0,0,w,h);
 let z0=mapFloor===-1?-82:mapFloor===2?-122:-150,z1=mapFloor===-1?-60:mapFloor===2?-73:-56,s=Math.min((w-38)/54,(h-38)/(z1-z0)),cx=w/2,cy=h/2-(z0+z1)/2*s;
 drawFloorPlan(g,cx,cy,s,mapFloor,true);
 if(mapFloor===stationFloor||grandStair&&mapFloor===2){let x=cx+player.x*s,y=cy+player.z*s;g.save();g.translate(x,y);g.rotate(player.angle);g.fillStyle='#88fff3';g.strokeStyle='#071722';g.lineWidth=2;g.beginPath();g.moveTo(0,-9);g.lineTo(6,6);g.lineTo(0,3);g.lineTo(-6,6);g.closePath();g.stroke();g.fill();g.restore()}
 g.fillStyle='#9eafb7';g.font='11px sans-serif';g.textAlign='left';g.fillText('N ↑',10,15);g.textAlign='right';g.fillText(mapFloor===-1?'B1F':mapFloor+'F',w-10,15);
 const desc=mapFloor===1?'券売所・改札・1–6番線':mapFloor===2?'改札内・展望連絡デッキ':'改札外・東西地下通路／商店街';
 $('floorDescription').textContent=desc;
 $('floorLegend').replaceChildren(...stationPOI.filter(o=>o.f===mapFloor).map(o=>{let el=document.createElement('span');el.textContent=o.icon+' '+o.name;return el;}));
 for(let el of document.querySelectorAll('[data-floor]'))el.setAttribute('aria-pressed',String(Number(el.dataset.floor)===mapFloor));
}
function initStationMap(){
 $('stationMapOpen').onclick=()=>{clear();mapFloor=stationFloor;$('stationMapDialog').showModal();fullStationMap()};
 $('closeStationMap').onclick=()=>$('stationMapDialog').close();
 for(let el of document.querySelectorAll('[data-floor]'))el.onclick=()=>{mapFloor=Number(el.dataset.floor);fullStationMap()};
 $('stationMapHere').onclick=()=>{mapFloor=stationFloor;fullStationMap()};
}
