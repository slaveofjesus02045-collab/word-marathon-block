// 말씀 마라톤 3D: 블록 선수 24명(5단계)과 블록 광장, 달리기 코스. 그림 파일 없이 도형으로 만든다.
import * as T from './three.module.min.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),TAU=Math.PI*2,INK='#1a0f5e';
/* ---------- 도형 모으기: 여러 도형을 한 덩어리로 합쳐 휴대폰에서도 가볍게 ---------- */
class Kit{
  constructor(q=1){this.q=q;this.p=[];this.n=[];this.c=[];this.b=[];this.o=[];this.i=[];this.bone=0;this.ol=1}
  add(g,col,pos=[0,0,0],rot=[0,0,0],sc=[1,1,1],o={}){
    rot=rot||[0,0,0];const m=new T.Matrix4().compose(V(...pos),rot.isQuaternion?rot:new T.Quaternion().setFromEuler(new T.Euler(...rot)),V(...sc)),nm=new T.Matrix3().getNormalMatrix(m),
      P=g.attributes.position,N=g.attributes.normal,k=this.p.length/3,v=V(0,0,0),c=new T.Color(col).multiplyScalar(o.glow||1),b=o.b??this.bone,ol=o.ol??this.ol;
    for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i).applyMatrix4(m);this.p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,i).applyMatrix3(nm).normalize();this.n.push(v.x,v.y,v.z);this.c.push(c.r,c.g,c.b);this.b.push(b);this.o.push(ol)}
    if(g.index)for(let i=0;i<g.index.count;i++)this.i.push(k+g.index.getX(i));else for(let i=0;i<P.count;i++)this.i.push(k+i);
    g.dispose();return this}
  seg(n){return Math.max(this.q<.5?5:6,Math.round(n*this.q))}
  R(s,pos,col,r=.05,rot,o){if(this.q<.5)return this.B(s,pos,col,rot,o);const g=new T.BoxGeometry(...s,3,3,3),P=g.attributes.position,N=g.attributes.normal,h=s.map(x=>x/2);r=Math.min(r,...h.map(x=>x*.98));for(let i=0;i<P.count;i++){const p=[P.getX(i),P.getY(i),P.getZ(i)],n=[N.getX(i),N.getY(i),N.getZ(i)],q=p.map((v,j)=>Math.abs(n[j])>.5?Math.sign(v)*(h[j]-r):Math.abs(v)>h[j]-1e-4?Math.sign(v)*(h[j]-r):Math.sign(v)*(h[j]-r)),e=p.map((v,j)=>Math.abs(n[j])>.5?Math.sign(v):Math.abs(v)>h[j]-1e-4?Math.sign(v):0),l=Math.hypot(...e);P.setXYZ(i,...q.map((v,j)=>v+e[j]/l*r));N.setXYZ(i,...e.map(v=>v/l))}return this.add(g,col,pos,rot,[1,1,1],o)}
  S(r,pos,col,rot,o){const a=Array.isArray(r)?r:[r,r,r],big=Math.max(...a)>.16;return this.add(new T.SphereGeometry(1,this.seg(big?28:14),this.seg(big?20:10)),col,pos,rot,a,o)}
  dome(r,pos,col,rot,th=Math.PI/2,o){return this.add(new T.SphereGeometry(1,this.seg(28),this.seg(14),0,TAU,0,th),col,pos,rot,r,o)}
  bowl(r,pos,col,rot,o){return this.add(new T.SphereGeometry(1,this.seg(14),this.seg(8),0,TAU,Math.PI/2,Math.PI/2),col,pos,rot,r,o)}
  L(a,b,r,col,o){const A=V(...a),B=V(...b),d=B.clone().sub(A),l=d.length();return this.add(new T.CapsuleGeometry(r,l,this.seg(5),this.seg(12)),col,A.add(B).multiplyScalar(.5).toArray(),new T.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()),[1,1,1],o)}
  K(r,h,pos,col,rot,o){return this.add(new T.ConeGeometry(r,h,this.seg(12)),col,pos,rot,[1,1,1],o)}
  Y(r1,r2,h,pos,col,rot,o){return this.add(new T.CylinderGeometry(r1,r2,h,this.seg(24)),col,pos,rot,[1,1,1],o)}
  O(r,t,pos,col,rot,sc,o){return this.add(new T.TorusGeometry(r,t,this.seg(8),this.seg(28)),col,pos,rot,sc,o)}
  B(s,pos,col,rot,o){return this.add(new T.BoxGeometry(...s),col,pos,rot,[1,1,1],o)}
  star(r,d,pos,col,rot,o){const s=new T.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,q=i%2?r*.5:r;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}return this.add(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:r*.1,bevelThickness:d*.4,bevelSegments:2}),col,pos,rot,[1,1,1],o)}
  done(skin){const g=new T.BufferGeometry(),f=(n,a,s)=>g.setAttribute(n,new T.Float32BufferAttribute(a,s));f('position',this.p,3);f('normal',this.n,3);f('color',this.c,3);f('ol',this.o,1);
    if(skin){const si=new Uint16Array(this.b.length*4),sw=new Float32Array(this.b.length*4);this.b.forEach((b,i)=>{si[i*4]=b;sw[i*4]=1});g.setAttribute('skinIndex',new T.BufferAttribute(si,4));g.setAttribute('skinWeight',new T.BufferAttribute(sw,4))}
    g.setIndex(this.i);return g}
}
/* ---------- 뼈대: 네모 몸통, 구부러지지 않는 팔다리 ---------- */
const BN=['root','chest','head','shL','shR','hpL','hpR','acc','eye','cape','wing'],BI=Object.fromEntries(BN.map((n,i)=>[n,i]));
const BP={root:[0,0,0],chest:[0,.7,0],head:[0,1.42,0],shL:[.42,1.32,0],shR:[-.42,1.32,0],hpL:[.18,.7,0],hpR:[-.18,.7,0],acc:[0,1.1,-.2],eye:[0,1.8,.34],cape:[0,1.38,-.22],wing:[0,1.1,-.22]};
const PA={chest:'root',head:'chest',shL:'chest',shR:'chest',hpL:'root',hpR:'root',acc:'chest',eye:'head',cape:'chest',wing:'chest'};
const HY=1.77,HW=.37,HH=.34,HD=.35,G0='#ffc62e';
const S1='#ffdcb5',S2='#f3bf8f',S3='#d99a66',S4='#a8693f';
/* ---------- 선수 24명: 모두 새로 지은 우리 캐릭터 ---------- */
export const WHO={
 b01:{n:'혜성',s:'머리카락이 혜성처럼 빛나요',sk:S1,h:['pony','#ff2f86'],top:'#ffffff',arm:'#27305f',leg:'#27305f',shoe:'#ff2f86',print:'star',pc:'#ff2f86',m:'open'},
 b02:{n:'고래',s:'조용하지만 절대 포기 안 해요',sk:S1,h:['short','#2b2d42'],hat:'whale',top:'#ffffff',arm:'#3f86d8',leg:'#2f5fa8',shoe:'#ff8a3a',print:'stripe',pc:'#3f86d8',m:'smile'},
 b03:{n:'비트',s:'말씀을 크게 들어요',sk:S2,h:['bob','#2c2140'],hat:'phones',top:'#2a2634',arm:'#2a2634',leg:'#2a2634',shoe:'#8a3ff0',print:'bolt',pc:'#ffe14a',m:'smirk'},
 b04:{n:'보리',s:'빵은 나눠 먹어야 제맛',sk:S3,h:['curly','#7a4023'],back:'bread',top:'#ff8c2e',arm:'#fff0cf',leg:'#8a5230',shoe:'#5c3018',print:'pocket',pc:'#fff0cf',m:'open'},
 b05:{n:'양털',s:'폭신한데 제일 용감해요',sk:S1,h:['curly','#fffdf6'],hat:'lamb',top:'#fffdf6',arm:'#fffdf6',leg:'#25c1c4',shoe:'#25c1c4',print:'fluff',pc:'#ffffff',m:'cat'},
 b06:{n:'돌멩',s:'제일 작지만 제일 세요',sk:S3,h:['spiky','#2d2a35'],back:'rock',top:'#c93434',arm:S3,leg:'#7a4a2e',shoe:'#e8574a',print:'belt',pc:'#e0b069',m:'grin'},
 b07:{n:'방주',s:'맑은 날에도 비를 준비해요',sk:S1,h:['bob','#d9682d'],hat:'rain',top:'#ffd21f',arm:'#ffd21f',leg:'#34508f',shoe:'#34508f',print:'button',pc:'#8a5a00',m:'smile'},
 b08:{n:'별빛',s:'별을 보고 길을 찾아요',sk:S1,h:['short','#2f2f7a'],back:'scope',gl:'round',top:'#6a3ac0',arm:'#ffffff',leg:'#4a2a8c',shoe:'#ffc93a',print:'star',pc:'#ffd21f',m:'smile'},
 b09:{n:'로켓',s:'하늘 끝까지 올라가요',sk:S2,h:['short','#7a4023'],hat:'space',back:'jet',top:'#f4f6fb',arm:'#f4f6fb',leg:'#f4f6fb',shoe:'#ff6a2b',print:'panel',pc:'#2f7df6',m:'open'},
 b10:{n:'딸기',s:'웃음이 새콤달콤해요',sk:S1,h:['twin','#8a3a2a'],hat:'berry',top:'#ff4f6e',arm:'#ffffff',leg:'#3fae4f',shoe:'#ffffff',print:'seed',pc:'#fff3b0',m:'open',bl:1},
 b11:{n:'용용',s:'무서운 척하는 겁쟁이',sk:S2,hat:'dino',back:'tail',top:'#49c25a',arm:'#49c25a',leg:'#49c25a',shoe:'#2c8f45',print:'belly',pc:'#e8f7b8',m:'fang'},
 b12:{n:'토토',s:'귀가 커서 잘 들어줘요',sk:S1,hat:'bunny',top:'#ffb7d5',arm:'#ffb7d5',leg:'#ffffff',shoe:'#ff86b8',print:'belly',pc:'#ffffff',m:'cat',bl:1},
 b13:{n:'냥이',s:'도도한데 정이 많아요',sk:S2,h:['long','#3a3548'],hat:'cat',top:'#7fd6e8',arm:'#ffffff',leg:'#3a3548',shoe:'#ff86b8',print:'paw',pc:'#ffffff',m:'cat'},
 b14:{n:'곰돌',s:'안아 주기 대장이에요',sk:S3,hat:'bear',top:'#a8693f',arm:'#a8693f',leg:'#a8693f',shoe:'#7a4526',print:'belly',pc:'#f3d3a4',m:'smile',bl:1},
 b15:{n:'요리',s:'다섯 떡으로 잔치를 열어요',sk:S2,h:['short','#5a2c16'],hat:'chef',hand:'pan',top:'#ffffff',arm:'#ffffff',leg:'#3a3f4b',shoe:'#22252c',print:'scarf',pc:'#e23d3d',m:'grin'},
 b16:{n:'소방',s:'누가 부르면 바로 달려가요',sk:S4,h:['short','#1d1a22'],hat:'fire',top:'#e2452f',arm:'#e2452f',leg:'#e2452f',shoe:'#22252c',print:'safety',pc:'#ffe14a',m:'smile'},
 b17:{n:'골인',s:'패스를 제일 잘해요',sk:S3,h:['spiky','#1d1a22'],hand:'ball',top:'#1fa35b',arm:'#ffffff',leg:'#ffffff',shoe:'#ff6a2b',print:'seven',pc:'#ffffff',m:'open'},
 b18:{n:'번개',s:'착한 일은 번개처럼 빨라요',sk:S1,h:['spiky','#ffb800'],gl:'mask',back:'scarf',top:'#2f7df6',arm:'#2f7df6',leg:'#1b3f9c',shoe:'#ffd21f',print:'bolt',pc:'#ffd21f',m:'smirk'},
 b19:{n:'펭펭',s:'뒤뚱거려도 끝까지 가요',sk:S1,hat:'penguin',top:'#28344f',arm:'#28344f',leg:'#28344f',shoe:'#ffa01f',print:'belly',pc:'#ffffff',m:'smile',bl:1},
 b20:{n:'다윗',s:'노래하는 작은 임금님',sk:S3,h:['curly','#6b3416'],hat:'crown',hand:'harp',top:'#7a2fd0',arm:'#7a2fd0',leg:'#f1e6cf',shoe:'#8a5230',print:'robe',pc:'#ffd21f',m:'smile'},
 b21:{n:'새싹',s:'날마다 물을 주어요',sk:S2,h:['pig','#a5552a'],hat:'straw',top:'#ffffff',arm:'#ffffff',leg:'#3f74c9',shoe:'#7a4a2e',print:'overall',pc:'#3f74c9',m:'open',fr:1},
 b22:{n:'탐험',s:'모르는 길이 제일 좋아요',sk:S4,h:['curly','#2a1a14'],hat:'safari',back:'bag',top:'#c9a86a',arm:'#c9a86a',leg:'#7d6a3f',shoe:'#5a3a22',print:'pocket',pc:'#8f7440',m:'grin'},
 b23:{n:'로보',s:'고장 나도 다시 일어나요',sk:'#c4cedd',robot:1,top:'#8fa3bf',arm:'#5d6f8c',leg:'#5d6f8c',shoe:'#ff8a1f',print:'panel',pc:'#31e4ff',m:'led'},
 b24:{n:'꽃님',s:'지나간 자리마다 꽃이 펴요',sk:S1,h:['long','#b06a2e'],hat:'flower',top:'#ffffff',arm:S1,leg:'#ffffff',shoe:'#ff9ac2',print:'dress',pc:'#c9a2ff',m:'smile',bl:1}};
