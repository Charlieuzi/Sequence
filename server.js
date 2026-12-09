const express=require('express'),http=require('http'),os=require('os'),fs=require('fs'),path=require('path'),{Server}=require('socket.io');
const app=express(),srv=http.createServer(app),io=new Server(srv),PORT=process.env.PORT||3000,TN=['Rojo','Azul','Verde'];
app.use(express.static(path.join(__dirname,'public'),{etag:false,maxAge:0,setHeaders:(r,f)=>r.setHeader('Cache-Control',f.endsWith('.mp4')?'public,max-age=3600':'no-store')}));
const ip=(Object.values(os.networkInterfaces()).flat().find(i=>i&&(i.family==='IPv4'||i.family===4)&&!i.internal)||{}).address||'localhost';
const BOARD=`FREE 2S 3S 4S 5S 6S 7S 8S 9S FREE
6C 5C 4C 3C 2C AH KH QH 10H 10S
7C AS 2D 3D 4D 5D 6D 7D 9H QS
8C KS 6C 5C 4C 3C 2C 8D 8H KS
9C QS 7C 6H 5H 4H AH 9D 7H AS
10C 10S 8C 7H 2H 3H KH 10D 6H 2D
QC 9S 9C 8H 9H 10H QH QD 5H 3D
KC 8S 10C QC KC AC AD KD 4H 4D
AC 7S 6S 5S 4S 3S 2S 2H 3H 5D
FREE AD KD QD 10D 9D 8D 7D 6D FREE`.split(/\s+/);
const VN=['rojo','azul','verde'],VIDS=VN.map(n=>fs.existsSync(path.join(__dirname,'public','victoria-'+n+'.mp4')));
VIDS.forEach((ok,i)=>{if(!ok)console.warn('⚠️  Falta public/victoria-'+VN[i]+'.mp4')});
const RK=['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
const GT=['GSW','GDB','GJT','GTR','GBL','GEQ','GHS','GRK','GPF','GDC'],SY={S:'♠',H:'♥',D:'♦',C:'♣'};let TM=null;
const mkDeck=()=>{const d=[];for(let k=0;k<2;k++)for(const s of 'SHDC')for(const r of RK)d.push(r+s);if(G.mode==='caos')d.push(...GT.filter(t=>G.cfg.g[t]).flatMap(t=>Array(G.cfg.c).fill(t)));return d};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({sq:[],np:[],pend:[],after:null,cfg:{g:Object.fromEntries(GT.map(t=>[t,true])),e:{quake:true,panic:true,blind:true,rot:true},c:1,r:2},ban:null,banT:0,fake:{},mode:'clasico',bq:[],panic:0,tc:0,gu:false,dbl:0,blind:false,on:false,fx:null,tn:[null,null,null],ev:null,phase:'lobby',players:{},order:[],ti:0,chips:Array(100).fill(null),locked:Array(100).fill(false),deck:[],disc:[],seqs:[0,0,0],last:null,log:'',winner:null,dead:false,act:[],need:2});
let EV=0,G=fresh();
const me=s=>G.players[s.data.pid];
const cur=s=>{const p=G.players[s.data.pid];return p&&G.phase==='play'&&G.order[G.ti]===p.id&&!G.pend.length?p:null};
const draw=()=>{if(!G.deck.length){G.deck=shuffle(G.disc);G.disc=[]}return G.deck.pop()};
function start(){
  const ps=Object.values(G.players),act=[...new Set(ps.map(p=>p.team))].sort();
  if(act.length<2)return;
  G.act=act;G.need=act.length===2?2:1;
  const by=act.map(t=>ps.filter(p=>p.team===t)),o=[];
  for(let i=0;by.some(a=>i<a.length);i++)by.forEach(a=>a[i]&&o.push(a[i].id));
  G.order=o;G.ti=0;G.deck=shuffle(mkDeck());
  const hs=6;
  ps.forEach(p=>p.hand=[]);
  o.forEach(id=>{for(let k=0;k<hs;k++)G.players[id].hand.push(G.deck.pop())});
  G.phase='play';G.log='¡Comienza la partida!';begin();
}
function reset(){const p=G.players,t=G.tn,m=G.mode,cf=G.cfg;clearTimeout(TM);G=fresh();for(const id in p){p[id].hand=[];p[id].rk=0}G.players=p;G.tn=t;G.mode=m;G.cfg=cf}
const DIRS=[[0,1],[1,0],[1,1],[1,-1]];
function seqCheck(cell,t){
  let n=0;const ec=[],ok=i=>BOARD[i]==='FREE'||(G.chips[i]===t&&!G.fake[i]),r0=cell/10|0,c0=cell%10,inb=(r,c)=>r>=0&&r<10&&c>=0&&c<10;
  for(const[dr,dc]of DIRS){
    let r=r0,c=c0;const line=[];
    while(inb(r-dr,c-dc)&&ok((r-dr)*10+c-dc)){r-=dr;c-=dc}
    while(inb(r,c)&&ok(r*10+c)){line.push(r*10+c);r+=dr;c+=dc}
    for(let s=0;s+5<=line.length;s++){
      const w=line.slice(s,s+5);
      if(!w.includes(cell)||G.sq.some(q=>q.t===t&&w.filter(i=>q.cells.includes(i)).length>1))continue;
      const q={t,cells:w};G.sq.push(q);G.np.push(q);G.seqs[t]++;n++;ec.push(...w);break;
    }
  }
  if(n)G.ev={id:++EV,team:t,cells:ec};return n;
}
const NRM=/^(10|[2-9JQKA])[SHDC]$/;
const fixRk=p=>{const h=p.hand.includes('RK');if(h&&!p.rk)p.rk=2;if(!h)p.rk=0};
const refill=p=>{if(p.hand.length<6){const n=draw();if(n)p.hand.push(n)}};
const valid=(p,card)=>{const r=[];if(!NRM.test(card)||(G.ban&&card.endsWith(G.ban)))return r;BOARD.forEach((b,i)=>{const c=G.chips[i];
  if(card==='JD'||card==='JC'){if(b!=='FREE'&&c==null)r.push(i)}
  else if(card[0]==='J'){if(c!=null&&c!==p.team&&!G.locked[i])r.push(i)}
  else if(card[0]!=='G'&&b===card&&c==null)r.push(i)});return r};
function chkWin(){for(const t of G.act)if(G.seqs[t]>=G.need){G.phase='over';G.winner=t;clearTimeout(TM);G.dl=0;return true}return false}
function timer(){clearTimeout(TM);G.dl=0;if(G.on&&G.phase==='play'){G.dl=Date.now()+12000;TM=setTimeout(auto,12000)}}
function begin(){const id=G.order[G.ti];G.blind=G.bq.includes(id);if(G.blind)G.bq.splice(G.bq.indexOf(id),1);G.on=G.panic>0;if(G.on)G.panic--;timer()}
function next(){const q0=G.players[G.order[G.ti]];if(q0.rk>0&&--q0.rk===0){q0.hand=q0.hand.filter(c=>c!=='RK');refill(q0);G.log+=` · 🪨 se desintegró la piedra de ${q0.name}`}if(G.banT>0&&--G.banT===0)G.ban=null;G.ti=(G.ti+1)%G.order.length;G.dead=false;G.gu=false;G.dbl=0;G.tc++;
  if(G.mode==='caos'&&G.tc%(G.cfg.r*G.order.length)===0){spin();if(G.phase==='over'){clearTimeout(TM);G.dl=0;return}}
  begin()}
function quake(){const cs=[];G.chips.forEach((c,i)=>c!=null&&!G.locked[i]&&cs.push(i));shuffle(cs);const w=cs.slice(0,3);if(w.length<2)return[];
  const v=w.map(i=>G.chips[i]),f=w.map(i=>G.fake[i]);w.forEach((i,j)=>{G.chips[i]=v[(j+1)%w.length];G.fake[i]=f[(j+1)%w.length]});w.forEach(i=>seqCheck(i,G.chips[i]));return w}
function spin(){const es=['quake','panic','blind','rot'].filter(x=>G.cfg.e[x]);if(!es.length)return;const pool=es.length>1?es.filter(x=>x!==G.lastEv):es,Wt={quake:3,panic:3,blind:3,rot:1};let rr=Math.random()*pool.reduce((a,x)=>a+Wt[x],0);const e=pool.find(x=>(rr-=Wt[x])<0)||pool[0],n=G.order.length;G.lastEv=e;let ic,t,cells=[];
  if(e==='quake'){ic='🌋';t='¡TERREMOTO! 3 fichas cambian de lugar';cells=quake()}
  else if(e==='panic'){ic='⏰';t='¡RELOJ DE PÁNICO! 12 segundos por turno esta ronda';G.panic=n}
  else if(e==='blind'){ic='🙈';t='¡A CIEGAS PARA TODOS! Esta ronda juegan a ciegas';G.bq=[...G.order]}
  else{ic='🔁';t='¡ROTACIÓN! Todos pasan su mano al siguiente';const hs=G.order.map(id=>G.players[id].hand);G.order.forEach((id,i)=>G.players[id].hand=hs[(i+1)%n]);G.order.forEach(id=>fixRk(G.players[id]))}
  G.log='🎡 '+t;G.fx={id:++EV,ic,t,k:'roulette',cells};if(chkWin())G.np=[];else settle()}
function lockDc(q,i){G.locked[i]=true;q.dc=i;G.log+=` · ⭐ doble ficha en ${BOARD[i]}`}
function finishPend(){if(G.pend.length)return;const a=G.after;G.after=null;if(a==='next')next();else if(a==='timer')timer()}
function settle(){const cp=G.players[G.order[G.ti]];
  for(const q of G.np){if(cp&&cp.team===q.t)G.pend.push(q);else{const c=q.cells.filter(i=>BOARD[i]!=='FREE');lockDc(q,c[Math.random()*c.length|0])}}
  G.np=[]}
function doPlay(p,card,cell,tag){
  const k=p.hand.indexOf(card);if(k<0||!valid(p,card).includes(cell))return false;let v,trap=false;
  if(card==='JD'||card==='JC'){G.chips[cell]=p.team;v='usó comodín '}
  else if(card[0]==='J'){trap=!!G.fake[cell];G.chips[cell]=null;delete G.fake[cell];v='quitó ficha con '}
  else{G.chips[cell]=p.team;v='puso '}
  p.hand.splice(k,1);G.disc.push(card);
  G.last={cell,pid:p.id};G.log=`${p.name} (${G.tn[p.team]}) ${v}${card}${tag||''}`;
  const more=G.dbl===2;if(G.dbl>0)G.dbl--;
  if(!more)refill(p);if(trap)G.fx={id:++EV,ic:'🤡',t:`${p.name} cayó en la trampa: ¡era un holograma!`,k:'decoy',cells:[cell]};
  if(G.chips[cell]!=null&&seqCheck(cell,p.team))G.log+=' ¡SEQUENCE!';
  if(chkWin()){G.np=[];return true}
  settle();if(more)G.log+=' · ¡otra ficha!';G.after=more?'timer':'next';finishPend();
  return true}
function auto(){const p=G.players[G.order[G.ti]];if(!p||G.phase!=='play')return;if(G.pend.length){const q=G.pend.shift(),c=q.cells.filter(i=>BOARD[i]!=='FREE');lockDc(q,c[Math.random()*c.length|0]);finishPend();bc();return}
  const mv=[];p.hand.forEach(c=>valid(p,c).forEach(i=>mv.push([c,i])));
  if(mv.length){const[c,i]=mv[Math.random()*mv.length|0];doPlay(p,c,i,' ⏰')}
  else{const dc=p.hand.find(c=>NRM.test(c)&&!G.dead&&!valid(p,c).length);
    if(dc){p.hand.splice(p.hand.indexOf(dc),1);G.disc.push(dc);refill(p);G.dead=true;return auto()}
    if(G.dbl===1){refill(p)}
    G.log=`${p.name} se quedó sin tiempo ⏰`;next()}
  bc()}
const nxt=()=>{const n=G.cfg.r*(G.order.length||1);return n-G.tc%n};
const view=s=>{
  const p=G.players[s.data.pid],ps=G.order.length?G.order.map(id=>G.players[id]):Object.values(G.players);
  return{url:`http://${ip}:${PORT}`,phase:G.phase,board:BOARD,chips:G.chips,locked:G.locked,players:ps.map(q=>({id:q.id,name:q.name,team:q.team,n:q.hand.length,on:q.on})),tn:G.tn,ev:G.ev,turn:G.order[G.ti],seqs:G.seqs,act:G.act,need:G.need,last:G.last,log:G.log,winner:G.winner,dead:G.dead,mode:G.mode,nx:nxt(),pd:G.pend.length?{t:G.pend[0].t,cells:G.pend[0].cells}:null,vids:VIDS,dl:G.dl?Math.max(0,G.dl-Date.now()):0,dbl:G.dbl,fx:G.fx,bl:G.blind?G.order[G.ti]:null,ban:G.ban,cfg:G.cfg,rk:p?p.rk||0:0,fk:p?Object.keys(G.fake).filter(i=>G.fake[i]&&G.chips[i]===p.team).map(Number):[],sq:G.sq.map(q=>({t:q.t,cells:q.cells})),hand:p?(G.blind&&G.order[G.ti]===p.id?p.hand.map(c=>c[0]==='G'?c:'?'):p.hand):undefined};
};
const bc=()=>{for(const s of io.sockets.sockets.values())s.emit('state',view(s))};
io.on('connection',s=>{
  s.data.pid=null;s.emit('state',view(s));
  s.on('join',d=>{
    d=d||{};
    if(d.role==='player'){
      let p=G.players[d.id];
      if(!p){
        const nm=String(d.name||'').replace(/[<>&"'`]/g,'').trim().slice(0,14),tm=+d.team;
        if(G.phase!=='lobby'||Object.keys(G.players).length>=12)return s.emit('err','Partida en curso o sala llena');
        if(!nm||![0,1,2].includes(tm))return s.emit('err','Datos inválidos');
        if(!G.tn[tm]){const tt=String(d.tname||'').replace(/[<>&"'`]/g,'').trim().slice(0,16);if(!tt)return s.emit('err','Ponle nombre al equipo');G.tn[tm]=tt}
        const id='p'+Math.random().toString(36).slice(2,9);
        p=G.players[id]={id,name:nm,team:tm,hand:[],on:true};
      }
      p.on=true;s.data.pid=p.id;s.emit('me',p.id);
    }
    bc();
  });
  s.on('leave',()=>{if(G.phase==='lobby'&&me(s)){const t=me(s).team;delete G.players[s.data.pid];if(!Object.values(G.players).some(p=>p.team===t))G.tn[t]=null}s.data.pid=null;bc()});
  s.on('start',()=>{if(me(s)&&G.phase==='lobby'){start();bc()}});
  s.on('reset',()=>{if(me(s)&&G.phase==='over'){reset();bc()}});
  s.on('dbl',cell=>{const p=me(s);if(!p||G.phase!=='play'||!G.pend.length||G.order[G.ti]!==p.id)return;
    const q=G.pend[0];cell=+cell;if(!q.cells.includes(cell)||BOARD[cell]==='FREE')return s.emit('toast','Toca una de las fichas resaltadas');
    lockDc(q,cell);G.pend.shift();finishPend();bc()});
  s.on('cfg',d=>{if(!me(s)||G.phase!=='lobby'||!d)return;const c=G.cfg;
    if(d.k==='g'&&d.id in c.g)c.g[d.id]=!c.g[d.id];else if(d.k==='e'&&d.id in c.e)c.e[d.id]=!c.e[d.id];else if(d.k==='c')c.c=c.c===1?2:1;else if(d.k==='r')c.r=c.r%5+1;bc()});
  s.on('mode',m=>{if(me(s)&&G.phase==='lobby'&&['clasico','caos'].includes(m)){G.mode=m;bc()}});
  s.on('play',d=>{const p=cur(s);if(!p||!d||G.blind)return s.emit('toast','No puedes jugar ahora');if(doPlay(p,d.card,+d.cell))bc();else s.emit('toast','Jugada no válida')});
  s.on('blind',i=>{const p=cur(s);if(!p||!G.blind)return;const card=p.hand[+i];if(!card||card[0]==='G')return;if(card==='RK'){G.log=`${p.name} tocó una piedra 🪨`;return bc()}
    const v=valid(p,card);
    if(!v.length){p.hand.splice(+i,1);G.disc.push(card);refill(p);G.log=`${p.name}: ${card} no tenía jugada, se descarta 🙈`;return bc()}
    doPlay(p,card,v[Math.random()*v.length|0],' 🙈');bc()});
  s.on('et',()=>{const p=cur(s);if(!p||G.dbl!==1)return;refill(p);G.log=`${p.name} terminó su turno`;next();bc()});
  s.on('gold',d=>{
    const p=cur(s);if(!p||!d||G.gu)return;const card=d.card,k=p.hand.indexOf(card);if(k<0||card[0]!=='G')return;
    const orig=p.hand.slice(),rv=G.order.map(id=>G.players[id]).filter(q=>q.team!==p.team),nm=p.name;let msg,ic,cells=[];
    p.hand.splice(k,1);const bad=()=>{p.hand.splice(k,0,card)};
    if(card==='GSW'){const a=+d.a,b=+d.b,rt=G.chips[b];
      if(!(G.chips[a]===p.team&&rt!=null&&rt!==p.team&&!G.locked[a]&&!G.locked[b]))return bad();
      G.chips[a]=rt;G.chips[b]=p.team;[G.fake[a],G.fake[b]]=[G.fake[b],G.fake[a]];G.last={cell:b,pid:p.id};cells=[a,b];ic='🔄';msg=`${nm} intercambió dos fichas`;
      seqCheck(a,rt);seqCheck(b,p.team)}
    else if(card==='GDB'){G.dbl=2;ic='✌️';msg=`${nm} jugará DOBLE`}
    else if(card==='GJT'){const js=[];rv.forEach(q=>q.hand.forEach((c,i)=>c[0]==='J'&&js.push([q,i])));
      if(!js.length){ic='😢';msg='Nadie tenía Jotas, qué triste'}
      else{const[q,i]=js[Math.random()*js.length|0];p.hand.push(q.hand.splice(i,1)[0]);ic='🃏';msg=`${nm} le robó una Jota a ${q.name}`}}
    else if(card==='GTR'){const q=G.players[d.target],gis=[...new Set((Array.isArray(d.gis)?d.gis:[]).map(Number))].slice(0,3),gv=gis.map(i=>orig[i]);
      const pool=q?q.hand.map((c,i)=>i).filter(i=>q.hand[i]!=='RK'):[];
      if(!q||q.team===p.team||!gis.length||gv.some((c,j)=>!c||gis[j]===k||!NRM.test(c))||pool.length<gis.length)return bad();
      gv.forEach(c=>{const pi=pool.splice(Math.random()*pool.length|0,1)[0],gk=p.hand.indexOf(c),got=q.hand[pi];p.hand[gk]=got;q.hand[pi]=c});
      fixRk(p);fixRk(q);ic='🤝';msg=`${nm} hizo trueque forzado con ${q.name} (${gis.length} carta${gis.length>1?'s':''})`}
    else if(card==='GBL'){const nx=G.order[(G.ti+1)%G.order.length];G.bq.push(nx);ic='🙈';msg=`${G.players[nx].name} jugará A CIEGAS`}
    else if(card==='GEQ'){cells=quake();ic='🌋';msg=`${nm} desató un TERREMOTO`}
    else if(card==='GHS'){const n=G.order.length,q=G.players[G.order[(G.ti+(Math.random()<.5?1:n-1))%n]];
      [p.hand,q.hand]=[q.hand,p.hand];fixRk(p);fixRk(q);ic='🎭';msg=`${nm} cambió su mano con ${q.name}`}
    else if(card==='GRK'){const q=G.players[d.target];if(!q||q.team===p.team)return bad();q.hand.push('RK');q.rk=2;ic='🪨';msg=`${nm} le lanzó una PIEDRA a ${q.name}`}
    else if(card==='GPF'){G.ban='SHDC'[Math.random()*4|0];G.banT=G.order.length;ic='🚫';msg=`¡PALO PROHIBIDO ${SY[G.ban]}! Nadie puede jugarlo esta ronda`}
    else if(card==='GDC'){const a=+d.a;if(!(a>=0&&a<100)||BOARD[a]==='FREE'||G.chips[a]!=null)return bad();G.chips[a]=p.team;G.fake[a]=true;G.last={cell:a,pid:p.id};msg=`${nm} puso una ficha`}
    else return bad();
    refill(p);
    G.gu=true;G.log=msg;if(card!=='GDC')G.fx={id:++EV,ic,t:msg,k:card,cells};if(chkWin())G.np=[];else settle();bc()});
  s.on('dead',card=>{
    const p=cur(s);if(!p||G.blind)return s.emit('toast','No puedes descartar ahora');const k=p.hand.indexOf(card);
    if(k<0||!NRM.test(card))return;
    if(valid(p,card).length)return s.emit('toast','Esa carta sí tiene jugada');
    p.hand.splice(k,1);G.disc.push(card);refill(p);G.log=`${p.name} descartó carta muerta ${card}`;bc()});
  s.on('disconnect',()=>{
    const p=G.players[s.data.pid];
    if(p&&![...io.sockets.sockets.values()].some(x=>x.data.pid===p.id)){p.on=false;bc()}
  });
});
srv.listen(PORT,'0.0.0.0',()=>console.log(`Sequence listo: http://${ip}:${PORT}`));
