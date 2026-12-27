const $=s=>document.querySelector(s),KUNCI='bdy1';
const AWAL={pin:null,video:[],jeda:3,batas:120,bebas:false,kunciYT:'',materi:{warna:true,hewan:true,huruf:true},tingkat:{warna:1,hewan:1,huruf:1},sejak:{warna:0,hewan:0,huruf:0},selesaiUkur:0,log:[],hari:{}};
let S={...AWAL};try{S={...structuredClone(AWAL),...JSON.parse(localStorage.getItem(KUNCI)||'{}')}}catch{S=structuredClone(AWAL)}
const simpan=()=>{S.log=S.log.slice(-3000);try{localStorage.setItem(KUNCI,JSON.stringify(S))}catch{}};
const hariIni=()=>S.hari[tgl()]||(S.hari[tgl()]={dtk:0,tambah:0});
const habis=()=>hariIni().dtk>=(S.batas+hariIni().tambah)*60;
const tunggu=ms=>new Promise(r=>setTimeout(r,ms));
const buat=(t,isi,cls)=>{const e=document.createElement(t);if(isi!=null)e.textContent=isi;if(cls)e.className=cls;return e};
let layar='rumah';
function buka(id){if(id!=='tonton')lepas();layar=id;for(const s of document.querySelectorAll('.layar')){if(s.id==='tonton')continue;s.hidden=s.id!==id}
 // Pemutar tetap hidup saat soal tampil supaya iPhone tidak meminta ketukan ulang.
 $('#tonton').hidden=!['tonton','soal','lanjut'].includes(id);$('#tonton').classList.toggle('diam',id!=='tonton')}

/* Suara */
const synth=window.speechSynthesis;let suara=null;
const cariSuara=()=>{const v=synth?synth.getVoices().filter(v=>/^(id|in)([-_]|$)/i.test(v.lang)):[];suara=v.find(x=>/google|damayanti|gadis/i.test(x.name))||v[0]||null};
if(synth){cariSuara();synth.addEventListener?.('voiceschanged',cariSuara)}
let ucapan;
// Rekaman di audio/ dipakai lebih dulu, supaya anak tetap dapat petunjuk di HP tanpa suara Indonesia.
const pemutarSuara=new Audio();let giliranSuara=0,lepasSuara=null;
function diamkan(){giliranSuara++;pemutarSuara.pause();synth?.cancel();lepasSuara?.()}
const rekaman=k=>new Promise(ok=>{const a=pemutarSuara,selesai=h=>{clearTimeout(t);a.onended=a.onerror=null;lepasSuara=null;ok(h)},t=setTimeout(()=>selesai(false),6000);
 lepasSuara=()=>selesai(true);a.onended=()=>selesai(true);a.onerror=()=>selesai(false);a.src='audio/'+namaSuara(k)+'.mp3?v=4';a.play().catch(()=>selesai(false))});
async function bicara(teks){diamkan();const g=giliranSuara;for(const k of pecah(teks)){if(g!==giliranSuara)return;if(!await rekaman(k)&&g===giliranSuara)await suaraHP(k)}}
function suaraHP(teks){return new Promise(ok=>{if(!synth)return setTimeout(ok,1500);
 synth.cancel();const u=ucapan=new SpeechSynthesisUtterance(teks);u.lang='id-ID';if(suara)u.voice=suara;u.rate=.85;u.pitch=1.1;
 const batas=setTimeout(ok,1800+teks.length*110);u.onend=u.onerror=()=>{clearTimeout(batas);ok()};setTimeout(()=>synth.speak(u),60)})}
let ac;function nada(...f){try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume();f.forEach((h,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.13;o.type='triangle';o.frequency.value=h;g.gain.setValueAtTime(.2,t);g.gain.exponentialRampToValueAtTime(.001,t+.3);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+.32)})}catch{}}
addEventListener('pointerup',()=>{if(!giliranSuara){pemutarSuara.src='audio/halo.mp3?v=4';pemutarSuara.muted=true;pemutarSuara.play().then(()=>{if(!giliranSuara)pemutarSuara.pause()}).catch(()=>{}).finally(()=>pemutarSuara.muted=false)}if(synth){const u=new SpeechSynthesisUtterance(' ');u.volume=0;synth.speak(u)}try{ac=ac||new(window.AudioContext||webkitAudioContext)();ac.resume()}catch{}},{once:true});

