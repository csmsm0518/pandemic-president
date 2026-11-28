/* ---------- 겨울 이벤트 미니게임 「산타 대통령의 선물 배달」 ----------
   크리스마스 이브 밤, 대통령이 썰매를 타고 도시 위를 날며 굴뚝마다 선물을 떨어뜨린다. 겨울 철(gfSeason: 11/20 ~ 2월 말)에만 미니게임 목록에 보인다.
   할 일은 하나: 누르면(Space · ↓ · Enter) 선물을 떨어뜨린다. 선물은 썰매의 빠르기를 그대로 안고 앞으로 날아가며 떨어지므로, 굴뚝이 오기 조금 전에 놓아야 한다.
   · 굴뚝에 쏙: 배달 성공. 가운데로 쏙 들어가면 「정확히!」. 연달아 넣으면 콤보 배율(4번마다 ×0.5, 최대 ×3).
   · 배달에 성공하면 선물 하나가 자루로 돌아온다(그래서 다 넣으면 줄지 않는다). 콤보 5번마다 하나 더. 지붕 · 길에 떨어뜨리면 그 선물은 잃는다.
   · 자가격리 가정(문에 빨간 리본): 응원 선물 +50. 광장 트리 꼭대기 별 자리: +500. 황금 선물(10번째마다): 점수 ×3.
   · 연기 나는 굴뚝: 난로가 켜져 있다. 넣으면 선물이 타 버리고 콤보가 끊긴다.
   · 기자단 드론: 선물을 가로챈다. 눈보라: 바람이 선물을 밀어낸다(화면 위 바람 표시).
   · 23:00에 출발해 06:00 새벽이 되면 배달 끝(120초). 남은 선물은 하나에 100점. 자루가 비면 거기서 끝.
   좌표: x는 칸(오른쪽이 앞), y는 땅에서 위로 칸. 썰매는 화면 왼쪽 24% 자리에 머물고 땅이 왼쪽으로 흐른다.
   기록: 가장 높은 점수. 이 기기의 기록은 MEM.gift(v1). 명예의 전당 서버(Apps Script)가 이 게임을 아직 받지 않으므로 기록은 이 기기와 레벨 XP에만 남긴다. */
