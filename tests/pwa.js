// Installable app, offline play, faces setting and old-Safari CSS check.
// node tests/pwa.js /absolute/path/to/repo   (serves the folder like GitHub Pages does)
const {chromium}=require('playwright');const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2];
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.webmanifest':'application/manifest+json','.png':'image/png','.svg':'image/svg+xml','.mp3':'audio/mpeg','.mp4':'video/mp4','.jpg':'image/jpeg'};
let bumped=false;
(async()=>{
  const srv=http.createServer((q,r)=>{
    let f=decodeURIComponent(q.url.split('?')[0].replace(/^\/Madinati/,''));if(f.endsWith('/'))f+='index.html';
    const fp=path.join(root,path.normalize(f));
    if(!fp.startsWith(root)||!fs.existsSync(fp)){r.writeHead(404);return r.end()}
    let body=fs.readFileSync(fp);if(bumped&&fp.endsWith('index.html'))body=body.toString().replace(/const VERSION='[^']+'/,"const VERSION='test-new'");
    r.writeHead(200,{'content-type':TYPES[path.extname(fp)]||'application/octet-stream'});r.end(body);
  });
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  const base='http://127.0.0.1:'+srv.address().port+'/Madinati/';
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:400,height:800}});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const log=(k,v)=>console.log(k.padEnd(36),v);
  await p.goto(base);
  const man=await p.evaluate(async()=>{const r=await fetch(document.querySelector('link[rel=manifest]').href);return r.json()});
  log('manifest name and icons',man.name+', '+man.icons.length+' icons');
  for(const ic of man.icons){const r=await p.request.get(base+ic.src);if(!r.ok())errs.push('missing icon '+ic.src)}
  await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller,null,{timeout:10000}).catch(()=>{});
  if(!await p.evaluate(()=>!!navigator.serviceWorker.controller)){await p.reload();await p.waitForFunction(()=>!!navigator.serviceWorker.controller,null,{timeout:10000})}
  log('service worker controls the page',await p.evaluate(()=>!!navigator.serviceWorker.controller));
  // the recorded narrator: a recorded sentence plays from voice/ana and is kept for offline use
  const clipTest=t=>p.evaluate(async t=>{window.__dev=[];speechSynthesis.speak=u=>__dev.push(u.text);S.sound='all';S.voice='';
    say(t);const how=say.how;await new Promise(r=>setTimeout(r,2500));stopAudio();return how+(__dev.length?' then device: '+__dev[0]:'')},t);
  log('recorded clips listed',await p.evaluate(()=>CLIPS.size));
  log('recorded line plays the clip',await clipTest('Masha Allah, correct!'));
  log('clip kept for offline',await p.evaluate(async()=>(await (await caches.open('madinati-voice-1')).keys()).length>0));
  log('unrecorded line uses the device',await clipTest('Five plus seven is twelve.'));
  await ctx.setOffline(true);await p.reload();
  await p.waitForSelector('.hits .bld[data-b="masjid"]',{timeout:15000}).catch(()=>{});
  log('opens offline',!!(await p.$('.bld[data-b="masjid"]')));
  log('Phaser world works offline',await p.evaluate(()=>WORLD.on&&!!document.querySelector('.stage canvas')));
  await p.click('.bld[data-b="library"]');await p.waitForSelector('#rm-menu',{timeout:15000});await p.click('#rm-menu');
  await p.click('.act:nth-child(1)');await p.waitForSelector('.ch');log('quiz works offline',true);await p.click('#sh-x');
  log('recorded clip plays offline',await clipTest('Masha Allah, correct!'));
  await ctx.setOffline(false);
  // a newer page on the server shows the "new version" bar, and Update loads it
  log('no update bar while current',await p.$eval('#upd',e=>e.hidden));
  await p.evaluate(()=>checkVersion(true));await p.waitForTimeout(300);
  log('no update bar for the same version',await p.$eval('#upd',e=>e.hidden));
  bumped=true;await p.evaluate(()=>checkVersion(true));
  await p.waitForSelector('#upd:not([hidden])',{timeout:5000}).catch(()=>{});
  log('update bar for a new version',await p.$eval('#upd',e=>!e.hidden));
  await Promise.all([p.waitForNavigation(),p.click('#upd-go')]);
  log('update loads the new page',(await p.textContent('#ver')).includes('test-new'));
  bumped=false;await p.reload();
  // faces: off by default, parents can turn on
  await p.click('[data-tab="wardrobe"]');log('no face by default',(await p.$$('.prev .feat')).length===0);
  await p.click('[data-tab="parents"]');await p.click('[data-face="eyes"]');
  await p.click('[data-tab="wardrobe"]');log('eyes after parent setting',(await p.$$('.prev .feat ellipse')).length===2);
  await p.click('[data-tab="parents"]');await p.click('[data-face="face"]');await p.click('[data-tab="wardrobe"]');
  log('smile with face setting',(await p.$$('.prev .feat path')).length===1);
  await p.click('[data-w="head"]');await p.click('[data-k="veil"][data-v="niqab"]');
  log('niqab hides the smile',(await p.$$('.prev .feat path')).length===0);
  await p.click('[data-tab="parents"]');await p.click('[data-face="none"]');
  // iPhone 7 (iOS 15) has no color-mix(): CSS must not use it
  const css=fs.readFileSync(path.join(root,'index.html'),'utf8').replace(/\/\*[\s\S]*?\*\//g,'');
  // the opening film and the title screen (test robots only see them with ?splash and ?title)
  await p.goto(base+'?splash&title');
  log('opening film shows',await p.evaluate(()=>Splash.on&&!document.querySelector('#splash').hidden));
  await p.waitForFunction(()=>!Splash.on,null,{timeout:20000});
  log('title screen after the film',await p.evaluate(()=>titleOn()&&document.activeElement.id==='t-play'));
  log('town rests behind the title',await p.evaluate(()=>!WORLD.game||!WORLD.game.loop.running));
  await p.click('#t-play');
  log('play goes to the town',await p.evaluate(()=>!titleOn()&&tab==='town'));
  await p.click('.brand');log('the name at the top goes back to the title',await p.evaluate(()=>titleOn()));
  await p.goto(base);log('no film or title for test robots by default',await p.evaluate(()=>!Splash.on&&!titleOn()));
  log('no color-mix in CSS',!css.includes('color-mix('));
  console.log('page errors:',errs);await b.close();srv.close();
  if(errs.length)process.exit(1);
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
