'use strict';
const Piknik=(()=>{
 const sets={
  sandal:[['polos','datar'],['datar','bulat'],['polos','datar','bulat'],['datar','tegak','bulat'],['datar-bulan','tegak-bulan','datar-bintang','tegak-bintang']],
  bekal:[['lingkaran','segitiga'],['lingkaran','oval'],['lingkaran','oval','persegi'],['persegi','panjang','oval'],['persegi','panjang','oval','segitiga']],
  cicak:[2,2,2,3,3].map(n=>Array.from({length:n},(_,i)=>String(i)))
 };
 const games=Object.keys(sets), prizes=['Kucing','Ayam','Layangan','Kupu-kupu','Ikan','Balon'];
 function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
 }
 function question(game,level){
  const cards=shuffle(sets[game][level-1]);
  return {cards,target:cards[Math.floor(Math.random()*cards.length)],tail:game==='cicak'&&level===1,delay:game==='cicak'?[0,0,1000,1000,2000][level-1]:0};
 }
 function advance({level,run},clean){
  run=clean?Math.max(0,run)+1:Math.min(0,run)-1;
  if(Math.abs(run)===2)return {level:Math.min(5,Math.max(1,level+Math.sign(run))),run:0};
  return {level,run};
 }
 function restore(raw){
  let data;try{data=JSON.parse(raw)}catch{}
  const levels=games.map((_,i)=>{const n=data?.levels?.[i];return Number.isInteger(n)&&n>=1&&n<=5?n:1});
  const q=data?.queue;
  const queue=Array.isArray(q)&&q.length<=prizes.length&&new Set(q).size===q.length&&q.every(n=>Number.isInteger(n)&&n>=0&&n<prizes.length)?q:[];
  return {levels,queue};
 }
 // Avoid consecutive repeats across bags.
 function draw(save){
  const ids=prizes.map((_,i)=>i);
  if(!save.queue.length)save.queue=shuffle(ids);
  const id=save.queue.shift();
  if(!save.queue.length){
   save.queue=shuffle(ids);
   if(save.queue[0]===id)save.queue.reverse();
  }
  return prizes[id];
 }
 return {games,prizes,question,advance,restore,draw};
})();
if(typeof module!=='undefined')module.exports=Piknik;
