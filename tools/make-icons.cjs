// Builds the app icons (icons/*.png, icons/icon.svg) from one SVG design.
// Run: node tools/make-icons.cjs   (needs Playwright with Chromium)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
const OUT=path.join(__dirname,'..','icons');
fs.mkdirSync(OUT,{recursive:true});
// a red run 4-5-6 with a blue/green/purple set of 7s under it
function svg(scale=1,round=false){
  const w=104*scale,h=138*scale,g=14*scale,r=w*.2,fs=w*.56;
  const tile=(x,y,c,n)=>`<rect x="${x}" y="${y+h*.05}" width="${w}" height="${h}" rx="${r}" fill="#000" opacity=".3"/>
<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}"/>
<rect x="${x}" y="${y}" width="${w}" height="${h*.45}" rx="${r}" fill="url(#hl)"/>
<text x="${x+w/2}" y="${y+h*.6}" font-family="Inter,Arial,Helvetica,sans-serif" font-weight="800" font-size="${fs}" fill="#fff" text-anchor="middle">${n}</text>
<circle cx="${x+w/2}" cy="${y+h*.8}" r="${w*.08}" fill="#fff" opacity=".9"/>`;
  const rowW=3*w+2*g, x0=(512-rowW)/2, y0=256-h-g/2, y1=256+g/2;
  const top=['#E0394A','#E0394A','#E0394A'].map((c,i)=>tile(x0+i*(w+g),y0,c,4+i)).join('');
  const bot=['#2F74E8','#1E9E5A','#7A4CD9'].map((c,i)=>tile(x0+i*(w+g),y1,c,7)).join('');
  return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#262a3a"/><stop offset="1" stop-color="#121318"/></linearGradient>
<linearGradient id="hl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
<rect width="512" height="512" ${round?'rx="112"':''} fill="url(#bg)"/>
${top}${bot}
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
