const express=require('express'),http=require('http'),os=require('os'),fs=require('fs'),path=require('path'),{Server}=require('socket.io');
const app=express(),srv=http.createServer(app),io=new Server(srv),PORT=process.env.PORT||3000,TN=['Rojo','Azul','Verde'];
app.use(express.static(path.join(__dirname,'public'),{etag:false,maxAge:0,setHeaders:(r,f)=>r.setHeader('Cache-Control',f.endsWith('.mp4')?'public,max-age=3600':'no-store')}));
// ── Hub de juegos: '/' = public/index.html (menú). Sequence, Trivia y UNO viven en rutas propias ──
app.get('/sequence/',(q,r)=>q.originalUrl.split('?')[0].endsWith('/')?r.redirect(301,'/sequence'):r.sendFile(path.join(__dirname,'public','sequence.html')));
app.get('/trivia/',(q,r)=>r.sendFile(path.join(__dirname,'public','trivia.html')));
app.get('/uno/',(q,r)=>r.sendFile(path.join(__dirname,'public','uno.html')));
app.get('/basta/',(q,r)=>r.sendFile(path.join(__dirname,'public','basta.html')));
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
const GT=['GSW','GDB','GJT','GTR','GBL','GEQ','GHS','GRK','GPF','GDC'],SY={S:'♠',H:'♥',D:'♦',C:'♣'};let TM=null,BT=null;
const mkDeck=()=>{const d=[];for(let k=0;k<2;k++)for(const s of 'SHDC')for(const r of RK)d.push(r+s);if(G.mode==='caos')d.push(...GT.filter(t=>G.cfg.g[t]).flatMap(t=>Array(G.cfg.c).fill(t)));return d};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const fresh=()=>({hist:[],sq:[],np:[],pend:[],after:null,cfg:{g:Object.fromEntries(GT.map(t=>[t,true])),e:{quake:true,panic:true,blind:true,rot:true,gray:true,dark:true,fev:true,car:true,par:true,vote:true,shk:true},c:1,r:2,w:0,d:2},ban:null,banT:0,fake:{},mode:'clasico',bq:[],panic:0,gryT:0,drkT:0,fevT:0,parT:0,shkT:0,parK:null,gry:false,drk:false,fev:false,shk:false,par:null,vote:null,gid:0,tc:0,gu:false,dbl:0,blind:false,on:false,fx:null,tn:[null,null,null],ev:null,phase:'lobby',players:{},order:[],ti:0,chips:Array(100).fill(null),locked:Array(100).fill(false),deck:[],disc:[],seqs:[0,0,0],last:null,log:'',winner:null,dead:false,act:[],need:2});
let EV=0,GID=0,VT=null,G=fresh();
const me=s=>G.players[s.data.pid];
const cur=s=>{const p=G.players[s.data.pid];return p&&G.phase==='play'&&G.order[G.ti]===p.id&&!G.pend.length&&!G.vote?p:null};
let HID=0;const H=(t,ic,x,at)=>{const e={id:++HID,t,ic,x};if(at==null||at>=G.hist.length)G.hist.push(e);else G.hist.splice(at,0,e);if(G.hist.length>80)G.hist.shift()};
const tnm=t=>G.tn[t]||TN[t],lab=c=>c==='FREE'?'★':c.slice(0,-1)+(SY[c.slice(-1)]||'');
const tell=(id,m)=>{for(const x of io.sockets.sockets.values())if(x.data.pid===id)x.emit('toast',m)};
const draw=()=>{if(!G.deck.length){G.deck=shuffle(G.disc);G.disc=[]}return G.deck.pop()};
function addBot(){const hs=Object.values(G.players).filter(p=>!p.bot),bt=[0,1,2].find(t=>t!==hs[0].team);G.tn[bt]='Máquina';G.players.bot={id:'bot',name:'🤖 Máquina',team:bt,hand:[],on:true,bot:true}}
function start(){
  if(G.mode==='maquina'&&!G.players.bot)addBot();
  const ps=Object.values(G.players),act=[...new Set(ps.map(p=>p.team))].sort();
  if(act.length<2)return;
  G.act=act;G.need=G.cfg.w||(act.length===2?2:1);
  const by=act.map(t=>ps.filter(p=>p.team===t)),o=[];
  for(let i=0;by.some(a=>i<a.length);i++)by.forEach(a=>a[i]&&o.push(a[i].id));
  G.order=o;G.ti=0;G.deck=shuffle(mkDeck());
  const hs=6;
  ps.forEach(p=>p.hand=[]);
  o.forEach(id=>{for(let k=0;k<hs;k++)G.players[id].hand.push(G.deck.pop())});
  G.phase='play';G.gid=++GID;G.log='¡Comienza la partida!';H(null,'🎮',`¡Comienza la partida! Gana quien haga ${G.need} secuencia${G.need>1?'s':''}`);begin();
}
function reset(){const p=G.players,t=G.tn,m=G.mode,cf=G.cfg;clearTimeout(TM);clearTimeout(BT);clearTimeout(VT);if(p.bot){t[p.bot.team]=null;delete p.bot}G=fresh();for(const id in p){p[id].hand=[];p[id].rk=0;p[id].low=0;p[id].owe=0}G.players=p;G.tn=t;G.mode=m;G.cfg=cf}
const DIRS=[[0,1],[1,0],[1,1],[1,-1]];
function seqCheck(cell,t){
  let n=0;const ec=[],ok=i=>(BOARD[i]==='FREE'&&!G.drk)||(G.chips[i]===t&&!G.fake[i]),r0=cell/10|0,c0=cell%10,inb=(r,c)=>r>=0&&r<10&&c>=0&&c<10;
  for(const[dr,dc]of DIRS){
    let r=r0,c=c0;const line=[];
    while(inb(r-dr,c-dc)&&ok((r-dr)*10+c-dc)){r-=dr;c-=dc}
    while(inb(r,c)&&ok(r*10+c)){line.push(r*10+c);r+=dr;c+=dc}
    for(let s=0;s+5<=line.length;s++){
      const w=line.slice(s,s+5);
      if(!w.includes(cell)||G.sq.some(q=>q.t===t&&w.filter(i=>q.cells.includes(i)).length>1))continue;
      const q={t,cells:w};G.sq.push(q);G.np.push(q);G.seqs[t]++;n++;ec.push(...w);H(t,'⭐',`¡SEQUENCE de ${tnm(t)}! (${G.seqs[t]}/${G.need})`);break;
    }
  }
  if(n)G.ev={id:++EV,team:t,cells:ec};return n;
}
const NRM=/^(10|[2-9JQKA])[SHDC]$/;
const fixRk=p=>{const h=p.hand.includes('RK');if(h&&!p.rk)p.rk=2;if(!h)p.rk=0};
const refill=p=>{if(p.hand.length<6){const n=draw();if(n)p.hand.push(n)}};
const W2=c=>c==='JD'||c==='JC'||(G.fev&&c[0]==='A'),ODD=['A','3','5','7','9','K'];
const parOk=c=>c[0]==='J'||(G.par==='I')===ODD.includes(c.slice(0,-1));
const vb=(p,card)=>{const r=[];if(!NRM.test(card)||(G.ban&&card.endsWith(G.ban)))return r;BOARD.forEach((b,i)=>{const c=G.chips[i];
  if(W2(card)){if(b!=='FREE'&&c==null)r.push(i)}
  else if(card[0]==='J'){if(c!=null&&c!==p.team&&!G.locked[i])r.push(i)}
  else if(card[0]!=='G'&&b===card&&c==null)r.push(i)});return r};
