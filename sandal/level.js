'use strict';
const Piknik=(()=>{
 const sets={
  sandal:[['polos','datar'],['datar','bulat'],['polos','datar','bulat'],['datar','tegak','bulat'],['datar-bulan','tegak-bulan','datar-bintang','tegak-bintang']],
  bekal:[['lingkaran','segitiga'],['lingkaran','oval'],['lingkaran','oval','persegi'],['persegi','panjang','oval'],['persegi','panjang','oval','segitiga']],
  cicak:[2,2,2,3,3].map(n=>Array.from({length:n},(_,i)=>String(i)))
 };
 // Indeks tiga pertama tetap sama dengan simpanan v2.
 const games=[...Object.keys(sets),'kabut','ember','buah','berat','balon','kue','bayangan'];
 const pets=['Kelinci','Beruang','Tikus','Panda','Gajah','Kodok'];
 const prizes=['Kucing','Ayam','Layangan','Kupu-kupu','Ikan','Balon',...pets];
 const fruit=['apel','pir','pisang','ceri','nanas','stroberi'];
 const objects=['payung','mobil','rumah','bintang','jamur','kapal'];
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function shuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
 }
 function question(game,level){
  const i=level-1, q={tail:game==='cicak'&&level===1,delay:game==='cicak'?[0,0,1000,1000,2000][i]:0};
  if(sets[game])q.cards=shuffle(sets[game][i]);
  else if(game==='kabut'||game==='bayangan'){
   q.cards=shuffle(game==='kabut'?pets:objects).slice(0,[2,2,3,4,4][i]);
   q.fog=[1100,2400,3000,3700,5100][i];q.angle=[0,20,20,30,75][i]*pick([-1,1]);
  }else if(game==='ember'){
   q.cards=[0,1,2].slice(0,[2,3,2,3,3][i]);q.start=pick(q.cards);q.swaps=[];q.target=q.start;
   for(let k=0;k<[0,0,1,1,2][i];k++){
    const next=pick(q.cards.filter(x=>x!==q.target&&x!==q.swaps[0]?.[0]));
    q.swaps.push([q.target,next]);q.target=next;
   }
  }else if(game==='buah'){
   const [a,b,c,d]=shuffle(fruit);q.target=a;
   q.cards=shuffle([[a,b],[a,a,b],[a,a,b,c],[a,a,a,b,c],[a,a,pick([a,b]),b,c,d]][i]);
  }else if(game==='berat'){
   const [a,b,c]=shuffle(fruit);q.target=a;q.cards=shuffle(level<5?[a,b]:[a,b,c]);
   q.tilt=[38,31,23,15,30][i];
   q.beams=shuffle(level<5?[[a,b]]:[[a,b],[b,c]]).map(([heavy,light])=>({heavy,light,left:pick([true,false])}));
  }else if(game==='balon'){
   q.cards=shuffle([[40,100],[65,100],[40,70,100],[34,56,78,100],[49,66,83,100]][i]);q.target=Math.min(...q.cards);
  }else if(game==='kue'){
   q.cards=shuffle([ [1,2],pick([[1,3],[2,3]]),[1,2,3],[2,3,4],[2,3,4,5] ][i]);
  }else throw Error(game);
  q.target??=pick(q.cards);
  q.answers=q.cards.map((_,j)=>j).filter(j=>game==='balon'||q.cards[j]===q.target);
  if(game==='balon')q.answers.sort((a,b)=>q.cards[a]-q.cards[b]);
  return q;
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
  const collection=prizes.filter(name=>Array.isArray(data?.collection)&&data.collection.includes(name));
  return {levels,queue,collection};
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
  const name=prizes[id];
  if(!save.collection.includes(name))save.collection.push(name);
  return name;
 }
 const mix=()=>shuffle(games.map((_,i)=>i)).slice(0,5);
 return {games,pets,prizes,question,advance,restore,draw,mix};
})();
if(typeof module!=='undefined')module.exports=Piknik;