/* Rak video */
const gambarV=v=>v.gambar||(v.id?`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`:'');
function rumah(pesan=''){henti();$('#pesan').textContent=pesan;isiRak(S.video);
 const c=S.bebas&&!!S.kunciYT;$('#formCari').hidden=!c;$('#cari').value='';$('#tutupCari').hidden=true;
 $('#kosong').hidden=c||S.video.length>0;buka(habis()?'istirahat':'rumah')}
function isiRak(daftar){antre=daftar;const r=$('#rak');r.replaceChildren();
 daftar.forEach((v,i)=>{if(rusak.has(kunciV(v)))return;const b=buat('button'),g=buat('img');g.src=gambarV(v);g.alt='';b.append(g,buat('span',v.judul));b.onclick=()=>putar(i);r.append(b)})}
const polos=t=>new DOMParser().parseFromString(t,'text/html').documentElement.textContent;
async function cariVideo(q){const p=new URLSearchParams({part:'snippet',type:'video',videoEmbeddable:'true',safeSearch:'strict',maxResults:'24',relevanceLanguage:'id',regionCode:'ID',q,key:S.kunciYT});
 const r=await fetch('https://www.googleapis.com/youtube/v3/search?'+p),j=await r.json();
 if(!r.ok)throw Error(/quota|rateLimit/i.test(JSON.stringify(j))?'Jatah mencari hari ini sudah habis. Besok bisa lagi.':'Kunci YouTube belum bisa dipakai. Orang tua perlu memeriksanya di menu Atur.');
 return(j.items||[]).filter(x=>x.id?.videoId&&x.snippet.liveBroadcastContent!=='live').map(x=>({id:x.id.videoId,judul:polos(x.snippet.title)}))}
$('#formCari').onsubmit=async e=>{e.preventDefault();const q=$('#cari').value.trim(),m=$('#pesan');if(!q)return;$('#cari').blur();m.textContent='Mencari...';
 try{const h=await cariVideo(q);if(layar!=='rumah')return;isiRak(h);$('#tutupCari').hidden=false;m.textContent=h.length?'':'Tidak ada video yang cocok.'}catch(x){m.textContent=x instanceof TypeError?'Internetnya belum tersambung. Coba lagi, ya.':x.message}};
$('#tutupCari').onclick=()=>rumah();

/* Pemutar */
const rusak=new Set(),kunciV=v=>v.id||v.list; // hanya untuk sesi ini; gangguan sesaat tidak menghapus video
let antre=S.video; // daftar yang sedang diputar: pilihan orang tua atau hasil pencarian
let P,siap=false,kini=-1,sejakSoal=0,gagal=0,detikAkhir=0;
const muatApi=()=>window.YT?.Player?Promise.resolve():new Promise((ok,no)=>{window.onYouTubeIframeAPIReady=ok;const s=buat('script');s.src='https://www.youtube.com/iframe_api';s.onerror=()=>{s.remove();no()};document.head.append(s)});
const awalan=v=>v.list?`https://www.youtube-nocookie.com/embed/videoseries?list=${v.list}&index=${v.ke||0}&`:`https://www.youtube-nocookie.com/embed/${v.id}?`;
// Aturan YouTube: pemutar tidak boleh ditutupi. Keluar dari layar tonton = pemutar dibuang, posisinya diingat.
let buatan=0,sambung=null,loncat=0;
function lepas(){if(!P)return;
 if(siap){sambung={i:kini,id:P.getVideoData?.().video_id,detik:Math.floor(P.getCurrentTime?.()||0)};P.destroy?.()}
 P=null;siap=false;buatan++;$('#bingkai').replaceChildren()}