export const ID=Object.keys(WHO);
function build(ch,f,q=1,wings=false){
 const k=new Kit(q),w=WHO[ch],on=n=>{k.bone=BI[n]},G=G0,SV='#dbe3f0',M=f===4?'#ffffff':SV,R=(s,p,c,r=.05,rot,o)=>k.R(s,p,c,r,rot,o),B=(s,p,c,rot,o)=>k.B(s,p,c,rot,o);
 // 다리와 신발
 for(const s of[1,-1]){on(s>0?'hpL':'hpR');const x=.183*s;R([.345,.5,.36],[x,.45,0],w.leg,.035);R([.36,.2,.46],[x,.12,.045],f===4?'#ffffff':w.shoe,.045);B([.365,.055,.465],[x,.03,.045],f>=1?G:'#ffffff',0,{glow:f>=1?1.25:1});if(w.robot)B([.37,.05,.38],[x,.45,0],'#3a465c');if(f>=1){B([.37,.05,.38],[x,.245,0],G)}}
 // 몸통과 무늬
 on('chest');R([.73,.72,.38],[0,1.05,0],w.top,.045);const z=.195,P=w.pc;
 ({star(){k.star(.16,.02,[0,1.08,z],P)},stripe(){for(const y of[.8,.96,1.12,1.28])B([.735,.07,.386],[0,y,0],P)},bolt(){B([.09,.26,.02],[.05,1.17,z],P,[0,0,-.5]);B([.2,.07,.02],[0,1.07,z],P);B([.09,.26,.02],[-.05,.96,z],P,[0,0,-.5])},
 pocket(){for(const s of[1,-1]){B([.2,.17,.03],[.18*s,1.17,z],P);B([.2,.05,.04],[.18*s,1.25,z],w.arm)}B([.74,.07,.39],[0,.75,0],'#5c3018')},
 fluff(){for(const y of[.8,1.02,1.24])for(const x of[-.25,0,.25])for(const zz of[z-.03,-z+.03])R([.27,.23,.13],[x,y,zz],P,.06)},
 belt(){B([.75,.1,.4],[0,.78,0],P);B([.13,.13,.03],[0,.78,z+.01],G);B([.13,.8,.02],[.12,1.05,z],'#e8857a',[0,0,.5])},button(){for(const y of[.88,1.05,1.22])B([.05,.05,.03],[0,y,z],P);R([.77,.12,.42],[0,.72,0],w.top,.03)},
 panel(){R([.42,.28,.05],[0,1.1,z],'#3a465c',.02);[['#ff5a5a',-.12],['#ffd21f',0],['#4be07a',.12]].forEach(([c,x])=>B([.07,.07,.03],[x,1.16,z+.03],c,0,{glow:1.3}));B([.3,.05,.03],[0,1.04,z+.03],P,0,{glow:1.3})},
 seed(){[[-.22,1.25],[0,1.2],[.22,1.25],[-.12,1.05],[.12,1.05],[-.22,.88],[0,.88],[.22,.88]].forEach(([x,y])=>B([.035,.06,.02],[x,y,z],P));B([.75,.07,.4],[0,1.37,0],'#3fae4f')},belly(){R([.5,.54,.05],[0,1.02,z-.01],P,.06)},
 paw(){R([.16,.13,.03],[0,1,z],P,.03);for(const[x,y]of[[-.1,1.12],[0,1.16],[.1,1.12]])B([.06,.07,.03],[x,y,z],P)},scarf(){R([.6,.12,.46],[0,1.38,0],P,.04);B([.14,.2,.04],[.1,1.24,z],P,[0,0,.2]);for(const y of[.86,1,1.12])for(const x of[-.12,.12])B([.05,.05,.03],[x,y,z],'#3a3f4b')},
 safety(){for(const y of[.86,1.12]){B([.74,.09,.39],[0,y,0],P,0,{glow:1.1});B([.745,.03,.395],[0,y,0],'#eef2f7')}},seven(){B([.24,.07,.02],[0,1.24,z],P);B([.08,.36,.02],[.05,1.05,z],P,[0,0,-.3]);B([.74,.06,.39],[0,.73,0],P)},
 robe(){B([.14,.72,.02],[0,1.05,z],P);B([.75,.09,.4],[0,.76,0],P);R([.6,.1,.46],[0,1.39,0],'#fff6dc',.04)},overall(){B([.75,.42,.4],[0,.88,0],P);for(const s of[1,-1]){B([.1,.34,.4],[.22*s,1.24,0],P);B([.06,.06,.03],[.22*s,1.1,z+.01],G)}B([.24,.15,.03],[0,.98,z+.01],'#5b8edf')},
 dress(){R([.8,.24,.46],[0,.72,0],P,.05);R([.74,.3,.39],[0,.95,0],P,.04);B([.75,.07,.4],[0,1.0,0],'#ffffff');for(const[x,y]of[[-.22,.74],[.05,.7],[.25,.78]])B([.07,.07,.03],[x,y,.235],'#ffffff')}})[w.print]?.();
 // 팔과 손
 for(const s of[1,-1]){on(s>0?'shL':'shR');const x=.523*s;R([.295,.47,.33],[x,1.155,0],w.arm,.04);R([.29,.23,.325],[x,.815,0],w.sk,.045);if(w.print==='stripe')B([.3,.06,.335],[x,1.1,0],'#ffffff');if(w.print==='safety')B([.3,.07,.335],[x,1.02,0],P);if(w.print==='fluff')R([.34,.2,.38],[x,.99,0],'#ffffff',.06);if(w.robot)B([.3,.05,.335],[x,1.0,0],'#ff8a1f')}
 // 머리와 얼굴
 on('head');R([HW*2,HH*2,HD*2],[0,HY,0],w.sk,w.robot?.05:.13);const F=HD+.002,E=(x,y,a,b,c,d=.02,o)=>k.S([a,b,d],[x,y,F],c,0,o),ink='#23202c';
 if(w.robot){R([.6,.36,.06],[0,HY+.02,HD-.01],'#1c2433',.05);on('eye');for(const s of[1,-1])R([.11,.15,.03],[.13*s,HY+.05,HD+.03],'#31e4ff',.02,0,{glow:1.5});on('head');B([.22,.03,.03],[0,HY-.1,HD+.03],'#31e4ff',0,{glow:1.4});B([.04,.2,.04],[0,HY+.42,0],'#8fa3bf');R([.13,.13,.13],[0,HY+.55,0],'#ff5a3a',.05,0,{glow:1.3});for(const s of[1,-1])R([.09,.22,.22],[.4*s,HY,0],'#ff8a1f',.03)}
 else{on('eye');for(const s of[1,-1]){E(.145*s,HY+.02,.058,.092,ink);k.S([.02,.028,.01],[.145*s+.018,HY+.055,F+.018],'#ffffff',0,{glow:1.2});k.S([.011,.014,.008],[.145*s-.02,HY-.015,F+.018],'#ffffff')}on('head');
  for(const s of[1,-1]){B([.12,.028,.02],[.15*s,HY+.165,F],ink,[0,0,(w.m==='smirk'||w.m==='fang'?-.25:.12)*-s]);if(w.bl)E(.255*s,HY-.085,.05,.03,'#ff8fa6',.01);if(w.fr)for(const[a,b]of[[.21,-.07],[.25,-.1],[.28,-.065]])E(a*s,HY+b,.01,.01,'#b8703f',.008)}
  const arc=(x,y,r,a=Math.PI,t=.013)=>k.add(new T.TorusGeometry(r,t,5,k.seg(14),a),ink,[x,y,F],[0,0,Math.PI+(Math.PI-a)/2]);
  if(w.m==='smile')arc(0,HY-.1,.085);if(w.m==='smirk'){arc(.03,HY-.1,.08,1.9)}if(w.m==='cat'){arc(-.045,HY-.115,.045);arc(.045,HY-.115,.045);k.S([.022,.016,.014],[0,HY-.1,F],'#ff7f9c')}
  if(w.m==='open'||w.m==='fang'){k.bowl([.1,.115,.016],[0,HY-.095,F],'#7a1a2e');B([.15,.028,.012],[0,HY-.108,F+.01],'#ffffff');k.S([.05,.028,.01],[0,HY-.18,F+.004],'#ff7488')}
  if(w.m==='fang')for(const s of[1,-1])k.K(.02,.05,[.05*s,HY-.135,F+.012],'#ffffff',[Math.PI,0,0]);
  if(w.m==='grin'){R([.22,.085,.02],[0,HY-.135,F],'#ffffff',.01);B([.225,.01,.024],[0,HY-.135,F],ink);for(const x of[-.055,0,.055])B([.007,.08,.024],[x,HY-.135,F],ink)}}
 if(w.gl==='round')for(const s of[1,-1]){k.O(.105,.015,[.145*s,HY+.02,F+.03],G);B([.02,.02,.3],[.375*s,HY+.05,.2],G);if(s>0)B([.09,.018,.018],[0,HY+.04,F+.03],G)}
 if(w.gl==='mask')for(const s of[1,-1])R([.25,.17,.03],[.14*s,HY+.03,HD-.012],'#9fdcff',.03);
 // 머리카락: 네모난 덩어리로
 const H=w.h?.[1],t=HY+HH,cap=(b=.42)=>{R([.82,.24,.78],[0,t-.02,-.01],H,.09);R([.8,b+.1,.24],[0,t-.12-b/2,-.27],H,.07);for(const s of[1,-1])R([.11,.36,.42],[.36*s,t-.22,-.1],H,.045)},fr=l=>l.forEach(([x,ww,h,r=0])=>R([ww,h,.13],[x,t-.06-h/2+.05,HD-.0],H,.04,[0,0,r]));
 const st=w.h?.[0],hatted=w.hat&&!['phones','lamb','cat','flower','crown'].includes(w.hat);
 if(st){cap(st==='long'||st==='bob'?.62:.36);if(st==='short')fr([[-.25,.24,.17,.12],[0,.27,.2,-.05],[.25,.24,.15,-.14]]);if(st==='spiky'){fr([[-.24,.2,.2,.3],[0,.2,.23,.1],[.23,.2,.2,-.25]]);if(!hatted)for(const[x,zz,r,y]of[[-.27,.12,.45,0],[0,.16,.05,.05],[.27,.12,-.4,0],[-.16,-.17,.3,.03],[.16,-.17,-.3,.03]])k.add(new T.ConeGeometry(.17,.36,4,1).rotateY(Math.PI/4),H,[x,t+.2+y,zz],[.12,0,r])}
  if(st==='bob'){fr([[-.24,.27,.2,.03],[.02,.27,.18],[.26,.24,.2,-.03]]);for(const s of[1,-1])R([.15,.62,.5],[.385*s,t-.36,-.04],H,.06)}
  if(st==='long'){fr([[-.2,.36,.17,.14],[.2,.36,.17,-.14]]);for(const s of[1,-1])R([.15,.86,.42],[.385*s,t-.46,-.1],H,.06);R([.78,1.0,.2],[0,t-.56,-.33],H,.07)}
  if(st==='curly'){for(const[x,y,zz]of[[-.28,.06,.24],[0,.1,.29],[.28,.06,.24],[-.34,.05,-.05],[.34,.05,-.05],[-.2,.15,-.02],[.16,.17,.02],[-.26,.04,-.3],[.26,.04,-.3],[0,.12,-.28],[-.4,-.17,-.02],[.4,-.17,-.02],[-.37,-.32,-.22],[.37,-.32,-.22]])R([.27,.25,.27],[x,t+y-(hatted?.08:0),zz],H,.08,[x,zz,0])}
  if(st==='pony'){fr([[-.22,.33,.18,.2],[.16,.38,.18,-.12]]);on('acc');R([.2,.2,.2],[0,2.13,-.42],G,.05);for(const[y,zz,r]of[[2.2,-.62,.34],[1.98,-.78,.38],[1.7,-.82,.34],[1.44,-.76,.26],[1.24,-.67,.17]])R([r,.32,r],[0,y,zz],H,.08);k.star(.12,.05,[.3,2.1,.25],G,[0,.3,-.2]);on('head')}
  if(st==='twin'||st==='pig'){fr([[-.2,.36,.16,.12],[.2,.36,.16,-.12]]);for(const s of[1,-1]){const y=st==='pig'?t-.42:t-.12;R([.14,.13,.14],[.47*s,y,-.06],w.top==='#ffffff'?'#ff6a6a':'#ffffff',.03);R([.23,.34,.25],[.56*s,y-.2,-.06],H,.07);R([.17,.24,.19],[.57*s,y-.44,-.06],H,.06)}}}
 // 모자와 소품
 const hood=c=>{R([.86,.28,.82],[0,t+.0,-.01],c,.1);R([.86,.8,.26],[0,HY+.02,-.3],c,.08);for(const s of[1,-1])R([.12,.72,.66],[.395*s,HY+.02,-.08],c,.05);R([.8,.12,.7],[0,HY-HH-.01,-.05],c,.04)},ear=(x,y,a,b,c,c2)=>{R([a,b,.13],[x,y,0],c,.05);R([a*.55,b*.6,.03],[x,y-.01,.07],c2,.015)};
 on('head');({whale(){R([.72,.34,.86],[0,t+.26,-.02],'#42b4f7',.12);R([.68,.12,.8],[0,t+.13,.0],'#ffffff',.05);for(const s of[1,-1]){R([.2,.06,.18],[.44*s,t+.17,.02],'#2f97de',.02,[0,0,-.4*s]);B([.05,.07,.02],[.2*s,t+.28,.42],'#23202c');R([.2,.06,.16],[.12*s,t+.5,-.56],'#42b4f7',.02,[.4,.4*s,.3*s])}R([.16,.3,.16],[0,t+.36,-.48],'#42b4f7',.05,[-.4,0,0]);for(const[x,y]of[[0,.52],[-.1,.63],[.1,.63],[0,.7]])R([.09,.09,.09],[x,t+y,.02],'#bdf2ff',.02)},
 phones(){R([.9,.08,.16],[0,t+.13,-.02],'#9a4cff',.03);for(const s of[1,-1]){B([.08,.42,.14],[.43*s,t-.05,-.02],'#9a4cff');R([.15,.34,.34],[.47*s,HY-.02,-.02],'#7a2fe0',.05);R([.04,.2,.2],[.55*s,HY-.02,-.02],'#ffe14a',.02,0,{glow:1.2})}},
 lamb(){for(const s of[1,-1]){R([.24,.13,.12],[.52*s,t-.12,.02],'#ffd0c0',.04,[0,0,-.35*s]);k.O(.1,.045,[.3*s,t+.16,.12],G,[0,.7*s,0])}},rain(){R([.84,.3,.84],[0,t+.08,-.02],'#ffd21f',.1);R([1.2,.07,1.2],[0,t-.04,-.02],'#ffd21f',.03);B([.86,.06,.86],[0,t+.03,-.02],'#e0a800')},
 space(){R([.98,.2,.94],[0,HY-HH+.02,-.02],'#d3dae6',.06);for(const s of[1,-1])R([.12,.74,.86],[.45*s,HY+.05,-.04],'#f4f6fb',.05);R([.98,.16,.9],[0,t+.13,-.04],'#f4f6fb',.06);R([.98,.86,.14],[0,HY+.05,-.45],'#f4f6fb',.05);R([.1,.1,.1],[.46,t+.28,-.1],'#ff5a3a',.03,0,{glow:1.3});B([.03,.12,.03],[.46,t+.2,-.1],'#8a95a8')},
 berry(){R([.86,.24,.84],[0,t+.04,-.01],'#ff4f6e',.1);R([.64,.2,.62],[0,t+.22,-.01],'#ff4f6e',.09);for(const[x,y,zz]of[[-.25,.06,.42],[.1,.08,.42],[.3,.0,.42],[-.1,.24,.31],[.16,.25,.31]])B([.04,.06,.02],[x,t+y,zz],'#fff3b0');for(let i=0;i<5;i++)R([.12,.05,.3],[Math.sin(i*1.257)*.14,t+.34,Math.cos(i*1.257)*.14],'#3fae4f',.02,[.2,i*1.257,0]);B([.06,.16,.06],[0,t+.42,0],'#2c8f45')},
 dino(){hood('#49c25a');for(const[y,zz,s]of[[.24,.16,.16],[.28,-.08,.2],[.2,-.33,.18],[-.08,-.5,.18],[-.35,-.5,.15]])k.add(new T.ConeGeometry(s,.26,4,1).rotateY(Math.PI/4),'#ffb02e',[0,t+y,zz],[y<0?-1.5:0,0,0],[.5,1,1]);for(const s of[1,-1]){R([.18,.18,.12],[.24*s,t+.17,.3],'#ffffff',.05);B([.07,.1,.03],[.24*s,t+.17,.365],'#23202c')}for(const x of[-.27,-.09,.09,.27])k.K(.045,.09,[x,t-.13,.4],'#ffffff',[Math.PI,0,0])},
 bunny(){hood('#fff4fa');ear(.2,t+.45,.17,.62,'#fff4fa','#ff9ac2');R([.17,.36,.13],[-.2,t+.3,0],'#fff4fa',.05);R([.17,.3,.13],[-.27,t+.52,.08],'#fff4fa',.05,[.5,0,.6]);R([.2,.16,.08],[.3,t+.05,.4],'#ff5a8f',.03)},
 cat(){for(const s of[1,-1]){k.add(new T.ConeGeometry(.19,.3,4,1).rotateY(Math.PI/4),H,[.26*s,t+.22,0],[0,0,-.15*s],[1,1,.6]);k.add(new T.ConeGeometry(.1,.17,4,1).rotateY(Math.PI/4),'#ff9ac2',[.26*s,t+.18,.075],[0,0,-.15*s],[1,1,.5])}R([.14,.14,.12],[0,HY-HH-.04,.24],G,.05)},
 bear(){hood('#a8693f');for(const s of[1,-1])ear(.31*s,t+.2,.25,.25,'#a8693f','#f3d3a4')},chef(){R([.8,.2,.76],[0,t+.08,-.01],'#ffffff',.04);for(const[x,zz]of[[-.22,.12],[.22,.12],[0,-.2],[0,.18],[-.24,-.12],[.24,-.12]])R([.42,.32,.42],[x,t+.33,zz],'#ffffff',.13)},
 fire(){R([.86,.3,.84],[0,t+.08,-.02],'#ffcf2e',.1);R([1.0,.07,1.12],[0,t-.05,-.08],'#ffcf2e',.03);R([.12,.12,.9],[0,t+.25,-.02],'#e2452f',.04);R([.28,.26,.05],[0,t+.13,.42],'#e2452f',.03);k.star(.08,.02,[0,t+.13,.45],'#ffffff')},
 penguin(){hood('#28344f');R([.34,.12,.24],[0,t-.02,.48],'#ffa01f',.04);for(const s of[1,-1]){R([.15,.17,.05],[.23*s,t+.08,.41],'#ffffff',.03);B([.06,.08,.03],[.23*s,t+.08,.44],'#23202c')}},
 crown(){R([.62,.13,.6],[0,t+.2,0],G,.02);for(const[x,zz]of[[-.25,.25],[0,.27],[.25,.25],[-.25,-.25],[.25,-.25],[0,-.27],[-.27,0],[.27,0]])R([.11,.17,.09],[x,t+.33,zz],G,.02);for(const[x,c]of[[-.18,'#e23d3d'],[0,'#2f7df6'],[.18,'#1fa35b']])B([.07,.07,.02],[x,t+.2,.305],c,0,{glow:1.2})},
 straw(){R([1.3,.06,1.3],[0,t+.0,-.02],'#f2cf6b',.02);R([.76,.3,.76],[0,t+.15,-.02],'#f2cf6b',.09);B([.78,.09,.78],[0,t+.08,-.02],'#e2452f')},safari(){R([1.12,.07,1.16],[0,t+.0,-.02],'#d8bd84',.03);R([.8,.32,.8],[0,t+.15,-.02],'#d8bd84',.11);B([.82,.08,.82],[0,t+.07,-.02],'#7a4a2e');R([.12,.12,.04],[.28,t+.09,.4],G,.02)},
 flower(){for(let i=0;i<9;i++){const a=i*TAU/9,x=Math.sin(a)*.4,zz=Math.cos(a)*.38-.01,c=['#ff6fa5','#ffd21f','#ffffff','#a26bff'][i%4];R([.17,.13,.17],[x,t+.05,zz],c,.05,[0,a,0]);R([.07,.15,.07],[x*1.03,t+.06,zz*1.03],c==='#ffd21f'?'#ff8a1f':'#ffd21f',.02,[0,a,0])}}})[w.hat]?.();
 on('acc');({bread(){R([.66,.86,.4],[0,1.12,-.42],'#e8923a',.14);for(const y of[.86,1.1,1.34])B([.44,.06,.03],[0,y,-.63],'#ffd796',[0,0,.35]);},rock(){R([.76,.76,.56],[0,1.15,-.5],'#97928e',.16,[0,0,.12]);R([.24,.2,.1],[.16,1.3,-.77],'#7d7874',.04);R([.16,.14,.1],[-.17,1.0,-.77],'#7d7874',.04);B([.8,.07,.6],[0,1.15,-.5],'#d9a963',[0,0,.5])},
 scope(){for(const[y,s,c]of[[.86,.26,'#5a2fb0'],[1.24,.33,'#6a3ac0'],[1.62,.41,'#5a2fb0']])R([s,.42,s],[.05+(y-1.2)*.45,y,-.42],c,.05,[0,0,-.42]);for(const[y,s]of[[1.05,.35],[1.43,.43],[1.8,.47]])R([s,.08,s],[.05+(y-1.2)*.45,y,-.42],G,.02,[0,0,-.42])},
 jet(){for(const s of[1,-1]){R([.27,.66,.27],[.18*s,1.12,-.36],'#d3dae6',.08);R([.28,.1,.28],[.18*s,1.3,-.36],'#2f7df6',.03);k.add(new T.ConeGeometry(.13,.3,4,1).rotateY(Math.PI/4),'#ff8a1f',[.18*s,.64,-.36],[Math.PI,0,0],undefined,{glow:1.4})}},tail(){for(const[y,zz,s]of[[.82,-.32,.34],[.7,-.54,.27],[.6,-.74,.2],[.56,-.9,.13]])R([s,s,.28],[0,y,zz],'#49c25a',.05);for(const[y,zz]of[[1.05,-.24],[1.02,-.46],[.87,-.68]])k.add(new T.ConeGeometry(.1,.17,4,1).rotateY(Math.PI/4),'#ffb02e',[0,y,zz],0,[.5,1,1])},
 scarf(){R([.62,.14,.48],[0,1.39,0],'#ffd21f',.05);for(const s of[1,-1])for(let i=0;i<4;i++)R([.17,.05,.24],[.13*s,1.36-i*.045+(i%2)*.04,-.32-i*.2],i%2?'#ffb800':'#ffd21f',.015,[.2,.12*s,0])},bag(){R([.58,.62,.32],[0,1.08,-.37],'#b5542c',.07);R([.4,.24,.12],[0,.95,-.56],'#d06a3a',.04);R([.74,.18,.2],[0,1.46,-.36],'#4f8f4a',.08);B([.08,.2,.04],[0,1.18,-.54],G)}})[w.back]?.();
 on('shR');({pan(){B([.07,.07,.4],[-.523,.8,.3],'#22252c');k.Y(.23,.2,.07,[-.523,.8,.66],'#3a3f4b');R([.24,.03,.22],[-.523,.845,.66],'#ffffff',.01);R([.1,.06,.1],[-.5,.86,.66],'#ffc62e',.03)},ball(){on('shL');R([.36,.36,.36],[.56,.72,.24],'#ffffff',.13);for(const[x,y,zz]of[[.56,.72,.425],[.75,.72,.24],[.56,.91,.24]])R([.13,.13,.13],[x-(x>.6?.05:0),y-(y>.8?.05:0),zz-(zz>.3?.05:0)],'#23202c',.02)},
 harp(){on('shL');R([.07,.6,.07],[.56,.95,.36],G,.02,[-.35,0,0]);R([.07,.07,.4],[.56,1.2,.42],G,.02,[.3,0,0]);R([.07,.07,.4],[.56,.72,.33],G,.02,[-.6,0,0]);for(const z of[.36,.43,.5])B([.012,.38,.012],[.56,.98,z],'#fff6dc')}})[w.hand]?.();
 // 하나님의 전신 갑주
 if(f>=1){on('chest');B([.755,.1,.405],[0,.755,0],G);R([.17,.15,.04],[0,.755,.215],'#fff3b8',.02)}
 if(f>=2){on('chest');R([.76,.42,.42],[0,1.17,0],M,.06);B([.765,.045,.425],[0,.97,0],G);k.star(.11,.025,[0,1.17,.215],G,0,{glow:1.1});for(const s of[1,-1]){on(s>0?'shL':'shR');R([.37,.2,.42],[.535*s,1.36,0],M,.07);B([.375,.045,.425],[.535*s,1.27,0],G)}}
 const big=['rain','straw','safari','fire','chef','berry'].includes(w.hat),hy=big?t+.2:t-.03,hx=big?.47:.45;
 if(f===3){on('head');R([hx*2,.15,hx*1.92],[0,hy,-.01],SV,.04);for(const y of[.085,-.085])B([hx*2+.01,.035,hx*1.92+.01],[0,hy+y,-.01],G);k.star(.11,.03,[0,hy,hx*.97],G)}
 if(f===4){on('head');for(let i=0;i<18;i++){const a=.2+i/17*(TAU-.4),m=Math.max(Math.abs(Math.sin(a)),Math.abs(Math.cos(a)));R([.2,.1,.06],[Math.sin(a)/m*hx,hy+(i%2?.045:-.035),Math.cos(a)/m*hx*.97-.01],G,.02,[0,Math.abs(Math.sin(a))>Math.abs(Math.cos(a))?Math.PI/2:0,i<9?.4:-.4])}k.star(.12,.04,[0,hy+.05,hx+.02],'#fff3b8',0,{glow:1.1})}
 if(f>=3){on('shL');const x=.74;R([.07,.62,.5],[x,.95,.03],f===4?'#ffffff':'#2f7df6',.03);for(const[y,h]of[[1.25,.05],[.65,.05]])B([.085,h,.51],[x,y,.03],G);for(const z of[.27,-.21])B([.085,.62,.05],[x,.95,z],G);B([.1,.36,.08],[x+.005,.97,.03],G);B([.1,.08,.26],[x+.005,1.03,.03],G)}
 if(f===4){on('shR');const x=-.523;R([.07,.07,.26],[x,.8,.2],'#8a4a1c',.02);R([.36,.08,.08],[x,.8,.34],G,.02);R([.14,.045,.78],[x,.8,.76],'#fffbd6',.015,0,{glow:1.3});B([.04,.055,.7],[x,.8,.74],'#ffe98a',0,{glow:1.3});on('cape');const c=['#e23d3d','#2f7df6','#8a3ff0','#1fa35b','#ff6fa5'][ID.indexOf(ch)%5];for(let i=0;i<6;i++)R([.68+i*.045,.19,.045],[0,1.31-i*.17,-.235-i*.035-(w.back?.0:0)],i===5?G:c,.015,[.14,0,0])}
 if(wings)for(const s of[1,-1]){on('wing');for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){const a=1.2-i*.3-r*.05,l=.95-i*.06-r*.24;R([.13,l*.75,.05],[s*(.2+Math.cos(a)*l*.75),1.2+Math.sin(a)*l*.75,-.42+r*.045],['#ffffff','#fff3c4','#ffd76a'][r],.02,[0,0,s*(a-Math.PI/2)],{glow:1.08})}}
 return k.done(true)}