const valid=(p,card)=>G.par&&NRM.test(card)&&!parOk(card)?[]:vb(p,card);
function chkWin(){for(const t of G.act)if(G.seqs[t]>=G.need){G.phase='over';G.winner=t;clearTimeout(TM);clearTimeout(BT);G.dl=0;H(t,'🏆',`¡${tnm(t)} gana la partida!`);return true}return false}
function timer(){clearTimeout(TM);G.dl=0;if(G.on&&G.phase==='play'){G.dl=Date.now()+12000;TM=setTimeout(auto,12000)}}
function begin(){const id=G.order[G.ti],cp=G.players[id];if(!cp.hand.length){const n=draw();if(n)cp.hand.push(n)}G.blind=G.bq.includes(id);if(G.blind){G.bq.splice(G.bq.indexOf(id),1);shuffle(cp.hand);H(cp.team,'🙈',`${cp.name} juega a ciegas: sus cartas se barajaron`)}G.on=G.panic>0;if(G.on)G.panic--;
  G.gry=G.gryT>0;if(G.gry)G.gryT--;G.drk=G.drkT>0;if(G.drk)G.drkT--;G.fev=G.fevT>0;if(G.fev)G.fevT--;G.shk=G.shkT>0;if(G.shk)G.shkT--;G.par=G.parT>0?G.parK:null;if(G.par)G.parT--;
  if(G.par&&!G.vote&&!cp.hand.some(c=>c[0]==='G'||valid(cp,c).length)){const x=draw();if(x)cp.hand.push(x);const w=G.par==='P'?'pares':'impares';G.log=`⏭️ ${cp.name} no tiene cartas ${w}: salta y roba 1`;H(cp.team,'⏭️',`${cp.name} no tenía cartas ${w}: salta su turno y roba 1 carta`);tell(cp.id,`⏭️ No tenías cartas ${w}: saltas turno y robas 1`);return next()}
  if(G.vote){clearTimeout(TM);G.dl=0}else timer();clearTimeout(BT);if(G.phase==='play'&&cp.bot&&!G.vote)BT=setTimeout(botTurn,BMS())}
