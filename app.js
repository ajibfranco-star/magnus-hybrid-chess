/* global Chess */
const game = new Chess();
const boardEl = document.getElementById('board');
const statusEl = document.getElementById('status');
const hintEl = document.getElementById('hint');
const evalEl = document.getElementById('eval');
const colorEl = document.getElementById('color');
const levelEl = document.getElementById('level');
const glyph = {wk:'♔',wq:'♕',wr:'♖',wb:'♗',wn:'♘',wp:'♙',bk:'♚',bq:'♛',br:'♜',bb:'♝',bn:'♞',bp:'♟'};
let selected = null, legal = [], human = 'w', flipped = false, engine = null, engineReady = false, thinking = false;
let pvLines = {}, pvDepth = -1;
const files = 'abcdefgh';
function squareName(r,c){return files[c]+(8-r)}
function pieceAt(sq){return game.get(sq)}
function render(){
  boardEl.innerHTML='';
  for(let r=0;r<8;r++) for(let c=0;c<8;c++){
    const rr=flipped?7-r:r, cc=flipped?7-c:c, name=squareName(rr,cc), p=pieceAt(name);
    const b=document.createElement('button'); b.className='sq '+((rr+cc)%2?'dark':'light');
    if(selected===name)b.classList.add('selected');
    if(legal.some(m=>m.to===name))b.classList.add(p?'capture':'target');
    b.innerHTML=p?`<span class="${p.color==='w'?'white-piece':'black-piece'}">${glyph[p.color+p.type]}</span>`:'';
    b.setAttribute('aria-label',name); b.addEventListener('click',()=>tap(name)); boardEl.appendChild(b);
  }
  const turn=game.turn()==='w'?'Putih':'Hitam';
  statusEl.textContent=game.isCheckmate()?'Skakmat! '+(game.turn()==='w'?'Hitam':'Putih')+' menang.':game.isDraw()?'Remis.':(thinking?'Engine sedang berpikir…':turn+' melangkah'+(game.isCheck()?' — SKAK!':''));
  document.getElementById('undo').disabled=game.history().length===0;
}
function tap(sq){
  if(thinking||game.isGameOver()||game.turn()!==human)return;
  const p=pieceAt(sq);
  if(selected && legal.some(m=>m.to===sq)){
    const moves=legal.filter(m=>m.to===sq);
    let promotion='q';
    if(moves.some(m=>m.promotion)) { const answer=prompt('Promosi: q=Ratu, r=Benteng, b=Gajah, n=Kuda','q'); promotion=(answer||'q').toLowerCase(); if(!['q','r','b','n'].includes(promotion))promotion='q'; }
    game.move({from:selected,to:sq,promotion}); selected=null; legal=[]; render(); afterHuman(); return;
  }
  if(p&&p.color===human){selected=sq;legal=game.moves({square:sq,verbose:true});}
  else {selected=null;legal=[];}
  render();
}
function afterHuman(){if(game.isGameOver()){updateEnd();return;} requestEngineMove();}
function updateEnd(){statusEl.textContent=game.isCheckmate()?'Skakmat! '+(game.turn()==='w'?'Hitam':'Putih')+' menang.':game.isDraw()?'Remis.':'Permainan selesai.';}
function startEngine(){
  try{
    // Stockfish WASM is loaded from CDN. Internet is needed on first launch/use.
    const engineUrl='https://cdn.jsdelivr.net/npm/stockfish@16.0.0/bin/stockfish-16.0.js';
    const wrapper=new Blob([`importScripts(${JSON.stringify(engineUrl)});`],{type:'application/javascript'});
    engine=new Worker(URL.createObjectURL(wrapper));
    engine.onmessage=e=>onEngine(e.data);
    engine.postMessage('uci');
  }catch(e){hintEl.textContent='Engine tidak dapat dimuat. Periksa koneksi internet.';}
}
function onEngine(line){
  if(line==='uciok'){engine.postMessage('isready');return;}
  if(line==='readyok'){engineReady=true;hintEl.textContent='Engine siap. Mulai bermain!';return;}
  if(typeof line==='string'&&line.startsWith('info ')){
    const d=line.match(/\\bdepth (\\d+)/), mp=line.match(/\\bmultipv (\\d+)/);
    const cp=line.match(/\\bscore cp (-?\\d+)/), mate=line.match(/\\bscore mate (-?\\d+)/);
    const pv=line.match(/\\bpv (.+)$/);
    if(d && pv){
      const depth=Number(d[1]), slot=Number(mp?.[1]||1);
      if(depth>pvDepth){pvDepth=depth;pvLines={};}
      if(depth===pvDepth){
        pvLines[slot]={uci:pv[1].trim().split(/\\s+/)[0], score:cp?Number(cp[1]):(mate?(Number(mate[1])>0?100000:-100000):null), mate:!!mate};
      }
    }
    if(cp)evalEl.textContent=(Number(cp[1])/100).toFixed(2);
    if(pv)hintEl.textContent='Rencana engine: '+pv[1].split(' ').slice(0,5).join(' ');
  }
  if(typeof line==='string'&&line.startsWith('bestmove ')){
    const fallback=line.split(' ')[1];
    const candidates=Object.values(pvLines).filter(x=>x.uci && x.score!==null);
    let chosen=fallback;
    if(candidates.length>1){
      candidates.sort((a,b)=>b.score-a.score);
      const best=candidates[0].score;
      // Hybrid mode: keep only near-best choices, then vary among them.
      // This adds non-repetitive, human-like variety without deliberately blundering.
      const nearBest=candidates.filter(x=>x.score>=best-22 && (!x.mate || x.score===best));
      const pool=nearBest.length?nearBest:[candidates[0]];
      const weights=pool.map((x,i)=>Math.pow(0.58,i));
      let pick=Math.random()*weights.reduce((a,b)=>a+b,0), idx=0;
      while(idx<weights.length-1 && (pick-=weights[idx])>0)idx++;
      chosen=pool[idx].uci;
    }
    thinking=false; pvLines={}; pvDepth=-1;
    if(chosen&&chosen!=='(none)'){
      const from=chosen.slice(0,2),to=chosen.slice(2,4),promotion=chosen[4];
      try{game.move({from,to,promotion});}catch(e){}
    }
    render(); if(game.isGameOver())updateEnd();
  }
}
function requestEngineMove(){
  if(!engineReady){hintEl.textContent='Menunggu engine siap…';return;}
  thinking=true; render();
  const skill=Number(levelEl.value);
  engine.postMessage('setoption name Skill Level value '+skill);
  engine.postMessage('setoption name UCI_LimitStrength value true');
  engine.postMessage('setoption name UCI_Elo value '+(skill===5?1200:skill===10?1800:skill===15?2300:3000));
  engine.postMessage('position fen '+game.fen());
  engine.postMessage('go movetime '+(skill===20?1800:1000));
}
document.getElementById('new').onclick=()=>{game.reset();human=colorEl.value;flipped=human==='b';selected=null;legal=[];thinking=false;evalEl.textContent='—';render();if(game.turn()!==human)requestEngineMove();};
document.getElementById('undo').onclick=()=>{if(thinking)return;game.undo();if(game.turn()!==human)game.undo();selected=null;legal=[];render();};
document.getElementById('flip').onclick=()=>{flipped=!flipped;render();};
colorEl.onchange=()=>{human=colorEl.value;};
render(); startEngine();
