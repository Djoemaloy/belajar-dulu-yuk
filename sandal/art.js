'use strict';
const svg=(body,cls='',attrs='')=>`<svg class="${cls}" ${attrs} viewBox="0 0 160 160" stroke="var(--ink)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="var(--gold)">${body}</svg>`;
const shapes={
 lingkaran:'M80 13a64 64 0 1 1 0 128a64 64 0 1 1 0-128Z',
 oval:'M80 38a71 39 0 1 1 0 78a71 39 0 1 1 0-78Z',
 segitiga:'M69 18Q80 0 91 18L149 119Q159 139 137 139H23Q1 139 11 119Z',
 persegi:'M35 15H125Q142 15 142 32V122Q142 139 125 139H35Q18 139 18 122V32Q18 15 35 15Z',
 panjang:'M24 37H136Q151 37 151 52V102Q151 117 136 117H24Q9 117 9 102V52Q9 37 24 37Z'
};
function box(id,[base],open=false){
 const d=shapes[id];
 const food=`<g stroke-width="3"><ellipse cx="68" cy="85" rx="23" ry="18" fill="white"/><circle cx="65" cy="84" r="10"/><path fill="#78b958" d="M90 96q-13-24 13-26q13 25-13 26Z"/><circle cx="106" cy="94" r="9" fill="var(--clay)"/></g>`;
 return svg(`<path d="${d}" transform="translate(0 10)" fill="${base}"/><path d="${d}" fill="${base}"/><path d="${d}" transform="translate(80 77) scale(.82) translate(-80 -77)" stroke="var(--paper)" stroke-width="5" fill="${open?'#ffdf99':'none'}"/>${open?food+`<circle r="8" fill="white" class="light"><animateMotion dur="2.3s" repeatCount="indefinite" path="${d}"/></circle>`:'<rect x="56" y="74" width="48" height="18" rx="9" fill="var(--gold)"/>'}`,'box',`data-id="${id}" style="--sole:${base}"`);
}
const leaf=svg(`<path fill="#39966d" d="M81 136Q5 132 17 83L48 89Q1 64 44 36L62 61Q44 22 81 8Q119 23 99 60L120 35Q157 66 113 89L144 83Q154 130 81 136Z"/><path fill="none" stroke="#bfe58b" stroke-width="8" d="M81 31V132M81 92L42 63M81 92L119 63M81 116L42 106M81 116L119 106"/><path fill="none" d="M81 132l-5 19"/>`,'leaf');
function gecko([base]){
 return svg(`<g fill="none"><path d="M78 72L44 57L30 73M86 70L119 55L132 69M82 96L47 111L37 100M83 94L118 110L130 97" stroke-width="13"/><path class="tail" d="M82 97C133 151 50 175 45 133" stroke-width="19"/><path class="tail" d="M82 97C133 151 50 175 45 133" stroke="${base}" stroke-width="10"/></g><g fill="${base}"><ellipse cx="81" cy="83" rx="23" ry="35"/><rect x="39" y="12" width="84" height="54" rx="27"/></g><g fill="white"><circle cx="55" cy="28" r="15"/><circle cx="107" cy="28" r="15"/></g><path d="M56 28h1M105 28h1" stroke-width="12"/><path d="M70 47q11 12 22 0" fill="none"/><path stroke="var(--gold)" stroke-width="9" d="M77 81h1M86 97h1"/>`,'gecko');
}
const gift=svg(`<rect x="22" y="63" width="116" height="86" rx="13" fill="var(--clay)"/><path d="M68 65h24v84H68Z"/><g class="lid"><path d="M80 47C-23 42 59-31 80 47C101-31 183 42 80 47Z"/><rect x="12" y="44" width="136" height="32" rx="9" fill="#ff825c"/><rect x="65" y="40" width="30" height="38" rx="6"/></g>`,'gift');
function prize(name){
 const eyes='<path d="M61 75h1M99 75h1" stroke-width="10"/><path fill="none" d="M71 87q9 12 18 0"/>';
 if(Piknik.pets.includes(name))return pet(name,'#ffb26e');
 switch(name){
 case 'Kucing':return cat;
 case 'Ayam':return svg(`<path fill="var(--clay)" d="M59 53Q24 8 63 24Q86-11 97 26Q141 13 105 58Z"/><circle cx="80" cy="88" r="59" fill="white"/>${eyes}<path d="M57 94L80 80L103 94L80 110Z"/>`);
 case 'Layangan':return svg(`<path fill="none" d="M80 110q-3 37 52 39"/><path fill="var(--clay)" d="M95 147l10-24 14 29Z"/><path d="M80 6L149 52L80 124L11 52Z"/><path fill="var(--teal)" d="M11 52L80 6V52Z"/><path fill="var(--clay)" d="M80 6L149 52H80Z"/>${eyes}`);
 case 'Kupu-kupu':return svg(`<path fill="#e882b0" d="M80 78C26-30-28 59 31 86C-3 128 60 164 80 97C100 164 163 128 129 86C188 59 134-30 80 78Z"/><circle cx="37" cy="58" r="16"/><circle cx="123" cy="58" r="16"/><path fill="none" d="M80 66Q75 27 61 22M80 66Q85 27 99 22"/><ellipse cx="80" cy="93" rx="15" ry="39"/>${eyes}`);
 case 'Ikan':return svg(`<path fill="var(--clay)" d="M103 80L150 42V118Z M41 52Q59 4 99 44L92 62Z"/><ellipse cx="65" cy="81" rx="57" ry="43"/><path fill="var(--clay)" d="M69 81q53-42 26 20Z"/><circle cx="36" cy="70" r="6"/><path fill="none" d="M26 92q9 13 19 0"/>`);
 case 'Balon':return svg(`<path fill="none" d="M80 106q-25 20 0 31t-3 19"/><path fill="#ff7463" d="M80 97l-14 24h28Z"/><ellipse cx="80" cy="58" rx="47" ry="53" fill="#ff7463"/><path stroke="white" stroke-width="11" d="M51 44q2-12 13-17"/>${eyes}`);
 }
}