function lanjutkan(){const s=sambung?.i===kini?sambung:null;putar(kini,s)}
async function putar(i,dari){
 if(habis())return waktuHabis();
 let v=antre[i];kini=i;buka('tonton');loncat=dari?.detik||0;
 if(P&&siap){v.list?P.loadPlaylist({listType:'playlist',list:v.list,index:v.ke||0}):P.loadVideoById(v.id);return}
 if(P)return;
 const f=document.createElement('iframe');
 // Tanpa allow-popups dan allow-top-navigation: anak tidak bisa keluar ke YouTube.
 f.setAttribute('sandbox','allow-scripts allow-same-origin allow-presentation');
 f.allow='autoplay; encrypted-media; picture-in-picture';f.referrerPolicy='strict-origin-when-cross-origin';f.title='Video';
 const asal=!v.list&&dari?.id?{...v,id:dari.id}:v,nomor=++buatan;
 f.src=awalan(asal)+(loncat?'start='+loncat+'&':'')+'enablejsapi=1&autoplay=1&playsinline=1&controls=0&rel=0&fs=0&disablekb=1&iv_load_policy=3&hl=id&origin='+encodeURIComponent(location.origin);
 $('#bingkai').replaceChildren(f);P=true;
 try{await muatApi()}catch{if(nomor!==buatan)return;P=null;return rumah('Internetnya belum tersambung. Coba lagi, ya.')}
 if(nomor!==buatan)return;
 setTimeout(()=>{if(nomor===buatan&&!siap&&P){P=null;$('#bingkai').replaceChildren();if(layar==='tonton')rumah('Video lama sekali dimuat. Coba lagi, ya.')}},20000);
 P=new YT.Player(f,{events:{onReady(){if(nomor!==buatan)return;siap=true;if(layar==='tonton'){if(kini!==i)putar(kini);else P.playVideo()}else P.pauseVideo()},onStateChange:berubah,onError:galat}});
}
function henti(){if(siap)P.pauseVideo()}
function berubah(e){
 if(!P)return;
 if(e.data===1){if(layar!=='tonton')return P.pauseVideo();if(loncat){if(P.getCurrentTime?.()<loncat-3)P.seekTo(loncat,true);loncat=0}gagal=0;jaga()}
 if(e.data===0&&layar==='tonton'){const v=antre[kini];if(!v)return;if(v.list){const l=P.getPlaylist()||[];if(P.getPlaylistIndex()<l.length-1)return;v.ke=0}berikut()}
}
// Bila anak mengetuk video saran di dalam pemutar, kembalikan ke pilihan orang tua.
function jaga(){const v=antre[kini],id=P.getVideoData?.().video_id;if(!v||!id)return;
 if(S.bebas&&id!==v.id&&!(v.list&&P.getPlaylist()?.includes(id)))return;
 if(v.list){const l=P.getPlaylist();if(l?.length&&!l.includes(id))P.loadPlaylist({listType:'playlist',list:v.list,index:v.ke||0});else if(l?.length){v.ke=l.indexOf(id);simpan()}}
 else if(id!==v.id)P.loadVideoById(v.id)}
function berikut(){const n=antre.length;for(let d=1;d<=n;d++){const i=(kini+d)%n;if(!rusak.has(kunciV(antre[i]))){return putar(i)}}rumah('Video belum bisa diputar. Orang tua bisa memeriksa daftarnya.')}
function galat(e){const v=antre[kini];if(!v)return;
 if(v.list&&++gagal<4&&[100,101,150].includes(e.data)){P.nextVideo();return}
 if([2,100,101,150].includes(e.data))rusak.add(kunciV(v));else if(++gagal>2)return rumah('Video belum bisa diputar. Coba lagi nanti.');
 if(layar==='tonton')berikut()}
setInterval(()=>{const now=Date.now(),d=Math.min(2,(now-detikAkhir)/1000);detikAkhir=now;
 if(layar!=='tonton'||!siap||P.getPlayerState()!==1)return;
 const h=hariIni();h.dtk+=d;sejakSoal+=d;if(Math.floor(h.dtk)%5===0)simpan();
 const p=Math.min(1,sejakSoal/(S.jeda*60)),t=matchMedia('(orientation:landscape) and (max-height:520px)').matches;$('#jejak i').style.transform=t?`scaleY(${p})`:`scaleX(${p})`;
 if(habis())return waktuHabis();
 if(p>=1){sejakSoal=0;$('#jejak i').style.transform='';henti();mulaiSoal(false)}},1000);
document.addEventListener('visibilitychange',()=>{if(document.hidden){henti();diamkan();simpan()}});
function waktuHabis(){simpan();henti();sesi++;buka('istirahat');bicara('Videonya istirahat dulu. Ayo main yang lain!')}

