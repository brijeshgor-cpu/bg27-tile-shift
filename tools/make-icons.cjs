// Builds the app icons (icons/*.png, icons/icon.svg) from one SVG design.
// Run: node tools/make-icons.cjs   (needs Playwright with Chromium)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const OUT=path.join(__dirname,'..','icons');
fs.mkdirSync(OUT,{recursive:true});
// Three 5s (a set): red and blue seated, purple lifting out of the group with a motion arc, on a warm amber field.
function svg(scale=1,round=false){
  const W=150,H=196,R=30;
  const tile=(id,c1,c2,n,mark)=>`<g id="${id}">
<rect x="0" y="0" width="${W}" height="${H}" rx="${R}" fill="url(#${c1})"/>
<rect x="0" y="0" width="${W}" height="${H*.5}" rx="${R}" fill="url(#hl)"/>
<rect x="0" y="${H-16}" width="${W}" height="16" rx="8" fill="${c2}" opacity=".55"/>
<rect x="7" y="7" width="${W-14}" height="${H-14}" rx="${R-6}" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="3"/>
<text x="${W/2}" y="138" font-family="Inter,Arial Black,Arial,Helvetica,sans-serif" font-weight="900" font-size="124" fill="#fff" text-anchor="middle">${n}</text>
${mark}</g>`;
  const cx=W/2, my=152;
  const tiles=tile('a','gr','#8f1d2b',5,'')+tile('b','gb','#173f8a',5,'')+tile('c','gp','#3f2380',5,'');
  const k=scale;
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs>
<linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD25C"/><stop offset="1" stop-color="#F28C18"/></linearGradient>
<radialGradient id="glow" cx=".3" cy=".22" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
<linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
<linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F0505F"/><stop offset="1" stop-color="#D42E40"/></linearGradient>
<linearGradient id="gb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4A8BF5"/><stop offset="1" stop-color="#2563D9"/></linearGradient>
<linearGradient id="gp" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9468F0"/><stop offset="1" stop-color="#6D3ED1"/></linearGradient>
<filter id="sh" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#7a3a00" flood-opacity=".35"/></filter>
<filter id="sh2" x="-40%" y="-40%" width="180%" height="190%"><feDropShadow dx="6" dy="26" stdDeviation="16" flood-color="#7a3a00" flood-opacity=".38"/></filter>
${tiles}
</defs>
<rect width="512" height="512" ${round?'rx="112"':''} fill="url(#bg)"/>
<rect width="512" height="512" ${round?'rx="112"':''} fill="url(#glow)"/>
<g transform="translate(256 256) scale(${k*.97}) translate(-258 -252)">
<path d="M300 150 C 330 92, 392 82, 432 116" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-opacity=".9"/>
<path d="M418 94 L 436 120 L 406 128" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round" stroke-opacity=".9"/>
<use href="#a" transform="translate(48 208) rotate(-6)" filter="url(#sh)"/>
<use href="#b" transform="translate(178 198) rotate(-1)" filter="url(#sh)"/>
<use href="#c" transform="translate(320 152) rotate(13)" filter="url(#sh2)"/>
</g>
</svg>`;
}
const JOBS=[
  ['apple-touch-icon.png',180,svg(1)],
  ['icon-192.png',192,svg(1)],
  ['icon-512.png',512,svg(1)],
  ['icon-maskable-512.png',512,svg(.8)],
  ['favicon-32.png',32,svg(1.15,true)]
];
(async()=>{
  fs.writeFileSync(path.join(OUT,'icon.svg'),svg(1.1,true));
  const b=await chromium.launch();
  for(const[name,size,s]of JOBS){
    const p=await b.newPage({viewport:{width:size,height:size}});
    await p.setContent(`<html><body style="margin:0;background:transparent">${s.replace('<svg ',`<svg width="${size}" height="${size}" `)}</body></html>`);
    await p.screenshot({path:path.join(OUT,name),omitBackground:true});
    await p.close();
  }
  await b.close();
  console.log('icons written');
})();
