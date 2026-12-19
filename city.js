'use strict';
const colliders=[],shops=[],people=[],landmarks=[],doors=[];
const night=0x101c28,steel=0x344955,teal=0x65f9ea,pink=0xf45086,amber=0xffc37b;
const shopSpecs=[
 ['月乃珈琲','MOON COFFEE',0xffbd76,'caf',-1,12],
 ['雨路修理店','REPAIR / 07',0x5de6e2,'repair',1,12],
 ['深夜食堂','MIDNIGHT KITCHEN',0xfc7352,'food',-1,-8],
 ['記憶書店','MEMORY ARCHIVE',0xa4a0ff,'books',1,-8],
 ['夜光雑貨','AFTERGLOW',0x8cf3c6,'mart',-1,-28],
 ['雨音診療所','RAIN CLINIC',0x9ecbfa,'clinic',1,-28]
];
const texts={
 caf:['「いらっしゃい。雨の日は豆を一段深く煎るんだ。」','「あの高架下の灯り、今も旧市街の電気を使ってる。便利な街だろ、古いものを捨てられないんだ。」'],
 repair:['「義手の調整？ 今日は散歩か。お代はいいから見ていきな。」','「最新の部品がなくても、古い機械は案外ちゃんと直る。人間もそうだといいんだけどな。」'],
 food:['「今夜は合成ネギのスープ。香りだけは本物に近いよ。」','「ここの換気扇は六十年前のやつ。雨音と混ざると、昔の街の音になる。」'],
 books:['「記憶の記録を売ってる。空の色、海の匂い、誰かが残したどうでもいい一日。」','「雨の匂いは録音できないからね。あなたの散歩は、あなたのものだよ。」'],
 mart:['「この区画の夜は長いね。発光傘ならそこにあるよ。」','「自動配送機が来ない日は、近所同士で荷物を運ぶ。案外昔と変わらない。」'],
 clinic:['「メンテナンスは翌朝から。今は温かいお茶なら出せる。」','「センサーを交換しても、好きな雨音までは変わらない。それって面白いよね。」']
};
const names=['アキ / 珈琲店主','レン / 技師','ミナ / 食堂の店主','ユイ / 記憶の司書','トウマ / 雑貨店主','サラ / 夜勤医'];
function material(c,s){return mul(rgb(c),s)}
function rectCollider(x,z,w,d,h=4){colliders.push({x,z,w,d,h})}
function localCollider(s,x,z,w,d,h=4){const p=s.at(x,0,z);rectCollider(p[0],p[2],d,w,h)}
function solid(x,y,z,w,h,d,c,a=0,m=null){
 box(V(x,y,z),w,h,d,c,a,0,m);rectCollider(x,z,a?d:w,a?w:d,y+h/2)
}
function cyl(p,r,h,c,n=10,a=0){
 const at=(k,y)=>add(p,rotate(V(r*cos(k*TAU/n),y,r*sin(k*TAU/n)),a));
 for(let j=0;j<n;j++){quad(at(j,h/2),at(j+1,h/2),at(j+1,-h/2),at(j,-h/2),material(c,.76+.26*cos(j*TAU/n+.6)));quad(add(p,V(0,h/2)),at(j,h/2),at(j+1,h/2),add(p,V(0,h/2)),c)}
}
function line3(a,b,w,c){
 const d=sub(b,a),p=mix(a,b,.5),r=norm(V(-d[2],0,d[0]));
 panel(p,mul(d,.5),mul(r,w),c);panel(p,mul(d,.5),V(0,w),c)
}
function makeAtlas(){
 const c=document.createElement('canvas');c.width=2048;c.height=2560;const g=c.getContext('2d');
 const tile=(i,fn)=>{g.save();g.translate(i%4*512,floor(i/4)*512);g.beginPath();g.rect(0,0,512,512);g.clip();fn();g.restore()};
 const fill=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h)};
 const label=(str,y,size,col)=>{g.textAlign='center';g.textBaseline='middle';g.fillStyle=col;g.font='700 '+size+'px sans-serif';g.fillText(str,256,y,475)};
 for(let i=0;i<6;i++)tile(i,()=>{
  const s=shopSpecs[i],c='#'+s[2].toString(16).padStart(6,'0');
  fill(0,0,512,512,'#151d27');fill(10,10,492,492,c);fill(17,17,478,478,'#16202b');
  g.shadowBlur=18;g.shadowColor=c;label(s[0],215,111,c);label(s[1],354,34,c);g.shadowBlur=0;
  for(let j=0;j<512;j+=9)fill(0,j,512,1,'#0d1b2080')
 });
 for(let i=6;i<=10;i++)tile(i,()=>{
  fill(0,0,512,512,['#222e38','#34313b','#1d2d31','#363e48','#382a32'][i-6]);
  const r=(()=>{let seed=37+i;return()=>((seed=seed*16807%2147483647)/2147483647)})();
  for(let y=0;y<7;y++)for(let x=0;x<6;x++){
   let xx=8+x*84,yy=6+y*73;fill(xx,yy,76,62,'#111b24');let on=r()>.68;
   const gr=g.createLinearGradient(0,yy,0,yy+62);gr.addColorStop(0,on?(r()>.5?'#fbd8a3':'#78b6bc'):'#314858');gr.addColorStop(1,on?'#535352':'#101b27');fill(xx+3,yy+3,70,56,gr);
   if(on)for(let j=0;j<4;j++)fill(xx+4+j*17,yy+42-r()*10,7,15+r()*9,'#222b30');
   fill(xx+37,yy,3,60,'#182633');fill(xx,yy+61,76,2,'#5a6a71')
  }
 });
 const ads=[['宵','Y O I  /  RADIO','#fc86b5'],['電脳通信','SYNTH / CONNECT','#7ae8ee'],['雨の記録','LAST RAIN','#f8bd70'],['高架鉄道','NIGHT TRANSIT','#acf9f1'],['OPEN','入店できます','#92f3af']];
 for(let j=0;j<5;j++)tile(11+j,()=>{let [a,b,c]=ads[j];fill(0,0,512,512,'#18202a');g.shadowColor=c;g.shadowBlur=21;label(a,215,a.length===1?220:115,c);label(b,390,38,c);g.shadowBlur=0;fill(10,14,492,2,c);fill(10,494,492,2,c)});
 for(let i=0;i<3;i++)tile(16+i,()=>paintFace(g,i));
 tile(19,()=>{fill(0,0,512,512,'#132b3c');fill(8,8,496,496,'#b6f4ff');fill(13,13,486,486,'#182b3c');g.shadowColor='#64ddec';g.shadowBlur=4;label('雨街中央駅',194,84,'#b9fcff');label('RAIN CENTRAL',308,48,'#b9fcff');label('RAIL TERMINAL',407,28,'#f4ce92');g.shadowBlur=0;});
 upload(c);
 document.body.dataset.faceArt="ready"; // hand-painted albedo, no portrait overlay
}
function sign(at,a,x,y,z,w,h,t,c=0xffffff){
 box(at(x,y,z-.055),w+.13,h+.12,.12,0x111e2b,a);panel(at(x,y,z+.018),rotate(V(w*.5),a),V(0,h*.5),c,2,t)
}
function interactable(kind,name,p,lines,extra={}){
 let o={kind,name,p,lines,id:landmarks.length,...extra};landmarks.push(o);return o
}
function table(s,x,z,w=1.25,d=.8){
 const p=s.at(x,.73,z);box(p,w,.10,d,0x81583f,s.a);box(s.at(x,.38,z),.12,.73,.12,steel,s.a);localCollider(s,x,z,w,d,.8)
}
function seat(s,x,z,c=0x5b3e38){
 box(s.at(x,.42,z),.49,.12,.51,c,s.a,0,-4);box(s.at(x,.19,z),.08,.38,.08,steel,s.a);
 box(s.at(x,.70,z-.21),.49,.43,.10,c,s.a,0,-4);localCollider(s,x,z,.51,.53,.88)
}
function shelf(s,x,z,w,h,c=0x453e39){
 const a=s.a;
 box(s.at(x,h/2,z),w,h,.14,c,a);for(let y=.22;y<h;y+=.50){box(s.at(x,y,z+.19),w,.075,.39,c,a);
 for(let j=0;j<floor(w/.22);j++){
  let col=pick([0xb08962,0x567a85,0xaf8273,0xc1b49a,0x637e64]);
  box(s.at(x-w*.5+.14+j*.22,y+.18,z+.20),.155,rnd(.23,.34),.26,col,a)
 }}
 localCollider(s,x,z,w,.55,h)
}
function plant(p,s=.8){
 cyl(add(p,V(0,.23*s)),.25*s,.46*s,0x765a47,8);rectCollider(p[0],p[2],.48*s,.48*s,.50*s);
 for(let j=0;j<7;j++){let a=j*TAU/7,tip=add(p,V(.34*cos(a)*s,(.7+.15*sin(j))*s,.34*sin(a)*s));line3(add(p,V(0,.35*s)),tip,.035,0x43744d);
 panel(tip,V(.16*s),V(0,.12*s),j%2?0x6b9c58:0x477d51)}
}
function buildShop(spec,i){
 const [name,en,color,type,side,z]=spec,a=side===-1?-PI/2:PI/2,x=side*7.7;
 const at=(u,y,v)=>add(V(x,0,z),rotate(V(u,y,v),a)),s={name,type,side,z,x,a,at,color,loX:min(x,x+side*8.5),hiX:max(x,x+side*8.5)};
 shops.push(s);
 const piece=(u,y,v,w,h,d,c,m=null)=>box(at(u,y,v),w,h,d,c,a,0,m);
 const wall=(u,y,v,w,h,d,c)=>{piece(u,y,v,w,h,d,c);localCollider(s,u,v,w,d,y+h/2)};
 // Full, continuous room: three sides, floor, ceiling, front windows around a sliding opening.
 piece(0,.045,-4.25,12.9,.09,8.5,0x7a5d48,-9);piece(0,3.56,-4.25,13.0,.24,8.5,0x34434a,-3);
 wall(0,1.74,-8.48,13,3.48,.19,0x424b4e);for(let d of [-1,1])wall(d*6.49,1.74,-4.25,.21,3.48,8.52,0x35434b);
 for(let d of [-1,1]){
  wall(d*4, .36,0,5.3,.72,.24,0x34434c);wall(d*4,3.10,0,5.3,.9,.24,0x34434c);
  // Waist-high sill and thin window frames keep the interior visible.
  localCollider(s,d*3.93,0,5.19,.24,3.5);
  for(let j=0;j<=3;j++)piece(d*(1.28+j*1.72),1.78,.015,.135,2.51,.18,steel);
  piece(d*3.99,1.96,.04,5.25,.08,.16,steel);
 }
 for(let d of [-1,1])piece(d*1.3,1.45,.045,.12,2.9,.19,color);
 piece(0,3.02,.04,2.68,.22,.25,steel);piece(0,3.68,.06,13.2,.34,.39,0x1e2931);
 sign(at,a,0,4.28,.15,8.9,1.18,i);sign(at,a,0,2.86,.155,1.43,.36,15);
 piece(0,3.08,1.18,12.9,.13,2.3,0x25333a);piece(0,3.04,2.22,12.9,.07,.11,color);
 doors.push({s,open:0,p:at(0,0,0),a});
 // Tall occupied building over the shop.
 let h=pick([16,21,29,37]);
 piece(0,4.85+h/2,-4.27,13.1,h,8.65,0x384450,-3);
 // Interior-mapped side and rear windows as well as the avenue façade.
 panel(at(0,4.85+h*.5,-8.61),rotate(V(-6.4),a),V(0,h*.49),0xffffff,-6);
 for(let side of [-1,1])panel(at(side*6.56,4.85+h*.5,-4.27),rotate(V(0,0,side*4.18),a),V(0,h*.49),0xffffff,-6);
 
 for(let k=0;k<Math.ceil(h/14);k++){
  const n=Math.ceil(h/14),step=h/n;
  panel(at(0,4.85+step*(k+.5),.085),rotate(V(6.4),a),V(0,step*.49),0xffffff,-6,0)
 }
 for(let j=0;j<floor(h/3.3);j++)piece(0,5.0+j*3.3,.18,13.2,.13,.39,steel);
 piece(0,5+h,-4.25,10.5,.45,6.5,0x2c3843);
 for(let j=0;j<3;j++){piece(-3.6+j*3.4,5.8+h,-4.5,1.9,1.2,2.5,0x46535a);piece(-3.6+j*3.4,6.4+h,-4.4,1.6,.07,2.1,steel)}
 sign(at,a,5.85,10,.76,1.38,7.9,11+i%4);piece(5.85,14,.72,1.45,.07,.1,color);
 // Projecting duplex signs face both directions along the pedestrian avenue.
 const sx=x-side*1.22,sz=z+3.85;
 box(V(sx,5.82,sz),2.2,3.85,.22,0x172332);
 for(let d of [-1,1]){
   panel(V(sx,5.82,sz+d*.122),V(d*1.04),V(0,1.84),V(1.35,1.35,1.35),2,i);
   for(let t of [-1,1])box(V(sx+t*1.06,5.82,sz+d*.15),.045,3.74,.045,color);
   box(V(sx,7.7,sz+d*.15),2.17,.055,.06,color);
 }
 box(V(x-side*.6,7.85,sz),1.35,.1,.17,steel);
 // External climate control, conduits and maintenance balcony.
 for(let k=0;k<3;k++){piece(-4.6+k*2.2,7.1,.62,1.53,.81,.83,0x56656a);piece(-4.6+k*2.2,7.1,1.05,1.2,.55,.06,night);for(let q=0;q<5;q++)piece(-4.6+k*2.2,6.88+q*.11,1.09,1.09,.035,.055,steel);}
 piece(-6.07,9,.56,.09,10.2,.11,0xb6784e);
 
 // Floor seams, recessed ceiling lights, power conduit.
 for(let j=1;j<9;j++)piece(0,.101,-j*.87,12.7,.012,.022,0x352e2e);
 for(let u of [-4,-.5,3.5]){piece(u,3.37,-4.3,1.1,.09,4.6,0x69727b);piece(u,3.31,-4.3,.66,.065,3.7,color)}
 // Different furnishings and observations.
 if(type==='caf'||type==='food'){
  wall(-3.6,.57,-6.35,4.8,1.14,.83,0x624438);piece(-3.6,1.18,-6.35,5.1,.14,.91,0xc4a177);
  shelf(s,-2.9,-8.12,5.65,2.63);
  for(let u of [1.5,4.35]){table(s,u,-4.3,1.4,1);seat(s,u,-3.43);seat(s,u,-5.14)}
  for(let j=0;j<4;j++){cyl(at(-5.1+j*.76,1.3,-6.36),.11,.18,0xe2c8aa);piece(-5.1+j*.76,1.34,-6.19,.13,.05,.05,steel)}
  plant(at(5.38,0,-.9),1.1);
  if(type==='food')for(let j=0;j<6;j++)piece(-5.4+j*.96,2.59,-6.8,.84,.5,.13,0xcf8361);
 }else if(type==='repair'||type==='clinic'){
  wall(-3.65,.48,-5.95,4.6,.96,.83,0x49565b);piece(-3.65,1.01,-5.95,4.78,.12,.95,0x9da9ac);shelf(s,-3.1,-8.12,5.9,2.5);
  piece(-3.1,1.40,-5.99,.97,.65,.12,0x142834);piece(-3.1,1.41,-5.91,.82,.51,.033,teal);
  if(type==='clinic'){wall(3.6,.55,-5.2,1.2,1.1,2.8,0x91a7ae);piece(3.6,1.15,-5.2,1.27,.17,2.85,0xc0d0d5);piece(3.6,1.27,-6.15,1.05,.12,.53,0xe2dfd3)}
  else{table(s,3.6,-5.2,2.2,1.0);for(let j=0;j<5;j++)piece(2.8+j*.36,.88,-5.2,.23,.21,.27,pick([steel,teal,amber]))}
 }else{
  shelf(s,-3.1,-8.1,5.9,2.78);shelf(s,3.2,-8.1,5.9,2.78);wall(-4.7,.51,-3.4,2.2,1.02,1.4,0x654c40);
  piece(-4.7,1.09,-3.4,2.35,.14,1.47,0xbd9166);table(s,3.4,-4.25,1.7,1.2);
  for(let j=0;j<6;j++){piece(2.8+j*.2,.84,-4.2,.16,.13,.35,pick([0xc6b499,0x8d6465,0x647d83]))}
 }
 const npc=at(type==='books'||type==='mart'?-3.3:-1.1,0,-5.25);
 people.push({p:npc,angle:a+PI,coat:[0x71523c,0x345968,0x85483e,0x57517f,0x547e65,0x9cabb5][i],hair:0x342724,npc:true});
 interactable('話す',names[i],npc,texts[type],{person:people.at(-1)});
 interactable('調べる',name+'の端末',at(5.4,.95,-2.4),[
 ['最後の一杯は午前04:10。窓の外が少しだけ白くなった。','修理受付：旧式の機械も歓迎。部品は近所の工場で再生。','本日の献立：合成野菜、菌糸麺、月の茶。','記録番号 L-221：雨が止むまで、ここで待つ。','入荷：光る傘、携帯浄水器、旧型ラジオ。','夜間診療：身体拡張の点検と休憩。'][i]
 ],{sign:true});
 piece(5.4,1.1,-2.4,.5,.75,.18,0x344a51);piece(5.4,1.34,-2.28,.39,.32,.03,color);
}
function buildCity(){
 makeAtlas();batch=pavement;zone=-1;panel(V(),V(230),V(0,0,-230),night,3);pavement.send();batch=fixed;
 for(let s of [-1,1]){
  box(V(s*6.8,.075,-9),2.25,.15,100,0x5f6a70,0,0,-5);
  for(let z=-57;z<40;z+=2.5){
   panel(V(s*6.8,.156,z),V(1.1),V(0,0,.012),0x242f35);
   box(V(s*5.7,.096,z),.14,.19,2.45,0x8e8170);
  }
  for(let z=-48;z<39;z+=7.5)panel(V(s*.14,.014,z),V(.045),V(0,0,2.3),0xc4a36a);
  for(let z=-46;z<40;z+=15){
   const p=V(s*5.74,0,z);cyl(add(p,V(0,2.4)),.095,4.8,steel,8);rectCollider(p[0],p[2],.23,.23,4.8);
   box(add(p,V(-s*.56,4.84)),1.22,.12,.17,steel);box(add(p,V(-s*1.05,4.76)),.48,.08,.36,0xbbfaff,0,0,-7);
   for(let j=0;j<4;j++)box(add(p,V(0,.15+j*.12)),.24,.06,.24,0x6a6f6b);
  }
 }
 shopSpecs.forEach(buildShop);
 // Back lanes on each side with passages between the individual buildings.
 for(let s of [-1,1]){
  for(let z=-47;z<=32;z+=16){if(z===1)continue;let h=rnd(18,47);solid(s*23,h/2,z,8,h,13,0x273440);panel(V(s*18.94,h/2,z),V(0,0,6.35),V(0,h*.49),0xffffff,-6,0);
   for(let j=0;j<4;j++)box(V(s*18.72,4+j*3,z),.51,.13,12.4,0x49545a)
  }
  for(let z of [2,-18,-38,23]){box(V(s*11,.038,z),7.6,.075,2.8,0x505960,0,0,-5);for(let j=0;j<2;j++)solid(s*(9+j*4),.48,z+2.1,1.4,.96,.82,0x4d4541)}
 }
 // Terminus gate, covered lantern plaza and memorial.
 for(let i=-4;i<=4;i++)box(V(i*1.25,.026,-44),.78,.052,3.1,0xb8b3a8);
 box(V(0,.05,-50),15,.1,10,0x58666b,0,0,-5);
 for(let s of [-1,1]){
  solid(s*5.9,4.2,-43,.6,8.4,.85,0x33434d);
  for(let j=0;j<3;j++)box(V(s*5.9,6.4+j*.6,-43),.75,.1,.96,amber)
 }
 box(V(0,8.03,-43),14,.58,1.9,0x384650);box(V(0,8.51,-43),15,.22,2.3,0x6a4c45);
 sign((x,y,z)=>V(x,y,-43+z),0,0,7.64,1.04,5.2,1.04,14);
 solid(0,.36,-51,3.2,.72,1.8,0x494548);cyl(V(0,1.24,-51),.42,1.1,0x806c5a);
 for(let k=0;k<7;k++){let a=k*TAU/7;line3(V(0,1.6,-51),V(1.2*cos(a),3.3+sin(k)*.3,-51+sin(a)),.09,0x75604e);panel(V(1.1*cos(a),3.3+sin(k)*.3,-51+sin(a)),V(.26),V(0,.18),pink)}
 interactable('調べる','雨の記念灯',V(0,1.1,-49.8),['この灯りは、かつて空が見えた場所を記念して造られた。','手書きの紙片：「たまには傘を閉じて、雨の音を聴こう。」']);
 // Small exterior machines and planted corners punctuate the storefronts.
 for(let i=0;i<6;i++){
   let s=shops[i],x=s.x-s.side*.64,z=s.z-5.45,c=s.color;
   solid(x,.94,z,.71,1.88,.96,0x52636c,0,-4);box(V(x-s.side*.37,1.36,z),.056,.60,.65,0x142c34,0,0,-4);
   box(V(x-s.side*.405,1.51,z),.04,.13,.55,c);for(let j=0;j<4;j++)box(V(x-s.side*.414,1.24,z-.23+j*.15),.03,.17,.1,[amber,teal,pink,0xd6ebba][j]);
   box(V(x-s.side*.39,.52,z),.06,.19,.5,0x111a23);
   plant(V(s.x-s.side*.6,0,s.z+5.6),.87);
 }
 // Civic details at human scale.
 for(let i=0;i<6;i++){
  let s=i%2?1:-1,z=23-i*12,p=V(s*5.15,0,z);
  solid(p[0],.48,p[2],.66,.96,.76,0x43525b);box(add(p,V(0,.97)),.71,.10,.79,0x69818a,0,0,-2);
  if(i%2===0){let bz=i===4?-31.5:z-2.2;box(V(s*6.3,.48,bz),1.3,.15,2,0x74614b,0,0,-9);box(V(s*6.7,.8,bz),.13,.72,2,0x74614b,0,0,-9);
   for(let q of [-1,1])box(V(s*6.3,.22,bz+q*.78),.88,.40,.12,0x6f8791,0,0,-2);
   rectCollider(s*6.3,bz,1.3,2,1.17);}
 }
 for(let q=0;q<8;q++){
  const z=30-q*11;for(let j=0;j<18;j++){const x=-7.5+j*.875;line3(V(x,6.1+.038*x*x,z),V(x+.875,6.1+.038*(x+.875)**2,z),.025,0x13222b)}
 }
 // Distant towers and pedestrian bridge, with no collision at head height.
 for(let x=-54;x<=54;x+=12)for(let z of [-67,50]){if(z===-67&&abs(x)<33)continue;let h=rnd(22,58);box(V(x,h/2,z),10,h,10,0x253844);panel(V(x,h/2,z+(z<0?5.06:-5.06)),V(4.9),V(0,h*.49),0xffffff,-6,0)}
 box(V(0,10.1,-19),45,.74,4.2,0x233743);box(V(0,10.6,-17.1),45,.22,.29,teal);box(V(0,10.6,-20.9),45,.22,.29,steel);
 // Road is bounded at the district edges; actual entrances and alleys remain free.
 buildDistricts();
 for(let s of [-1,1]){rectCollider(s*49,-9,1,104);rectCollider(s*37.5,-58,24,1);rectCollider(s*25.6,-102,1,88);}rectCollider(0,40,99,1);
 buildStation();buildStationExpansion();
 const streetPeople=[
 [V(-4.8,0,16),.5,0x546b78,'ノア / 通勤客',['「ここ、夜は静かだね。雨の記念灯まで歩くのが好きなんだ。」']],
 [V(4.75,0,-1),-.7,0x873e58,'カイ / 配達員',['「この街の路地は近道だらけ。裏通りは看板が少ないから、迷わないようにね。」']],
 [V(-3.9,0,-35),1,0x66775e,'リン / 屋台の常連',['「雨が上がったら、高架の音だけが残るんだ。私はこの時間が好き。」']]
 ];
 for(const [p,angle,coat,name,lines] of streetPeople){const o={p,angle,coat,hair:0x41352e,npc:true};people.push(o);interactable('話す',name,p,lines,{person:o})}
 interactable('調べる','街区案内板',V(3.9,0,8),['雨路通り → 深夜食堂・記憶書店 → 高架下 → 雨の記念灯。','光るOPENの店には、そのまま歩いて入れます。']);solid(3.9,.94,8,.8,1.88,.2,steel);sign((x,y,z)=>V(3.9+x,y,8+z),0,0,1.3,.12,.67,.83,12);
 fixed.send();batch=buildings;buildings.send()
}
function doorGap(d){return .05+1.29*d.open}
function doorParts(dt){
 batch=movable;
 for(let d of doors){const {s}=d,ds=len(sub(V(player.x,0,player.z),d.p));d.open=clamp(d.open+(ds<3.25?dt*2.5:-dt*2),0,1);
 for(let k of [-1,1]){const x=k*(.65+1.25*d.open);box(s.at(x,1.42,.26),1.25,2.84,.12,0x596b76,s.a,0,-2);box(s.at(x,1.53,.344),.96,1.97,.036,0x263b43,s.a,0,-4);box(s.at(x-k*.43,1.43,.38),.045,1.11,.06,s.color,s.a,0,-7)}
 }
}
function cityMotion(){
 batch=movable;
 for(let j=0;j<4;j++){
 let x=((time*6.8+j*10+35)%70)-35;box(V(x,11.6,-19),9.6,2.05,2.65,0x81929a);box(V(x,11.15,-17.65),9.6,.15,.06,0xc96348);
 for(let k=-4;k<=4;k++)panel(V(x+k,11.73,-17.64),V(.35),V(0,.36),0xf3dfb9)
 }
 // Slow courier drones over the avenue.
 for(let i=0;i<3;i++){let p=V(2.2*sin(time*.24+i*3),5.2+.3*sin(time+i),9-i*19+3*cos(time*.35+i));
 box(p,.7,.29,1,0x3d555c);for(let s of [-1,1]){box(add(p,V(s*.47,.07)),.34,.09,.35,steel);box(add(p,V(s*.36,-.08,.4)),.11,.07,.07,teal)}
 const old=batch;batch=sparkles;puff(add(p,V(0,-.16,.3)),.5,0x5debd6);batch=old
 }
 for(const s of shops){const p=s.at(0,3.06,2.19);if(len(sub(cam,p))<45){batch=sparkles;panel(add(p,V(0,-.02)),rotate(V(5.9),s.a),V(0,.25),material(s.color,.42),4);batch=movable}}
}
