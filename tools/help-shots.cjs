// Takes the screenshots used in the Rules & combinations guide (help/*-light.webp, help/*-dark.webp).
// Run: node tools/help-shots.cjs   (needs Playwright with Chromium, and Python 3 with Pillow for WebP)
// Each shot loads index.html with a set-up position, does what a player would, and captures it in both themes.
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs'),{execFileSync}=require('child_process');
const ROOT=path.join(__dirname,'..'), OUT=path.join(ROOT,'help'), W=390, H=700;
fs.mkdirSync(OUT,{recursive:true});
const t=(c,n,k=0)=>c*26+(n-1)*2+k;
function state(o){
  const used=new Set([...o.racks.flat(),...o.board.flat()]);
  const pool=[...Array(106).keys()].filter(x=>!used.has(x)).slice(0,o.pool||40);
  return {round:1,scores:[0,0,0,0],hist:[],matchOver:false,pool,racks:o.racks,board:o.board,opened:o.opened,turn:o.turn||0,
    over:false,last:o.last||['','','',''],fresh:o.fresh||[],from:[],snap:null,res:null,aiDone:false,passes:0,sd:null,pendingStart:false};
}
const filler=(p,k)=>Array.from({length:k},(_,i)=>t((i+p)%4,1+((i*5+p*3)%13),1));
const SHOTS={
  open:{
    S:state({opened:[false,true,false,false],board:[[t(1,8),t(1,9),t(1,10)],[t(0,9),t(2,9),t(3,9)]],
      racks:[[t(0,10),t(0,11),t(0,12),t(1,2),t(2,3),t(3,4),t(0,6),t(2,6),t(1,7),t(3,11),t(2,13)],filler(1,9),filler(2,13),filler(3,14)],
      last:['','Opened · 6 tiles','Drew a tile','Drew a tile'],fresh:[[t(1,8),1],[t(1,9),1],[t(1,10),1],[t(0,9),1],[t(2,9),1],[t(3,9),1]]}),
    act:async pg=>{for(const id of [t(0,10),t(0,11),t(0,12)]) await pg.click(`#rack .tile[data-id="${id}"]`); await pg.click('#newg'); await pg.waitForTimeout(600)}
  },
  shift:{
    S:state({opened:[true,true,true,true],board:[[t(1,3),t(1,4),t(1,5),t(1,6),t(1,7)],[t(1,8),t(2,8),t(3,8)],[t(2,5),t(2,6),t(2,7),t(2,8)],[t(3,10),t(3,11),t(3,12)],[t(0,2),t(1,2),t(2,2),t(3,2)]],
      racks:[[t(0,8),t(1,5,1),t(3,3),t(3,4),t(0,11),t(2,12),t(1,13),104],filler(1,8),filler(2,7),filler(3,10)]}),
    act:async pg=>{
      const a=await (await pg.$(`#rack .tile[data-id="${t(0,8)}"]`)).boundingBox();
      const g=await (await pg.$(`#groups .tile[data-id="${t(3,8)}"]`)).boundingBox();
      await pg.mouse.move(a.x+a.width/2,a.y+a.height/2); await pg.mouse.down();
      await pg.mouse.move(a.x+10,a.y-30,{steps:4}); await pg.mouse.move(g.x+g.width*.6,g.y+g.height*.5,{steps:10}); await pg.waitForTimeout(250);
    }
  },
  turn:{
    S:state({turn:1,opened:[true,true,false,true],board:[[t(0,4),t(0,5),t(0,6),t(0,7)],[t(1,11),t(2,11),t(3,11)],[t(3,1),t(3,2),t(3,3)],[t(2,9),t(2,10),t(2,11),t(2,12)]],
      racks:[[t(0,1),t(1,3),t(2,5),t(3,6),t(0,9),t(1,10),t(2,13),t(3,13),t(1,6)],filler(1,7),filler(2,12),filler(3,5)],
      last:['Opened · 4 tiles','Opened · 3 tiles','Drew a tile','3 tiles'],fresh:[[t(3,1),3],[t(3,2),3],[t(3,3),3]]}),
    act:async pg=>{await pg.waitForTimeout(350)}
  }
};
(async()=>{
  const b=await chromium.launch(), sizes={};
  for(const [name,sh] of Object.entries(SHOTS)) for(const scheme of ['light','dark']){
    const pg=await b.newPage({viewport:{width:W,height:H},deviceScaleFactor:2,colorScheme:scheme});
    await pg.addInitScript(([S])=>{localStorage.setItem('bg27-tileshift-v1',JSON.stringify({S,ST:{matches:1,mwins:0,rounds:0,rwins:0,best:0,diff:1,pace:0,theme:''},sortMode:0}))},[sh.S]);
    await pg.goto('file://'+path.join(ROOT,'index.html'));
    await pg.click('#ctB'); await pg.waitForTimeout(500);
    await sh.act(pg);
    const png=path.join(OUT,`${name}-${scheme}.png`);
    await pg.screenshot({path:png});
    await pg.close();
    execFileSync('python3',['-c',`from PIL import Image;im=Image.open('${png}').convert('RGB');im=im.resize((600,round(600*im.height/im.width)),Image.LANCZOS);im.save('${png.replace('.png','.webp')}',quality=82,method=6);print(im.size)`]);
    fs.unlinkSync(png);
    sizes[name]=Math.round(300*H/W);
  }
  await b.close();
  fs.writeFileSync(path.join(OUT,'sizes.json'),JSON.stringify(sizes,null,1));
  console.log('shots written',sizes);
})();