const GF_G=24,GF_K=.32,GF_DUR=120,GF_SACK=10,GF_MAX=20,GF_ALT=10.4;
function gfMem(){let m=MEM.gift;if(!m||m.v!==1)m=MEM.gift={v:1,best:0,runs:0,dawn:0,hits:0};return m;}
function gfRng(s){return ()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296;};}
function giftOpen(back){if(document.getElementById('gift'))return;try{if(CINE)cineClose();}catch(e){}window.scrollTo(0,0);back=back||home;
  try{bgmSet(BGM.trk,false);}catch(e){}
  const w=document.createElement('div');w.id='gift';w.className='gf';w.setAttribute('role','dialog');w.setAttribute('aria-label','산타 대통령의 선물 배달');
  w.innerHTML='<canvas id="gfC"></canvas><div class="gf-hud"><button type="button" class="gf-x" id="gfX" aria-label="미니게임으로">✕</button>'+
    '<div class="gf-mid"><b id="gfS">0</b><small><span id="gfT"></span><span id="gfN"></span><span id="gfB"></span></small></div>'+
    '<div class="gf-r"><button type="button" class="gf-p" id="gfP" aria-label="일시정지"><i></i><i></i></button></div></div>'+
    '<div class="gf-ban" id="gfBan" aria-live="polite"></div><div class="gf-ov" id="gfOv"></div>';
  document.body.appendChild(w);document.body.style.overflow='hidden';
  const $=id=>document.getElementById(id),cv=$('gfC'),g=cv.getContext('2d'),D=Math.min(2,window.devicePixelRatio||1),FF=getComputedStyle(document.body).fontFamily;
  const RR=(a,b,c,d,r)=>{g.beginPath();if(g.roundRect)g.roundRect(a,b,c,d,Math.max(0,Math.min(r,c/2,d/2)));else g.rect(a,b,c,d);};
  const snd=f=>{try{f();}catch(e){}};
  const coarse=(()=>{try{return matchMedia('(pointer:coarse)').matches;}catch(e){return false;}})();
  const RM=(()=>{try{return matchMedia('(prefers-reduced-motion: reduce)').matches;}catch(e){return false;}})();
  const INK='#1b2238';
  // ----- 상태 -----
  let st='brief',rnd=Math.random,T=0,camX=0,v=4.6,B=[],GF=[],DR=[],FX=[],POP=[],SN=[],nextX=0,nBld=0,treeAt=16,
    score=0,sack=GF_SACK,combo=0,bestCombo=0,hits=0,perf=0,drops=0,lastDrop=-9,wind=0,windT=0,windTo=0,nextGust=34,nextDrone=26,
    cause='',quit=false,run=0,live=true,prev=0,raf=0,banT=0,hudK='',pst='run',dawn=false,endT=0,shake=0,
    W=0,H=0,u=40,GY=0,SL=3,VW=10,LW=2,bob=0,hint=true;
  const lerp=(a,b,k)=>a+(b-a)*k,cl=(x,a,b)=>Math.max(a,Math.min(b,x));
  const sx=x=>(x-camX)*u,sy=y=>GY-y*u;
  const slX=()=>camX+SL,slY=()=>GF_ALT+bob;
  const fit=()=>{W=innerWidth;H=innerHeight;cv.width=Math.round(W*D);cv.height=Math.round(H*D);cv.style.width=W+'px';cv.style.height=H+'px';
    u=Math.min(H/15.5,W/11);VW=W/u;SL=Math.max(2.6,VW*.24);GY=H-Math.max(u*.9,(H-15.5*u)*.32);LW=Math.max(1.4,u*.045);
    SN=Array.from({length:Math.round(cl(W*H/9000,40,160))},()=>({x:Math.random()*W,y:Math.random()*H,r:.6+Math.random()*1.8,vy:20+Math.random()*40,p:Math.random()*6.28}));};
  const prog=()=>cl(T/GF_DUR,0,1);
  /* ----- 거리 만들기: 집 · 격리 가정 · 아파트 · 광장 트리 ----- */
  const HC=[['#b5453a','#8c2f27'],['#e8d9b8','#bda77c'],['#5b7fa8','#3f5f86'],['#4f8a6a','#356a4e'],['#c98a4b','#a0662f'],['#8a6bb0','#684d8c']];
  const mk=()=>{const d=prog(),gap=nBld<3?1.6+rnd()*1.2:lerp(1.1,.4,d)+rnd()*lerp(2.4,1.4,d);let x=nextX+gap;nBld++;
    if(nBld>=treeAt){treeAt=nBld+16+Math.floor(rnd()*8);const b={k:'T',x0:x,w:4.2,h:0,cx:x+2.1,top:8.4,mw:1.25,done:0};B.push(b);nextX=x+4.2;return;}
    const q=rnd();
    if(nBld>3&&q<.16+.1*d){const ww=2.6+rnd()*1.6,hh=5.4+rnd()*2;B.push({k:'a',x0:x,w:ww,h:hh,c:rnd()<.5?['#6b7891','#4d586e']:['#8b7f74','#665b52'],win:Math.floor(rnd()*1e9),done:1});nextX=x+ww;return;}
    const ww=2.4+rnd()*1.3,hh=1.9+rnd()*2.4,rh=1+rnd()*.5,iso=nBld>2&&rnd()<.18,smoke=T>14&&nBld>6&&rnd()<.14+.22*d;
    const mw=lerp(1.05,.78,d),side=rnd()<.5?-1:1,cx=x+ww/2+side*ww*(.14+rnd()*.12);
    // 지붕 경사 위 굴뚝 자리의 높이: 가운데 꼭대기에서 가장자리로 내려간다
    const ry=hh+rh*(1-Math.abs(cx-(x+ww/2))/(ww/2+.25));
    B.push({k:'h',x0:x,w:ww,h:hh,rh:rh,cx:cx,mw:mw,top:ry+.85,iso:iso,smoke:smoke,c:HC[Math.floor(rnd()*HC.length)],win:Math.floor(rnd()*1e9),lit:rnd()<.55,done:0,got:0});
    nextX=x+ww;};
  // 그 자리(x)에서 선물이 부딪힐 높이(지붕 · 아파트 옥상). 집 사이 골목은 0(땅)
  const roofAt=x=>{for(const b of B){if(x<b.x0-.05||x>b.x0+b.w+.05)continue;
      if(b.k==='a')return b.h;if(b.k==='h'){const m=b.x0+b.w/2,t=1-Math.abs(x-m)/(b.w/2+.25);return b.h+b.rh*Math.max(0,t);}}return 0;};
  const reset=seed=>{rnd=gfRng(seed==null?(Math.random()*4294967296)>>>0:seed);T=0;camX=0;v=4.6;B=[];GF=[];DR=[];FX=[];POP=[];nextX=SL+2.2;nBld=0;treeAt=14+Math.floor(rnd()*4);
    score=0;sack=GF_SACK;combo=0;bestCombo=0;hits=0;perf=0;drops=0;lastDrop=-9;wind=0;windT=0;windTo=0;nextGust=30+rnd()*8;nextDrone=24+rnd()*6;
    cause='';quit=false;dawn=false;endT=0;shake=0;hudK='';hint=true;bob=0;while(nextX<camX+VW+8)mk();};
  /* ----- 화면 글자 ----- */
  const ov=h=>{const o=$('gfOv');o.innerHTML=h;o.style.display=h?'flex':'none';};
  const ban=(t,s)=>{const b=$('gfBan');b.innerHTML='<b>'+t+'</b>'+(s?'<span>'+s+'</span>':'');b.classList.remove('on');void b.offsetWidth;b.classList.add('on');banT=2;};
  const clock=()=>{const m=23*60+Math.floor(prog()*7*60),h=Math.floor(m/60)%24;return (h<12?'새벽 ':'밤 ')+(h%12===0?12:h%12)+':'+String(m%60).padStart(2,'0');};
  const mul=()=>1+Math.min(2,Math.floor(combo/4)*.5);
  const golden=()=>(drops+1)%10===0;
  const hud=()=>{const m=gfMem(),k=score+'|'+sack+'|'+clock()+'|'+combo+'|'+golden();if(k===hudK)return;hudK=k;$('gfS').textContent=score.toLocaleString('ko-KR');
    $('gfT').innerHTML='<b>'+clock()+'</b>';$('gfN').innerHTML='선물 <b class="'+(sack<=3?'lo':'')+'">'+sack+'</b>'+(golden()&&sack?' <em>다음 황금</em>':'');
    $('gfB').innerHTML=combo>=2?'콤보 <b class="cb">'+combo+' · ×'+mul()+'</b>':'최고 <b>'+Math.max(m.best,score).toLocaleString('ko-KR')+'</b>';};
  const pop=(t,x,y,c,s)=>POP.push({t:t,x:x,y:y,c:c||'#fff',l:1,s:s||1});
  const burst=(x,y,k,c,sp,r)=>{for(let i=0;i<k;i++){const a=Math.random()*6.283,s=(sp||3)*(.3+Math.random());FX.push({x:x,y:y,vx:Math.cos(a)*s+v*.6,vy:Math.sin(a)*s+1.5,l:.5+Math.random()*.5,c:c,r:r||.07});}};
  /* ----- 소리 ----- */
  const bell=(k)=>snd(()=>{const b=k?1.26:1;tone(1568*b,'triangle',.3,.07);tone(2093*b,'sine',.4,.05,.05);tone(3136*b,'sine',.25,.025,.09);});
  const jingle=()=>snd(()=>{const n=[659,659,659,0,659,659,659,0,659,784,523,587,659];n.forEach((f,i)=>{if(f)tone(f,'triangle',.18,.06,i*.13);});});
  /* ----- 선물 놓기 ----- */
  const drop=()=>{if(st!=='run'||sack<=0||T-lastDrop<.2)return;lastDrop=T;sack--;drops++;
    const gd=drops%10===0;GF.push({x:slX()-.15,y:slY()-.45,vx:v,vy:-.6,r:.3,rot:0,vr:(Math.random()-.5)*5,gd:gd,c:gd?['#ffd34d','#c9901e']:[['#e0473c','#ffe9a8'],['#3fa35f','#ffe0e6'],['#4c7fd8','#fff'],['#f3f0e6','#d9393c'],['#a45bd6','#ffe08a']][drops%5],dead:0});
    snd(()=>{tone(520,'sine',.08,.05,0,340);noise(.05,.03,0,2400);});hud();};
  const miss=(o,why,c)=>{o.dead=1;combo=0;pop(why,o.x,o.y+.6,c||'#ffb2a8',.9);burst(o.x,o.y,8,'#fff',2.4,.06);snd(()=>thud(140,.14,0,.18));hudK='';};
  const deliver=(o,b,dx)=>{o.dead=1;const tree=b.k==='T',pf=!tree&&Math.abs(dx)<.2;b.got=1;if(tree)b.done=1;hits++;combo++;bestCombo=Math.max(bestCombo,combo);if(pf)perf++;
    let base=tree?500:pf?150:100;if(b.iso)base+=50;const pts=Math.round(base*mul()*(o.gd?3:1));score+=pts;
    sack=Math.min(GF_MAX,sack+1);let extra=combo>0&&combo%5===0;if(extra)sack=Math.min(GF_MAX,sack+1);
    const y=tree?b.top+.6:b.top+.5;
    pop('+'+pts,b.cx,y+.6,o.gd?'#ffd34d':tree?'#fff3a6':'#fff',o.gd||tree?1.35:1.1);
    pop(tree?'트리에 별을 달았다!':o.gd?'황금 선물!':b.iso?'격리 가정 응원!':pf?'정확히!':'배달 완료',b.cx,y+1.5,tree?'#ffe27a':b.iso?'#ff9fb0':pf?'#9ff0c8':'#e8f0ff',.8);
    if(extra)pop('콤보 '+combo+' · 선물 +1',b.cx,y+2.3,'#ffd34d',.8);
    burst(b.cx,y,tree?28:pf?16:10,tree||o.gd?'#ffd34d':pf?'#9ff0c8':'#fff4c4',tree?4.5:3,.07);
    if(tree){shake=.25;snd(()=>[784,988,1175,1568].forEach((f,i)=>tone(f,'triangle',.4,.08,i*.08)));}else{bell(pf);if(extra)snd(()=>SFX.coin());}
    try{vib(pf||tree?[18,30,18]:12);}catch(e){}hudK='';};
  /* ----- 진행 ----- */
  const step=dt=>{T+=dt;bob=Math.sin(T*2.2)*.32;
    if(st==='run'){
      const d=prog();v=4.6+4.6*d*(.6+.4*d);camX+=v*dt;
      while(nextX<camX+VW+8)mk();B=B.filter(b=>b.x0+b.w>camX-3);
      // 눈보라: 30초부터 이따금 바람이 분다(대부분 맞바람)
      if(T>=nextGust){windTo=(rnd()<.72?-1:1)*(1.8+rnd()*1.6+d*1.2);windT=3.5+rnd()*2;nextGust=T+windT+9+rnd()*9;ban(windTo<0?'← 맞바람 눈보라!':'뒷바람 눈보라! →','선물이 '+(windTo<0?'덜':'더')+' 날아간다');snd(()=>noise(.9,.06,0,900));}
      if(windT>0){windT-=dt;if(windT<=0)windTo=0;}wind+=(windTo-wind)*Math.min(1,dt*1.6);
      // 기자단 드론: 썰매 아래 높이로 마주 날아온다
      if(T>=nextDrone){DR.push({x:camX+VW+1.5,y:5.6+rnd()*2.8,vx:-(1+rnd()*1.4),ph:rnd()*6.28,dead:0});nextDrone=T+lerp(7,2.6,d)+rnd()*lerp(5,2.5,d);}
      if(T>=GF_DUR){dawn=true;end();}
    }else if(st==='over'){camX+=v*dt*.5;endT-=dt;if(endT<=0)end();}
    // 선물
    for(const o of GF){if(o.dead)continue;o.vy-=GF_G*dt;o.vx+=(wind-o.vx)*GF_K*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;o.rot+=o.vr*dt;
      for(const r of DR)if(!r.dead&&Math.hypot(o.x-r.x,o.y-r.y)<.62){r.dead=1;miss(o,'기자단 드론에 막혔다!','#ffcf8a');burst(r.x,r.y,12,'#ffd166',3,.07);break;}
      if(o.dead)continue;
      // 굴뚝 · 트리 별 자리: 입구 높이를 위에서 아래로 지나가는 순간 입구 안에 있으면 들어간다
      for(const b of B){if(b.k!=='h'&&b.k!=='T')continue;if(b.got&&b.k==='T')continue;const dx=o.x-b.cx;if(Math.abs(dx)>b.mw/2+o.r)continue;
        const py=o.y-o.vy*dt;if(!(py>=b.top&&o.y<b.top))continue;
        if(Math.abs(dx)<=b.mw/2-.04){if(b.got){miss(o,'이미 선물을 받은 집','#cfe0ff');break;}if(b.smoke){o.dead=1;combo=0;pop('앗 뜨거! 난로가 켜져 있다',b.cx,b.top+1.2,'#ff9a6a',.85);burst(b.cx,b.top+.3,14,'#ff8a3c',2.4,.08);snd(()=>{noise(.5,.08,0,700);tone(180,'sawtooth',.25,.05,0,90);});hudK='';}
          else deliver(o,b,dx);break;}
        if(b.k==='h'){const sg=dx<0?-1:1;o.x=b.cx+sg*(b.mw/2+o.r);o.vx=o.vx*.4+sg*1.5;o.vy=Math.abs(o.vy)*.25;o.vr*=-1.5;snd(()=>tone(300,'square',.04,.04));}}   // 굴뚝 테두리에 맞고 튕긴다
      if(o.dead)continue;
      const ry=roofAt(o.x);if(o.y-o.r*.6<=ry){miss(o,ry>0?'지붕에 떨어졌다':'길에 떨어졌다');continue;}
      if(o.x<camX-2)o.dead=1;}
    GF=GF.filter(o=>!o.dead);
    for(const r of DR){r.x+=r.vx*dt;r.ph+=dt*3;r.y+=Math.sin(r.ph)*.4*dt;}DR=DR.filter(r=>!r.dead&&r.x>camX-2);
    for(const p of FX){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy-=6*dt;p.l-=dt*1.3;}FX=FX.filter(p=>p.l>0);
    for(const p of POP){p.y+=dt*1.1;p.l-=dt*.85;}POP=POP.filter(p=>p.l>0);
    const wx=wind*u*.9;for(const f of SN){f.y+=f.vy*dt;f.p+=dt;f.x+=(Math.sin(f.p)*12+wx-v*u*.12)*dt;if(f.y>H+4){f.y=-4;f.x=Math.random()*W;}if(f.x<-6)f.x+=W+12;else if(f.x>W+6)f.x-=W+12;}
    if(shake>0)shake=Math.max(0,shake-dt);if(banT>0)banT-=dt;
    if(st==='run'&&sack<=0&&!GF.length){cause='자루가 텅 비었다';st='over';endT=1;snd(()=>{tone(392,'triangle',.3,.06);tone(311,'triangle',.5,.06,.2);});}
    if(st==='run'||st==='over')hud();};
  /* ----- 그리기 ----- */
  // 하늘: 깊은 밤 → (85%부터) 새벽빛
  const sky=()=>{const d=prog(),k=cl((d-.8)/.2,0,1),gr=g.createLinearGradient(0,0,0,H),mix=(a,b)=>'rgb('+a.map((x,i)=>Math.round(lerp(x,b[i],k))).join(',')+')';
    gr.addColorStop(0,mix([10,16,42],[52,70,130]));gr.addColorStop(.6,mix([24,34,78],[190,130,150]));gr.addColorStop(1,mix([44,52,98],[255,196,150]));g.fillStyle=gr;g.fillRect(0,0,W,H);
    // 별(새벽이면 옅어진다)
    g.fillStyle='#fff';for(let i=0;i<60;i++){const y=((i*71)%97)/97*H*.55,tw=.5+.5*Math.sin(T*2+i);g.globalAlpha=(1-k)*(.3+.6*tw);g.fillRect((i*211.7)%W,y,1.6,1.6);}g.globalAlpha=1;
    // 달
    const mx=W*.78,my=H*.16,mr=Math.max(22,u*1.1);g.fillStyle='rgba(255,246,214,'+(.12*(1-k*.6))+')';g.beginPath();g.arc(mx,my,mr*2.2,0,6.283);g.fill();
    g.fillStyle='rgba(255,247,222,'+(1-k*.5)+')';g.beginPath();g.arc(mx,my,mr,0,6.283);g.fill();g.fillStyle='rgba(220,210,180,'+(.5*(1-k*.5))+')';g.beginPath();g.arc(mx-mr*.3,my-mr*.15,mr*.18,0,6.283);g.arc(mx+mr*.25,my+mr*.3,mr*.12,0,6.283);g.fill();
    // 먼 도시(천천히 흐르는 그림자)
    const far=(par,base,col,hmax,seed)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,H);const off=(camX*par)%6,s0=Math.floor(camX*par/6);
      for(let i=-1;i<VW/6+3;i++){const n=s0+i,hh=(.35+.65*((Math.sin(n*12.9898+seed)*43758.5453)%1+1)%1)*hmax,x=(i*6-off)*u;g.lineTo(x,base-hh*u*.5);g.lineTo(x+5.2*u,base-hh*u*.5);g.lineTo(x+5.2*u,base-hh*u*.3);g.lineTo(x+6*u,base-hh*u*.3);}
      g.lineTo(W,H);g.closePath();g.fill();};
    far(.15,GY-u*1.5,mix([30,38,74],[150,110,140]),9,1.3);far(.32,GY-u*.6,mix([22,28,58],[118,86,118]),7,7.1);};
  const snowCap=(x0,y0,ww)=>{g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(x0-u*.08,y0+u*.02);g.lineTo(x0+ww+u*.08,y0+u*.02);g.lineTo(x0+ww+u*.08,y0-u*.16);
    for(let i=6;i>=0;i--){const xx=x0+ww*i/6;g.lineTo(xx,y0-u*.16-(i%2?u*.08:0));}g.closePath();g.fill();};
  const win=(b,x0,y0,ww,hh,cols,rows)=>{const cw=ww/cols,rh=hh/rows;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const on=((b.win>>(r*cols+c)%28)&1)||b.k==='h'&&b.lit;
      g.fillStyle=on?'#ffd98a':'#2a3150';g.fillRect(x0+c*cw+cw*.22,y0+r*rh+rh*.2,cw*.56,rh*.52);if(on){g.fillStyle='rgba(255,210,120,.18)';g.fillRect(x0+c*cw,y0+r*rh,cw,rh);}}};
  const lights=(x0,y0,x1,y1,n)=>{for(let i=0;i<=n;i++){const k=i/n,x=lerp(x0,x1,k),y=lerp(y0,y1,k)+Math.sin(k*Math.PI)*u*.08,on=Math.floor(T*2.5+i)%3;
    g.fillStyle=['#ff5a5a','#5aff8a','#ffd34d','#6ab8ff'][i%4];g.globalAlpha=on?1:.35;g.beginPath();g.arc(x,y,u*.07,0,6.283);g.fill();}g.globalAlpha=1;};
  const bld=b=>{const X=sx(b.x0),WW=b.w*u;if(X>W+u||X+WW<-u)return;g.lineJoin='round';
    if(b.k==='T'){const cx=sx(b.cx),by=sy(0);g.fillStyle='#6b4a2a';g.fillRect(cx-u*.25,by-u*1,u*.5,u);
      for(let i=0;i<4;i++){const y0=by-u*(1+i*1.7),hw=u*(2-i*.42);g.fillStyle=i%2?'#2f7a4a':'#256b3e';g.beginPath();g.moveTo(cx-hw,y0);g.lineTo(cx+hw,y0);g.lineTo(cx,y0-u*2.4);g.closePath();g.fill();
        g.fillStyle='rgba(244,248,255,.85)';g.beginPath();g.moveTo(cx-hw,y0);g.lineTo(cx-hw*.6,y0-u*.25);g.lineTo(cx-hw*.2,y0-u*.05);g.lineTo(cx+hw*.3,y0-u*.25);g.lineTo(cx+hw,y0);g.closePath();g.fill();}
      for(let i=0;i<14;i++){const yy=by-u*(1.3+(i*.53)%6.4),hw=u*(1.8-(yy-by)/-u*.22),xx=cx+Math.sin(i*2.3)*hw*.6;g.fillStyle=['#ff5a5a','#ffd34d','#6ab8ff','#ff9ad5'][i%4];g.globalAlpha=Math.floor(T*3+i)%2?1:.5;g.beginPath();g.arc(xx,yy,u*.1,0,6.283);g.fill();}g.globalAlpha=1;
      // 꼭대기 별 자리(아직이면 점선 동그라미, 달았으면 큰 별)
      const ty=sy(b.top);if(b.done){g.fillStyle='#ffd34d';g.shadowColor='#ffe27a';g.shadowBlur=u*.8;star(cx,ty-u*.35,u*.55);g.fill();g.shadowBlur=0;}
      else{g.strokeStyle='rgba(255,227,122,'+(.55+.35*Math.sin(T*5))+')';g.lineWidth=LW;g.setLineDash([u*.12,u*.1]);g.beginPath();g.arc(cx,ty-u*.35,b.mw*u*.5,0,6.283);g.stroke();g.setLineDash([]);
        g.fillStyle='rgba(255,227,122,.9)';g.font='800 '+Math.round(u*.32)+'px '+FF;g.textAlign='center';g.fillText('★ 자리',cx,ty-u*1.1);}
      return;}
    const top=sy(b.h);
    if(b.k==='a'){g.fillStyle=b.c[0];g.fillRect(X,top,WW,b.h*u);g.fillStyle=b.c[1];g.fillRect(X+WW*.82,top,WW*.18,b.h*u);
      win(b,X+u*.2,top+u*.4,WW-u*.4,b.h*u-u*.8,Math.max(2,Math.round(b.w/.8)),Math.max(3,Math.round(b.h/.9)));
      g.strokeStyle='#3a4256';g.lineWidth=LW;g.beginPath();g.moveTo(X+WW*.3,top);g.lineTo(X+WW*.3,top-u*.9);g.moveTo(X+WW*.3-u*.25,top-u*.6);g.lineTo(X+WW*.3+u*.25,top-u*.6);g.stroke();
      g.fillStyle=Math.floor(T*1.5)%2?'#ff5a5a':'#7a2a2a';g.beginPath();g.arc(X+WW*.3,top-u*.95,u*.07,0,6.283);g.fill();snowCap(X,top,WW);return;}
    // 집: 몸 · 창 · 문 · 지붕 · 굴뚝
    g.fillStyle=b.c[0];g.fillRect(X,top,WW,b.h*u);g.fillStyle='rgba(0,0,0,.14)';g.fillRect(X+WW*.85,top,WW*.15,b.h*u);
    win(b,X+u*.2,top+u*.3,WW*.6,Math.max(u*.6,b.h*u-u*1.3),2,Math.max(1,Math.round(b.h/1.3)));
    const dX=X+WW*.7,dW=u*.55,dH=u*.95;g.fillStyle='#5a3a22';g.fillRect(dX,sy(0)-dH,dW,dH);
    if(b.iso){g.fillStyle='#e8343f';g.fillRect(dX-u*.04,sy(0)-dH*.62,dW+u*.08,u*.12);g.beginPath();g.arc(dX+dW/2,sy(0)-dH*.56,u*.13,0,6.283);g.fill();
      g.fillStyle='#fff';g.font='800 '+Math.round(u*.24)+'px '+FF;g.textAlign='center';g.fillText('격리 중 · 힘내요',dX+dW/2,sy(0)-dH-u*.12);}
    else{g.fillStyle='#2f8a4f';g.beginPath();g.arc(dX+dW/2,sy(0)-dH*.68,u*.15,0,6.283);g.fill();g.fillStyle='#5a3a22';g.beginPath();g.arc(dX+dW/2,sy(0)-dH*.68,u*.07,0,6.283);g.fill();}
    // 굴뚝(지붕보다 먼저 그려 아래가 지붕에 묻힌다)
    const cX=sx(b.cx),cT=sy(b.top),mw=b.mw*u;g.fillStyle='#8a3a30';g.fillRect(cX-mw/2,cT,mw,(b.top-b.h)*u);
    g.strokeStyle='rgba(0,0,0,.25)';g.lineWidth=1;for(let i=1;i<4;i++){g.beginPath();g.moveTo(cX-mw/2,cT+i*u*.22);g.lineTo(cX+mw/2,cT+i*u*.22);g.stroke();}
    g.fillStyle='#6e2a22';g.fillRect(cX-mw/2-u*.07,cT-u*.02,mw+u*.14,u*.2);g.fillStyle='#120c0a';g.fillRect(cX-mw/2+u*.04,cT-u*.02,mw-u*.08,u*.07);
    if(!b.got&&!b.smoke){g.strokeStyle='rgba(255,236,150,'+(.25+.2*Math.sin(T*4+b.cx))+')';g.lineWidth=LW;g.beginPath();g.moveTo(cX-mw/2,cT-u*.2);g.lineTo(cX+mw/2,cT-u*.2);g.stroke();}
    if(b.got){g.fillStyle='rgba(255,220,120,.85)';star(cX,cT-u*.6,u*.22);g.fill();}
    if(b.smoke)for(let i=0;i<5;i++){const t=((T*.7+i/5)%1),r=u*(.2+t*.55);g.fillStyle='rgba(200,205,220,'+(.5*(1-t))+')';g.beginPath();g.arc(cX+Math.sin(t*4+i)*u*.25-t*u*.4,cT-u*.2-t*u*1.8,r,0,6.283);g.fill();}
    // 지붕
    const rT=sy(b.h+b.rh),mx=X+WW/2;g.fillStyle=b.c[1];g.beginPath();g.moveTo(X-u*.25,top);g.lineTo(mx,rT);g.lineTo(X+WW+u*.25,top);g.closePath();g.fill();
    g.fillStyle='#f4f8ff';g.beginPath();g.moveTo(X-u*.28,top+u*.02);g.lineTo(mx,rT-u*.06);g.lineTo(X+WW+u*.28,top+u*.02);g.lineTo(X+WW+u*.08,top-u*.1);g.lineTo(mx,rT+u*.2);g.lineTo(X-u*.08,top-u*.1);g.closePath();g.fill();
    // 굴뚝 몸통 아래쪽을 지붕 위로 다시 그려 지붕에 박힌 모양으로
    const ry=sy(b.top-.85);g.fillStyle='#8a3a30';g.fillRect(cX-mw/2,cT+u*.18,mw,Math.max(0,ry-cT-u*.18+u*.05));g.fillStyle='#f4f8ff';g.fillRect(cX-mw/2-u*.07,cT-u*.12,mw+u*.14,u*.11);
    if(b.win%3===0||b.iso){lights(X-u*.2,top+u*.06,mx,rT+u*.1,5);lights(mx,rT+u*.1,X+WW+u*.2,top+u*.06,5);}};
  const star=(x,y,r)=>{g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r*.45:r;g.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr);}g.closePath();};
  const box=(x,y,s,rot,c,gd)=>{g.save();g.translate(x,y);g.rotate(rot);if(gd){g.shadowColor='#ffd34d';g.shadowBlur=s*1.2;}g.fillStyle=c[0];RR(-s/2,-s/2,s,s,s*.12);g.fill();g.shadowBlur=0;
    g.strokeStyle=INK;g.lineWidth=LW*.8;g.stroke();g.fillStyle=c[1];g.fillRect(-s*.09,-s/2,s*.18,s);g.fillRect(-s/2,-s*.09,s,s*.18);
    g.beginPath();g.ellipse(-s*.16,-s*.58,s*.17,s*.1,-.5,0,6.283);g.ellipse(s*.16,-s*.58,s*.17,s*.1,.5,0,6.283);g.fill();g.restore();};
  const drone=r=>{const x=sx(r.x),y=sy(r.y),s=u*.5;g.strokeStyle='#cfd6e6';g.lineWidth=LW;g.beginPath();g.moveTo(x-s,y-s*.2);g.lineTo(x+s,y-s*.2);g.stroke();
    for(const d of [-1,1]){g.fillStyle='rgba(220,230,255,.5)';g.beginPath();g.ellipse(x+d*s,y-s*.35,s*.42*Math.abs(Math.sin(T*30+d)),s*.08,0,0,6.283);g.fill();}
    g.fillStyle='#3d4660';RR(x-s*.45,y-s*.3,s*.9,s*.5,s*.15);g.fill();g.fillStyle='#111';g.beginPath();g.arc(x-s*.1,y+s*.05,s*.16,0,6.283);g.fill();
    if(Math.floor(T*4+r.ph)%4===0){g.fillStyle='rgba(255,255,255,.9)';g.beginPath();g.arc(x-s*.1,y+s*.05,s*.5,0,6.283);g.fill();}
    g.fillStyle='#ffd166';g.font='800 '+Math.round(u*.22)+'px '+FF;g.textAlign='center';g.fillText('PRESS',x,y-s*.5);};
  // 썰매: 마스크 쓴 순록 둘(앞은 빨간 코) + 산타 모자 쓴 대통령 + 선물 자루
  const sleigh=()=>{const x=sx(slX()),y=sy(slY()),s=u;g.save();g.translate(x,y);g.rotate(Math.sin(T*2.2+.6)*.04);g.lineJoin='round';g.lineCap='round';
    for(const k of [2.35,1.35]){const rx=s*k,ry=-s*.1+Math.sin(T*9+k*2)*s*.06;
      g.strokeStyle='#8a5a34';g.lineWidth=LW*1.1;g.beginPath();g.moveTo(s*.55,-s*.25);g.lineTo(rx-s*.3,ry-s*.12);g.stroke();
      g.fillStyle='#8a5a34';g.beginPath();g.ellipse(rx,ry,s*.42,s*.2,0,0,6.283);g.fill();
      const lg=Math.sin(T*12+k)*s*.12;g.strokeStyle='#6a4226';g.lineWidth=LW*1.2;g.beginPath();g.moveTo(rx-s*.25,ry+s*.12);g.lineTo(rx-s*.32-lg,ry+s*.36);g.moveTo(rx+s*.25,ry+s*.12);g.lineTo(rx+s*.32+lg,ry+s*.36);g.stroke();
      g.fillStyle='#9a6a40';g.beginPath();g.ellipse(rx+s*.48,ry-s*.24,s*.18,s*.14,-.3,0,6.283);g.fill();
      g.strokeStyle='#d9c08a';g.lineWidth=LW*.9;g.beginPath();g.moveTo(rx+s*.42,ry-s*.36);g.lineTo(rx+s*.34,ry-s*.62);g.lineTo(rx+s*.22,ry-s*.7);g.moveTo(rx+s*.36,ry-s*.55);g.lineTo(rx+s*.5,ry-s*.66);g.stroke();
      g.fillStyle='#fff';g.beginPath();g.ellipse(rx+s*.54,ry-s*.2,s*.1,s*.07,-.3,0,6.283);g.fill();   // 마스크
      g.fillStyle=INK;g.beginPath();g.arc(rx+s*.5,ry-s*.3,s*.03,0,6.283);g.fill();
      if(k>2){g.fillStyle='#ff3b3b';g.shadowColor='#ff3b3b';g.shadowBlur=s*.6;g.beginPath();g.arc(rx+s*.66,ry-s*.24,s*.07,0,6.283);g.fill();g.shadowBlur=0;}}
    // 썰매 몸
    g.strokeStyle='#e8c25a';g.lineWidth=LW*1.4;g.beginPath();g.moveTo(-s*1.1,s*.32);g.lineTo(s*.6,s*.32);g.quadraticCurveTo(s*.95,s*.32,s*.9,s*.05);g.stroke();
    g.fillStyle='#c8302c';g.beginPath();g.moveTo(-s*1.05,-s*.35);g.lineTo(s*.55,-s*.25);g.quadraticCurveTo(s*.75,s*.2,s*.4,s*.22);g.lineTo(-s*.9,s*.22);g.quadraticCurveTo(-s*1.25,s*.1,-s*1.05,-s*.35);g.fill();
    g.strokeStyle='#e8c25a';g.lineWidth=LW;g.stroke();g.fillStyle='#e8c25a';g.font='800 '+Math.round(s*.2)+'px '+FF;g.textAlign='center';g.fillText('대통령 전용',-s*.25,s*.08);
    // 자루
    g.fillStyle='#8a6a42';g.beginPath();g.ellipse(-s*.8,-s*.55,s*.38,s*.34,0,0,6.283);g.fill();
    if(sack>0){box(-s*.95,-s*.88,s*.26,-.3,['#e0473c','#ffe9a8']);if(sack>3)box(-s*.65,-s*.92,s*.24,.25,golden()?['#ffd34d','#c9901e']:['#3fa35f','#ffe0e6'],golden());}
    // 대통령: 남색 양복 · 산타 모자
    g.fillStyle='#24345e';RR(-s*.25,-s*.78,s*.42,s*.5,s*.12);g.fill();g.fillStyle='#fff';g.beginPath();g.moveTo(-s*.06,-s*.76);g.lineTo(s*.06,-s*.76);g.lineTo(0,-s*.6);g.closePath();g.fill();
    g.fillStyle='#c8302c';g.fillRect(-s*.015,-s*.7,s*.03,s*.18);
    g.fillStyle='#f2c9a0';g.beginPath();g.arc(-s*.04,-s*.96,s*.2,0,6.283);g.fill();g.fillStyle=INK;g.beginPath();g.arc(s*.04,-s*.98,s*.025,0,6.283);g.fill();
    g.strokeStyle=INK;g.lineWidth=LW*.7;g.beginPath();g.arc(s*.02,-s*.92,s*.06,.2,1.4);g.stroke();
    g.fillStyle='#d8322e';g.beginPath();g.moveTo(-s*.25,-s*1.06);g.quadraticCurveTo(-s*.05,-s*1.5,s*.3,-s*1.32+Math.sin(T*3)*s*.04);g.lineTo(s*.16,-s*1.08);g.closePath();g.fill();
    g.fillStyle='#fff';RR(-s*.27,-s*1.13,s*.46,s*.11,s*.05);g.fill();g.beginPath();g.arc(s*.32,-s*1.3+Math.sin(T*3)*s*.04,s*.08,0,6.283);g.fill();
    // 손 흔들기
    g.strokeStyle='#24345e';g.lineWidth=LW*1.6;g.beginPath();g.moveTo(s*.1,-s*.66);g.lineTo(s*.3,-s*.82+Math.sin(T*6)*s*.06);g.stroke();
    g.restore();
    // 반짝이 꼬리
    if(!RM&&Math.random()<.5)FX.push({x:slX()-1.1,y:slY()+(Math.random()-.5)*.4,vx:v*.2,vy:-.2,l:.6,c:'rgba(255,230,150,.9)',r:.04});};
  // 연습 비행: 처음 12초는 선물이 떨어질 자리를 점선으로 보여 준다(바람까지 셈)
  const guide=()=>{let x=slX()-.15,y=slY()-.45,vx=v,vy=-.6;const dt=1/30;g.fillStyle='rgba(255,240,180,.55)';
    for(let i=0;i<90;i++){vy-=GF_G*dt;vx+=(wind-vx)*GF_K*dt;x+=vx*dt;y+=vy*dt;if(y<=roofAt(x))break;if(i%2===0){g.beginPath();g.arc(sx(x),sy(y),Math.max(1.5,u*.05),0,6.283);g.fill();}}
    g.strokeStyle='rgba(255,240,180,.8)';g.lineWidth=LW;g.beginPath();g.arc(sx(x),sy(Math.max(0,y)),u*.22,0,6.283);g.stroke();};
  const draw=()=>{g.setTransform(D,0,0,D,0,0);const sh=shake>0?shake*u*.25:0;if(sh)g.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
    sky();
    // 땅(눈밭)
    const gg=g.createLinearGradient(0,GY,0,H);gg.addColorStop(0,'#e8eef8');gg.addColorStop(1,'#b9c6dc');g.fillStyle=gg;g.fillRect(0,GY,W,H-GY);
    g.fillStyle='rgba(120,140,180,.25)';for(let i=-1;i<VW/2+2;i++){const x=(i*2-(camX%2))*u;g.fillRect(x,GY+u*.35,u*.9,u*.06);}
    for(const b of B)bld(b);
    for(const r of DR)drone(r);
    if(hint&&st==='run')guide();if(st==='run'&&T>=12)hint=false;
    for(const o of GF)box(sx(o.x),sy(o.y),o.r*2*u,o.rot,o.c,o.gd);
    sleigh();
    for(const p of FX){g.globalAlpha=Math.max(0,Math.min(1,p.l*2));g.fillStyle=p.c;g.beginPath();g.arc(sx(p.x),sy(p.y),Math.max(1,u*p.r),0,6.283);g.fill();}g.globalAlpha=1;
    // 눈
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();for(const f of SN){g.moveTo(f.x+f.r,f.y);g.arc(f.x,f.y,f.r,0,6.283);}g.fill();
    // 바람 줄기
    if(Math.abs(wind)>.4){g.strokeStyle='rgba(255,255,255,'+cl(Math.abs(wind)/5,0,.45)+')';g.lineWidth=1.5;for(let i=0;i<14;i++){const y=(i*97+T*40)%H,x=((i*233)-(T*wind*u*2))%W,xx=x<0?x+W:x;g.beginPath();g.moveTo(xx,y);g.lineTo(xx+wind*u*.6,y);g.stroke();}}
    g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
    for(const p of POP){g.globalAlpha=Math.max(0,Math.min(1,p.l*1.6));g.font='800 '+Math.round(cl(u*.42,13,22)*p.s)+'px '+FF;g.strokeStyle=INK;g.lineWidth=4;g.strokeText(p.t,sx(p.x),sy(p.y));g.fillStyle=p.c;g.fillText(p.t,sx(p.x),sy(p.y));}g.globalAlpha=1;
    if(st==='run'||st==='pause'){
      // 시간 막대(23:00 → 06:00)
      const bw=Math.min(W*.5,260),bx=W/2-bw/2,by=Math.max(80,H*.1);g.fillStyle='rgba(8,12,30,.5)';RR(bx,by,bw,8,4);g.fill();
      const pg=g.createLinearGradient(bx,0,bx+bw,0);pg.addColorStop(0,'#5a6fd0');pg.addColorStop(1,'#ffb38a');g.fillStyle=pg;RR(bx,by,Math.max(8,bw*prog()),8,4);g.fill();
      if(Math.abs(wind)>.4){g.font='800 12px '+FF;g.fillStyle='#e8f0ff';g.fillText('바람 '+(wind<0?'←':'→')+' '+Math.abs(wind).toFixed(1),W/2,by+22);}
      if(hint&&T<12){g.globalAlpha=Math.min(1,(12-T)*.8);g.font='800 '+Math.round(cl(u*.38,13,18))+'px '+FF;const t=coarse?'화면을 눌러 선물을 떨어뜨린다':'Space · ↓ 로 선물을 떨어뜨린다';
        g.strokeStyle=INK;g.lineWidth=4;g.strokeText(t,W/2,H*.38);g.fillStyle='#fff6c9';g.fillText(t,W/2,H*.38);
        g.font='700 '+Math.round(cl(u*.3,11,14))+'px '+FF;const t2='점선 = 선물이 떨어질 길 (연습 비행 중에만)';g.strokeText(t2,W/2,H*.38+u*.6);g.fillStyle='#cfe0ff';g.fillText(t2,W/2,H*.38+u*.6);g.globalAlpha=1;}}};
  /* ----- 끝 ----- */
  const end=()=>{if(st==='end')return;const fin=dawn&&!quit;st='end';const m=gfMem();let bonus=0;if(fin){bonus=sack*100;score+=bonus;m.dawn=(m.dawn||0)+1;cause='새벽 6시, 배달 끝!';}
    else if(quit)cause='배달 중단';m.runs++;const nb=score>m.best;if(nb)m.best=score;m.hits=Math.max(m.hits||0,hits);msave();
    // 시험(window.__gfDbg) 판 · 배달 3집도 못 한 판은 XP를 주지 않는다
    if(!window.__gfDbg&&hits>=3&&!quit)try{lvMini('gift',{score:score,win:fin});}catch(e){}
    if(fin)snd(()=>[523,659,784,1047,1319].forEach((f,i)=>tone(f,'triangle',.5,.08,i*.11)));else if(nb&&score>0)snd(()=>[784,988,1175,1568].forEach((f,i)=>tone(f,'triangle',.4,.09,i*.1)));
    const my=run;setTimeout(()=>{if(!live||my!==run||st!=='end')return;
      const rate=drops?Math.round(hits/drops*100):0;
      ov('<div class="gf-card"><span class="gf-k">'+(nb&&score>0?'최고 기록!':fin?'메리 크리스마스':quit?'배달 중단':'배달 끝')+'</span><h2>'+cause+'</h2>'+
        '<div class="gf-big">'+score.toLocaleString('ko-KR')+'<small>점</small></div>'+
        '<div class="gf-b"><span>배달 <b>'+hits+'집</b></span><span>정확히 <b>'+perf+'</b></span><span>최고 콤보 <b>'+bestCombo+'</b></span><span>성공률 <b>'+rate+'%</b></span>'+(fin?'<span>남은 선물 보너스 <b>+'+bonus.toLocaleString('ko-KR')+'</b></span>':'')+'</div>'+
        '<div class="gf-b"><span>이 기기 최고 <b>'+m.best.toLocaleString('ko-KR')+'</b></span><span>새벽까지 완주 <b>'+(m.dawn||0)+'번</b></span></div>'+
        '<button type="button" class="pri" id="gfAg">다시 배달</button><button type="button" id="gfOut">미니게임으로</button></div>');
      $('gfAg').onclick=()=>start();$('gfOut').onclick=close;setTimeout(()=>{const b=$('gfAg');if(b)try{b.focus({preventScroll:true});}catch(e){}},60);},quit?60:700);};
  /* ----- 안내 · 쉬기 ----- */
  const brief=()=>{st='brief';const m=gfMem();if(!B.length)reset();
    ov('<div class="gf-card"><span class="gf-k">겨울 이벤트 · 크리스마스 이브</span><h2>산타 대통령의 선물 배달</h2>'+
    '<p class="gf-s">밤 11시, 대통령이 썰매에 올랐다. 새벽 6시가 되기 전에 온 동네 굴뚝마다 선물을 넣어라!</p>'+
    '<ul><li><b>'+(coarse?'화면을 누르면':'Space · ↓ · 클릭하면')+'</b> 선물을 떨어뜨린다. 선물은 앞으로 날아가며 떨어지니 <b>굴뚝보다 조금 먼저</b> 놓는다.</li>'+
    '<li>굴뚝에 넣으면 선물이 자루로 하나 돌아온다. 지붕 · 길에 떨어뜨리면 잃는다. <b>자루가 비면 끝.</b></li>'+
    '<li>연달아 넣으면 <b>콤보 배율</b>(최대 ×3), 5콤보마다 선물 +1. 가운데로 쏙 넣으면 <b>정확히!</b></li>'+
    '<li><b class="gf-c-r">격리 가정</b>(빨간 리본) 응원 +50 · <b class="gf-c-y">광장 트리 별 자리</b> +500 · <b class="gf-c-y">황금 선물</b>(10번째마다) ×3</li>'+
    '<li><b class="gf-c-s">연기 나는 굴뚝</b>은 난로가 켜져 있다. <b class="gf-c-s">기자단 드론</b>은 선물을 가로채고, <b>눈보라</b>는 선물을 밀어낸다.</li></ul>'+
    '<div class="gf-b"><span>최고 <b>'+(m.best||0).toLocaleString('ko-KR')+'</b></span><span>배달 <b>'+(m.runs||0)+'번</b></span><span>새벽 완주 <b>'+(m.dawn||0)+'번</b></span></div>'+
    '<button type="button" class="pri" id="gfGo">썰매 출발</button><button type="button" id="gfBack">미니게임으로</button></div>');
    $('gfGo').onclick=()=>start();$('gfBack').onclick=close;setTimeout(()=>{const b=$('gfGo');if(b)try{b.focus({preventScroll:true});}catch(e){}},60);};
  const start=seed=>{run++;reset(seed);ov('');st='run';prev=performance.now();hud();jingle();ban('밤 11시, 썰매 출발!','굴뚝보다 조금 먼저 놓기');};
  const pause=on=>{if(on&&st==='run'){pst=st;st='pause';ov('<div class="gf-card sm"><span class="gf-k">잠깐</span><h2>쉬는 중</h2><p class="gf-s">'+score.toLocaleString('ko-KR')+'점 · '+clock()+' · 선물 '+sack+'개</p>'+
      '<button type="button" class="pri" id="gfRe">계속하기</button><button type="button" id="gfQ">그만두기</button></div>');
      $('gfRe').onclick=()=>pause(false);$('gfQ').onclick=()=>{ov('');quit=true;end();};}
    else if(!on&&st==='pause'){ov('');st=pst;prev=performance.now();}};
  const kd=e=>{if(e.repeat&&e.key!==' ')return;
    if(e.key===' '||e.key==='ArrowDown'||e.key==='s'||e.key==='S'){if(st==='run'){e.preventDefault();drop();return;}}
    if(e.key==='Enter'&&st==='run'){e.preventDefault();drop();return;}
    if(e.key==='Escape'||e.key==='p'||e.key==='P'){e.preventDefault();if(st==='run')pause(true);else if(st==='pause')pause(false);else if(st==='brief'||st==='end')close();}};
  const blr=()=>pause(true),vis=()=>{if(document.hidden)pause(true);};
  let rt=0;const onR=()=>{clearTimeout(rt);rt=setTimeout(()=>{fit();if(st==='brief'){B=[];reset();}},120);};
  const shut=()=>{live=false;cancelAnimationFrame(raf);w.remove();document.body.style.overflow='';document.removeEventListener('keydown',kd);
    removeEventListener('blur',blr);removeEventListener('resize',onR);document.removeEventListener('visibilitychange',vis);};
  const close=()=>{try{SFX.back();}catch(e){}shut();back();};
  $('gfX').onclick=()=>{if(st==='run'){pause(true);return;}if(st==='pause'){pause(false);return;}close();};
  $('gfP').onclick=()=>{try{SFX.click();}catch(e){}if(st==='run')pause(true);else if(st==='pause')pause(false);};
  cv.addEventListener('pointerdown',e=>{if(st!=='run')return;e.preventDefault();drop();});
  document.addEventListener('keydown',kd);addEventListener('blur',blr);addEventListener('resize',onR);document.addEventListener('visibilitychange',vis);
  // 안내 화면 뒤에서는 썰매가 천천히 날아가는 모습을 보여 준다
  const loop=now=>{if(!live||!w.isConnected){live=false;return;}const dt=Math.min(.034,(now-prev)/1000||0);prev=now;
    if(st==='run'||st==='over')step(dt);else if(st==='brief'||st==='end'){T+=dt;bob=Math.sin(T*2.2)*.32;camX+=dt*2.2;while(nextX<camX+VW+8)mk();B=B.filter(b=>b.x0+b.w>camX-3);
      for(const f of SN){f.y+=f.vy*dt;f.p+=dt;f.x+=Math.sin(f.p)*12*dt;if(f.y>H+4){f.y=-4;f.x=Math.random()*W;}}for(const p of POP){p.y+=dt*1.1;p.l-=dt*.85;}POP=POP.filter(p=>p.l>0);}
    if(!live)return;draw();raf=requestAnimationFrame(loop);};
  fit();brief();prev=performance.now();raf=requestAnimationFrame(loop);
  // 시험용: window.__gfDbg를 미리 켜 두면 상태를 밖에서 보고 조종한다(이 판은 XP를 주지 않는다)
  if(window.__gfDbg)window.__gfDbg={st:()=>st,start:s=>start(s),drop:()=>drop(),T:()=>T,score:()=>score,sack:()=>sack,hits:()=>hits,combo:()=>combo,gifts:()=>GF.length,
    blds:()=>B.map(b=>({k:b.k,x0:b.x0,w:b.w,cx:b.cx,top:b.top,mw:b.mw,smoke:!!b.smoke,got:!!b.got})),sl:()=>({x:slX(),y:slY(),v:v,wind:wind,camX:camX}),
    skip:t=>{T=t;},cfg:()=>({G:GF_G,K:GF_K})};}
