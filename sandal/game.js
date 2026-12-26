'use strict';
const main=document.querySelector('main'), $=sel=>main.querySelector(sel);
const key='piknik-v2', titles=['Sandal Sebelah','Tutup Bekal','Cicak Sembunyi','Intip Kabut','Ember Anak Ayam','Keranjang Buah','Jungkat-jungkit','Balon','Kue Piring','Bayangan'];
const prompts=['Mana yang motifnya sama?','Mana tutup yang pas?','Di balik daun mana cicaknya sembunyi?','Mana hewan yang sama?','Di ember mana anak ayam sembunyi?','Ketuk semua buah yang sama dengan contoh.','Mana yang paling berat? Lihat yang turun.','Pecahkan balon dari yang paling kecil.','Mana yang kuenya sama banyak?','Ini bayangan benda yang mana?'];
let route,randomMode;
const groups=[['Kenali','#ffde88',0,3],['Ingat','#b7e29b',2,4],['Pikir','#ffb795',5,6],['Hitung','#a7dcf2',7,8],['Bentuk','#dbc4ff',1,9]];
let raw;try{raw=localStorage.getItem(key)}catch{}
const save=Piknik.restore(raw), runs=Piknik.games.map(()=>0), taught=new Set();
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
 unlock();randomMode=i===-1;route=randomMode?Piknik.mix():Array(5).fill(i);pairs=[];nextGame();
}
function nextGame(){
 index=route[pairs.length];game=Piknik.games[index];round(!taught.has(game));
}
function menu(){
 scene++;hush();main.className='start';main.removeAttribute('data-level');
 const pictures=[shoe('datar-bulan').repeat(2),box('persegi',colors[2],true)+box('persegi',colors[2]),gecko(colors[0]),pet('Kelinci','#fe9470'),bucket('#67c5cd')+chick,fruitPic('apel','#f66b56')+fruitPic('pir','#bdd552'),scalePic({heavy:'ceri',light:'nanas',left:true},30,'#ef695c'),balloon(95,'#ef6070'),plate(3,'#288c86'),objectPic('payung','',true)];
 const tile=i=>`<button class="pick" data-id="${i}"><div>${pictures[i]}</div><strong>${titles[i]}</strong><small>${'★'.repeat(save.levels[i])}</small></button>`;
 main.innerHTML=`${terrace()}<button class="mix primary">${mystery}Main Acak</button>${groups.map(([label,color,a,b])=>`<section style="--group:${color}"><h2>${label}</h2>${tile(a)}${tile(b)}</section>`).join('')}<button class="reset">Orang tua · tahan empat detik untuk ulang dari awal</button>`;
 $('.mix').onclick=()=>start(-1);
 main.querySelectorAll('.pick').forEach(b=>b.onclick=()=>start(+b.dataset.id));
 const reset=$('.reset');let timer;
 reset.oncontextmenu=e=>e.preventDefault();
 function cancel(){clearTimeout(timer);reset.classList.remove('holding')}
 reset.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  reset.setPointerCapture(e.pointerId);reset.classList.add('holding');
  timer=setTimeout(()=>{
   if(!reset.isConnected||document.hidden)return;
   cancel();save.levels.fill(1);save.collection=[];save.queue=[];$('header').outerHTML=terrace();runs.fill(0);taught.clear();store();reset.textContent='Semua permainan kembali ke awal';
   main.querySelectorAll('.pick small').forEach(stars=>stars.textContent='★');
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
  $('.primary').onclick=()=>start(randomMode?-1:index);$('.home').onclick=menu;
 };
}
async function point(card,ticket){
 const hand=document.createElement('div');hand.className='point';
 hand.innerHTML=`<svg viewBox="0 0 80 96"><path d="M25 48V12a8 8 0 0 1 16 0v23q11 -7 16 4q15 -2 16 14v12q0 24 -24 24H39Q24 88 17 73L5 55Q0 40 14 42l11 12Z" fill="var(--peach)" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round"/></svg>`;
 main.append(hand);
 const at=e=>{const r=e.getBoundingClientRect();return `translate(${r.x+r.width/2-30}px,${r.y+r.height/2-10}px)`};
 hand.style.left=hand.style.top='0';const a=at($('.exampleFruit')||$('.order svg')||$('.sample')),b=at(card);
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
 const ticket=++scene,level=demo?(game==='buah'?2:1):save.levels[index],q=Piknik.question(game,level);
 const {target,cards,delay,tail,answers}=q;
 const color=colors[turn++%colors.length],animal=game==='cicak',tone=['#ed775b','#eb9c40','#8cca65','#f18bb5','#68bdce'][turn%5];
 const art=id=>({sandal:()=>shoe(id,color),bekal:()=>box(id,color),cicak:()=>leaf,kabut:()=>pet(id,tone),ember:()=>bucket(color[0]),buah:()=>fruitPic(id,tone),berat:()=>fruitPic(id,tone),kue:()=>plate(id,color[0]),balon:()=>balloon(id,color[0]),bayangan:()=>objectPic(id,tone)})[game]();
 const sample=({cicak:()=>gecko(color),bekal:()=>box(target,color,true),ember:()=>chick,berat:()=>q.beams.map(b=>scalePic(b,q.tilt,tone)).join(''),balon:()=>art(50)+art(100),bayangan:()=>objectPic(target,tone,true)})[game]?.()||art(target);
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
  if(ticket!==scene)return;
  example.classList.add('hiddenPet');
  if(delay)await wait(delay);
 }
 const example=$('.sample'),bucketGame=game==='ember',ordered=game==='balon';
 if(cards.length>4)$('.choices').classList.add('dense');
 if(game==='berat'||ordered)example.classList.add('wide',ordered?'order':'scale');
 if(game==='bayangan'){example.classList.add('shadow');example.style.setProperty('--angle',q.angle+'deg')}
 if(game==='kabut'){
  example.classList.add('mist');$('.sample svg').animate([{filter:`blur(${level*3+3}px)`,opacity:.35},{filter:'blur(0)',opacity:1}],{duration:q.fog});
 }
 async function cover(){
  const first=buttons[q.start];
  buttons.forEach(b=>b.classList.add('cover'));
  first.insertAdjacentHTML('beforeend',chick);
  const lid=first.firstElementChild;lid.style.zIndex=1;
  const lifted={transform:'translateY(-59%) scale(.55)'};
  await lid.animate([lifted,{...lifted,offset:.65},{transform:'none'}],{duration:1950}).finished;
  first.lastElementChild.remove();lid.style.zIndex='';
  for(const [a,b] of q.swaps){
   await wait(340);if(ticket!==scene)return;
   const move=(from,to,side)=>{
    const r=from.getBoundingClientRect(),s=to.getBoundingClientRect(),x=s.x-r.x,y=s.y-r.y;
    const bend=Math.abs(y)>1?`translateX(${side*65}px)`:`translateY(${side*68}px)`;
    return from.animate(['none',`translate(${x/2}px,${y/2}px) `+bend,`translate(${x}px,${y}px)`].map(transform=>({transform})),{duration:1850,easing:'ease-in-out'}).finished;
   };
   await Promise.all([move(buttons[a],buttons[b],-1),move(buttons[b],buttons[a],1)]);
   // Ember identik: sesudah bertukar, tombol tetap merujuk posisi di layar.
  }
  await wait(300);
 }
 const fruit=game==='buah';
 if(fruit){example.classList.add('basket');example.innerHTML=basket(sample,answers.length)}
 if(animal)example.insertAdjacentHTML('beforeend',svg(pair(dot(46,77,32,'white')+dot(46,89,13)),'memoryCue'));
 async function watch(){
  lock(true);main.classList.remove('ready');main.classList.add('watch');
  example.classList.remove('hiddenPet');
  await (animal?hide():cover());if(ticket!==scene||demo)return;
  main.classList.replace('watch','ready');
  if(animal)example.lastElementChild.innerHTML=example.firstElementChild.innerHTML;
  buttons.forEach(b=>b.animate(['none','translateY(-12px)','none','translateY(-4px)','none'].map(transform=>({transform})),{duration:560,easing:'ease-out'}));
  lock(false);
 }
 const remaining=answers.map(j=>buttons[j]);
 async function accept(button){
  lock(true);button.classList.remove('guide');button.classList.add('picked');if(!ordered)sound();
  remaining.splice(remaining.indexOf(button),1);
  if(bucketGame){button.innerHTML=chick;await wait(860);if(ticket!==scene)return}
  if(animal)example.classList.remove('hiddenPet');
  if(index<3)await collect(button,ticket);
  else{
   const piece=button.querySelector('svg'),slot=fruit?$('.pocket:not(.full)'):main.querySelectorAll('.slot')[pairs.length];
   if(ordered)await burst(button,piece,cards[buttons.indexOf(button)]);
   else{
    piece.style.position='relative';piece.style.zIndex=4;
    const ratio=fruit?slot.clientWidth/piece.getBoundingClientRect().width:.32;
    await piece.animate([{transform:'none'},{transform:offset(piece,slot)+` scale(${ratio})`}],{duration:fruit?570:780,easing:'ease-in-out'}).finished;
    if(fruit)slot.classList.add('full');
   }
   button.classList.add('done');button.classList.remove('picked');
   if(fruit&&!remaining.length)await wait(660);
  }
  if(ticket!==scene)return;
  if(remaining.length){if(!demo&&errors<2)buttons.forEach(b=>b.disabled=b.classList.contains('done'));return}
  if(demo)taught.add(game);
  else{
   pairs.push(animal||bucketGame?sample:art(ordered?100:target).repeat(game==='sandal'?2:1));
   const next=Piknik.advance({level,run:runs[index]},errors===0);
   runs[index]=next.run;save.levels[index]=next.level;store();
  }
  if(pairs.length===5)end();else nextGame();
 }
 async function show(){
  lock(true);
  while(remaining.length&&ticket===scene){const b=remaining[0];await point(b,ticket);if(ticket===scene)await accept(b)}
 }
 if(animal||bucketGame)await watch();
 if(game==='berat')await Promise.all([...example.children].map(tipScale));
 if(ticket!==scene)return;
 if(demo)return show();
 lock(false);
 for(const button of buttons)button.onclick=async()=>{
  if(button.disabled||ticket!==scene)return;
  if(ordered?button===remaining[0]:remaining.includes(button))return accept(button);
  if(++errors===2){main.classList.remove('ready');return show()}
  speak();example.classList.add('hint');
  if(animal||bucketGame)await watch();
  else if(index>=3){remaining[0].classList.add('guide');if(game==='kabut')example.firstElementChild.getAnimations().forEach(a=>a.finish())}
 };
}
menu();
