const { chromium } = require('C:/Projects/tft-lab/node_modules/playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const root = 'C:/Projects/portfolio/docs';
const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.json':'application/json','.woff2':'font/woff2'};
const srv = http.createServer((q,r)=>{ let f=path.join(root,decodeURIComponent(q.url.split('?')[0])); if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html'); if(!fs.existsSync(f)){r.writeHead(404);return r.end();} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); fs.createReadStream(f).pipe(r); }).listen(8803, async ()=>{
  const b = await chromium.launch();
  for (const w of [1280,390]) {
    const pg = await b.newPage({viewport:{width:w,height:900},reducedMotion:'reduce'});
    const errs=[]; pg.on('pageerror',e=>errs.push(e.message)); pg.on('console',m=>m.type()==='error'&&errs.push(m.text()));
    await pg.goto('http://localhost:8803/work/soul-esmeralda.html'); await pg.waitForTimeout(800);
    await pg.evaluate(async()=>{for(let y=0;y<document.body.scrollHeight;y+=600){window.scrollTo(0,y);await new Promise(r=>setTimeout(r,60));}window.scrollTo(0,0);});
    await pg.waitForTimeout(500);
    await pg.screenshot({path:`C:/Projects/portfolio/planning/screens/phase4/soul-esmeralda-${w}.png`,fullPage:true});
    console.log(w,'errors:',errs.length?errs:'none');
  }
  await b.close(); srv.close();
});