/* Soal */
let sesi=0,diam=0,tanyaKini='';
const balon=w=>{const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('viewBox','0 0 100 130');s.innerHTML=`<path d="M50 104q-9 10 0 24" fill="none" stroke="#50695F" stroke-width="2.5"/><path d="M50 4c25 0 41 19 41 43 0 27-22 50-38 53l5 8H42l5-8C31 97 9 74 9 47 9 23 25 4 50 4z" fill="${WARNA[w]}" stroke="#17352E" stroke-width="2.5" stroke-linejoin="round"/>`;return s};
const gbr=n=>{const g=buat('img');g.src='img/'+n.replace(' ','-')+'.png';g.alt='';return g};
async function mulaiSoal(coba){
 const s=++sesi,ok=()=>s===sesi&&layar==='soal',q=buatSoal(S),{k,j,opsi}=q,ph=$('#pilihan');
 const isi=x=>k==='warna'?balon(x):k==='hewan'?gbr(x):buat('b',x);
 buka('soal');$('#teks').textContent='';ph.replaceChildren();
 let salah=0,selesai=false,bisa=0,timer;
 const tampil=t=>{$('#teks').textContent=t;return bicara(t)};
 if(q.kenalan){ph.dataset.n=1;const c=buat('div',null,'kartu kenalan');const g=gbr(HURUF[j]);await g.decode().catch(()=>{});if(!ok())return;c.append(buat('b',j),g);ph.append(c);await tampil(`Ini huruf ${j}. ${j}, ${HURUF[j]}.`);await tunggu(900);if(!ok())return}
 ph.replaceChildren();ph.dataset.n=opsi.length;
 const kartu={};
 const usai=async(cobaKe,kalimat)=>{selesai=true;clearTimeout(timer);for(const x in kartu){kartu[x].classList.remove('goyang');kartu[x].classList.add(x===j?'benar':'redup')}
  if(!coba){S.log.push({t:Date.now(),k,j,coba:cobaKe});simpan()}
  await tampil(kalimat);await tunggu(700);if(!ok())return;
  if(coba)return bukaOrtu();
  diam=cobaKe===-1?diam+1:0;
  if(diam>=2){diam=0;return buka('lanjut')}
  lanjutkan()};
 const pilih=x=>{if(selesai||Date.now()<bisa)return;bisa=Date.now()+500;clearTimeout(timer);
  if(x===j){nada(523,659,784);return usai(salah+1,k==='huruf'?`Betul! ${j}, ${HURUF[j]}.`:`Betul! Ini ${sebut(k,j)}.`)}
  salah++;nada(300);kartu[x].classList.add('redup');
  if(salah>=3)return usai(0,`Ini ${sebut(k,j)}. Nanti kita coba lagi, ya.`);
  if(salah===2)kartu[j].classList.add('goyang');
  const u=salah===1?`Itu ${sebut(k,x)}. Yang mana ${sebut(k,j)}?`:`Lihat yang bergoyang. Itu ${sebut(k,j)}. Ayo ketuk!`;
  tampil(u).then(()=>{if(ok()&&!selesai){for(const y in kartu)kartu[y].classList.remove('redup');jadwal(0)}})};
 for(const x of opsi){const b=buat('button',null,'kartu');b.setAttribute('aria-label',x);b.append(isi(x));b.onclick=()=>pilih(x);kartu[x]=b;ph.append(b)}
 bisa=Date.now()+500;tanyaKini=`Yang mana ${sebut(k,j)}?`;
 const jadwal=n=>{clearTimeout(timer);timer=setTimeout(()=>{if(!ok()||selesai)return;
  if(n===2)return usai(-1,`Ini ${sebut(k,j)}.`);if(n===1)kartu[j].classList.add('goyang');tampil(tanyaKini).then(()=>{if(ok()&&!selesai)jadwal(n+1)})},9000)};
 await tampil(tanyaKini);if(ok()&&!selesai&&!salah)jadwal(0);
}
$('#ulang').onclick=()=>{if(tanyaKini&&$('#pilihan button:not(.redup)')&&!$('.benar'))bicara(tanyaKini)};
$('#tblLanjut').onclick=lanjutkan;
$('#pulang').onclick=()=>rumah();

/* PIN */
let ketik='',pinJadi,pinDari='rumah';
function mintaPin(judul,ket,cb){pinDari=['pin'].includes(layar)?pinDari:layar;ketik='';pinJadi=cb;$('#pinJudul').textContent=judul;$('#pinKet').textContent=ket;titik();buka('pin')}
const titik=()=>{$('#titik').textContent='●'.repeat(ketik.length)+'○'.repeat(4-ketik.length)};
for(const t of['1','2','3','4','5','6','7','8','9','','0','⌫']){const b=buat('button',t);if(!t){b.style.visibility='hidden';b.tabIndex=-1}if(t==='⌫')b.setAttribute('aria-label','Hapus');
 b.onclick=()=>{if(t==='⌫')ketik=ketik.slice(0,-1);else if(ketik.length<4)ketik+=t;titik();if(ketik.length===4){const p=ketik;setTimeout(()=>{ketik='';titik();pinJadi(p)},150)}};$('#tombolPin').append(b)}
