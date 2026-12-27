// Speed check: node tests/perf.js /absolute/path/to/index.html (needs playwright).
// Slows the CPU down 6 times (roughly an older Android phone) and measures drawing the town,
// opening a quiz, and the frame rate while the avatar walks and while reward effects play.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:400,height:800}});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const cdp=await ctx.newCDPSession(p);
  await p.goto('file://'+process.argv[2]);
  await p.evaluate(()=>{S.sound='off';save()});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  const log=(k,v)=>console.log(k.padEnd(34),v);
  const fps=ms=>new Promise(r=>{let n=0,worst=0,last=performance.now();const t0=last;
    const f=now=>{n++;worst=Math.max(worst,now-last);last=now;if(now-t0<ms)requestAnimationFrame(f);else r({fps:Math.round(n*1000/(now-t0)),worst:Math.round(worst)})};requestAnimationFrame(f)});
  await p.exposeFunction('noop',()=>{});
  for(const g of ['detailed','simple']){
    await p.evaluate(g=>{S.gfx=g;save();render()},g);
    const town=await p.evaluate(()=>{const t=[];for(let i=0;i<5;i++){const a=performance.now();renderTown();document.body.offsetHeight;t.push(performance.now()-a)}return Math.round(t.sort((a,b)=>a-b)[2])});
    log(g+': draw town (ms)',town);
    const walk=await p.evaluate(fps=>{const m=new Function('return '+fps)();goPlace(pos==='library'?'madrasa':'library');return m(900)},fps.toString());
    log(g+': walking fps / worst frame ms',walk.fps+' / '+walk.worst);
    await p.waitForTimeout(400);
    const open=await p.evaluate(()=>{const a=performance.now();closeSheet();quiz('salah');document.body.offsetHeight;return Math.round(performance.now()-a)});
    log(g+': open a quiz (ms)',open);
    const fx=await p.evaluate(fps=>{const m=new Function('return '+fps)();if(window.flyReward)flyReward(15,5,S.coins,S.stars);return m(1200)},fps.toString());
    log(g+': reward effect fps / worst ms',fx.fps+' / '+fx.worst);
    await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
  }
  log('page errors',errs.length?errs:'none');
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