/* ---------- 재질 ---------- */
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:0}),plain=new T.MeshStandardMaterial({vertexColors:true,roughness:.7});
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t};
const blobM=new T.MeshBasicMaterial({map:cv(64,64,x=>{const g=x.createRadialGradient(32,32,4,32,32,31);g.addColorStop(0,'#10182899');g.addColorStop(.65,'#10182855');g.addColorStop(1,'#10182800');x.fillStyle=g;x.fillRect(0,0,64,64)}),transparent:true,depthWrite:false}),blobG=new T.PlaneGeometry(1.7,1.3).rotateX(-Math.PI/2);
const geos=new Map(),geo=(c,f,q,w)=>{const k=c+f+q+(w?'w':'');if(!geos.has(k))geos.set(k,build(c,f,q,w));return geos.get(k)};
const lerp=(a,b,k)=>a+(b-a)*k;
/* ---------- 움직이는 선수 ---------- */
export class Runner{
 constructor(ch,f,q=1,wings=false){if(!WHO[ch])ch=ID[0];this.ch=ch;this.f=f;this.w=wings;this.g=new T.Group();this.b={};const bs=BN.map(n=>{const b=new T.Bone();this.b[n]=b;return b});
  for(const n of BN){const p=PA[n];this.b[n].position.set(...BP[n]);if(p){this.b[n].position.sub(V(...BP[p]));this.b[p].add(this.b[n])}}
  this.b.root.updateMatrixWorld(true);this.sk=new T.Skeleton(bs);const s=new T.SkinnedMesh(geo(ch,f,q,wings),mat);s.boundingSphere=new T.Sphere(V(0,1.2,0),2);s.add(this.b.root);this.g.add(s);s.updateMatrixWorld(true);s.bind(this.sk,new T.Matrix4());
  this.blob=new T.Mesh(blobG,blobM);this.blob.position.y=.02;this.blob.renderOrder=1;this.g.add(this.blob);this.t=Math.random()*20;this.ph=0;this.act='';this.at=0;this.look=0;this.lk=0;this.ln=0;this.bl=2;this.cur={};this.y=0;this.air=0}
 do(a){this.act=a;this.at=0}
 dispose(){this.sk.dispose();this.g.removeFromParent()}
 update(dt,v=0){this.t+=dt;const t=this.t,p={},s=(n,x=0,y=0,z=0)=>p[n]=[x,y,z];let hop=0,spin=0;this.ph+=dt*(5+v*6.5);
  if((this.ln-=dt)<0){this.ln=1.4+Math.random()*2.6;this.look=Math.random()<.5?0:(Math.random()-.5)*1.1}this.lk=lerp(this.lk,v>.05?0:this.look,1-Math.exp(-dt*5));
  if(v>.05){const a=Math.sin(this.ph)*(.35+v*.65);s('hpL',-a);s('hpR',a);s('shL',a);s('shR',-a);s('chest',.05*v);hop=Math.abs(Math.cos(this.ph))*.05*v;s('cape',.55*v+Math.sin(this.ph*2)*.07);s('acc',-.04+Math.sin(this.ph*2)*.04)}
  else{const b=Math.sin(t*2);s('shL',b*.05,0,.05+b*.02);s('shR',-b*.05,0,-.05-b*.02);s('head',0,this.lk,0);s('cape',.05+b*.03);if(this.f===4)s('shR',-.35,0,-.08)}
  if(this.air){s('shL',0,0,2.7);s('shR',0,0,-2.7);s('hpL',-.5);s('hpR',.35)}
  if(this.act){this.at+=dt;const u=this.at,A=this.act,D={wave:2.2,cheer:1.9,jump:.8,spin:1,clap:1.8,dance:3.2}[A]||1;
   if(A==='wave'){s('shR',0,0,-2.6+Math.sin(u*11)*.32);s('head',0,0,-.1)}
   if(A==='cheer'){s('shL',0,0,2.75+Math.sin(u*12)*.2);s('shR',0,0,-2.75+Math.sin(u*12)*.2);hop+=Math.abs(Math.sin(u*6.6))*.28}
   if(A==='clap'){const c=Math.abs(Math.sin(u*9));s('shL',-1.5,.5-c*.35,0);s('shR',-1.5,-.5+c*.35,0)}
   if(A==='jump'){hop+=Math.sin(Math.min(1,u/D)*Math.PI)*.95;s('shL',0,0,2.7);s('shR',0,0,-2.7);s('hpL',-.5);s('hpR',.35)}
   if(A==='dance'){const c=Math.floor(u*4)%2?1:-1;s('shL',c>0?-1.6:0,0,c>0?0:1.5);s('shR',c>0?0:-1.6,0,c>0?-1.5:0);s('chest',0,c*.35,0);s('head',0,-c*.3,c*.1);s('hpL',c>0?-.4:0);s('hpR',c>0?0:-.4);hop+=Math.abs(Math.sin(u*4*Math.PI))*.12}
   if(A==='spin'){const q=Math.min(1,u/D);spin=(q*q*(3-2*q))*TAU;hop+=Math.sin(q*Math.PI)*.4;s('shL',0,0,1.5);s('shR',0,0,-1.5)}
   if(u>=D)this.act=''}
  if((this.bl-=dt)<-.13)this.bl=1.6+Math.random()*3;const k=1-Math.exp(-dt*(v>.05||this.air||this.act?24:10));for(const n of BN){const q=p[n]||[0,0,0],c=this.cur[n]||(this.cur[n]=[...q]);for(let i=0;i<3;i++)c[i]=lerp(c[i],q[i],k);this.b[n].rotation.set(c[0],c[1],c[2])}
  this.y=lerp(this.y,hop,1-Math.exp(-dt*28));this.b.root.position.y=this.y;this.b.root.rotation.y=spin;this.b.eye.scale.y=this.bl<0?.12:1;if(this.w)this.b.wing.scale.x=1+Math.sin(t*2.6)*.06;const h=1-Math.min(.5,this.y*.5);this.blob.scale.set(h,1,h)}
}
/* ---------- 화면 하나를 번갈아 쓴다 ---------- */
let soft=1,slow=0,R=null,mode='',box=null,raf=0,last=0;const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function gl(){if(R)return R;R=new T.WebGLRenderer({antialias:true,alpha:true});R.domElement.className='gl';R.domElement.setAttribute('aria-hidden','true');return R}
const lights=(s,p=1)=>{s.add(new T.HemisphereLight('#ffffff','#b9c4d8',2.2*p));const k=new T.DirectionalLight('#fff6e4',2.5*p);k.position.set(3,7,5);s.add(k);const r=new T.DirectionalLight('#bfe0ff',.8*p);r.position.set(-5,3,-4);s.add(r)};
const camOf=()=>mode==='hero'?hr.cam:mode==='map'?mp.cam:pz.cam;
function mount(el,m){gl();if(box!==el){el.prepend(R.domElement);box=el}mode=m;size();if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
function size(){if(!box)return;const w=box.clientWidth,h=box.clientHeight;if(!w||!h)return;const p=Math.min(devicePixelRatio||1,mode==='hero'?2:1.6)*soft,k=w+'x'+h+'x'+p;if(R.userData?.k!==k){R.userData={k};R.setPixelRatio(p);R.setSize(w,h,false)}const c=camOf();if(mode==='hero')frame(w/h);if(c.isPerspectiveCamera)c.aspect=w/h;c.updateProjectionMatrix()}
function loop(n){raf=0;if(!mode)return;raf=requestAnimationFrame(loop);if(document.hidden||!box.clientWidth){last=n;return}const dt=Math.min(.05,(n-last)/1000);slow=slow*.95+(n-last>34&&n-last<300?.05:0);if(slow>.6&&soft>.55){soft-=.15;slow=0}last=n;size();mode==='hero'?hero(dt):mode==='map'?map(dt):plaza(dt)}
export const stop=()=>{mode='';if(raf)cancelAnimationFrame(raf);raf=0};
/* ---------- 내 선수 ---------- */
const hr={sc:new T.Scene(),cam:new T.PerspectiveCamera(28,1,.1,50),r:null,key:'',yaw:0,vy:0,drag:null,next:2.5,fx:null,run:0};lights(hr.sc);
function frame(a){const d=a<.8?6.4/Math.max(a,.45)*.8:6.4;hr.cam.position.set(0,2,d+.5);hr.cam.lookAt(0,1.22,0)}
function fx(star){const g=new T.Group(),k=new Kit(1);k.R([2.7,.2,2.7],[0,-.11,0],'#3b8cff',.05);for(let x=-3;x<4;x++)for(let z=-3;z<4;z++)k.Y(.11,.11,.07,[x*.36,.02,z*.36],star>=10?'#ffd21f':'#5aa2ff');k.R([2.85,.12,2.85],[0,-.26,0],star>=10?'#ffb800':'#2467c9',.04);g.add(new T.Mesh(k.done(),plain));
 const orbit=(n,c,r,y,s,sp)=>{const m=new T.Group();for(let i=0;i<n;i++){const a=i*TAU/n,b=new T.Mesh(new T.BoxGeometry(s,s,s),new T.MeshBasicMaterial({color:c[i%c.length]}));b.position.set(Math.cos(a)*r,y+Math.sin(i*2.4)*.5,Math.sin(a)*r);b.rotation.set(i,i,0);m.add(b)}m.userData.s=sp;g.add(m)};
 if(star>=1)orbit(10,['#fff6b8','#ffffff'],1.35,1.2,.09,.4);if(star>=3)orbit(16,['#ff3da5','#31e4ff'],1.55,1.6,.11,-.55);if(star>=6)orbit(18,['#7dff9a','#ffe14a'],1.45,.6,.1,.8);if(star>=10)orbit(28,['#ffd21f'],1.6,.25,.12,-.3);return g}
export function setHero(el,ch,f,star){const key=[ch,f,star>=15,star>=10,star>=6,star>=3,star>=1].join();if(key!==hr.key){hr.key=key;const was=hr.r?.ch;hr.r?.dispose();hr.fx?.removeFromParent();hr.r=new Runner(ch,f,1,star>=15);hr.fx=fx(star);hr.sc.add(hr.r.g,hr.fx);if(was!==ch){hr.yaw=0;hr.vy=0}hr.r.do(was?'cheer':'wave');hr.next=4}mount(el,'hero')}
export const poke=()=>{const l=['jump','dance','wave','cheer','spin','clap'];hr.i=((hr.i??-1)+1)%6;hr.r?.do(l[hr.i]);hr.next=5};
function hero(dt){const h=hr,r=h.r;if(!r)return;if(!h.drag){h.yaw+=h.vy*dt;h.vy*=Math.exp(-dt*3);if(Math.abs(h.vy)<.25){const a=Math.atan2(Math.sin(h.yaw),Math.cos(h.yaw));h.yaw=a*Math.exp(-dt*1.4)}}
 h.run=Math.max(0,h.run-dt);if(!calm()&&(h.next-=dt)<0&&!r.act){h.next=3.5+Math.random()*4;const a=['wave','dance','jump','spin','run','cheer','dance'][Math.floor(Math.random()*7)];a==='run'?h.run=3:r.do(a)}
 h.v=lerp(h.v||0,h.run>0?.8:0,1-Math.exp(-dt*8));r.g.rotation.y=h.yaw+Math.sin(r.t*.5)*.25;r.update(dt,h.v);for(const m of h.fx.children)if(m.userData.s)m.rotation.y+=dt*m.userData.s;R.render(h.sc,h.cam)}
/* 그림 뽑기: 사이트에 쓰는 webp 는 이 함수로 만든다 */
let SR=null;export function shot(ch,f,w=320,h=420,face=false){if(!SR)SR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});SR.setPixelRatio(1);SR.setSize(w,h,false);const s=new T.Scene();lights(s);const r=new Runner(ch,f,1),c=new T.PerspectiveCamera(face?18:26,w/h,.1,30);for(let i=0;i<20;i++){r.look=0;r.ln=9;r.bl=2;r.update(.05)}r.g.rotation.y=.4;r.blob.visible=false;s.add(r.g);if(face){c.position.set(0,2.05,5.4);c.lookAt(0,1.86,0)}else{c.position.set(0,1.9,6.7);c.lookAt(0,1.33,0)}SR.render(s,c);const u=SR.domElement.toDataURL('image/webp',.88);r.dispose();return u}
/* ---------- 블록 광장 ---------- */
const pz={sc:null,cam:new T.PerspectiveCamera(50,1,.1,200),yaw:0,pit:.36,dist:8.5,eye:V(0,1,0),list:[],me:null,follow:false,input:()=>[0,0],bx:[],an:[],st:[]};
export const W=x=>(x-50)*.38,U=v=>v/.38+50;const RAD=18.6;
const stud=(a,b)=>cv(128,128,x=>{x.fillStyle=a;x.fillRect(0,0,128,128);for(const X of[32,96])for(const Y of[32,96]){x.fillStyle='#0000001f';x.beginPath();x.arc(X+3,Y+4,20,0,7);x.fill();x.fillStyle=b;x.beginPath();x.arc(X,Y,19,0,7);x.fill();x.strokeStyle='#ffffff40';x.lineWidth=3;x.beginPath();x.arc(X,Y,17,2.6,5.2);x.stroke()}});
const plate=(w,d,t,n)=>{t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(w/n,d/n);return new T.Mesh(new T.PlaneGeometry(w,d).rotateX(-Math.PI/2),new T.MeshStandardMaterial({map:t,roughness:.75}))};
const tree=(k,X,Z,z,c,y=0)=>{k.B([.4*z,1.5*z,.4*z],[X,y+.75*z,Z],'#8a5230');k.R([2*z,.9*z,2*z],[X,y+1.8*z,Z],c,.08);k.R([1.4*z,.8*z,1.4*z],[X,y+2.6*z,Z],c,.08);k.R([.7*z,.5*z,.7*z],[X,y+3.2*z,Z],c,.06)};
function label(t,w,h,bg,fg='#ffffff'){return new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:cv(1024,Math.round(1024*h/w),x=>{const H=x.canvas.height;x.fillStyle=bg;x.fillRect(0,0,1024,H);x.strokeStyle='#ffffff';x.lineWidth=16;x.strokeRect(14,14,996,H-28);x.fillStyle=fg;x.font=`900 ${H*.58}px "Noto Sans KR","Apple SD Gothic Neo",sans-serif`;x.textAlign='center';x.textBaseline='middle';x.fillText(t,512,H*.53)})}))}
function world(){const s=pz.sc=new T.Scene();s.background=new T.Color('#7cc4ff');s.fog=new T.Fog('#b5defc',38,105);lights(s,.95);const k=new Kit(1),bx=pz.bx;let sd=7;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
 // solid: 올라설 수 있는 상자(가운데 x,z · 크기 · 윗면 높이 · 두께)
 const solid=(X,Z,w,d,top,h,c,r=.06)=>{bx.push([X,Z,w/2,d/2,top,top-h]);k.R([w,h,d],[X,top-h/2,Z],c,r)},wall=(X,Z,w,d,top)=>bx.push([X,Z,w/2,d/2,top,0]);
 const g=plate(240,240,stud('#4fae4a','#5abf55'),2);g.position.y=-.03;s.add(g);const f=plate(28,28,stud('#c9d2de','#d8e0ea'),2);f.position.y=.005;s.add(f);
 for(const[x,z,w,d]of[[0,-14.2,29,.5],[0,14.2,29,.5],[-14.2,0,.5,28],[14.2,0,.5,28]])k.B([w,.08,d],[x,.03,z],'#ffffff');
 // 출발 자리
 solid(0,0,5,5,.3,.3,'#8b95a5',.05);k.B([4.2,.04,4.2],[0,.31,0],'#eef2f7');k.star(1.3,.03,[0,.33,0],'#ffcf2e',[-Math.PI/2,0,0]);
 // 점프 길: 낮은 발판에서 깃발 탑까지
 const RB=['#ff4d4d','#ff9330','#ffd42e','#4fce5d','#35a7ff','#7a5cff','#ff62b0'];const path=[[5.2,5.5,.7],[7.6,7,1.3],[10.2,7.6,1.9],[12.4,5.6,2.5],[12.7,2.6,3.1],[12.5,-.6,3.7],[11.6,-3.7,4.3],[9.2,-5.6,4.9]];path.forEach(([x,z,t],i)=>{solid(x,z,1.9,1.9,t,.45,RB[i%7]);k.B([.18,Math.max(.1,t-.45),.18],[x,(t-.45)/2,z],'#5c6675')});
 solid(6.2,-7.2,3.4,3.4,5.4,5.4,'#f2f5fa');for(let y=0;y<5;y++)k.B([3.44,.25,3.44],[6.2,.6+y*1.05,-7.2],RB[y]);k.B([.14,3,.14],[6.2,6.9,-7.2],'#eef2f7');k.B([1.5,.9,.08],[7,7.9,-7.2],'#ff4d4d');k.star(.26,.03,[7,7.9,-7.14],'#ffd42e');
 // 미끄럼틀 집, 계단 무대, 나무, 블록 더미
 [[-7,-7,4.6,1,'#35a7ff'],[-7,-7.4,3.6,1.9,'#ff9330'],[-7,-7.8,2.6,2.8,'#ffd42e'],[-7,-8.2,1.6,3.7,'#ff4d4d']].forEach(([x,z,w,t,c])=>solid(x,z,w,w,t,.95,c));
 for(let i=0;i<4;i++)solid(-11.6+i*.0,3+i*1.25,3,1.25,.45*(i+1),.45*(i+1),RB[(i+3)%7]);solid(-11.6,9.4,3,4,1.8,1.8,'#7a5cff');k.R([3.2,.3,4.2],[-11.6,5,9.4],'#ff62b0',.08);for(const[a,b]of[[-1.35,-1.8],[1.35,-1.8],[-1.35,1.8],[1.35,1.8]])k.B([.2,3.2,.2],[-11.6+a,3.4,9.4+b],'#ffffff');
 for(const[x,z,c]of[[3.5,11.5,0],[4.8,11.5,2],[4.1,11.5,4]])c===4?solid(x,z,1.25,1.25,2.5,1.25,RB[c]):solid(x,z,1.25,1.25,1.25,1.25,RB[c]);
 const GR=['#3fa34d','#58bd4c','#2f8f5b','#7ccf52'];for(const[x,z]of[[-15.6,-13],[15.6,-13],[-15.6,13],[15.6,13],[0,16.4],[-16.4,-2]]){tree(k,x,z,1.15,GR[Math.floor(rnd()*4)]);wall(x,z,.6,.6,9)}
 for(let i=0;i<58;i++){const a=i*TAU/58+rnd()*.1,r=26+rnd()*20;tree(k,Math.cos(a)*r,Math.sin(a)*r,1.3+rnd()*1.1,GR[Math.floor(rnd()*4)])}
 for(let i=0;i<16;i++){const a=i*TAU/16,w=12+rnd()*10,h=6+rnd()*12,x=Math.cos(a)*82,z=Math.sin(a)*82;k.B([w,h,w],[x,h/2,z],['#6fae5c','#83bd6a','#5c9d63'][i%3]);k.B([w*.7,h*.5,w*.7],[x,h*1.2,z],['#83bd6a','#97ca7a','#6fae72'][i%3]);if(h>13)k.B([w*.45,h*.35,w*.45],[x,h*1.6,z],'#ffffff')}
 for(let i=0;i<9;i++){const a=i*TAU/9+.25;if(Math.abs(Math.cos(a))<.3)continue;const x=Math.cos(a)*20.8,z=Math.sin(a)*20.8;k.B([.2,3.4,.2],[x,1.7,z],'#3a4354');k.R([.6,.6,.6],[x,3.6,z],'#fff3b0',.08,0,{glow:1.3})}
 // 문과 집
 for(const q of[-1,1]){k.B([1,5.4,1],[q*4.6,2.7,-17.4],'#35a7ff');k.B([1.2,.5,1.2],[q*4.6,5.5,-17.4],'#ffffff');wall(q*4.6,-17.4,1,1,9)}k.B([10.4,2,.9],[0,6.4,-17.4],'#ff4d4d');const l=label('말씀 마라톤',9.6,1.6,'#ff4d4d');l.position.set(0,6.4,-16.9);s.add(l);
 const house=(X,Z,c,r)=>{k.B([5,3.4,4],[X,1.7,Z],c);for(let i=0;i<4;i++)k.B([5.6-i*1.35,.55,4.6],[X,3.65+i*.55,Z],r);k.B([1,1.9,.1],[X,.95,Z+2.02],'#7a4a2e');for(const q of[-1.6,1.6])k.B([.9,.9,.1],[X+q,2,Z+2.02],'#bdeaff')};house(-14,-24,'#fff0d2','#ff7a4d');house(14,-24,'#d9ecff','#4a7dff');house(-23,-19,'#ffe0ec','#ff62b0');
 s.add(new T.Mesh(k.done(),plain));
 const cl=new Kit(.4);for(let i=0;i<15;i++){const a=i*TAU/15+rnd()*.3,r=45+rnd()*22,y=17+rnd()*12;for(const[p,q,w]of[[0,0,7],[2.5,.9,4.5],[-2.6,.5,4]])cl.B([w,1.7,3.6],[Math.cos(a)*r+p,y+q,Math.sin(a)*r],'#ffffff')}const cm=new T.Mesh(cl.done(),new T.MeshBasicMaterial({color:'#ffffff',fog:false}));s.add(cm);pz.an.push(t=>cm.rotation.y=t*.008);
 // 모으는 별 12개
 const sg=new Kit(1).star(.34,.1,[0,0,-.05],'#ffcf2e',0,{glow:1.15}).done();[...path.filter((_,i)=>i%2).map(p=>[p[0],p[1],p[2]]),[6.2,-6.3,5.4],[-7,-8.2,3.7],[-11.6,9.4,1.8],[4.1,11.5,2.5],[-4,8,0],[-10,-1,0],[1,-11,0],[8,1,0]].forEach(([x,z,y],i)=>{const m=new T.Mesh(sg,plain);m.position.set(x,y+.95,z);s.add(m);pz.st.push(m);pz.an.push(t=>{m.rotation.y=t*2.4+i;m.position.y=y+.95+Math.sin(t*3+i)*.09})})}
