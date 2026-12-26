'use strict';
const main=document.querySelector('main'), $=sel=>main.querySelector(sel);
const key='piknik-v2', titles=['Sandal Sebelah','Tutup Bekal','Cicak Sembunyi'];
const prompts=['Mana yang motifnya sama?','Mana tutup yang pas?','Di balik daun mana cicaknya sembunyi?'];
let raw;try{raw=localStorage.getItem(key)}catch{}
const save=Piknik.restore(raw), runs=[0,0,0], taught=new Set();
function store(){try{localStorage.setItem(key,JSON.stringify(save))}catch{}}
let index, game, pairs=[], scene=0, audio, voiceTimer;
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const icon=path=>`<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`;
const cat=`<svg class="cat" viewBox="0 0 180 122" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path fill="var(--gold)" d="M20 65L17 13Q19 1 30 8L61 28Q90 18 119 28L150 8Q161 1 163 13L160 65C183 136 -3 136 20 65Z"/><path fill="var(--clay)" stroke="none" d="M29 23L49 36L31 47ZM151 23L131 36L149 47ZM80 26Q90 70 100 26Z"/><ellipse cx="90" cy="89" rx="47" ry="23" fill="var(--paper)" stroke="none"/><path fill="none" d="M47 62q8 -14 17 0M116 62q8 -14 17 0M90 81Q79 95 72 84M90 81Q101 95 108 84M5 71l23 5M6 94l22 -6M175 71l-23 5M174 94l-22 -6"/><path d="M85 75h10l-5 5Z"/><g fill="var(--paper)"><rect x="31" y="94" width="39" height="25" rx="13"/><rect x="110" y="94" width="39" height="25" rx="13"/></g></svg>`;
// Warna [alas, tali]: satu warna per soal, supaya yang dicocokkan tetap motifnya.
const colors=[['#197e74','#e36848'],['#c94a32','#243e44'],['#2f65b0','#e36848'],['#7a4f9e','#ffc44f'],['#b83b6e','#ffc44f']];
let turn=Math.floor(Math.random()*colors.length);
function shoe(id,color=colors[0]){
 const [kind,badge]=id.split('-'), pattern={datar:'stripe',tegak:'vertical',bulat:'dot'}[kind];
 return `<svg class="shoe" data-id="${id}" style="--sole:${color[0]};--strap:${color[1]}" viewBox="0 0 98 154" stroke-linejoin="round" stroke-linecap="round"><use href="#sole" y="4" fill="var(--ink)" stroke="var(--ink)" stroke-width="6"/><use href="#sole" fill="var(--sole)"/><use class="focus" href="#sole" fill="${pattern?'url(#'+pattern+')':'none'}" stroke="var(--ink)" stroke-width="5"/><path d="M19 76Q22 52 49 39Q76 52 79 76" stroke="var(--ink)" stroke-width="21" fill="none"/><path d="M19 74Q22 50 49 37Q76 50 79 74" stroke="var(--strap)" stroke-width="13" fill="none"/><circle class="${badge?'focus':''}" cx="49" cy="39" r="${badge?25:9}" fill="var(--gold)" stroke="var(--ink)" stroke-width="4"/>${badge?`<path fill="var(--ink)" d="${badge==='bulan'?'M53 21A18 18 0 1 0 66 46A16 16 0 0 1 53 21Z':'M49 19L55 32L69 34L59 44L61 58L49 51L37 58L39 44L29 34L43 32Z'}"/>`:''}</svg>`;
}
const voices=Piknik.games.map(id=>new Audio(id+'.wav'));
function hush(){clearTimeout(voiceTimer);window.speechSynthesis?.cancel();voices.forEach(v=>v.pause())}
function speak(){
 hush();const synth=window.speechSynthesis;
 const v=synth?.getVoices().find(v=>v.localService && /^id[-_]ID$/i.test(v.lang));
 if(!v){const clip=voices[index];clip.currentTime=0;clip.play().catch(()=>{});return}
 const u=new SpeechSynthesisUtterance(prompts[index]);u.lang='id-ID';u.voice=v;u.rate=.87;
 synth.speak(u);voiceTimer=setTimeout(hush,4800);
}
function sound(){
 if(!audio)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.frequency.setValueAtTime(430,t);o.frequency.exponentialRampToValueAtTime(790,t+.14);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.48);
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.5);
}
function mat(){return `<div class="mat">${Array.from({length:5},(_,i)=>`<div class="slot">${pairs[i]||''}</div>`).join('')}</div>`}
function unlock(){try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}}
function start(i){
 unlock();index=i;game=Piknik.games[i];pairs=[];round(!taught.has(game));
}
function menu(){
 scene++;hush();main.className='start';main.removeAttribute('data-level');
 const pictures=[shoe('datar-bulan').repeat(2),box('persegi',colors[2],true)+box('persegi',colors[2]),leaf+gecko(colors[1])];
 main.innerHTML=`<h1>Piknik <span>di Teras</span></h1><section>${titles.map((title,i)=>`<button class="pick"><div>${pictures[i]}</div><strong>${title.replace(' ','<br>')}</strong>${icon('M17 10L31 24L17 38')}</button>`).join('')}</section><button class="reset">Orang tua · tahan 4 detik untuk ulang L1</button>`;
 main.querySelectorAll('.pick').forEach((b,i)=>b.onclick=()=>start(i));
 const reset=$('.reset');let timer;
 reset.oncontextmenu=e=>e.preventDefault();
 function cancel(){clearTimeout(timer);reset.classList.remove('holding')}
 reset.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  reset.setPointerCapture(e.pointerId);reset.classList.add('holding');
  timer=setTimeout(()=>{
   if(!reset.isConnected||document.hidden)return;
   cancel();save.levels.fill(1);runs.fill(0);taught.clear();store();reset.textContent='Semua permainan kembali ke L1';
  },4000);
 };
 reset.onpointermove=e=>{if(document.elementFromPoint(e.clientX,e.clientY)!==reset)cancel()};
 reset.onlostpointercapture=reset.onpointercancel=reset.onpointerup=cancel;
}
const stopButton=`<button class="stop" aria-label="Berhenti">${icon('M12 12L36 36M12 36L36 12')}</button>`;
function end(){
 ++scene;hush();main.className='end';
 main.innerHTML=`<nav>${stopButton}<span>Lengkap!</span></nav>${mat()}<div class="stage"><button class="wrap" aria-label="Buka bingkisan">${gift}</button></div><div class="actions"></div>`;
 $('.stop').onclick=menu;
 $('.wrap').onclick=()=>{
  unlock();const name=Piknik.draw(save);store();
  $('.stage').innerHTML=`<div class="open">${gift}<div class="surprise" aria-label="${name}">${prize(name)}</div></div>`;
  $('nav span').textContent=name+'!';sound();
  const ticket=scene;
  for(const ms of [180,410])setTimeout(()=>{if(ticket===scene)sound()},ms);
  $('.actions').innerHTML=`<button class="primary">${icon('M11 16A17 17 0 1 1 9 32M10 6v12h12')} Main lagi</button><button class="home">${icon('M5 23L24 6L43 23M10 20V42H38V20M20 42V28H28V42')} Menu</button>`;
  $('.primary').onclick=()=>start(index);$('.home').onclick=menu;
 };
}
async function point(card,ticket){
 const hand=document.createElement('div');hand.className='point';
 hand.innerHTML=`<svg viewBox="0 0 80 96"><path d="M25 48V12a8 8 0 0 1 16 0v23q11 -7 16 4q15 -2 16 14v12q0 24 -24 24H39Q24 88 17 73L5 55Q0 40 14 42l11 12Z" fill="var(--peach)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/></svg>`;
 main.append(hand);
 const at=e=>{const r=e.getBoundingClientRect();return `translate(${r.x+r.width/2-30}px,${r.y+r.height/2-10}px)`};
 hand.style.left=hand.style.top='0';const a=at($('.sample')),b=at(card);
 hand.animate([a,a+' scale(.87)',a,a,b,b+' scale(.82)',b].map((transform,i)=>({transform,offset:[0,.15,.24,.36,.74,.88,1][i]})),{duration:2350,fill:'forwards'});
 await wait(2010);if(ticket!==scene)return;card.classList.add('picked');await wait(540);hand.remove();
}
function walk(card){
 const slot=main.querySelectorAll('.slot')[pairs.length].getBoundingClientRect();
 const center=innerWidth/2, y=$('.sample').getBoundingClientRect().top+$('.sample').clientHeight/2;
 [$('.sample svg'),card.querySelector('svg')].forEach((node,i)=>{
  const r=node.getBoundingClientRect(),clone=node.cloneNode(true);node.style.visibility='hidden';main.append(clone);clone.classList.add('flying');
  Object.assign(clone.style,{left:'0',top:'0',width:r.width+'px',height:r.height+'px'});
  const side=i?1:-1, pose=(x,y,s)=>({transform:`translate(${x-r.width/2}px,${y-r.height/2}px) scale(${s/r.height})`});
  clone.animate([pose(r.x+r.width/2,r.y+r.height/2,r.height),pose(center+side*42,y,116),pose(center+side*42,y-18*side,116),pose(center+side*42,y+18*side,116),pose(slot.x+slot.width*(i?.75:.25),slot.y+slot.height/2,38)],{duration:1450,easing:'ease-in-out',fill:'forwards'});
 });
}
function offset(from,to){
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 return `translate(${b.x+b.width/2-a.x-a.width/2}px,${b.y+b.height/2-a.y-a.height/2}px)`;
}
async function collect(card,ticket){
 if(game==='sandal'){walk(card);return wait(1510)}
 const animal=game==='cicak', sample=$('.sample'), slot=main.querySelectorAll('.slot')[pairs.length];
 const piece=animal?$('.sample svg'):card.querySelector('svg');
 if(animal){
  card.querySelector('.peek')?.remove();
  piece.getAnimations().forEach(a=>a.cancel());piece.style.opacity=1;
  piece.classList.add('wave');
  piece.animate([offset(piece,card)+' scale(.4)','none'].map(transform=>({transform})),{duration:600});
 }else{
  sample.classList.remove('hint');piece.style.position='relative';piece.style.zIndex=3;
  const dest=offset(piece,sample);
  piece.animate(['none',dest+' translateY(-34px)',dest].map(transform=>({transform})),{duration:740,fill:'forwards'});
 }
 await wait(970);if(ticket!==scene)return;
 sample.style.visibility='hidden';piece.style.visibility='visible';
 const r=piece.getBoundingClientRect(), clone=piece.cloneNode(true);
 piece.style.visibility='hidden';main.append(clone);
 Object.assign(clone.style,{position:'fixed',left:r.x+'px',top:r.y+'px',width:r.width+'px',height:r.height+'px',visibility:'visible',zIndex:4,pointerEvents:'none'});
 clone.animate([{transform:'none'},{transform:offset(clone,slot)+' scale(.3)'}],{duration:640,easing:'ease-in-out',fill:'forwards'});
 await wait(660);
}
async function round(demo){
 const ticket=++scene,level=demo?1:save.levels[index],{target,cards,delay,tail}=Piknik.question(game,level);
 const color=colors[turn++%colors.length],animal=game==='cicak';
 const art=id=>animal?leaf:game==='bekal'?box(id,color):shoe(id,color);
 const sample=animal?gecko(color):game==='bekal'?box(target,color,true):art(target);
 main.className=demo?'demo':'play';main.dataset.level=level;main.dataset.game=game;
 main.innerHTML=`<nav>${stopButton}<span>${demo?'Lihat dulu':titles[index]}</span><button class="ear" aria-label="Ulangi petunjuk">${icon('M10 20C8 1 39 0 38 20C38 28 30 28 29 36C27 46 14 44 14 35M18 21C16 10 33 10 30 21Q29 25 23 27')}</button></nav>${mat()}<div class="sample">${sample}</div><div class="choices">${cards.map(id=>`<button class="card" aria-label="${animal?'Daun':game} ${id}" disabled>${art(id)}</button>`).join('')}</div>`;
 $('.stop').onclick=menu;$('.ear').onclick=speak;speak();
 const buttons=[...main.querySelectorAll('.card')], correct=buttons[cards.indexOf(target)];
 let errors=0;
 function lock(value){buttons.forEach(b=>b.disabled=value)}
 async function hide(){
  const piece=$('.sample svg');piece.getAnimations().forEach(a=>a.cancel());
  const dest=offset(piece,correct);
  const tip=correct.querySelector('svg');
  tip.querySelector('.peek')?.remove();
  const frames=[{transform:'none',offset:0},{transform:'none',offset:.3},{transform:dest+' scale(.58)',offset:.93,opacity:1},{transform:dest+' scale(.25)',opacity:0}];
  const movement=piece.animate(frames,{duration:1700,fill:'forwards',easing:'ease-in-out'});
  await movement.finished.catch(()=>{});
  if(tail)tip.insertAdjacentHTML('afterbegin',`<g class="peek" fill="none"><path d="M85 108C89 165 145 161 141 128" stroke-width="18"/><path d="M85 108C89 165 145 161 141 128" stroke="${color[0]}" stroke-width="10"/></g>`);
  if(delay)await wait(delay);
 }
 async function finish(show){
  lock(true);if(show)await point(correct,ticket);if(ticket!==scene)return;
  correct.classList.add('picked');sound();await collect(correct,ticket);if(ticket!==scene)return;
  if(demo)taught.add(game);
  else{
   pairs.push(animal?sample:art(target).repeat(game==='sandal'?2:1));
   const next=Piknik.advance({level,run:runs[index]},errors===0);
   runs[index]=next.run;save.levels[index]=next.level;store();
  }
  if(pairs.length===5)end();else round(false);
 }
 if(animal)await hide();if(ticket!==scene)return;
 if(demo)return finish(true);
 lock(false);
 for(const button of buttons)button.onclick=async()=>{
  if(button.disabled||ticket!==scene)return;
  if(button===correct)return finish(false);
  if(++errors===2)return finish(true);
  speak();$('.sample').classList.add('hint');
  if(animal){lock(true);await hide();if(ticket===scene)lock(false)}
 };
}
menu();