function next(){const q0=G.players[G.order[G.ti]];if(q0.rk>0&&--q0.rk===0){q0.hand=q0.hand.filter(c=>c!=='RK');refill(q0);G.log+=` · 🪨 se desintegró la piedra de ${q0.name}`;H(q0.team,'🪨',`Se desintegró la piedra de ${q0.name}`)}if(G.mode==='caos'){if(q0.hand.length<6){q0.low=(q0.low||0)+1;if(q0.low>=2){let k=0;while(q0.hand.length<6){const n=draw();if(!n)break;q0.hand.push(n);k++}q0.low=0;if(k){G.log+=` · 🃏 ${q0.name} jala ${k} carta${k>1?'s':''} y vuelve a 6`;H(q0.team,'🃏',`${q0.name} jala ${k} carta${k>1?'s':''} y vuelve a tener 6`);tell(q0.id,`🃏 Jalas ${k} carta${k>1?'s':''} y vuelves a tener 6`)}}}else q0.low=0}
  if(G.banT>0&&--G.banT===0)G.ban=null;G.ti=(G.ti+1)%G.order.length;G.dead=false;G.gu=false;G.dbl=0;G.tc++;G.gry=G.drk=G.fev=G.shk=false;G.par=null;
  if(G.mode==='caos'&&G.tc%(G.cfg.r*G.order.length)===0){spin();if(G.phase==='over'){clearTimeout(TM);G.dl=0;return}}
  begin()}
function quake(){const cs=[];G.chips.forEach((c,i)=>c!=null&&!G.locked[i]&&cs.push(i));shuffle(cs);const w=cs.slice(0,3);if(w.length<2)return[];
  const v=w.map(i=>G.chips[i]),f=w.map(i=>G.fake[i]);w.forEach((i,j)=>{G.chips[i]=v[(j+1)%w.length];G.fake[i]=f[(j+1)%w.length]});w.forEach(i=>seqCheck(i,G.chips[i]));return w}
const EVS=['quake','panic','blind','rot','gray','dark','fev','car','par','vote','shk'],EWT={quake:3,panic:3,blind:3,rot:1,gray:2,dark:2,fev:2,car:2,par:2,vote:2,shk:2};
function carousel(){const n=G.order.length,ps=G.order.map(id=>G.players[id]),pk=ps.map(p=>{const ix=p.hand.map((c,i)=>i).filter(i=>p.hand[i]!=='RK');return ix.length?ix[Math.random()*ix.length|0]:-1}),out=ps.map((p,i)=>pk[i]<0?null:p.hand[pk[i]]),cn=c=>c?c[0]==='G'?'una carta dorada':lab(c):'nada';
  ps.forEach((p,i)=>{if(out[i])p.hand.splice(pk[i],1)});
  ps.forEach((p,i)=>{const q=ps[(i+1)%n],pv=ps[(i+n-1)%n];if(out[i])q.hand.push(out[i]);tell(p.id,`🎠 Pasaste ${cn(out[i])} a ${q.name} y recibiste ${cn(out[(i+n-1)%n])} de ${pv.name}`)})}
