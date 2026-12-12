// Makes the 1200x630 link-preview pictures (site/img/share-*-1200.jpg) from the site's own artwork.
// Run from the repository folder: node tools/make_share_images.js  (needs Playwright and Python with Pillow)
const { chromium } = require('playwright');
const fs=require('fs'); const IMG_=require('path').join(__dirname,'..','site','img')+'/'; const U=f=>'data:image/webp;base64,'+fs.readFileSync(IMG_+f).toString('base64');
const cards = {
  'share-rob-scotton': { bg:'#F6B51F', ink:'#1B1A1F', kicker:'Picture books by', title:'Rob Scotton', sub:'Author and illustrator of Splat the Cat, Russell the Sheep and Max and Moonbean', imgs:['tail-wiggled-bed-1173.webp','russell-cover-section-1198.webp','max-where-1200.webp'], pos:['50% 22%','50% 50%','42% 55%'] },
  'share-splat': { bg:'#E3262E', ink:'#fff', kicker:'Rob Scotton', title:'Splat the Cat', sub:'The scruffy black cat from the bestselling picture books and I Can Read stories', imgs:['tail-wiggled-bed-1173.webp'], pos:['50% 22%'] },
  'share-russell': { bg:'#2F5E8C', ink:'#fff', kicker:'Rob Scotton', title:'Russell the Sheep', sub:'The sheep who could not sleep, and his friends in Frogsbottom Field', imgs:['russell-cover-section-1198.webp'], pos:['50% 50%'] },
  'share-max': { bg:'#1E2A5A', ink:'#fff', kicker:'Rob Scotton', title:'Max and Moonbean', sub:'A shy pup, a shooting star and a small blue friend from the moon', imgs:['max-where-1200.webp'], pos:['42% 55%'] },
};
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport:{width:1200,height:630}, deviceScaleFactor:1 });
  for (const [name,c] of Object.entries(cards)) {
    const w = c.imgs.length===1 ? 640 : 690, each = w / c.imgs.length;
    const tw = c.imgs.length===1 ? 560 : 510;
    const strips = c.imgs.map((f,i)=>`<div style="position:absolute;top:0;bottom:0;left:${tw+i*each}px;width:${each}px;background:url('${U(f)}') ${c.pos[i]}/cover;${i?'border-left:6px solid '+c.bg+';':''}"></div>`).join('');
    await p.setContent(`<html><head><link href="https://fonts.googleapis.com/css2?family=Grandstander:wght@800&family=Figtree:wght@600;700&display=swap" rel="stylesheet"></head>
<body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:${c.bg};color:${c.ink}">
${strips}
<div style="position:absolute;left:0;top:0;bottom:0;width:${tw}px;box-sizing:border-box;padding:70px 48px 60px 60px;display:flex;flex-direction:column;justify-content:center;background:${c.bg}">
<div style="font:700 30px Figtree;opacity:.85">${c.kicker}</div>
<div style="font:800 ${c.title.length>14?74:92}px/0.98 Grandstander;margin:10px 0 26px;letter-spacing:-.01em">${c.title}</div>
<div style="font:600 29px/1.3 Figtree;opacity:.92">${c.sub}</div>
<div style="font:700 24px Figtree;margin-top:auto;opacity:.8">robscotton.com</div></div></body></html>`);
    await p.waitForLoadState('networkidle'); await p.evaluate(()=>document.fonts.ready);
    const png = `/tmp/${name}.png`; await p.screenshot({ path: png });
    require('child_process').execFileSync('python3', ['-c', "import sys;from PIL import Image;Image.open(sys.argv[1]).convert('RGB').save(sys.argv[2],quality=86,optimize=True,progressive=True,comment=b'(c) Rob Scotton. All rights reserved.')", png, IMG_ + name + '-1200.jpg']);
  }
  await b.close();
})();
