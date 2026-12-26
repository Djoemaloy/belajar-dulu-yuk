'use strict';
// Semua gambar memakai bidang yang sama, termasuk gambar kecil di timbangan.
const pathD=(d,fill='none')=>`<path d="${d}" fill="${fill}"/>`;
const dot=(x,y,r,fill='var(--ink)')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const pair=part=>part+`<g transform="translate(160) scale(-1 1)">${part}</g>`;
function pet(id,tone){
 const ears={Kelinci:'M46 72C-6 -13 68 -16 68 65Z',Gajah:'M55 60C-9 -5 -11 162 47 119Z'};
 const panda=id==='Panda',frog=id==='Kodok',mouse=id==='Tikus';
 const ear=ears[id]?pathD(ears[id],tone):dot(mouse?39:46,frog?63:48,mouse?34:22,panda?'var(--ink)':tone);
 const snout=frog?pathD('M51 104Q80 143 109 104'):id==='Gajah'?pathD('M66 106V134Q65 157 108 144L104 124L93 128V106',tone):dot(80,112,22,'#fff4db')+pathD('M71 104H89L80 114Z M80 114V121','var(--ink)');
 return svg(pair(ear)+`<ellipse cx="80" cy="94" rx="62" ry="49" fill="${panda?'white':tone}"/>`+pair((panda?dot(51,85,19):'')+dot(51,frog?64:85,13,'white')+dot(52,frog?65:86,5))+snout+(mouse?pathD('M48 111L9 101M48 120L13 130M112 111L151 101M112 120L147 130'):''));
}
const chick=svg(pathD('M60 124L48 143H35M100 124L112 143H125M82 28Q74 12 63 12M82 28L94 12')+dot(80,80,55,'#ffda48')+pair(dot(56,71,6))+pathD('M63 90L80 82L97 90L80 102Z','#ff8a32'));
function bucket(tone){return svg(pathD('M31 117L45 28Q80 19 115 28L129 117Z',tone)+pathD('M46 42H114M36 77Q80 149 124 77')+`<rect x="18" y="115" width="124" height="22" rx="10"/>`+pair(dot(39,78,8,'white')))}
function fruitPic(id,tone){
 const fruit={
 apel:'M80 47C-3 -2 1 166 80 140C159 166 163 -2 80 47Z',
 pir:'M57 54C65 18 95 18 103 54C108 83 143 88 126 128C110 157 50 157 34 128C17 88 52 83 57 54Z',
 pisang:'M127 16L143 22L136 42Q162 157 17 135L12 122Q116 109 126 41Z',
 stroberi:'M80 148C-12 76 17 36 80 40C143 36 172 76 80 148Z',
 nanas:'M39 96Q39 46 80 46Q121 46 121 96Q121 149 80 149Q39 149 39 96Z'};
 if(id==='ceri')return svg(pathD('M46 106Q85 36 79 21Q110 44 114 106')+pair(dot(44,111,33,tone))+pathD('M79 21Q45 2 31 35Q59 43 79 21Z','#85c65a'));
 const top={pisang:pathD('M44 126Q112 121 126 68'),nanas:pathD('M55 50L31 18L68 33L80 6L94 33L129 18L105 50Z','#85c65a')+pathD('M42 83L94 136M62 64L118 119M118 83L66 136M98 64L42 119'),stroberi:pathD('M80 38L48 15L52 42L31 56L68 54L80 71L92 54L129 56L108 42L112 15Z','#85c65a')+pair(dot(54,83,3)+dot(69,108,3))};
 return svg(pathD(fruit[id],tone)+(top[id]||pathD('M80 41Q80 19 70 10M81 31Q92 2 122 12Q118 35 81 31Z','#85c65a')));
}
function objectPic(id,tone,shadow=false){
 const forms={payung:['M10 83A70 65 0 0 1 150 83Q127 66 103 83Q80 66 57 83Q34 66 10 83Z','M80 76V124Q80 158 52 134M80 18Q57 35 57 83M80 18Q103 35 103 83'],mobil:['M14 118V79L41 69L58 36H108L129 72L147 80V118Z','M47 72H119L102 44H65Z'],rumah:['M10 74L80 10L150 74H132V144H28V74Z','M65 142V89H95V142M40 69H120'],bintang:['M80 9L103 53L151 62L116 97L125 146L80 123L35 146L44 97L9 62L57 53Z','M60 85V90M100 85V90M72 102Q80 112 88 102'],jamur:['M50 88L40 139Q80 154 120 139L110 88H150C150 -14 10 -14 10 88Z','M50 88H110M66 109V117M94 109V117'],kapal:['M8 98H152L122 137H38Z M80 12V98H19Z M89 27V89H145Z','M31 111H129']};
 const [d,line]=forms[id],ink='var(--ink)',accent=shadow?ink:'var(--gold)';
 return svg(pathD(d,shadow?ink:tone)+`<g stroke-width="8">${pathD(line,id==='mobil'?accent:'none')}</g>`+(id==='mobil'?pair(dot(45,119,20,accent)):id==='jamur'?dot(80,44,15,accent)+pair(dot(44,64,9,accent)):''));
}
function plate(n,tone){
 const layouts=[[],[[80,80]],[[55,80],[105,80]],[[80,52],[55,98],[105,98]],[[55,55],[105,55],[55,105],[105,105]],[[49,49],[111,49],[80,80],[49,111],[111,111]]];
 return svg(dot(80,80,76,tone)+dot(80,80,68,'#fffcf0')+layouts[n].map(([x,y])=>`<g transform="translate(${x} ${y})" stroke-width="3">${dot(0,0,19,'#ed9950')+dot(-7,-4,2)+dot(6,-6,2)+dot(1,7,2)}</g>`).join(''));
}
function balloon(size,tone){return svg(`<g transform="translate(80 80) scale(${size/100}) translate(-80 -80)">`+pathD('M80 119Q60 133 83 154')+pathD('M80 103L66 129H94Z',tone)+`<ellipse cx="80" cy="62" rx="53" ry="57" fill="${tone}"/><path stroke="white" stroke-width="11" d="M45 49Q49 31 64 25"/></g>`)}
function scalePic({heavy,light,left},tilt,tone){
 const y=left?tilt:-tilt;
 const pan=(id,x,v)=>`<g class="pan" data-shift="${v-140}" transform="translate(${x} ${v})">${fruitPic(id,tone).replace('<svg','<svg x="-51" y="-102" width="102" height="102"')}<rect x="-47" y="-4" width="94" height="12" rx="5" fill="#ffcb47"/></g>`;
 const beam=`<path class="beam" stroke-width="11" d="M52 ${140+y}L168 ${140-y}"/>`;
 const arrow=tilt===38?`<g transform="translate(${left?52:168} 49)">${pathD('M0 -31V0M-13 -14L0 0L13 -14')}</g>`:'';
 return `<svg viewBox="0 0 220 198" stroke="var(--ink)" stroke-width="5" stroke-linejoin="round">${pathD('M110 129L76 190H144Z','#67bc9a')+beam+dot(110,140,9,'white')+pan(left?heavy:light,52,140+y)+pan(left?light:heavy,168,140-y)+arrow}</svg>`;
}