const G=.32,top=(x,z,y,r=G)=>{let t=0;for(const b of pz.bx)if(Math.abs(x-b[0])<b[2]+r&&Math.abs(z-b[1])<b[3]+r&&b[4]<=y+.4&&b[4]>t)t=b[4];return t},hit=(x,z,y)=>pz.bx.some(b=>Math.abs(x-b[0])<b[2]+G&&Math.abs(z-b[1])<b[3]+G&&b[4]>y+.4&&b[5]<y+1.9);
const free=(a,x,z)=>{const y=a.wy||0;if(hit(x,z,y)){if(!hit(x,a.wz,y))z=a.wz;else if(!hit(a.wx,z,y))x=a.wx;else{x=a.wx;z=a.wz}}const d=Math.hypot(x,z);if(d>RAD){x*=RAD/d;z*=RAD/d}return[x,z]};
const open=(x,z)=>{for(let i=0;i<60&&hit(x,z,0);i++){x+=Math.cos(i*2.4)*(.3+i*.08);z+=Math.sin(i*2.4)*(.3+i*.08)}return[x,z]};
function join(list){const keep=new Map(pz.list.map(a=>[a.id,a]));for(const a of pz.list)if(!list.includes(a)){a.r3?.dispose();a.r3=null}for(const a of list)if(!a.r3){a.r3=new Runner(a.ch,a.f,list.length>16?.34:.7);pz.sc.add(a.r3.g);const p=keep.get(a.id);[a.wx,a.wz]=p?.wx!=null?[p.wx,p.wz]:open(W(a.x),W(a.y));a.wy=p?.wy??0;a.vy=0;a.yaw=p?.yaw??Math.random()*.8-.4;a.v=0}pz.list=list}
export function setPlaza(el,list,me,o){if(!pz.sc)world();if(pz.home){pz.home=false;pz.yaw=0;pz.pit=.36}join(list);pz.me=me;pz.input=o.input;pz.follow=o.follow;mount(el,'plaza')}
export function setHome(el){if(!pz.sc)world();if(!pz.home){pz.home=true;pz.pit=.24;pz.yaw=.3;pz.follow=false;pz.me=null;pz.input=()=>[0,0];join(['b09','b11','b05','b18','b20','b12','b23','b17','b02','b13'].map((ch,i)=>{const a=i*TAU/10;return{id:'h'+i,ch,f:i%5,x:50+Math.cos(a)*14,y:50+Math.sin(a)*14,rove:1}}))}mount(el,'plaza')}
export const setMe=(a,f)=>{pz.me=a;if(f!=null)pz.follow=f};
export const act=(a,n)=>{if(!a?.r3)return;if(n==='jump'&&a===pz.me){if(!a.air){a.vy=9.4;a.air=1}}else a.r3.do(n)};
export const turn=(dx,dy)=>{pz.yaw-=dx*.007;pz.pit=Math.max(.1,Math.min(1.1,pz.pit+dy*.005))};
export const zoom=d=>pz.dist=Math.max(4.5,Math.min(20,pz.dist*d));
const ray=new T.Raycaster();
export function pick(cx,cy){const b=R.domElement.getBoundingClientRect(),n=new T.Vector2((cx-b.left)/b.width*2-1,1-(cy-b.top)/b.height*2);ray.setFromCamera(n,pz.cam);let h=null,hd=1e9;const c=V(0,0,0);for(const a of pz.list){c.set(a.wx,(a.wy||0)+1.15,a.wz);const d=ray.ray.distanceToPoint(c),t=c.distanceTo(ray.ray.origin);if(d<.85&&t<hd){hd=t;h=a}}const p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),-(pz.me?.wy||0)),V(0,0,0));return{a:h,at:p&&Math.hypot(p.x,p.z)<24?[U(p.x),U(p.z)]:null}}
function plaza(dt){const t=(pz.t=(pz.t||0)+dt),me=pz.me,[ix,iy]=pz.input();for(const f of pz.an)f(t);
 for(const a of pz.list){let vx=0,vz=0,sp=0;const mine=a===me,drive=mine&&(ix||iy);if(a.rove&&Math.random()<dt*.35){a.x=50+(Math.random()-.5)*50;a.y=50+(Math.random()-.5)*50}
  if(drive){const l=Math.hypot(ix,iy),c=Math.cos(pz.yaw),s=Math.sin(pz.yaw);vx=(ix*c+iy*s)/l;vz=(-ix*s+iy*c)/l;sp=6.4*Math.min(1,Math.max(.35,l));pz.follow=true}
  else{const dx=W(a.x)-a.wx,dz=W(a.y)-a.wz,d=Math.hypot(dx,dz);if(d>.12){vx=dx/d;vz=dz/d;sp=Math.min(a.net?Math.max(3,d/2.4):mine?5.5:3.2,d/dt)}}
  if(sp){const ox=a.wx,oz=a.wz;if(a.net){a.wx+=vx*sp*dt;a.wz+=vz*sp*dt}else[a.wx,a.wz]=free(a,ox+vx*sp*dt,oz+vz*sp*dt);if(drive||(!a.net&&Math.hypot(a.wx-ox,a.wz-oz)<sp*dt*.3)){a.x=U(a.wx);a.y=U(a.wz)}const y=Math.atan2(vx,vz);a.yaw+=Math.atan2(Math.sin(y-a.yaw),Math.cos(y-a.yaw))*(1-Math.exp(-dt*13));a.idle=0}
  else if((a.idle=(a.idle||0)+dt)>1.2&&!mine){const y=Math.atan2(pz.cam.position.x-a.wx,pz.cam.position.z-a.wz);a.yaw+=Math.atan2(Math.sin(y-a.yaw),Math.cos(y-a.yaw))*(1-Math.exp(-dt*2.2));if(!calm()&&!a.r3.act&&Math.random()<dt*.07)a.r3.do(['wave','jump','clap','cheer','dance'][Math.floor(Math.random()*5)])}
  if(mine){const gr=top(a.wx,a.wz,a.wy);a.vy-=25*dt;a.wy+=a.vy*dt;if(a.wy<=gr&&a.vy<=0){a.wy=gr;a.vy=0;a.air=0}else if(a.wy>gr+.06)a.air=1;a.r3.air=a.air;a.r3.blob.position.y=gr-a.wy+.02;for(const m of pz.st)if(m.visible&&Math.hypot(m.position.x-a.wx,m.position.z-a.wz)<.85&&Math.abs(m.position.y-a.wy-1)<1.1){m.visible=false;a.r3.do('cheer');const n=pz.st.filter(q=>!q.visible).length;dispatchEvent(new CustomEvent('star',{detail:[n,pz.st.length]}));if(n===pz.st.length)setTimeout(()=>pz.st.forEach(q=>q.visible=true),6000)}}
  else{a.r3.air=0;const gr=a.net?top(a.wx,a.wz,99):top(a.wx,a.wz,a.wy||0);a.wy=lerp(a.wy||0,gr,1-Math.exp(-dt*12));a.r3.blob.position.y=.02}
  a.v=lerp(a.v,Math.min(1,sp/5.5),1-Math.exp(-dt*12));a.r3.g.position.set(a.wx,a.wy,a.wz);a.r3.g.rotation.y=a.yaw;a.r3.update(dt,a.air?0:a.v)}
 if(pz.home&&!calm())pz.yaw+=dt*.07;const f=pz.follow&&me,k=1-Math.exp(-dt*7),up=pz.cam.aspect<.8;pz.eye.x=lerp(pz.eye.x,f?me.wx:0,k);pz.eye.z=lerp(pz.eye.z,f?me.wz:0,k);pz.eye.y=lerp(pz.eye.y,f?me.wy:0,k);const want=pz.home?(up?17:13):f?pz.dist*(up?1.2:1):pz.dist*(up?2.6:2.1);pz.cd=lerp(pz.cd||want,want,k);
 const cp=Math.cos(pz.pit),y=pz.eye.y,near=d=>{const X=pz.eye.x+Math.sin(pz.yaw)*cp*d,Z=pz.eye.z+Math.cos(pz.yaw)*cp*d,Y=y+1.4+Math.sin(pz.pit)*d;return pz.bx.some(b=>Math.abs(X-b[0])<b[2]+.3&&Math.abs(Z-b[1])<b[3]+.3&&Y<b[4]+.25&&Y>b[5]-.25)};let lim=pz.cd;if(f)for(let d=1.4;d<pz.cd;d+=.25)if(near(d)){lim=Math.max(1.6,d-.3);break}pz.cl=lim<(pz.cl??lim)?lim:lerp(pz.cl??lim,lim,1-Math.exp(-dt*4));const cy=pz.cl;pz.cam.position.set(pz.eye.x+Math.sin(pz.yaw)*cp*cy,y+1.4+Math.sin(pz.pit)*cy,pz.eye.z+Math.cos(pz.yaw)*cp*cy);pz.cam.lookAt(pz.eye.x,y+1.5,pz.eye.z);R.render(pz.sc,pz.cam);
 const w=box.clientWidth,h=box.clientHeight,v=V(0,0,0);for(const a of pz.list){if(!a.el)continue;v.set(a.wx,a.wy+2.6+a.r3.y,a.wz).project(pz.cam);const vis=v.z<1&&Math.abs(v.x)<1.1;a.el.style.visibility=vis?'':'hidden';if(vis){a.el.style.transform=`translate(${((v.x+1)/2*w).toFixed(1)}px,${((1-v.y)/2*h).toFixed(1)}px)`;a.el.style.zIndex=1000-Math.round(v.z*900)}}}
