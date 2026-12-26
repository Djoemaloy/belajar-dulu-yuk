'use strict';
const Sandal = (() => {
  const sets = [null,['polos','datar'],['datar','bulat'],['polos','datar','bulat'],['datar','tegak','bulat'],['datar-bulan','tegak-bulan','datar-bintang','tegak-bintang']];
  function question(level) {
    const cards = sets[level].slice();
    for(let i=cards.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [cards[i],cards[j]]=[cards[j],cards[i]];
    }
    return {cards,target:cards[Math.floor(Math.random()*cards.length)]};
  }
  function advance({level,run},clean){
    run=clean?Math.max(0,run)+1:Math.min(0,run)-1;
    if(Math.abs(run)===2) return {level:Math.min(5,Math.max(1,level+Math.sign(run))),run:0};
    return {level,run};
  }
  return {question,advance,start:()=>({level:1,run:0})};
})();
if(typeof module!=='undefined') module.exports=Sandal;
