// Speed check: node tests/perf.js /absolute/path/to/index.html (needs playwright).
// Slows the CPU down 6 times (roughly an older Android phone) and measures building the town and a room
// with Phaser, the frame rate while the avatar walks, inside a room and while reward effects play, and
// opening a quiz. It also measures how busy the page keeps the processor while the town sits still
// (Simple graphics should rest at 0 percent once nothing moves). Set CLASSIC=1 to measure the plain SVG map instead (the page with ?classic).
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:400,height:800}});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const cdp=await ctx.newCDPSession(p);
  const classic=!!process.env.CLASSIC;
  await p.goto('file://'+process.argv[2]+(classic?'?classic':''));
  await p.evaluate(()=>{S.sound='off';save()});
  if(!classic)await p.waitForFunction(()=>WORLD.built,null,{timeout:20000});
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:6});
  const log=(k,v)=>console.log(k.padEnd(36),v);
  const fps=ms=>new Promise(r=>{let n=0,worst=0,last=performance.now();const t0=last;
    const f=now=>{n++;worst=Math.max(worst,now-last);last=now;if(now-t0<ms)requestAnimationFrame(f);else r({fps:Math.round(n*1000/(now-t0)),worst:Math.round(worst)})};requestAnimationFrame(f)});
  const F=fps.toString();
  await cdp.send('Performance.enable');
  const busy=async ms=>{const m=async()=>(await cdp.send('Performance.getMetrics')).metrics.find(x=>x.name==='TaskDuration').value;
    const a=await m();await p.waitForTimeout(ms);return Math.round((await m()-a)/(ms/1000)*100)+'%'};
  const built=()=>p.waitForFunction(()=>WORLD.built&&!WORLD.pending,null,{timeout:30000});
  for(const g of ['detailed','simple']){
    await p.evaluate(g=>{S.gfx=g;save();render()},g);
    if(classic){
      const town=await p.evaluate(()=>{const t=[];for(let i=0;i<5;i++){const a=performance.now();renderTown();document.body.offsetHeight;t.push(performance.now()-a)}return Math.round(t.sort((a,b)=>a-b)[2])});
      log(g+': draw town (ms)',town);
    }else{
      await built();
      const t0=await p.evaluate(()=>{WORLD.built='';WORLD.pending='';const a=performance.now();renderTown();return a});
      await built();log(g+': build town with Phaser (ms)',Math.round(await p.evaluate(a=>performance.now()-a,t0)));
      await p.waitForTimeout(6000);log(g+': processor busy, town standing still',await busy(3000));
    }
    const walk=await p.evaluate(F=>{const m=new Function('return '+F)();goPlace(pos==='library'?'madrasa':'library');return m(900)},F);
    log(g+': walking fps / worst frame ms',walk.fps+' / '+walk.worst);
    if(!classic){
      const t1=await p.evaluate(()=>performance.now());
      await p.waitForFunction(()=>room&&WORLD.built.startsWith('room:'),null,{timeout:30000});
      log(g+': walk and go inside (ms)',Math.round(await p.evaluate(a=>performance.now()-a,t1)));
      const idle=await p.evaluate(F=>new Function('return '+F)()(1200),F);
      log(g+': inside a room fps / worst ms',idle.fps+' / '+idle.worst);
    }else await p.waitForTimeout(1200);
    const open=await p.evaluate(()=>{const a=performance.now();closeSheet();quiz('salah');document.body.offsetHeight;return Math.round(performance.now()-a)});
    log(g+': open a quiz (ms)',open);
    const fx=await p.evaluate(F=>{const m=new Function('return '+F)();if(window.flyReward)flyReward(15,5,S.coins,S.stars);return m(1200)},F);
    log(g+': reward effect fps / worst ms',fx.fps+' / '+fx.worst);
    await p.evaluate(()=>closeSheet());await p.waitForTimeout(300);
    if(!classic){await p.evaluate(()=>exitRoom());await built()}
  }
  log('page errors',errs.length?errs:'none');
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