function startVote(){const vs=Object.values(G.players).filter(p=>!p.bot&&p.on).map(p=>p.id);G.vote={end:Date.now()+10000,vs,v:{}};clearTimeout(VT);VT=setTimeout(()=>{if(resolveVote())bc()},10000)}
function resolveVote(){const V=G.vote;if(!V||G.phase!=='play')return false;clearTimeout(VT);G.vote=null;
  const ps=Object.values(G.players),hs=ps.filter(p=>!p.bot),vv={...V.v},cnt={};
  ps.filter(p=>p.bot).forEach(b=>{const o=hs.filter(h=>h.team!==b.team);if(o.length)vv[b.id]=o[Math.random()*o.length|0].id});
  Object.values(vv).forEach(t=>{if(G.players[t])cnt[t]=(cnt[t]||0)+1});
  const mx=Math.max(0,...Object.values(cnt)),top=Object.keys(cnt).filter(k=>cnt[k]===mx),tl=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x]).map(k=>`${G.players[k].name} ${cnt[k]}`).join(' · ');let t,cells=[];
  if(!mx)t='Nadie votó: se salvan todos';
  else if(top.length>1)t=`¡Empate! Se salvan todos (${tl})`;
  else{const q=G.players[top[0]],cs=[];G.chips.forEach((c,i)=>c===q.team&&!G.locked[i]&&!G.sq.some(z=>z.cells.includes(i))&&cs.push(i));
    if(cs.length){const i=cs[Math.random()*cs.length|0];G.chips[i]=null;delete G.fake[i];cells=[i];t=`${q.name} recibió ${mx} voto${mx>1?'s':''} y ${tnm(q.team)} pierde la ficha de ${lab(BOARD[i])} (${tl})`}
    else t=`${q.name} recibió ${mx} voto${mx>1?'s':''}, pero ${tnm(q.team)} no tiene fichas que perder`}
  G.log='🗳️ '+t;G.fx={id:++EV,ic:'🗳️',t,k:'roulette',e:'voteR',cells};H(null,'🗳️','Votación: '+t);
  timer();const cp=G.players[G.order[G.ti]];clearTimeout(BT);if(cp&&cp.bot)BT=setTimeout(botTurn,BMS());return true}
function spin(){const es=EVS.filter(x=>G.cfg.e[x]);if(!es.length)return;const pool=es.length>1?es.filter(x=>x!==G.lastEv):es;let rr=Math.random()*pool.reduce((a,x)=>a+EWT[x],0);const e=pool.find(x=>(rr-=EWT[x])<0)||pool[0],n=G.order.length;G.lastEv=e;let ic,t,cells=[];const h0=G.hist.length;
  if(e==='quake'){ic='🌋';t='¡TERREMOTO! 3 fichas cambian de lugar';cells=quake()}
  else if(e==='panic'){ic='⏰';t='¡RELOJ DE PÁNICO! 12 segundos por turno esta ronda';G.panic=n}
  else if(e==='blind'){ic='🙈';t='¡A CIEGAS PARA TODOS! Esta ronda juegan a ciegas';G.bq=[...G.order]}
  else if(e==='gray'){ic='🎨';t='¡DALTÓNICO! Todas las fichas se ven grises esta ronda';G.gryT=n}
  else if(e==='dark'){ic='🔒';t='¡ESQUINAS APAGADAS! Las esquinas no son comodín esta ronda';G.drkT=n}
  else if(e==='fev'){ic='🅰️';t='¡FIEBRE DE JOTAS! Los Ases son comodines esta ronda';G.fevT=n}
  else if(e==='car'){ic='🎠';t='¡CARRUSEL! Todos pasan 1 carta al jugador de su derecha';carousel()}
  else if(e==='par'){G.parK=Math.random()<.5?'P':'I';G.parT=n;ic='🔢';t=G.parK==='P'?'¡SOLO PARES! Esta ronda solo se juegan cartas pares':'¡SOLO IMPARES! Esta ronda solo se juegan cartas impares'}
  else if(e==='vote'){ic='🗳️';t='¡VOTACIÓN DE TRAICIÓN! 10 segundos para votar';startVote()}
  else if(e==='shk'){ic='📳';t='¡TERREMOTO EN LA MANO! Tus cartas se mueven esta ronda';G.shkT=n}
  else{ic='🔁';t='¡ROTACIÓN! Todos pasan su mano al siguiente';const hs=G.order.map(id=>G.players[id].hand);G.order.forEach((id,i)=>G.players[id].hand=hs[(i+1)%n]);G.order.forEach(id=>fixRk(G.players[id]))}
  G.log='🎡 '+t;G.fx={id:++EV,ic,t,k:'roulette',e,cells};H(null,'🎡',e==='quake'?`Ruleta: ¡TERREMOTO! Cambiaron de lugar las fichas de ${cells.map(i=>lab(BOARD[i])).join(', ')||'ningún lugar'}`:`Ruleta: ${t}`,h0);if(chkWin())G.np=[];else settle()}
function lockDc(q,i){G.locked[i]=true;q.dc=i;G.log+=` · ⭐ doble ficha en ${BOARD[i]}`;H(q.t,'🔒',`Ficha doble fijada en ${lab(BOARD[i])}`)}
function finishPend(){if(G.pend.length)return;const a=G.after;G.after=null;if(a==='next')next();else if(a==='timer')timer()}
function settle(){const cp=G.players[G.order[G.ti]];
  for(const q of G.np){if(cp&&cp.team===q.t)G.pend.push(q);else{const c=q.cells.filter(i=>BOARD[i]!=='FREE');lockDc(q,c[Math.random()*c.length|0])}}
  G.np=[]}