/* ---------- 달리기 코스: 지도 좌표(1536x1024)를 그대로 3D 바닥에 놓는다 ---------- */
const TI=.96,SI=Math.sin(TI),X=x=>(x-768)/40,Z=y=>(y-512)/40/SI,mp={sc:null,cam:new T.OrthographicCamera(-19.2,19.2,12.8,-12.8,.1,200),list:[]};mp.cam.position.set(0,Math.sin(TI)*60,Math.cos(TI)*60);mp.cam.lookAt(0,0,0);
function course(P){const s=mp.sc=new T.Scene();s.background=new T.Color('#5abf55');lights(s,.86);const k=new Kit(.6);let sd=11;const rnd=()=>(sd=sd*16807%2147483647)/2147483647,near=(x,y,r)=>P.some(p=>Math.hypot(p[0]-x,p[1]-y)<r);
 // 구역 바닥
 const zone=(x0,y0,x1,y1,a,b,h=0)=>{const w=(x1-x0)/40,d=(y1-y0)/40/SI,m=plate(w,d,stud(a,b),1);m.position.set(X((x0+x1)/2),-.02+h,Z((y0+y1)/2));s.add(m)};
 zone(-300,800,1836,1400,'#4fae4a','#5abf55');zone(-300,530,1050,800,'#6cbf4b','#79cc58');zone(1050,530,1836,800,'#8fcf4f','#9cdb5d');zone(1050,300,1836,530,'#f0d592','#f7e0a4');zone(620,300,1050,530,'#e9f2fb','#f8fcff');zone(-300,300,620,530,'#ffb3cf','#ffc4da');zone(-300,110,620,300,'#b9a2ff','#c8b5ff');zone(620,110,1010,300,'#79d07a','#88dc88');zone(1010,110,1836,300,'#59b7ea','#6cc4f3');zone(-300,-300,620,110,'#8fd3ff','#9fdcff');zone(620,-300,1130,110,'#e8a35c','#f0b16d');zone(1130,-300,1836,110,'#4fae4a','#5abf55');
 // 달리는 길
 const RB=['#ff5a5a','#ff9a3d','#ffd42e','#58d063','#3ea9ff','#8a6bff','#ff6db6'];const strip=(hw,y,col)=>{const g=new T.BufferGeometry(),p=[],c=[],n=[];let acc=0,q=null;for(let i=0;i<P.length;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],x=X(b[0])-X(a[0]),z=Z(b[1])-Z(a[1]),l=Math.hypot(x,z)||1,cx=X(P[i][0]),cz=Z(P[i][1]),e=[[cx+z/l*hw,cz-x/l*hw],[cx-z/l*hw,cz+x/l*hw]];if(q){acc+=Math.hypot(cx-q[1],cz-q[2]);const k=col(acc),[A,B]=q[0],[C,D]=e;for(const v of[A,B,C,C,B,D]){p.push(v[0],y,v[1]);n.push(0,1,0);c.push(k.r,k.g,k.b)}}q=[e,cx,cz]}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));s.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide})))};
 const wc=new T.Color('#ffffff'),gc=new T.Color('#c3ccd9'),RC=RB.map(c=>[new T.Color(c),new T.Color(c).lerp(wc,.2)]);for(let i=0;i<8;i++)strip(1.27,.02+i*.035,()=>gc);strip(1.27,.3,()=>wc);strip(1.05,.34,d=>RC[Math.floor(d/6)%7][Math.floor(d/1.2)%2]);
 const LM=[[690,775],[930,775],[1370,790],[1150,475],[870,500],[480,500],[190,240],[830,268],[1320,262],[1450,275],[150,80],[330,55],[530,90],[1290,60],[1420,60]];const put=(x,y,r,f,tall=1.5)=>{if(LM.some(m=>Math.hypot(m[0]-x,(m[1]-y)*1.3)<105)||near(x,y,r+38)||near(x,y-tall*23,r+26))return;f(X(x),Z(y))},GR=['#3fa34d','#58bd4c','#2f8f5b'];
 for(let i=0;i<260;i++){const x=rnd()*1536,y=rnd()*1024,z=.45+rnd()*.35,c=GR[i%3];put(x,y,16,(a,b)=>{if(y>530||(y<110&&x>1130)||(y>110&&y<300&&x>620&&x<1010))tree(k,a,b,z,c);else if(y>300&&x>1050)i%3?k.R([.5,.3,.5],[a,.15,b],['#ff9330','#ffffff','#35c0c4'][i%3],.05):(k.B([.2,1.7,.2],[a,.85,b],'#a5673a'),[0,1,2,3].forEach(q=>k.B([1,.12,.3],[a+Math.cos(q*1.57)*.45,1.7,b+Math.sin(q*1.57)*.45],'#3fa34d',[0,-q*1.57,0])));else if(y>300&&x>620)tree(k,a,b,z,i%2?'#ffffff':'#cfe6f7');else if(y>300)k.R([.8*z*2,.8*z*2,.8*z*2],[a,.8*z,b],RB[i%7],.05,[0,rnd(),0]);else if(y<110&&x>620){k.R([.42,1.5,.42],[a,.75,b],'#3fa34d',.08);k.R([.9,.28,.28],[a+.25,.8,b],'#3fa34d',.06);k.R([.28,.6,.28],[a+.6,1.05,b],'#3fa34d',.06)}else if(y<110)k.R([1.3,.5,.8],[a,.3,b],'#ffffff',.1);else if(x<620){k.B([.12,1.2,.12],[a,.6,b],'#ffffff');k.R([.6,.7,.6],[a,1.5,b],RB[i%7],.1)}},2)}
 // 구역마다 큰 볼거리
 const at=(x,y,f)=>f(X(x),Z(y));for(const[x,c]of[[690,'#ff7a4d'],[930,'#3ea9ff']])at(x,775,(a,b)=>{for(let i=0;i<4;i++)k.B([2.4-i*.6,.4,1.8],[a,.2+i*.4,b],i%2?'#ffffff':c)});
 at(1370,790,(a,b)=>{k.R([1.1,2,1.1],[a,1,b],'#fff0d2',.05);k.B([1.3,.4,1.3],[a,2.1,b],'#ff5a5a');const g=new T.Group();const q=new Kit(.6);for(let i=0;i<4;i++)q.B([.3,1.5,.08],[Math.sin(i*1.57)*.8,Math.cos(i*1.57)*.8,0],'#ffffff',[0,0,-i*1.57]);g.add(new T.Mesh(q.done(),plain));g.position.set(a,1.9,b+.75);s.add(g);mp.an=[t=>g.rotation.z=t]});
 at(1150,475,(a,b)=>{k.B([5,.06,1.7],[a,.04,b],'#4fc3f7');k.B([1,.35,.5],[a,.25,b],'#ff5a5a');k.B([.08,1.2,.08],[a,.9,b],'#ffffff');k.B([.6,.7,.05],[a+.33,1.1,b],'#ffffff')});
 at(870,500,(a,b)=>{for(const[y,w]of[[.5,1.3],[1.35,1],[2,.75]])k.R([w,w*.75,w],[a,y,b],'#ffffff',.1);k.B([.8,.12,.8],[a,2.35,b],'#23262e');k.B([.5,.45,.5],[a,2.6,b],'#23262e');k.B([.1,.1,.35],[a,2,b+.5],'#ff9330')});
 at(480,500,(a,b)=>{for(let i=0;i<3;i++)for(let j=0;j<3-i;j++)k.R([.95,.95,.95],[a+(j-(2-i)/2)*1,.5+i*.96,b],RB[(i*3+j)%7],.06)});
 at(190,262,(a,b)=>{const g=new T.Group(),q=new Kit(.6);for(let i=0;i<8;i++){const w=i*.785;q.B([1.7,.1,.1],[Math.cos(w)*.85,Math.sin(w)*.85,0],'#ffffff',[0,0,w]);q.R([.5,.5,.4],[Math.cos(w)*1.7,Math.sin(w)*1.7,0],RB[i%7],.06)}g.add(new T.Mesh(q.done(),plain));g.position.set(a,2.1,b);s.add(g);(mp.an||=[]).push(t=>g.rotation.z=t*.3);for(const e of[-.6,.6])k.B([.14,2.2,.14],[a+e,1.05,b-.3],'#5c6675',[0,0,e*.5])});
 at(830,268,(a,b)=>{k.B([3.4,.06,1.5],[a,.04,b],'#4fc3f7');for(let i=0;i<14;i++){const w=i*.45;k.R([.28,.3,.28],[a+Math.cos(w)*2,.2,b+Math.sin(w)*1],['#ff6db6','#ffd42e','#ffffff'][i%3],.05)}});
 at(1320,262,(a,b)=>{k.B([2.6,.6,1.1],[a,.35,b],'#ff5a5a');k.B([1.4,.6,.8],[a-.2,.95,b],'#ffffff');k.B([.4,.7,.4],[a-.4,1.55,b],'#ffd42e')});at(1450,285,(a,b)=>{for(let i=0;i<4;i++)k.B([.8-i*.1,.65,.8-i*.1],[a,.33+i*.65,b],i%2?'#ffffff':'#ff5a5a');k.B([.5,.35,.5],[a,2.75,b],'#ffe88a',0,{glow:1.3})});
 for(const[x,y,c]of[[150,80,'#ff5a5a'],[330,55,'#ffd42e'],[530,90,'#8a6bff']])at(x,y,(a,b)=>{const g=new T.Group(),q=new Kit(.6);q.R([1.5,1.5,1.5],[0,1.6,0],c,.25);q.B([1.54,.3,1.54],[0,1.6,0],'#ffffff');q.B([.5,.4,.5],[0,.2,0],'#8a5230');for(const e of[-.2,.2])q.B([.05,.5,.05],[e,.6,.2],'#5c3018');g.add(new T.Mesh(q.done(),plain));g.position.set(a,.3,b);s.add(g);(mp.an||=[]).push(t=>g.position.y=.4+Math.sin(t*.9+x)*.25)});
 for(const[x,h]of[[700,1.6],[790,2.3],[1050,1.9]])at(x,85,(a,b)=>{k.B([1.6,h,1.2],[a,h/2,b],'#c9713a');k.B([1.2,h*.35,1],[a,h*1.1,b],'#dc8a4d')});
 at(1366,118,(a,b)=>{for(let i=0;i<3;i++)k.B([7-i*.1,.5,.9],[a,.3+i*.5,b-.6-i*.55],['#3ea9ff','#ffffff','#ff5a5a'][i]);for(const q of[-1,1]){k.B([.35,2.6,.35],[a+q*1.5,1.3,b+.9],'#ffd42e')}for(let i=0;i<8;i++)for(let j=0;j<2;j++)k.B([.42,.32,.3],[a-1.47+i*.42,2.45+j*.32,b+.9],(i+j)%2?'#ffffff':'#1b1f27')});
 at(1440,945,(a,b)=>{for(let i=0;i<2;i++)for(let j=0;j<6;j++)k.B([.34,.02,.34],[a-.6+i*.34,.35,b-.85+j*.34],(i+j)%2?'#ffffff':'#1b1f27')});
 s.add(new T.Mesh(k.done(),plain));mp.an||=[]}
