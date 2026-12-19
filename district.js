'use strict';
// Independent district design: connected street skeleton, differing building typologies,
// local palette and street-level activity. No third-party code or assets.
const districtLots=[];
function dBox(x,y,z,w,h,d,c,m=0){box(V(x,y,z),w,h,d,c,0,0,m)}
function dLot(x,z,w,d,h,c,accent,kind){
 districtLots.push({x,z,w,d});rectCollider(x,z,w,d,h);
 dBox(x,h/2,z,w,h,d,c,-3);
 let upper=kind==='tower'?3.5:2.7;
 for(let side of [-1,1]){
  panel(V(x,h*.5+.8,z+side*(d*.5+.035)),V(side*w*.48),V(0,h*.49-.8),0xffffff,-6);
  panel(V(x+side*(w*.5+.035),h*.5+.8,z),V(0,0,-side*d*.48),V(0,h*.49-.8),0xffffff,-6);
  for(let j=upper;j<h;j+=upper){
   dBox(x,j,z+side*(d*.5+.08),w+.2,.11,.32,0x46535a,-2);
   if(kind==='market')dBox(x+side*w*.5,j,z,.32,.12,d+.3,0x68514a,-2);
  }
 }
 if(kind==='tower'){
  dBox(x,h+2.4,z,w*.67,4.8,d*.72,0x283b47,-3);
  for(let s of [-1,1]){
   dBox(x+s*w*.43,h*.5,z+d*.51,.19,h,.16,accent,-7);
   dBox(x+s*w*.33,2.4,z,d*.035,4.8,d+1,0x344b5b,-2);
  }
  dBox(x,h+4.9,z,w*.52,.17,d*.55,accent,-7);dBox(x,h+6.9,z,.15,4,.15,0x8ba4ae,-2);
 }else{
  dBox(x,h+.23,z,w+.5,.46,d+.5,0x4c4142,-3);
  dBox(x,h+.85,z,w*.64,1.0,d*.57,0x544649,-3);
  dBox(x,2.75,z+d*.5+.52,w+.3,.12,1.25,0x473a40,-2);
  dBox(x,2.65,z+d*.5+1.10,w+.3,.07,.07,accent,-7);
  for(let j=0;j<3;j++){let xx=x-w*.3+j*w*.3;dBox(xx,1.35,z+d*.5+.035,w*.26,1.95,.07,0x59483e,-4);dBox(xx,1.78,z+d*.5+.08,w*.19,.9,.05,0xeeba88,-7);}
 }
}
function districtSign(x,y,z,w,h,t,c){
 sign((u,v,q)=>V(x+u,y+v,z+q),0,0,0,0,w,h,t,c);
}
function districtLamp(x,z,c){
 cyl(V(x,1.9,z),.09,3.8,0x394953,10);rectCollider(x,z,.25,.25,3.8);
 dBox(x,3.82,z,.82,.12,.45,0x65747b,-2);dBox(x,3.72,z,.67,.07,.32,c,-7);
}
function buildDistricts(){
 // A readable junction from the initial avenue: hanging directional boards
 // and a pedestrian-scale canopy, without narrowing the through route.
 for(let side of [-1,1]){
  dBox(side*7.32,6.4,2,.3,12.8,.42,0x314853,-2);rectCollider(side*7.32,2,.3,.42,12.8);
  dBox(side*4.65,5.4,2,5.3,.16,.5,0x425663,-2);
  districtSign(side*4.65,4.73,2.3,4.8,1.15,side<0?2:12,side<0?V(1.4,.91,.68):V(.70,1.25,1.35));
  dBox(side*4.65,4.05,2.3,4.8,.07,.12,side<0?amber:teal,-7);
  // Low, irregular utilities between tall building volumes.
  for(let k=0;k<4;k++){
   let z=17-k*10,x=side*17.55;
   dBox(x,3.75,z,1.35,.21,2.2,0x495c66,-2);
   dBox(x-side*.63,4.04,z,.09,.55,2.2,0x586872,-2);
   dBox(x,4.9,z+.8,.38,2.1,.37,0x67747b,-2);
  }
 }
 for(let i=0;i<10;i++)dBox(-4.5+i, .016, 3.6,.65,.025,2.0,0xbfb6a4);

 // Cross-street: neither the old service blocks nor curbs close it off.
 for(let side of [-1,1]){
  dBox(side*28,.025,1,41,.05,7.1,0x323d45,-5);
  for(let z of [-2.65,4.65])dBox(side*30,.065,z,36,.13,.25,0x7a8483,-3);
  for(let x=9;x<47;x+=3.5)dBox(side*x,.055,1,.95,.015,.085,0xdcb681);
  for(let x of [18,29,44])districtLamp(side*x,5.1,side<0?amber:teal);
 }
 // Beyond the playable boundary: a layered skyline, façades supported
 // by podiums, bridges and warm/cool windows. No inaccessible landmarks.
 for(let side of [-1,1])for(let j=0;j<8;j++){
  let x=side*(55+(j%2)*5),z=-53+j*13.2,h=side<0?18+(j*11%23):25+(j*13%38),w=8+(j%3),d=10+(j%2);
  dBox(x,h/2,z,w,h,d,side<0?0x3c3e49:0x283d4e,-3);
  panel(V(x-side*(w/2+.04),h*.5,z),V(0,0,side*d*.47),V(0,h*.48),0xffffff,-6);
  for(let i=0;i<4;i++)dBox(x-side*w*.5,3.2+i*3.2,z,.35,.12,d+.1,0x41505b,-2);
  dBox(x,h+.5,z,w*.62,1.0,d*.6,0x3f4b54,-3);
  if(j%2)dBox(x-side*(w/2+.14),h*.58,z+d*.40,.10,h*.68,.14,side<0?0xf8ab75:0x49b8d6,-7);
 }
 // Old-market district: narrow setback, amber lanterns and separate service lane.
 const warm=0xff884f;
 for(let z of [-48,-34,-20,14,29]){
  dLot(-40,z,12,10,7+(z===-20?4:0),0x51474b,warm,'market');
  if(z!==14)dLot(-31.5,z-1,5,9,14+(z===-34?7:0),0x45434b,amber,'market');
  districtSign(-40,4.35,z+5.61,7.4,1.28,(z===14?2:0),V(1.24,.89,.68));
 }
 for(let z=-13;z<=-5;z+=2.8){
  for(let x of [-37,-43]){
   dBox(x,2.7,z,.085,5.4,.085,0x654c4c,-2);rectCollider(x,z,.085,.085,5.4);
   cyl(V(x,3.25,z),.32,.63,0xff8755,16);dBox(x,3.25,z,.58,.42,.58,0xffa35b,-7);
   dBox(x,2.89,z,.47,.06,.47,0x512f31);dBox(x,3.61,z,.47,.06,.47,0x512f31);
  }
  line3(V(-44,4.5,z),V(-36,4.7,z),.05,0x765751);
 }
 // Open-air market stalls beside the cross street, open span between them.
 for(let x of [-44,-36]){
  for(let z of [8,-5,-10]){
   dBox(x,.47,z,3.6,.94,1.25,0x675048,-3);rectCollider(x,z,3.6,1.25,1.1);
   dBox(x,2.25,z,4.0,.14,1.8,0x733d40,-2);
   for(let j of [-1,1])dBox(x+j*1.75,1.3,z,.07,2.0,.07,0x948076,-2);
   for(let j=0;j<6;j++)dBox(x-1.4+j*.48,1.13,z,.31,.36,.42,j%2?0xe9aa65:0x809e95,-4);
   dBox(x,2.15,z+.85,3.8,.07,.08,amber,-7);
   districtSign(x,2.51,z+.95,2.9,.56,0,V(1.2,.88,.65));
  }
 }
 districtSign(-40,4.3,4.9,8,1.45,2);
 for(let x of [-44.3,-35.7]){dBox(x,2.65,4.9,.2,5.3,.22,0x735655,-2);rectCollider(x,4.9,.2,.22,5.3);}
 interactable('調べる','宵灯市場',V(-39,1,4.1),['古い街区から移築された屋台。夜の営業は雨が止むまで続く。','灯りの色は店ごとに受け継がれている。']);
 // High-tech plaza: towers framing an open civic space and suspended light sculpture.
 for(let [x,z,w,d,h] of [[39,-35,14,15,35],[34,-48,8,9,49],[43,-49,8,10,26],[40,19,13,12,42],[32,31,7,11,30],[43,33,9,8,53]]){
  dLot(x,z,w,d,h,0x2c424f,teal,'tower');districtSign(x,5.5,z+d*.5+.55,min(7,w*.7),1.55,12,V(.77,1.25,1.3));
 }
 dBox(38,.045,-10,16,.09,19,0x596975,-5);
 dBox(38,.35,-10,3.4,.7,3.4,0x425866,-2);rectCollider(38,-10,3.4,3.4,.72);
 cyl(V(38,1.6,-10),.54,2.5,0x566a77,22);
 for(let i=0;i<48;i++){
  let a=i*TAU/48,b=(i+1)*TAU/48;
  line3(V(38+3.1*cos(a),4.8+1.0*sin(a),-10+3.1*sin(a)),V(38+3.1*cos(b),4.8+1.0*sin(b),-10+3.1*sin(b)),.12,teal);
  line3(V(38+2.3*cos(a),5.5-.6*sin(a),-10+2.3*sin(a)),V(38+2.3*cos(b),5.5-.6*sin(b),-10+2.3*sin(b)),.07,0x8a9cfd);
 }
 for(let x of [31,45])for(let z of [-18,-3])districtLamp(x,z,0x90e9ff);
 for(let i=0;i<5;i++){let a=i*TAU/5;dBox(38+5.3*cos(a),.28,-10+5.3*sin(a),1.25,.56,1.0,0x455868,-2);}
 districtSign(38,6.8,-20,9.0,1.5,14);
 interactable('調べる','水脈広場の光環',V(38,1,-7.9),['水の循環を可視化した光の彫刻。地下の浄水設備は今夜も稼働している。','光環は地域の公共設備の稼働状況を示す。']);
 // Bench-side local resident, reachable from the cross street.
 const npc={p:V(32,0,-3),angle:1.2,coat:0x426d83,hair:0x323348,npc:true};people.push(npc);
 interactable('話す','イオ / 水脈局の職員',npc.p,['「下の古い街区まで歩いた？ ここから見ると灯りが全然違うんだ。」'],{person:npc});
}