$('#pinBatal').onclick=()=>pinDari==='ortu'?bukaOrtu('atur'):rumah();
function buatPin(){mintaPin('Buat PIN orang tua','4 angka, supaya anak tidak bisa mengubah pengaturan.',a=>mintaPin('Ketik sekali lagi','PIN yang sama.',b=>{if(a!==b){buatPin();$('#pinKet').textContent='PIN tadi tidak sama. Ulangi dari awal.';return}S.pin=a;simpan();bukaOrtu()}))}
function masukOrtu(){if(!S.pin)return buatPin();mintaPin('PIN orang tua','',p=>p===S.pin?bukaOrtu():($('#pinKet').textContent='PIN salah. Coba lagi.'))}
$('#keOrtu').onclick=$('#ortuIstirahat').onclick=$('#tambahAwal').onclick=masukOrtu;

/* Menu orang tua */
function bukaOrtu(t='video'){sesi++;henti();diamkan();buka('ortu');for(const b of $('#tab').children)b.setAttribute('aria-selected',b.dataset.t===t);
 for(const x of['video','hasil','atur'])$('#t-'+x).hidden=x!==t;({video:isiVideo,hasil:isiHasil,atur:isiAtur})[t]()}
$('#tab').onclick=e=>e.target.dataset.t&&bukaOrtu(e.target.dataset.t);
$('#selesai').onclick=()=>{rusak.clear();rumah()};
const ket=(t,g)=>{$('#ketVideo').textContent=t;$('#ketVideo').classList.toggle('galat',!!g)};
function isiVideo(){const u=$('#daftar');u.replaceChildren();S.video.forEach((v,i)=>{const l=buat('li'),g=buat('img'),d=buat('div',v.judul),b=buat('button','Hapus');g.src=gambarV(v);g.alt='';
 d.append(buat('br'),buat('small',rusak.has(kunciV(v))?'Tadi gagal diputar':v.list?'Playlist':'Video'));b.setAttribute('aria-label','Hapus '+v.judul);b.onclick=()=>{S.video.splice(i,1);kini=-1;simpan();isiVideo()};l.append(g,d,b);u.append(l)})}
$('#formVideo').onsubmit=async e=>{e.preventDefault();const v=bacaTautan($('#tautan').value);
 if(!v)return ket('Ini bukan tautan video YouTube. Di YouTube: Bagikan, lalu Salin link.',1);
 if(S.video.some(x=>(v.id&&x.id===v.id)||(v.list&&x.list===v.list)))return ket('Video ini sudah ada di daftar.',1);
 ket('Memeriksa...');
 try{const u=v.list?'https://www.youtube.com/playlist?list='+v.list:'https://www.youtube.com/watch?v='+v.id,r=await fetch('https://www.youtube.com/oembed?format=json&url='+encodeURIComponent(u));
  if(r.status===401||r.status===403)return ket('Pemilik video tidak mengizinkan diputar di luar YouTube. Pilih video lain.',1);
  if(!r.ok)return ket('Video tidak ditemukan, atau disetel pribadi.',1);
  const j=await r.json();v.judul=j.title;if(v.list)v.gambar=j.thumbnail_url}catch{return ket('Tidak tersambung ke YouTube. Periksa internet.',1)}
 S.video.push(v);simpan();$('#tautan').value='';ket('Ditambahkan.');isiVideo()};