function doPlay(p,card,cell,tag){
  const k=p.hand.indexOf(card);if(k<0||!valid(p,card).includes(cell))return false;let v,trap=false,own=null;const lost=[];
  if(G.mode==='clasico')for(const q of Object.values(G.players))if(q!==p&&q.owe){q.owe=0;lost.push(q)}
  if(W2(card)){G.chips[cell]=p.team;v='usó comodín '}
  else if(card[0]==='J'){own=G.chips[cell];trap=!!G.fake[cell];G.chips[cell]=null;delete G.fake[cell];v='quitó ficha con '}
  else{G.chips[cell]=p.team;v='puso '}
  p.hand.splice(k,1);G.disc.push(card);
  G.last={cell,pid:p.id};G.log=`${p.name} (${G.tn[p.team]}) ${v}${card}${tag||''}`;
  if(lost.length){G.log+=` · 😬 ${lost.map(q=>q.name).join(', ')} no jaló: una carta menos`;lost.forEach(q=>tell(q.id,'😬 No jalaste a tiempo: te quedas con una carta menos'))}
  {const tg=tag===' ⏰'?' ⏰ (se acabó el tiempo)':tag===' 🙈'?' 🙈 (a ciegas)':'';
  if(W2(card))H(p.team,'🃏',`${p.name} usó el comodín ${lab(card)} y puso ficha en ${lab(BOARD[cell])}${tg}`);
  else if(card[0]==='J')H(p.team,'🗑️',`${p.name} quitó una ficha de ${tnm(own)} en ${lab(BOARD[cell])} con ${lab(card)}${tg}`);
  else H(p.team,'📍',`${p.name} puso ficha en ${lab(card)}${tg}`);
  if(lost.length)H(null,'😬',`${lost.map(q=>q.name).join(', ')} no jaló: una carta menos`)}
  const more=G.dbl===2;if(G.dbl>0)G.dbl--;
  if(!more){if(G.mode==='clasico')p.owe=1;else refill(p)}if(trap){G.fx={id:++EV,ic:'🤡',t:`${p.name} cayó en la trampa: ¡era un holograma!`,k:'decoy',cells:[cell]};H(null,'🤡',`${p.name} cayó en la trampa: ¡era una ficha holograma!`)}
  if(G.chips[cell]!=null&&seqCheck(cell,p.team))G.log+=' ¡SEQUENCE!';
  if(chkWin()){G.np=[];return true}
  settle();if(more)G.log+=' · ¡otra ficha!';G.after=more?'timer':'next';finishPend();
  return true}
function auto(){const p=G.players[G.order[G.ti]];if(!p||G.phase!=='play'||G.vote)return;if(G.pend.length){const q=G.pend.shift(),c=q.cells.filter(i=>BOARD[i]!=='FREE');lockDc(q,c[Math.random()*c.length|0]);finishPend();bc();return}
  const mv=[];p.hand.forEach(c=>valid(p,c).forEach(i=>mv.push([c,i])));
  if(mv.length){const[c,i]=mv[Math.random()*mv.length|0];doPlay(p,c,i,' ⏰')}
  else{const dc=p.hand.find(c=>NRM.test(c)&&!G.dead&&!vb(p,c).length);
    if(dc){p.hand.splice(p.hand.indexOf(dc),1);G.disc.push(dc);refill(p);G.dead=true;H(p.team,'♻️',`${p.name} descartó carta muerta ${lab(dc)}`);return auto()}
    if(G.dbl===1){refill(p)}
    G.log=`${p.name} se quedó sin tiempo ⏰`;H(p.team,'⏰',`${p.name} se quedó sin tiempo`);next()}
  bc()}
