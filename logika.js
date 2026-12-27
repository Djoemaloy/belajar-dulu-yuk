// Bank materi dan pemilih soal. Tanpa DOM supaya bisa diuji dengan node.
const WARNA={merah:'#E0261B',kuning:'#FFD500',hijau:'#1E9E3E',biru:'#1C62E0',oranye:'#FF8000',ungu:'#7B2FBE',hitam:'#141414',putih:'#FFFFFF','merah muda':'#FF8FC0',cokelat:'#7A4420','abu-abu':'#8E9396'};
const HURUF={A:'ayam',I:'ikan',U:'ular',E:'ember',O:'orang utan',B:'bebek',K:'kucing',M:'monyet',S:'sapi',T:'tikus',G:'gajah',P:'panda',L:'lebah',J:'jerapah',D:'domba',R:'rusa',H:'harimau',N:'nanas',W:'wortel',C:'cumi',Z:'zebra'};
const POOL={
 warna:[['merah','kuning','hijau','biru'],['oranye','ungu','hitam','putih'],['merah muda','cokelat','abu-abu']],
 hewan:[['kucing','anjing','ayam','sapi','ikan','burung','bebek','kelinci'],['gajah','monyet','kuda','kambing','harimau','singa','ular','kura-kura','katak','kupu-kupu'],['semut','buaya','jerapah','zebra','panda','kepiting','lebah','siput','domba','tikus','rusa','penguin','paus']],
 huruf:[['A','I','U','E','O'],['B','K','M','S','T'],['G','P','L','J','D','R','H','N','W','C','Z']]};
const MIRIP=['merah|merah muda','merah|oranye','kuning|oranye','ungu|merah muda','putih|abu-abu','hitam|abu-abu','cokelat|hitam','M|N','B|D','I|L','C|G','C|O','O|G','P|B','P|R','M|W','kambing|domba','harimau|singa','kambing|rusa','domba|rusa','B|R','N|Z','U|J','I|T','O|D','E|B'];
const KAT=['warna','hewan','huruf'],HARI_UKUR=3;
const mirip=(a,b)=>MIRIP.includes(a+'|'+b)||MIRIP.includes(b+'|'+a);
const tgl=(t=Date.now())=>{const d=new Date(t);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const hariSebelum=(S,now)=>new Set(S.log.map(l=>tgl(l.t)).filter(h=>h<tgl(now))).size;
const mengukur=(S,now=Date.now())=>!S.selesaiUkur&&hariSebelum(S,now)<HARI_UKUR;
const persen=a=>a.length?a.filter(l=>l.coba===1).length/a.length:null;
const dijawab=(S,k)=>S.log.filter(l=>l.k===k&&l.coba>0);
// Dipanggil sebelum membuat soal: menutup masa ukur dan menaik-turunkan tingkat.
function aturTingkat(S,now=Date.now()){
 if(mengukur(S,now))return;
 if(!S.selesaiUkur){S.selesaiUkur=now;for(const k of KAT){const a=dijawab(S,k);S.tingkat[k]=k!=='huruf'&&a.length>=5&&persen(a)>=.8?2:1;S.sejak[k]=now}return}
 for(const k of KAT){const a=dijawab(S,k).filter(l=>l.t>S.sejak[k]).slice(-8);if(a.length<6)continue;const p=persen(a);
  if(p>=.8&&S.tingkat[k]<3){S.tingkat[k]++;S.sejak[k]=now}else if(p<=.4&&S.tingkat[k]>1){S.tingkat[k]--;S.sejak[k]=now}}
}
function buatSoal(S,now=Date.now(),acak=Math.random){
 aturTingkat(S,now);
 const ukur=mengukur(S,now),aktif=KAT.filter(k=>S.materi[k]),kats=aktif.length?aktif:KAT;
 const akhir=S.log.length?S.log[S.log.length-1].k:null,k=kats[(kats.indexOf(akhir)+1)%kats.length];
 const t=S.tingkat[k],pool=POOL[k].slice(0,ukur?(k==='huruf'?1:3):t).flat(),n=ukur?2:t+1;
 const riw=S.log.filter(l=>l.k===k),baru=riw.slice(-Math.min(3,pool.length-1)).map(l=>l.j);
 const calon=pool.filter(x=>!baru.includes(x)),bobot=calon.map(x=>{const r=riw.filter(l=>l.j===x).slice(-3);return r.length?1+2*r.filter(l=>l.coba!==1).length:2});
 let r=acak()*bobot.reduce((a,b)=>a+b,0),i=0;while(i<calon.length-1&&(r-=bobot[i])>=0)i++;
 const j=calon[i],opsi=[j],kocok=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const m=Math.floor(acak()*(i+1));[a[i],a[m]]=[a[m],a[i]]}return a};
 for(const x of kocok(pool)){if(opsi.length>=n)break;if(opsi.every(o=>o!==x&&!mirip(o,x)))opsi.push(x)}
 return{k,j,opsi:kocok(opsi),kenalan:k==='huruf'&&riw.filter(l=>l.j===j).length<2};
}
function bacaTautan(s){
 s=s.trim();if(/^[\w-]{11}$/.test(s))return{id:s};
 let u;try{u=new URL(/^https?:/.test(s)?s:'https://'+s)}catch{return null}
 const h=u.hostname.replace(/^(www|m|music)\./,'');if(!['youtube.com','youtu.be','youtube-nocookie.com'].includes(h))return null;
 const p=u.pathname.split('/').filter(Boolean),v=h==='youtu.be'?p[0]:['shorts','embed','live'].includes(p[0])?p[1]:u.searchParams.get('v'),l=u.searchParams.get('list');
 if(p[0]==='playlist'&&/^[\w-]{12,}$/.test(l||''))return{list:l};
 return/^[\w-]{11}$/.test(v||'')?{id:v}:null;
}
// Semua kalimat yang diucapkan; tiap kalimat punya rekaman di audio/.
const sebut=(k,x)=>k==='huruf'?'huruf '+x:k==='warna'?'warna '+x:x;
const pecah=t=>t.match(/[^.!?]+[.!?]+/g).map(x=>x.trim());
const namaSuara=k=>k.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+(k.endsWith('?')?'-tanya':'');
function semuaKalimat(){const s=['Betul!','Nanti kita coba lagi, ya.','Lihat yang bergoyang.','Ayo ketuk!','Videonya istirahat dulu.','Ayo main yang lain!','Halo!','Ayo belajar dulu, yuk.'];
 for(const k of KAT)for(const x of POOL[k].flat()){const n=sebut(k,x);s.push(`Yang mana ${n}?`,`Itu ${n}.`,`Ini ${n}.`);if(k==='huruf')s.push(`${x}, ${HURUF[x]}.`)}
 return[...new Set(s)]}
if(typeof module!=='undefined')module.exports={sebut,pecah,namaSuara,semuaKalimat,WARNA,HURUF,POOL,KAT,mirip,mengukur,aturTingkat,buatSoal,bacaTautan,persen,tgl};