function blok(judul,...isi){const b=buat('div',null,'blok');b.append(buat('h2',judul),...isi);return b}
function opsi(daftar,aktif,cb){const o=buat('div',null,'opsi');for(const[n,l]of daftar){const b=buat('button',l);if(aktif)b.setAttribute('aria-pressed',aktif(n));b.onclick=()=>cb(n);o.append(b)}return o}
function isiHasil(){const w=$('#t-hasil');w.replaceChildren();const h=hariIni(),hariKe=Math.min(3,new Set(S.log.map(l=>tgl(l.t)).filter(x=>x<tgl())).size+1);
 w.append(blok('Hari ini',buat('p',`Menonton ${Math.floor(h.dtk/60)} dari ${S.batas+h.tambah} menit, menjawab ${S.log.filter(l=>tgl(l.t)===tgl()&&l.coba>=0).length} soal.`)));
 if(mengukur(S))w.append(blok('Masih mengukur',buat('p',`Hari ke-${hariKe} dari 3. Soal selalu 2 pilihan; setelah itu naik bertahap.`)));
 for(const k of KAT){const a=S.log.filter(l=>l.k===k&&l.coba>=0&&l.t>Date.now()-7*864e5),b=blok({warna:'Warna',hewan:'Hewan',huruf:'Huruf'}[k]);
  if(!a.length)b.append(buat('p','Belum ada jawaban.','ket'));else{const p=Math.round(persen(a)*100),g=buat('div',null,'batang'),i=buat('i');i.style.width=p+'%';g.append(i);
   const r=buat('div',null,'baris');r.append(buat('span',`${p}% benar pada ketukan pertama`),buat('span',a.length+' soal','ket'));b.append(r,g);
   const n={};a.forEach(l=>{if(l.coba!==1)n[l.j]=(n[l.j]||0)+1});const u=Object.entries(n).sort((x,y)=>y[1]-x[1]).slice(0,5).map(x=>x[0]);if(u.length)b.append(buat('p','Perlu diulang: '+u.join(', ')));
   if(S.selesaiUkur)b.append(buat('p',`Tingkat ${S.tingkat[k]} dari 3`,'ket'))}
  w.append(b)}
 w.append(buat('p','Persentase dari 7 hari terakhir, di HP ini saja.','ket'))}
function isiBebas(lagi){if(!S.bebas)return[buat('p','Anak hanya bisa menonton video yang Anda tambahkan.','ket')];
 const k=buat('p','Kolom cari muncul di halaman depan dan video saran boleh dibuka. Saringan YouTube menyala, tetapi tetap bisa ada yang lolos, jadi dampingi anak. Soal dan batas waktu tetap jalan.','ket');
 if(S.kunciYT)return[k,opsi([[1,'Hapus kunci YouTube']],null,()=>{S.kunciYT='';lagi()})];
 const f=buat('form',null,'kunci'),l=buat('label','Kunci YouTube (gratis, tersimpan di HP ini saja)'),i=buat('input'),b=buat('button','Simpan kunci','utama'),m=buat('p','','galat');l.htmlFor=i.id='kunciYT';i.autocomplete='off';i.placeholder='Tempel di sini';m.setAttribute('role','status');f.append(l,i,b,m);
 f.onsubmit=async e=>{e.preventDefault();const x=i.value.trim();if(!x)return;m.textContent='Memeriksa...';S.kunciYT=x;try{await cariVideo('lagu anak');lagi()}catch(g){S.kunciYT='';m.textContent=g instanceof TypeError?'Internet belum tersambung. Coba lagi.':/Jatah/.test(g.message)?g.message:'Kunci ini belum bisa dipakai. Periksa lagi, atau tunggu 5 menit bila baru dibuat.'}};
 return[k,f]}
function isiAtur(){const w=$('#t-atur'),lagi=()=>{simpan();isiAtur()};w.replaceChildren(
 blok('Coba soal',buat('p','Lihat contoh soal sekarang. Tidak masuk hasil.','ket'),opsi([[1,'Coba satu soal']],null,()=>mulaiSoal(true))),
 blok('Suara',buat('p','Suara sudah tersimpan di aplikasi. Kalau tidak terdengar, naikkan volume media HP.','ket'),opsi([[1,'Coba suara']],null,()=>bicara('Halo! Ayo belajar dulu, yuk.'))),
 blok('Bertanya setiap',opsi([[3,'3 menit'],[5,'5 menit'],[10,'10 menit']],n=>S.jeda===n,n=>{S.jeda=n;lagi()})),
 blok('Batas menonton per hari',opsi([[30,'30 menit'],[60,'1 jam'],[90,'1,5 jam'],[120,'2 jam']],n=>S.batas===n,n=>{S.batas=n;lagi()}),opsi([[15,'Tambah 15 menit hari ini']],null,()=>{hariIni().tambah+=15;lagi()}),buat('p',hariIni().tambah?`Tambahan hari ini: ${hariIni().tambah} menit`:'','ket')),
 blok('Isi YouTube',opsi([[false,'Hanya pilihan saya'],[true,'Semua YouTube']],n=>S.bebas===n,n=>{S.bebas=n;lagi()}),...isiBebas(lagi)),
 blok('Materi',opsi(KAT.map(k=>[k,k[0].toUpperCase()+k.slice(1)]),k=>S.materi[k],k=>{S.materi[k]=!S.materi[k];if(!KAT.some(x=>S.materi[x]))S.materi[k]=true;lagi()})),
 blok('PIN',opsi([[1,'Ganti PIN']],null,buatPin)))}
rumah();