const VM=[0,1,4,16,90,1000],VB=[0,1,3,12,800],BMS=()=>process.env.BOT_FAST?4:900+Math.random()*1100;let W5c=null;
const win5=cell=>{if(!W5c){W5c=[];for(let c=0;c<100;c++){const r0=c/10|0,c0=c%10,o=[];for(const[dr,dc]of DIRS)for(let k=0;k<5;k++){const sr=r0-dr*k,sc=c0-dc*k,er=sr+dr*4,ec=sc+dc*4;if(sr<0||sr>9||sc<0||sc>9||er<0||er>9||ec<0||ec>9)continue;o.push(Array.from({length:5},(_,j)=>(sr+dr*j)*10+sc+dc*j))}W5c.push(o)}}return W5c[cell]};
function bScore(t,cell,rm,d){let s=0,n4=0;
  for(const w of win5(cell)){if(G.drk&&w.some(i=>BOARD[i]==='FREE'))continue;let mc=0,oc=0,f=0;
    for(const i of w){if(i===cell)continue;if(BOARD[i]==='FREE')f++;else if(G.chips[i]===t)mc++;else if(G.chips[i]!=null)oc++}
    if(!rm){
      if(oc===0&&!G.sq.some(q=>q.t===t&&w.filter(i=>q.cells.includes(i)).length>1)){const a=mc+f;s+=VM[a+1]-VM[a];if(a+1===4)n4++}
      if(mc===0&&oc>0)s+=VB[Math.min(oc+f,4)]*(d===3?1.2:1)
    }else if(mc===0){const a=oc+f;s+=VB[Math.min(a+1,4)]-VB[Math.min(a,4)]}
  }
  s+=(9-Math.abs((cell/10|0)-4.5)-Math.abs(cell%10-4.5))*.15;
  if(!rm&&d===3&&n4>=2)s+=300;return s}
function botPick(p){const d=G.cfg.d||2,nz=d===1?30:d===2?3:.4,mv=[];
  for(const card of new Set(p.hand)){if(!NRM.test(card))continue;const J1=card==='JH'||card==='JS',J2=W2(card);
    for(const cell of valid(p,card)){let sc;
      if(J1){if(G.sq.some(q=>q.t!==p.team&&q.cells.includes(cell)))continue;sc=bScore(p.team,cell,true,d)}
      else{sc=bScore(p.team,cell,false,d);if(J2&&sc<700)sc*=d===3?.5:d===2?.75:1}
      mv.push([card,cell,sc+Math.random()*nz])}}
  if(!mv.length)return null;
  if(d===1&&Math.random()<.7)return mv[Math.random()*mv.length|0];
  mv.sort((a,b)=>b[2]-a[2]);return d===2&&mv.length>1&&Math.random()<.15?mv[1]:mv[0]}
function botTurn(){const p=G.players[G.order[G.ti]];if(G.phase!=='play'||!p||!p.bot||G.pend.length||G.vote)return;
  for(let g=0;g<8;g++){const dc=p.hand.find(c=>NRM.test(c)&&!vb(p,c).length);if(!dc)break;p.hand.splice(p.hand.indexOf(dc),1);G.disc.push(dc);refill(p);G.log=`${p.name} descartó carta muerta ${dc}`;H(p.team,'♻️',`${p.name} descartó carta muerta ${lab(dc)}`)}
  const mv=botPick(p);
  if(!mv||!doPlay(p,mv[0],mv[1])){G.log=`${p.name} no tiene jugadas`;H(p.team,'⏭️',`${p.name} no tiene jugadas y pasa`);next();return bc()}
  if(G.phase==='play'){while(G.pend.length){const q=G.pend.shift(),c=q.cells.filter(i=>BOARD[i]!=='FREE');lockDc(q,c[Math.random()*c.length|0])}finishPend()}
  bc()}
