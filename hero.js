'use strict';
// Hand-authored face atlas: independent skin, eye and makeup artwork,
// mapped onto a shaped 3D head. Three expression frames share geometry.
function paintFace(g,blink){
 const C=(x,y,r,col)=>{let gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(255,130,126,0)');g.fillStyle=gr;g.fillRect(x-r,y-r,r*2,r*2)};
 const path=(ops,fill,stroke,w=1)=>{g.beginPath();for(const [op,...a] of ops)g[op](...a);if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=w;g.lineCap='round';g.lineJoin='round';g.stroke()}};
 let skin=g.createLinearGradient(40,0,490,490);skin.addColorStop(0,'#e7b09a');skin.addColorStop(.42,'#ffe0c7');skin.addColorStop(.72,'#f4bdac');skin.addColorStop(1,'#c78685');g.fillStyle=skin;g.fillRect(0,0,512,512);
 C(125,304,115,'rgba(209,101,112,.32)');C(390,303,112,'rgba(224,119,123,.37)');C(261,230,95,'rgba(255,246,226,.48)');C(77,374,117,'rgba(148,71,92,.24)');C(436,367,123,'rgba(150,74,99,.28)');C(260,459,75,'rgba(167,88,103,.15)');
 // Fine shadow at the brow and eyelids; deliberately asymmetrical blue irises.
 for(let side of [-1,1]){
  g.save();g.translate(256+side*91,220);g.scale(side,1);
  const almond=[['moveTo',-67,8],['bezierCurveTo',-39,-28,15,-30,64,-5],['bezierCurveTo',36,26,-31,26,-67,8],['closePath']];
  path([['moveTo',-66,0],['bezierCurveTo',-22,-46,35,-41,66,-10],['bezierCurveTo',37,-18,-22,-23,-66,0]],'#be8691');
  if(blink===1){
   path([['moveTo',-66,6],['bezierCurveTo',-33,19,15,20,63,-4]],null,'#35263e',7);
  }else{
   g.save();path(almond,'#e9e0dc');g.clip();let eye=g.createRadialGradient(0,0,4,0,0,32);eye.addColorStop(0,'#0e274d');eye.addColorStop(.2,'#154b81');eye.addColorStop(.48,'#278ebf');eye.addColorStop(.76,'#79e4ea');eye.addColorStop(1,'#12374f');
   g.fillStyle=eye;g.beginPath();g.ellipse(0,1,33,35,0,0,TAU);g.fill();
   for(let i=0;i<34;i++){let t=i*TAU/34;g.strokeStyle=i%3?'#3dadd0':'#b5e9f3';g.globalAlpha=.48;g.lineWidth=1.1;g.beginPath();g.moveTo(cos(t)*18,sin(t)*18);g.lineTo(cos(t)*30,sin(t)*31);g.stroke()}g.globalAlpha=1;
   g.fillStyle='#101d36';g.beginPath();g.ellipse(0,-2,14,18,0,0,TAU);g.fill();
   g.fillStyle='#fff5e8';g.beginPath();g.ellipse(-10,-15,9,6,-.28,0,TAU);g.fill();g.fillStyle='#c1faff';g.beginPath();g.ellipse(12,16,4.7,3.8,0,0,TAU);g.fill();
   let upper=g.createLinearGradient(0,-28,0,12);upper.addColorStop(0,'#28233eaa');upper.addColorStop(1,'#151f3900');g.fillStyle=upper;g.fillRect(-70,-30,140,45);g.restore();
   path([['moveTo',-68,8],['bezierCurveTo',-40,-30,20,-32,64,-5],['lineTo',75,-12],['bezierCurveTo',30,-9,-25,-18,-68,8]],'#241c35');
   path([['moveTo',-64,10],['bezierCurveTo',-29,29,30,24,61,-2]],null,'#8f5661',2.6);
   for(let i=0;i<4;i++)path([['moveTo',43+i*5,-9+i*1.8],['quadraticCurveTo',52+i*5,-10,57+i*6,-20+i*3]],null,'#281e35',3.4);
  }
  // Brow with an arch, individual hairs and tiny lower-lid highlights.
  path([['moveTo',-61,-50],['quadraticCurveTo',-4,-72,58,-49],['lineTo',61,-41],['quadraticCurveTo',7,-60,-62,-43],['closePath']],'#32243b');
  for(let i=0;i<12;i++){let xx=-52+i*9;path([['moveTo',xx,-48-11*sin(i*PI/12)],['lineTo',xx+7,-54-9*sin(i*PI/12)]],null,'#594056',1.1)}
  path([['moveTo',-54,28],['quadraticCurveTo',-24,33,8,28]],null,'#ffe2cf',2);
  g.restore();
 }
 // Sculpted nose is on the mesh; tiny diffuse hints define bridge and nostrils.
 C(256,293,36,'rgba(255,244,228,.65)');
 path([['moveTo',252,275],['quadraticCurveTo',247,293,251,307]],null,'#cf93923f',3);
 path([['moveTo',240,318],['quadraticCurveTo',246,324,251,320]],null,'#bd7b79',2.8);
 path([['moveTo',260,320],['quadraticCurveTo',266,324,272,317]],null,'#af7274',2.7);
 // Neutral expression and softly painted lips.
 let lip=g.createLinearGradient(0,362,0,397);lip.addColorStop(0,'#b76b76');lip.addColorStop(.5,'#a45b69');lip.addColorStop(1,'#eca296');
 path([['moveTo',220,379],['quadraticCurveTo',242,368,255,374],['quadraticCurveTo',267,369,294,379],['quadraticCurveTo',259,392,220,379],['closePath']],lip);
 path([['moveTo',220,379],['quadraticCurveTo',257,380,294,379]],null,'#754657',2);
 path([['moveTo',235,387],['quadraticCurveTo',256,394,281,385]],null,'#d68b87',2.2);
 path([['moveTo',247,385],['quadraticCurveTo',259,388,270,384]],null,'#f6bcad',2.3);
 if(blink===2)path([['moveTo',221,379],['quadraticCurveTo',258,387,293,374]],null,'#885061',2.9);
 // Irregular fine freckles and an asymmetric cosmetic circuit near her temple.
 for(let i=0;i<23;i++){let x=102+(sin(i*43)*.5+.5)*308,y=270+(cos(i*19)*.5+.5)*25;if(abs(x-256)<45)continue;g.fillStyle='#ac6a6b30';g.beginPath();g.arc(x,y,.8+(i%3)*.42,0,TAU);g.fill()}
 path([['moveTo',444,245],['lineTo',432,266],['lineTo',446,284],['lineTo',440,315]],null,'#6a9ca7',2.6);
}
// Arbitrary UV triangle: front projection of the painted face follows its
// actual deformed skull geometry, including the projecting nose and jaw.
function faceQuad(pts,uv,tile,color){
 const [r,g,b]=rgb(color),dst=batch.data;
 for(let i of [0,1,2,0,2,3]){let p=pts[i],u=(tile%4+.006+.988*clamp(uv[i][0]))*.25,v=(floor(tile/4)+.006+.988*clamp(uv[i][1]))*.2;dst.push(...p,r,g,b,u,v,2.1,zone)}
}
function heroHead(A,blink,headYaw,headPitch,breath){
 const ctr=V(0,1.658,0),h=(x,y,z)=>{let v=V(x,y-ctr[1],z),cp=cos(headPitch),sp=sin(headPitch);v=V(v[0],v[1]*cp-v[2]*sp,v[1]*sp+v[2]*cp);v=rotate(v,headYaw);return A(v[0],v[1]+ctr[1],v[2])};
 const rows=[[1.466,.011,.031,-.01],[1.485,.047,.065,-.009],[1.51,.073,.084,-.003],[1.543,.094,.093,.001],[1.574,.112,.106,.006],[1.609,.122,.114,.006],[1.642,.126,.117,.007],[1.674,.129,.108,.008],[1.71,.131,.115,.009],[1.747,.125,.114,.013],[1.782,.107,.107,.016],[1.812,.077,.081,.018],[1.83,.015,.025,.018]];
 const N=56;function skull(i,j){let t=i*TAU/N,y=rows[j][0],x=rows[j][1]*sin(t),z=rows[j][3]-rows[j][2]*cos(t);
   let front=max(0,cos(t));z-=.029*Math.exp(-((x/.027)**2)-(((y-1.603)/.039)**2))*front**8; // nose
   z+=.009*Math.exp(-(((abs(x)-.050)/.031)**2)-(((y-1.65)/.023)**2))*front**6;
   z-=.008*Math.exp(-(((abs(x)-.076)/.041)**2)-(((y-1.594)/.033)**2))*front;
   return {p:h(x,y,z),uv:[(x+.143)/.286,(1.817-y)/.351],t}
 }
 for(let j=0;j<rows.length-1;j++)for(let i=0;i<N;i++){let s=[skull(i,j),skull(i+1,j),skull(i+1,j+1),skull(i,j+1)],front=cos((i+.5)*TAU/N)>.16;
  if(front)faceQuad(s.map(c=>c.p),s.map(c=>c.uv),16+blink,0xffffff);
  else quad(...s.map(c=>c.p),material(0xb77f77,.74+.13*max(0,cos(i*TAU/N))))}
 for(let side of [-1,1]){
  ellipsoid(h,V(side*.126,1.607,.014),.022,.045,.024,0xb47e73,16,10);
  ellipsoid(h,V(side*.138,1.609,.013),.006,.027,.016,0x975d64,11,7);
  ellipsoid(h,V(side*.136,1.579,.004),.010,.011,.009,0x7fe1ef,12,7);
 }
 // Indigo cut: actual tapered, curved volumes, not hair cards.
 const hair=0x252747;
 for(let j=0;j<12;j++)for(let k=0;k<52;k++){
  let t=(k+.5)*TAU/52,fin=cos(t),lim=fin>.55?1.14+(.13*sin(t*2)):fin>-.1?1.64:2.14;
  const pt=(i,r)=>{let a=i*TAU/52,b=r/12*lim;return h(.143*sin(a)*sin(b),1.677+.176*cos(b),.025-.133*cos(a)*sin(b))};
  quad(pt(k,j),pt(k+1,j),pt(k+1,j+1),pt(k,j+1),material(hair,.7+.4*sin(t+.9)**2+.12*j/12));
 }
 // Each stylised lock is a smoothly tapered elliptical swept section.
 const strand=(P,w,d,c,twist=0)=>{const at=t=>{let q=1-t;return add(add(mul(P[0],q**3),mul(P[1],3*q*q*t)),add(mul(P[2],3*q*t*t),mul(P[3],t**3)))};
  const section=(t,i,offset=1)=>{let p=at(t),dir=norm(sub(at(min(1,t+.015)),at(max(0,t-.015)))),side=norm(cross3(dir,V(0,0,1))),upv=norm(cross3(dir,side)),taper=(.48+.74*sin(PI*t))*(1-t)**.6+.01;let a=i*TAU/12+twist*t;return h(...add(p,add(mul(side,w*taper*cos(a)*offset),mul(upv,d*taper*sin(a)*offset))))};
  for(let j=0;j<15;j++)for(let i=0;i<12;i++){let k=.73+.32*sin(i*TAU/12+.5)**2;quad(section(j/15,i),section(j/15,i+1),section((j+1)/15,i+1),section((j+1)/15,i),material(c,k))}
   for(let n of [1.5,2.2,7.6])for(let j=2;j<12;j++){let t=j/15,u=(j+1)/15;quad(section(t,n,1.008),section(t,n+.13,1.008),section(u,n+.13,1.008),section(u,n,1.008),material(c,1.25+.15*sin(j*PI/15)))}
 };
 const locks=[
 [[.038,1.842,-.001],[-.016,1.865,-.096],[-.097,1.759,-.147],[-.117,1.665,-.086],.041,.025,0x34305d],
 [[.045,1.85,-.021],[.014,1.8,-.14],[-.038,1.726,-.149],[-.064,1.66,-.126],.029,.020,0x45406b],
 [[.030,1.84,-.004],[-.006,1.81,-.13],[-.088,1.747,-.143],[-.123,1.714,-.094],.021,.011,0x1baed8],
 [[.052,1.855,.005],[.098,1.805,-.055],[.122,1.74,-.095],[.104,1.625,-.087],.045,.024,0x2e2b53],
 [[.063,1.85,.029],[.13,1.816,.004],[.151,1.72,.034],[.118,1.573,.051],.038,.022,0x302c52],
 [[-.016,1.85,.021],[-.106,1.834,.037],[-.168,1.733,.047],[-.112,1.59,.095],.044,.027,0x292c51],
 [[-.02,1.837,.045],[-.12,1.82,.102],[-.124,1.70,.153],[-.064,1.57,.139],.057,.025,0x393357],
 [[.034,1.846,.044],[.12,1.802,.101],[.15,1.67,.151],[.09,1.55,.103],.057,.023,0x38315c],
 [[.01,1.851,.019],[-.01,1.837,.13],[.029,1.73,.17],[.017,1.51,.12],.071,.025,0x303157],
 [[.005,1.84,.035],[-.063,1.859,.11],[-.087,1.747,.16],[-.105,1.62,.13],.031,.018,0x4a3c76],
 [[.050,1.85,.02],[.098,1.885,.008],[.148,1.845,.039],[.184,1.795,.065],.025,.019,0x766386],
 [[-.005,1.848,.005],[-.058,1.896,.033],[-.11,1.888,.049],[-.161,1.832,.074],.019,.014,0x44365f]
 ];
 for(let [p0,p1,p2,p3,w,d,c] of locks){p3=add(p3,V(breath*.002,0,breath*.003));strand([p0,p1,p2,p3],w,d,c)}
 strand([V(.024,1.843,-.026),V(.006,1.828,-.151),V(-.052,1.765,-.169),V(-.102,1.705,-.118)],.009,.005,0x37c8ea);
}
// Motion controller: two-bone IK leg solve, stance-phase foot contacts in
// world space, smooth swing trajectory and predictive foot placement.
const gait={feet:[],distance:0,turn:0,speed:0,look:0,lookPitch:0,lean:0,lastX:0,lastZ:0,settled:true,runCycle:0,running:false,runBlend:0};
function resetGait(){gait.feet=[];gait.speed=0;gait.running=false;gait.runBlend=0;gait.runCycle=0;gait.settled=true;gait.lastX=player.x;gait.lastZ=player.z}
function footWorld(side,z=0){const p=add(V(player.x,.115,player.z),rotate(V(side*.103,0,z),player.angle));p[1]+=groundAt(p[0],p[2]);return p}
function animateGait(dt,traveled,delta){
 let speed=dt>0?traveled/dt:0;gait.speed+=(speed-gait.speed)*min(1,dt*10);gait.turn+=(delta-gait.turn)*min(1,dt*8);
 if(!gait.feet.length||hypot(player.x-gait.lastX,player.z-gait.lastZ)>1.25){
  gait.feet=[{p:footWorld(-1),from:footWorld(-1),to:footWorld(-1),u:0,swing:false,side:-1,yaw:player.angle,fromYaw:player.angle,toYaw:player.angle},{p:footWorld(1),from:footWorld(1),to:footWorld(1),u:0,swing:false,side:1,yaw:player.angle,fromYaw:player.angle,toYaw:player.angle}];gait.settled=true;
 }
 gait.lastX=player.x;gait.lastZ=player.z;
 let runTarget=clamp((gait.speed-2.15)/1.25);gait.runBlend+=(runTarget-gait.runBlend)*min(1,dt*8);
 if(gait.runBlend>.50||gait.running&&gait.runBlend>.25){
  if(!gait.running){gait.running=true;gait.runCycle=0;for(let f of gait.feet){f.runPhase=-1;f.runStance=false;}}
  // Running: 40% stance, 60% swing; opposite foot phases allow true flight.
  let cycle=1.78+.15*gait.runBlend;gait.runCycle=(gait.runCycle+traveled/cycle)%1.;
  for(let f of gait.feet){
    let phase=(gait.runCycle+(f.side>0?.5:0))%1,stance=phase<.39;
    if(stance){
      if(!f.runStance){f.p=footWorld(f.side,-cycle*.195);f.yaw=player.angle;f.runStance=true;}
      f.swing=false;f.u=0; // anchored touchdown during stance
    }else{
      let u=(phase-.39)/.61;
      if(f.runStance||f.runPhase<0){f.from=f.p.slice();f.fromYaw=f.yaw;f.runStance=false;}
      // Predict touchdown from remaining duration and root travel.
      let target=footWorld(f.side,-(cycle*.195+cycle*.61*(1-u)));
      let a=u*u*(3-2*u);f.p=mix(f.from,target,a);
      f.p[1]+=Math.pow(sin(PI*u),1.2)*(.21+.075*gait.runBlend);f.yaw=f.fromYaw+atan2(sin(player.angle-f.fromYaw),cos(player.angle-f.fromYaw))*a;
      f.swing=true;f.u=u;
    }
    f.runPhase=phase;
  }
 }else{
  if(gait.running){gait.running=false;for(let f of gait.feet){f.from=f.p.slice();f.to=footWorld(f.side);f.fromYaw=f.yaw;f.toYaw=player.angle;f.swing=true;f.u=0;}}
 let moving=gait.speed>.10,duration=clamp(.35-gait.speed*.056,.24,.35),stepLen=clamp(gait.speed*duration+.16,.16,.62);
 // The support foot remains stationary; only one swing foot is lifted.
 for(let f of gait.feet)if(f.swing){
  let support=gait.feet.find(k=>k!==f&&!k.swing),supportReach=support?hypot(support.p[0]-player.x,support.p[2]-player.z):0;
  f.u=min(1,f.u+dt/duration*(1+clamp((supportReach-.35)*7,0,2)));let a=f.u*f.u*(3-2*f.u);
  f.p=mix(f.from,f.to,a);f.yaw=f.fromYaw+atan2(sin(f.toYaw-f.fromYaw),cos(f.toYaw-f.fromYaw))*a;f.p[1]+=sin(PI*f.u)**1.45*(moving?.105:.045);
  if(f.u>=1){f.p=f.to.slice();f.swing=false;}
 }
 if(!gait.feet.some(f=>f.swing)){
  let candidates=gait.feet.map(f=>({f,err:len(sub(f.p,footWorld(f.side)))+.10*abs(atan2(sin(player.angle-f.yaw),cos(player.angle-f.yaw))),behind:rotate(sub(f.p,V(player.x,.115,player.z)),-player.angle)[2]})).sort((a,b)=>b.err-a.err);
  let c=candidates[0];
  if((moving&&(c.behind>.14||c.err>.29||gait.settled))||(!moving&&c.err>.045)){
   let f=c.f;f.from=f.p.slice();f.fromYaw=f.yaw;f.toYaw=player.angle;f.to=footWorld(f.side,moving?-stepLen:0);f.u=0;f.swing=true;gait.settled=false;
  }else if(!moving)gait.settled=true;
 }
 }
 // Rotate head towards interaction without snapping; a restrained idle scan.
 let desired=0;if(active?.p||focusTarget?.p){let p=(active||focusTarget).p;let d=atan2(p[0]-player.x,-(p[2]-player.z))-player.angle;desired=clamp(atan2(sin(d),cos(d)),-.85,.85);}
 else desired=.13*sin(time*.53)+.045*sin(time*1.7);
 gait.look+=(desired-gait.look)*min(1,dt*4);gait.lookPitch+=(0-gait.lookPitch)*min(1,dt*4);
 gait.lean+=(clamp(gait.speed*.022,0,.13)+gait.runBlend*.055-gait.lean)*min(1,dt*6);
}
function twoBone(hip,ankle,pole,l1,l2){
 let v=sub(ankle,hip),d=clamp(len(v),.045,l1+l2-.003),dir=norm(v),a=(l1*l1-l2*l2+d*d)/(2*d),height=sqrt(max(0,l1*l1-a*a)),bend=norm(sub(pole,mul(dir,dot(pole,dir))));return add(hip,add(mul(dir,a),mul(bend,height)))
}
function heroBody(){
 let p=V(player.x,player.ground,player.z),yaw=player.angle,walk=clamp(gait.speed/1.9),run=gait.runBlend,cyc=gait.running?gait.runCycle*TAU:player.phase,breath=sin(time*2.1),sway=.015*walk*sin(cyc),bob=.014*walk*cos(cyc*2)+.004*breath-.04*walk+run*(.055-.045*cos(cyc*2));
 const stanceReach=max(0,...gait.feet.filter(f=>!f.swing).map(f=>hypot(f.p[0]-player.x,f.p[2]-player.z)));bob-=clamp((stanceReach-.33)*.20,0,.046);let hipsY=.89+bob,torsoAngle=.055*walk*sin(cyc)+gait.turn*.06,lean=gait.lean;
 const A=(x,y,z)=>add(p,rotate(V(x+sway,y+bob,z-(y-.8)*lean),yaw+(y>1.02?torsoAngle:0)));
 const E=(x,y,z)=>A(x,y,z);
 const B=(x,y,z,w,h,d,c,turn=0,tilt=0)=>box(A(x,y,z),w,h,d,c,yaw+turn,tilt);
 const navy=0x202b3e,red=0x783b52,redLight=0xab5367,shade=0x152334,trim=0x75e7ec,metal=0x9bafb8;
 // Fitted utility jacket and tailored trousers: variable rings, shoulders, seams.
 const rings=[[.89,.169,.111],[.97,.149,.103],[1.04,.137,.100],[1.15,.151,.113],[1.25,.175,.126],[1.34,.197,.113],[1.40,.174,.098],[1.44,.111,.076]];
 const R=(i,j)=>{let [y,w,d]=rings[j],t=i*TAU/32;return A(w*cos(t),y,d*sin(t))};
 for(let j=0;j<rings.length-1;j++)for(let i=0;i<32;i++){let t=(i+.5)*TAU/32,c=(j>=4&&sin(t)>-.2)?red:navy;quad(R(i,j),R(i+1,j),R(i+1,j+1),R(i,j+1),material(c,.82+.22*cos(t+.7)+.07*(j%2)))}
 // Turtleneck, separate collar lapels, asymmetrical smart fabric panels.
 tube(A(0,1.36,0),A(0,1.50,-.005),.075,.055,0x303846,20);
 for(let side of [-1,1]){
  quad(A(side*.035,1.44,-.072),A(side*.134,1.38,-.109),A(side*.078,1.27,-.132),A(side*.015,1.38,-.106),redLight);
  quad(A(side*.131,1.32,-.094),A(side*.186,1.35,-.087),A(side*.146,1.20,-.108),A(side*.075,1.17,-.124),0x425066);
  B(side*.137,1.335,.085,.088,.032,.02,trim);
  B(side*.13,1.13,-.114,.065,.014,.015,metal);
 }
 B(0,1.19,-.126,.013,.34,.012,metal);B(0,1.34,-.134,.024,.039,.018,trim);
 B(0,.93,0,.326,.063,.233,shade);B(0,.93,-.129,.095,.048,.016,0x9db9bd);
 B(.167,.87,.002,.082,.16,.127,0x4f5364);B(.173,.90,-.064,.043,.043,.015,trim);
 // Back yoke, luminous chevron and layered jacket panels with lagging swing.
 B(0,1.29,.12,.17,.08,.025,0x303a4d);B(0,1.29,.144,.096,.012,.007,trim);
 for(let side of [-1,1]){
  let flutter=.017*walk*sin(cyc+side+.8)+.008*sin(time*2+side);
  for(let k=0;k<7;k++){let u=k/7,v=(k+1)/7;const tail=(t,z)=>A(side*(.027+.139*t),.69+.16*t+.013*sin(t*PI),z+.02*sin(t*PI)+flutter);quad(A(side*(.028+.129*u),.94,.117),A(side*(.028+.129*v),.94,.117),tail(v,.145),tail(u,.145),material(red,.72+.20*u))}
  // IK feet are in world coordinates, hips share the animated pelvis.
  let f=gait.feet.find(f=>f.side===side),ankle=f?f.p:footWorld(side),hip=add(p,rotate(V(side*.089+sway,hipsY,0),yaw));
  let knee=twoBone(hip,ankle,rotate(V(0,0,-1),yaw),.427,.413);
  tube(hip,knee,.097,.070,navy,18,.94);ellipsoid((x,y,z)=>add(knee,V(x,y,z)),V(),.068,.071,.064,shade,12,7);
  tube(knee,ankle,.065,.045,0x29364a,18,.90);
  let lift=f?.swing?sin(PI*f.u):0,footYaw=f?.yaw??yaw,foot=add(ankle,rotate(V(0,-.045,-.061),footYaw));
  box(foot,.127,.118,.249,0x192334,footYaw,.19*lift);box(add(foot,V(0,-.054)),.137,.029,.258,0x0f1824,footYaw,.12*lift);
  box(add(ankle,rotate(V(0,.043,.011),yaw)),.118,.16,.115,0x243349,yaw);
  // Articulated shoulder and elbow counter-swing; breathing and wrist follow-through.
  let swing=walk*(.138+.14*run)*sin(cyc+(side<0?PI:0)),sag=.011*sin(time*1.8+side);
  let shoulder=A(side*.199,1.348,0),elbow=A(side*.225,1.12+.045*run,swing),wrist=A(side*.183,.91+.22*run+swing*.15*run,swing*(1.66-.78*run)-.04-.23*run+sag);
  tube(shoulder,elbow,.075,.054,red,18,.94);ellipsoid((x,y,z)=>add(shoulder,V(x,y,z)),V(),.076,.070,.073,red,12,8);
  tube(elbow,wrist,.051,.038,navy,16,.91);
  tube(mix(elbow,wrist,.72),wrist,.052,.044,0x516175,16);tube(wrist,add(wrist,mul(norm(sub(wrist,elbow)),.073)),.039,.027,0x192334,16,.72);
  // Glove fingers and thumb, subtle cybernetic seam.
  for(let i=0;i<4;i++){let a=add(wrist,rotate(V((i-1.5)*.015,-.061,.004),yaw));tube(a,add(a,V(0,-.023,0)),.009,.007,0x263647,8)}
  tube(add(wrist,rotate(V(-side*.032,-.032,-.008),yaw)),add(wrist,rotate(V(-side*.04,-.072,-.014),yaw)),.012,.009,0x273545,8);
 }
 tube(A(0,1.44,0),A(0,1.55,-.004),.050,.057,0xba887b,20);
 let b=(time+.4)%5.3,blink=b<.12?1:active?2:0;
 cachedHead(E,blink,gait.look,gait.lookPitch+.016*breath-.05*run,breath+run*sin(cyc)*1.8);
}

// Pre-bake geometry and UVs per expression, update the articulated transform
// only at runtime. This avoids thousands of trigonometric evaluations per frame.
const headCache=[];
function cachedHead(A,blink,hy,hp,breath){
 if(!headCache[blink]){const old=batch,tmp={data:[]};batch=tmp;heroHead((x,y,z)=>V(x,y,z),blink,0,0,0);batch=old;headCache[blink]=new Float32Array(tmp.data)}
 const m=headCache[blink],dst=batch.data,cy=cos(hy),sy=sin(hy),cp=cos(hp),sp=sin(hp);
 for(let i=0;i<m.length;i+=10){
   let x=m[i],y=m[i+1]-1.658,z=m[i+2],yv=y*cp-z*sp,zv=y*sp+z*cp;
   if(z>.10&&y>.02)zv+=.0017*breath;
   let p=A(x*cy-zv*sy,yv+1.658,x*sy+zv*cy);
   dst.push(p[0],p[1],p[2],m[i+3],m[i+4],m[i+5],m[i+6],m[i+7],m[i+8],zone)
 }
}
