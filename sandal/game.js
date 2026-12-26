'use strict';
const main=document.querySelector('main'), $=sel=>main.querySelector(sel);
let state=Sandal.start(), pairs=[], scene=0, audio, voiceTimer, demonstrated=false;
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
function hush(){clearTimeout(voiceTimer);window.speechSynthesis?.cancel()}
function speak(){
 hush();const synth=window.speechSynthesis;if(!synth)return;
 const deadline=Date.now()+1000;
 function tryVoice(){
  const v=synth.getVoices().find(v=>v.localService && /^id[-_]ID$/i.test(v.lang));
  if(!v){if(Date.now()<deadline)voiceTimer=setTimeout(tryVoice,125);return}
  const u=new SpeechSynthesisUtterance('Mana yang motifnya sama?');u.lang='id-ID';u.voice=v;u.rate=.87;
  synth.speak(u);voiceTimer=setTimeout(hush,4800);
 }tryVoice();
}
function sound(){
 if(!audio)return;
 const o=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime;
 o.frequency.setValueAtTime(430,t);o.frequency.exponentialRampToValueAtTime(790,t+.14);
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.085,t+.02);g.gain.exponentialRampToValueAtTime(.0001,t+.48);
 o.connect(g).connect(audio.destination);o.start();o.stop(t+.5);
}
function mat(){return `<div class="mat">${Array.from({length:5},(_,i)=>`<div class="slot">${pairs[i]?shoe(...pairs[i]).repeat(2):''}</div>`).join('')}</div>`}
function menu(end=false){
 scene++;hush();main.className=end?'end':'start';
 main.innerHTML=`<h1>${end?'Lengkap!':'Sandal<span>Sebelah</span>'}</h1><div class="hero">${cat}${end?mat():`<div class="rug">${shoe('datar-bulan').repeat(2)}</div>`}</div><button class="primary">${icon(end?'M11 16A17 17 0 1 1 9 32M10 6v12h12':'M13 8L39 24L13 40Z')} ${end?'Main lagi':'Main'}</button>${end?'<button class="home">Selesai</button>':''}`;
 if(end)$('.home').onclick=()=>menu();
 $('.primary').onclick=()=>{
  try{audio??=new (window.AudioContext||window.webkitAudioContext)();audio.resume()}catch{}
  pairs=[];round(!demonstrated);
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
function round(demo){
 const ticket=++scene,{target,cards}=Sandal.question(demo?1:state.level);
 let locked=demo,errors=0;
 const color=colors[turn++%colors.length];
 main.className=demo?'demo':'play';main.dataset.level=state.level;
 main.innerHTML=`<nav><button class="stop" aria-label="Berhenti">${icon('M12 12L36 36M12 36L36 12')}</button><span>${demo?'Lihat dulu':'Cari pasangannya'}</span><button class="ear" aria-label="Ulangi petunjuk">${icon('M10 20C8 1 39 0 38 20C38 28 30 28 29 36C27 46 14 44 14 35M18 21C16 10 33 10 30 21Q29 25 23 27')}</button></nav>${mat()}<div class="sample">${shoe(target,color)}</div><div class="choices">${cards.map(id=>`<button class="card" aria-label="Sandal ${id}">${shoe(id,color)}</button>`).join('')}</div>`;
 $('.stop').onclick=()=>menu();$('.ear').onclick=speak;speak();
 const buttons=[...main.querySelectorAll('.card')], correct=buttons[cards.indexOf(target)];
 async function finish(show){
  locked=true;
  if(show)await point(correct,ticket);if(ticket!==scene)return;
  correct.classList.add('picked');sound();walk(correct);await wait(1510);if(ticket!==scene)return;
  if(demo)demonstrated=true;
  else{pairs.push([target,color]);state=Sandal.advance(state,!errors)}
  if(pairs.length===5)menu(true);else round(false);
 }
 if(demo)finish(true);
 for(const button of buttons)button.onclick=()=>{
  if(locked)return;
  if(button===correct)return finish(false);
  if(++errors===2)return finish(true);
  $('.sample').classList.add('hint');speak();
 };
}
menu();