const nxt=()=>{const n=G.cfg.r*(G.order.length||1);return n-G.tc%n};
const view=s=>{
  const p=G.players[s.data.pid],ps=G.order.length?G.order.map(id=>G.players[id]):Object.values(G.players);
  return{url:`http://${ip}:${PORT}`,phase:G.phase,board:BOARD,chips:G.gry&&G.phase==='play'?G.chips.map(c=>c==null?null:9):G.chips,locked:G.locked,players:ps.map(q=>({id:q.id,name:q.name,team:q.team,n:q.hand.length,on:q.on,bot:!!q.bot,ow:q.owe?1:0})),dk:G.deck.length,owe:p?p.owe||0:0,tn:G.tn,ev:G.ev,turn:G.order[G.ti],seqs:G.seqs,act:G.act,need:G.need,last:G.last,log:G.log,winner:G.winner,dead:G.dead,mode:G.mode,nx:nxt(),pd:G.pend.length?{t:G.pend[0].t,cells:G.pend[0].cells}:null,vids:VIDS,dl:G.dl?Math.max(0,G.dl-Date.now()):0,dbl:G.dbl,fx:G.fx,bl:G.blind?G.order[G.ti]:null,ban:G.ban,cfg:G.cfg,rk:p?p.rk||0:0,fk:p?Object.keys(G.fake).filter(i=>G.fake[i]&&G.chips[i]===p.team).map(Number):[],sq:G.sq.map(q=>({t:G.gry&&G.phase==='play'?9:q.t,cells:q.cells})),gid:G.gid,gry:G.gry&&G.phase==='play'?G.gryT+1:0,cof:G.drk?G.drkT+1:0,fev:G.fev?G.fevT+1:0,par:G.par,pr:G.par?G.parT+1:0,shk:G.shk?G.shkT+1:0,vt:G.vote?{dl:Math.max(0,G.vote.end-Date.now()),n:Object.keys(G.vote.v).length,t:G.vote.vs.length,c:p&&G.vote.vs.includes(p.id)?1:0,m:p?G.vote.v[p.id]||null:null}:null,hist:p?undefined:G.hist.slice(-60),tv:[...io.sockets.sockets.values()].filter(x=>x.data.tv).length,hand:p?(G.blind&&G.order[G.ti]===p.id?p.hand.map(c=>c[0]==='G'?c:'?'):p.hand):undefined};
};
const bc=()=>{for(const s of io.sockets.sockets.values())s.emit('state',view(s))};
io.on('connection',s=>{
  s.data.pid=null;s.emit('state',view(s));
  s.on('join',d=>{
    d=d||{};
    if(d.role==='tv')s.data.tv=1;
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
  s.on('start',()=>{if(!me(s)||G.phase!=='lobby')return;
    const nt=new Set(Object.values(G.players).filter(p=>!p.bot).map(p=>p.team)).size;
    if(G.mode==='maquina'?nt!==1:nt<2)return s.emit('toast',G.mode==='maquina'?'Contra la máquina: todos deben ir en el mismo equipo':'Se necesitan al menos 2 equipos');
    start();bc()});
  s.on('draw',()=>{const p=me(s);if(!p||G.phase!=='play'||G.mode!=='clasico')return;
    if(!p.owe)return s.emit('toast','No tienes carta pendiente por jalar');
    p.owe=0;const n=draw();if(n)p.hand.push(n);bc()});
  s.on('reset',()=>{if(me(s)&&G.phase==='over'){reset();bc()}});
  s.on('untv',()=>{s.data.tv=0;bc()});
  s.on('restart',()=>{if(!(me(s)||s.data.tv)||G.phase==='lobby')return;reset();io.emit('toast','🔄 La partida se reinició');bc()});
  s.on('vote',t=>{const p=me(s),V=G.vote;if(!V||!p||!V.vs.includes(p.id))return;if(!G.players[t]||t===p.id)return s.emit('toast','Elige a otro jugador');V.v[p.id]=t;if(V.vs.every(id=>V.v[id]))resolveVote();bc()});
  s.on('dbl',cell=>{const p=me(s);if(!p||G.phase!=='play'||G.vote||!G.pend.length||G.order[G.ti]!==p.id)return;
    const q=G.pend[0];cell=+cell;if(!q.cells.includes(cell)||BOARD[cell]==='FREE')return s.emit('toast','Toca una de las fichas resaltadas');
    lockDc(q,cell);G.pend.shift();finishPend();bc()});
  s.on('cfg',d=>{if(!me(s)||G.phase!=='lobby'||!d)return;const c=G.cfg;
    if(d.k==='g'&&d.id in c.g)c.g[d.id]=!c.g[d.id];else if(d.k==='e'&&d.id in c.e)c.e[d.id]=!c.e[d.id];else if(d.k==='c')c.c=c.c===1?2:1;else if(d.k==='r')c.r=c.r%5+1;else if(d.k==='w'&&[0,1,2,3].includes(+d.id))c.w=+d.id;else if(d.k==='d'&&[1,2,3].includes(+d.id))c.d=+d.id;bc()});
  s.on('mode',m=>{if(me(s)&&G.phase==='lobby'&&['clasico','caos','maquina'].includes(m)){G.mode=m;bc()}});
  s.on('play',d=>{const p=cur(s);if(!p||!d||G.blind)return s.emit('toast','No puedes jugar ahora');if(doPlay(p,d.card,+d.cell))bc();else s.emit('toast','Jugada no válida')});
  s.on('blind',i=>{const p=cur(s);if(!p||!G.blind)return;const card=p.hand[+i];if(!card||card[0]==='G')return;if(card==='RK'){G.log=`${p.name} tocó una piedra 🪨`;return bc()}
    const v=valid(p,card);
    if(!v.length){p.hand.splice(+i,1);G.disc.push(card);refill(p);G.log=`${p.name}: ${card} no tenía jugada, se descarta 🙈`;H(p.team,'♻️',`${p.name} descartó ${lab(card)} (sin jugada, a ciegas)`);return bc()}
    doPlay(p,card,v[Math.random()*v.length|0],' 🙈');bc()});
  s.on('et',()=>{const p=cur(s);if(!p||G.dbl!==1)return;refill(p);G.log=`${p.name} terminó su turno`;next();bc()});
  s.on('gold',d=>{
    const p=cur(s);if(!p||!d||G.gu)return;const card=d.card,k=p.hand.indexOf(card);if(k<0||card[0]!=='G')return;
    const orig=p.hand.slice(),rv=G.order.map(id=>G.players[id]).filter(q=>q.team!==p.team),nm=p.name;let msg,ic,cells=[],hx;
    p.hand.splice(k,1);const bad=()=>{p.hand.splice(k,0,card);s.emit('toast','Jugada no válida')},h0=G.hist.length;
    if(card==='GSW'){const a=+d.a,b=+d.b,rt=G.chips[b];
      if(!(G.chips[a]===p.team&&rt!=null&&rt!==p.team&&!G.locked[a]&&!G.locked[b]))return bad();
      G.chips[a]=rt;G.chips[b]=p.team;[G.fake[a],G.fake[b]]=[G.fake[b],G.fake[a]];G.last={cell:b,pid:p.id};cells=[a,b];ic='🔄';msg=`${nm} intercambió fichas con ${tnm(rt)}`;hx=`${nm} intercambió su ficha en ${lab(BOARD[a])} por la de ${tnm(rt)} en ${lab(BOARD[b])}`;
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
    else if(card==='GEQ'){cells=quake();ic='🌋';msg=`${nm} desató un TERREMOTO`;hx=`${msg}: cambiaron de lugar las fichas de ${cells.map(i=>lab(BOARD[i])).join(', ')||'ningún lugar'}`}
    else if(card==='GHS'){const n=G.order.length,q=G.players[G.order[(G.ti+(Math.random()<.5?1:n-1))%n]];
      [p.hand,q.hand]=[q.hand,p.hand];fixRk(p);fixRk(q);ic='🎭';msg=`${nm} cambió su mano con ${q.name}`}
    else if(card==='GRK'){const q=G.players[d.target];if(!q||q.team===p.team)return bad();q.hand.push('RK');q.rk=2;ic='🪨';msg=`${nm} le lanzó una PIEDRA a ${q.name}`}
    else if(card==='GPF'){G.ban='SHDC'[Math.random()*4|0];G.banT=G.order.length;ic='🚫';msg=`¡PALO PROHIBIDO ${SY[G.ban]}! Nadie puede jugarlo esta ronda`}
    else if(card==='GDC'){const a=+d.a;if(!(a>=0&&a<100)||BOARD[a]==='FREE'||G.chips[a]!=null)return bad();G.chips[a]=p.team;G.fake[a]=true;G.last={cell:a,pid:p.id};msg=`${nm} puso una ficha`;ic='📍';hx=`${nm} puso ficha en ${lab(BOARD[a])}`}
    else return bad();
    refill(p);
    G.gu=true;G.log=msg;H(p.team,ic||'✨',hx||msg,h0);if(card!=='GDC')G.fx={id:++EV,ic,t:msg,k:card,cells};
    if(chkWin())G.np=[];else{settle();if(card!=='GDB'){G.after='next';finishPend()}}
    bc()});
  s.on('dead',card=>{
    const p=cur(s);if(!p||G.blind)return s.emit('toast','No puedes descartar ahora');const k=p.hand.indexOf(card);
    if(k<0||!NRM.test(card))return;
    if(vb(p,card).length)return s.emit('toast','Esa carta sí tiene jugada');
    p.hand.splice(k,1);G.disc.push(card);refill(p);G.log=`${p.name} descartó carta muerta ${card}`;H(p.team,'♻️',`${p.name} descartó carta muerta ${lab(card)}`);bc()});
  s.on('disconnect',()=>{
    const p=G.players[s.data.pid];
    if(p&&![...io.sockets.sockets.values()].some(x=>x.data.pid===p.id)){p.on=false;bc()}
    else if(s.data.tv)bc();
  });
});
// ── Golden Trivia Show: namespace Socket.io propio (/trivia), no toca los eventos de Sequence ──
require('./trivia-server')(io.of('/trivia'));
// ── UNO No Mercy (Edición Expansión): namespace propio (/uno), aislado de Sequence y Trivia ──
const unoIo=io.of('/uno');
require('./uno-server')(unoIo);
// ── ¡Basta! Caótico: namespace propio (/basta), aislado de Sequence, Trivia y UNO ──
const bastaIo=io.of('/basta');
require('./basta-server')(bastaIo);
srv.listen(PORT,'0.0.0.0',()=>console.log(`Sequence listo: http://${ip}:${PORT}`));
