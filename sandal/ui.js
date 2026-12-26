'use strict';
const mystery=svg(`<rect x="19" y="48" width="122" height="102" rx="15" fill="#ffb83e"/><rect x="10" y="24" width="140" height="38" rx="12" fill="#ff765c"/><path d="M65 25V62H95V25Z"/><path d="M64 90C64 67 104 72 96 92Q94 98 80 105V111M80 130V131" fill="none" stroke-width="12"/><path d="M25 5v12M19 11h12M131 5v12M125 11h12" stroke="white"/>`);
function terrace(){
 const places={Kucing:[2,51,40],Ayam:[44,63,33],Layangan:[4,4,46],'Kupu-kupu':[49,24,27],Ikan:[314,67,34],Balon:[307,3,51],Kelinci:[78,54,39],Beruang:[117,61,36],Tikus:[154,65,32],Panda:[187,60,38],Gajah:[225,57,41],Kodok:[268,61,37]};
 const friends=save.collection.map(name=>{
  const [x,y,w]=places[name];
  return `<g data-prize="${name}" transform="translate(${x} ${y})">${prize(name).replace('<svg',`<svg width="${w}" height="${w}"`)}</g>`;
 }).join('');
 return `<header><svg viewBox="0 0 360 112" aria-hidden="true"><rect width="360" height="112" fill="#c1edf4"/><circle cx="286" cy="29" r="18" fill="#ffd15a"/><path fill="#fffaf1" d="M55 40q-6-19 15-17q16-33 35 0q19-4 19 17M228 51q-1-14 18-14q9-20 29 0q15-5 20 14"/><path fill="#91ce84" d="M0 55Q24 34 57 68Q85 48 123 76Q213 50 253 70Q278 41 318 63Q335 41 360 51V112H0Z"/><path stroke="#d98d55" stroke-width="9" d="M67 87v25M293 87v25"/><use href="#plant" transform="translate(-3 39) scale(.5)"/><ellipse cx="331" cy="94" rx="23" ry="16" fill="#6bcadf" stroke="#fff6dc" stroke-width="3"/>${friends}<rect x="42" y="91" width="265" height="10" rx="5" fill="#ffcd89" stroke="#c87b4f" stroke-width="2"/></svg><h1>Piknik <span>di Teras</span></h1></header>`;
}
function tipScale(scale){
 const stages=[0,0,1,.84,1];
 const move=(el,pose)=>el.animate(stages.map((v,i)=>({transform:pose(v),offset:[0,.18,.68,.83,1][i],easing:'ease-in-out'})),{duration:1150}).finished;
 const beam=scale.querySelector('.beam');
 beam.style.transformOrigin='110px 140px';
 const pans=[...scale.querySelectorAll('.pan')];
 return Promise.all([move(beam,v=>`skewY(${Math.atan(-pans[0].dataset.shift*(v-1)/58)}rad)`),...pans.map(el=>{
  const x=el.getAttribute('transform').split('(')[1].split(' ')[0];
  return move(el,v=>`translate(${x}px,${140+v*el.dataset.shift}px)`);
 })]);
}
function basket(pic,n){
 return `<div class="exampleFruit">${pic}</div><div class="wicker">${`<div class="pocket">${pic}</div>`.repeat(n)}</div>`;
}
async function burst(button,piece,size){
 await piece.animate([{transform:'none'},{transform:'scale(1.16)'}],{duration:105}).finished;
 if(!button.isConnected)return;
 piece.style.visibility='hidden';
 if(audio){
  const o=audio.createOscillator(),gain=audio.createGain(),t=audio.currentTime;
  o.frequency.setValueAtTime(1200-size*6,t);o.frequency.exponentialRampToValueAtTime(97,t+.12);
  gain.gain.setValueAtTime(.001,t);gain.gain.linearRampToValueAtTime(.16,t+.006);gain.gain.exponentialRampToValueAtTime(.001,t+.16);
  o.connect(gain).connect(audio.destination);o.start();o.stop(t+.17);
 }
 const sparks=Array.from({length:14},(_,i)=>{
  const bit=document.createElement('i');button.append(bit);
  bit.style.background=['#f57759','#ffc035','#329c89','#9847a1'][i%4];
  const angle=2*Math.PI*i/14,r=i%2?64:46;
  return bit.animate([{transform:'scale(.3)'},{opacity:1,offset:.55},{transform:`translate(${r*Math.sin(angle)}px,${r*Math.cos(angle)+10}px) rotate(${i*60}deg)`,opacity:0}],{duration:490,easing:'ease-out'}).finished.then(()=>bit.remove());
 });
 await Promise.all(sparks);
}