export function setMap(el,P,list,sc){if(!mp.sc)course(P);const keep=new Map(mp.list.map(a=>[a.id,a]));const next=list.map(o=>{const p=keep.get(o.id);let r=p&&p.r.ch===o.ch&&p.r.f===o.f?p.r:null;if(r)keep.delete(o.id);else{r=new Runner(o.ch,o.f,.34);mp.sc.add(r.g)}r.g.position.set(X(o.x),.33,Z(o.y));r.g.scale.setScalar(sc);r.g.rotation.y=Math.atan2(o.dx,(o.dy||0)/SI)*.5;return{id:o.id,r}});for(const a of keep.values())a.r.dispose();mp.list=next;mount(el,'map')}
export function mapShot(P,w=1536,h=1024){if(!mp.sc)course(P);if(!SR)SR=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});SR.setPixelRatio(1);SR.setSize(w,h,false);SR.render(mp.sc,mp.cam);return SR.domElement.toDataURL('image/webp',.85)}
function map(dt){const t=(mp.t=(mp.t||0)+dt);for(const f of mp.an)f(t);for(const a of mp.list)a.r.update(dt,calm()?0:.75);R.render(mp.sc,mp.cam)}
addEventListener('resize',()=>mode&&size());
export const drag=d=>{hr.drag=d},spinBy=(dx,dt)=>{hr.yaw+=dx*.011;hr.vy=dx*.011/Math.max(.008,dt)};
export const info=()=>({...R?.info.render,me:pz.me&&[pz.me.wx,pz.me.wy,pz.me.wz]});
