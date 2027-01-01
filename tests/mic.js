// Microphone logic test with a fake recogniser that behaves like Android Chrome:
// sessions can end at once with no result, words arrive as interim then final results.
// node tests/mic.js /absolute/path/to/index.html
const {chromium}=require('playwright');
const FAKE=`(()=>{
  const plan=window.__plan=[];
  class Fake{constructor(){this.n=++Fake.count}
    start(){const step=plan.shift()||{end:true};window.__sessions=(window.__sessions||0)+1;
      setTimeout(()=>{
        if(step.error){this.onerror&&this.onerror({error:step.error,message:step.message});}
        for(const r of step.results||[]){const res=[{transcript:r.t}];res.isFinal=!!r.final;
          this.onresult&&this.onresult({resultIndex:0,results:[res]});}
        this.onend&&this.onend();
      },step.delay||30)}
    abort(){} stop(){}}
  window.__gum=navigator.mediaDevices&&navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);
  Fake.count=0;window.webkitSpeechRecognition=Fake;window.SpeechRecognition=Fake;
})()`;
(async()=>{
  const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream']});let p=await (await b.newContext({viewport:{width:400,height:800}})).newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  // serve over http (like github.io) so file-specific messages do not apply
  const fs=require('fs'),dir=require('path').dirname(process.argv[2]),html=fs.readFileSync(process.argv[2]);
  const srv=require('http').createServer((q,r)=>{
    if(q.url.startsWith('/vendor/')){r.writeHead(200,{'content-type':'text/javascript'});r.end(fs.readFileSync(dir+q.url));return}
    r.writeHead(200,{'content-type':'text/html; charset=utf-8'});r.end(html)});
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  await p.addInitScript(FAKE);await p.goto('http://127.0.0.1:'+srv.address().port+'/');
  const log=(k,v)=>console.log(k.padEnd(40),v);
  // walk into the Madrasa (drawn with Phaser) once, then use its menu
  const open=async()=>{if(!await p.evaluate(()=>room)){await p.waitForSelector('.hits .bld',{timeout:15000});await p.click('.bld[data-b="madrasa"]');await p.waitForSelector('#rm-menu',{timeout:15000})}
    await p.click('#rm-menu');await p.waitForSelector('.act');await p.click('.act:nth-child(1)');await p.waitForSelector('.act');await p.click('.act:nth-child(2)');await p.waitForSelector('#mic')};
  // The first surah in the menu is Al-Fatihah, ayah 1: بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
  // 1) Android style: an empty session, then partial words, then the rest, then silence
  await open();
  await p.evaluate(()=>{window.__sessions=0;__plan.push({end:true},{results:[{t:'بسم الله'}]},{results:[{t:'الرحمن الرحيم',final:true}]})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'),null,{timeout:8000});
  log('early end then words: result',(await p.textContent('#res')).trim().slice(0,40));
  log('sessions used',await p.evaluate(()=>window.__sessions));
  log('next enabled',await p.$eval('#ok',e=>!e.disabled));
  // 2) nothing heard at all: keeps retrying, then reports with a diagnostic code
  await p.click('#sh-x');await open();
  await p.evaluate(()=>{window.__sessions=0});
  await p.click('#mic');await p.waitForTimeout(600);await p.click('#mic'); // tap again to stop
  await p.waitForFunction(()=>!document.querySelector('#mic.live'));
  log('silence then stop: message',(await p.textContent('#res')).trim().slice(0,30));
  log('retried more than once',await p.evaluate(()=>window.__sessions>1));
  // 3) permission error stops at once
  await p.evaluate(()=>{window.__sessions=0;__plan.length=0;__plan.push({error:'not-allowed'})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'));
  log('not-allowed message',(await p.textContent('#res')).trim().slice(0,40));
  log('not-allowed sessions',await p.evaluate(()=>window.__sessions));
  // 3b) Chrome allows the mic but the speech service refuses: show the Android steps
  await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});__plan.length=0;__plan.push({error:'not-allowed'})});
  await p.click('#mic');await p.waitForFunction(()=>document.querySelector('#res').textContent.includes('mic: ok'));
  log('service refused message',(await p.textContent('#res')).trim().slice(0,60));
  log('shows Google app step',(await p.textContent('#res')).includes('Google'));
  log('says device cannot run the check',(await p.textContent('#res')).includes('cannot run on this device'));
  await p.click('#sh-x');await open();
  log('note shown next time',!!(await p.$('#nosr')));
  // 4) wrong words: graded, not passed
  await p.evaluate(()=>{__plan.length=0;__plan.push({results:[{t:'قل هو',final:true}]})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'),null,{timeout:8000});
  log('wrong words result',(await p.textContent('#res')).trim().slice(0,30));
  log('note removed once recognition works',!(await p.$('#nosr'))&&await p.evaluate(()=>!S.noSR));
  // 5) a restart that is refused is not a blocked microphone (Safari only lets a tap start a session)
  await p.evaluate(()=>{window.__sessions=0;__plan.length=0;__plan.push({end:true},{error:'not-allowed'})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'),null,{timeout:8000});await p.waitForTimeout(300);
  log('refused restart: message',(await p.textContent('#res')).trim().slice(0,30));
  log('refused restart: no device flag',await p.evaluate(()=>!S.noSR));
  // 6) iPhone Safari: one continuous session, and iPhone steps when speech recognition is off
  const ip=await (await b.newContext({viewport:{width:375,height:667},userAgent:'Mozilla/5.0 (iPhone; CPU iPhone OS 15_8 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/15.6 Mobile/15E148 Safari/604.1'})).newPage();
  ip.on('pageerror',e=>errs.push(e.message));await ip.addInitScript(FAKE);await ip.goto('http://127.0.0.1:'+srv.address().port+'/');
  const P0=p;p=ip;await open();
  await p.evaluate(()=>{window.__sessions=0;__plan.length=0;__plan.push({results:[{t:'بسم الله الرحمن الرحيم',final:true}]})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'),null,{timeout:8000});
  log('iPhone: words heard',(await p.textContent('#res')).trim().slice(0,30));
  log('iPhone: continuous, one session',await p.evaluate(()=>window.__sessions));
  await p.evaluate(()=>{window.__sessions=0;__plan.length=0;__plan.push({end:true})});
  await p.click('#mic');await p.waitForFunction(()=>!document.querySelector('#mic.live'),null,{timeout:8000});
  log('iPhone: silence, no restart',await p.evaluate(()=>window.__sessions)+' / '+(await p.textContent('#res')).trim().slice(0,25));
  await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>({getTracks:()=>[{stop(){}}]});__plan.length=0;__plan.push({error:'service-not-allowed'})});
  await p.click('#mic');await p.waitForFunction(()=>document.querySelector('#res').textContent.includes('mic: ok'));
  const t=await p.textContent('#res');
  log('iPhone: Siri and Dictation steps',t.includes('Siri')&&t.includes('Dictation')&&t.includes('Arabic'));
  log('iPhone: no Huawei or Google advice',!/Huawei|Google/.test(t));
  log('iPhone: Privacy, Speech Recognition step',t.includes('Speech Recognition'));
  log('iPhone: code line has iOS version','/'+(t.match(/ios [\d.]+/)||['none'])[0]);
  // the English test tells "off for Safari" from "no Arabic"
  await p.evaluate(()=>{__plan.length=0;__plan.push({results:[{t:'hello',final:true}]})});
  await p.click('#srtest');await p.waitForFunction(()=>document.querySelector('#res').textContent.includes('Test result'),null,{timeout:8000});
  const t2=await p.textContent('#res');
  log('iPhone: English test works',t2.includes('English works')&&t2.includes('english: works')&&!(await p.$('#srtest')));
  await p.evaluate(()=>{srEn='';__plan.length=0;__plan.push({error:'service-not-allowed'})});
  await p.click('#mic');await p.waitForSelector('#srtest');
  await p.evaluate(()=>{__plan.length=0;__plan.push({error:'service-not-allowed',message:'Speech recognition service is not available'})});
  await p.click('#srtest');await p.waitForFunction(()=>document.querySelector('#res').textContent.includes('Test result'),null,{timeout:8000});
  log('iPhone: English test fails too',(await p.textContent('#res')).includes('English does not work either'));
  log('iPhone: WebKit reason in code line',(await p.textContent('#res')).includes('service-not-allowed ('));
  // record and listen back, when the device has no speech service
  log('record-and-listen button shown',!!(await p.$('#nosr #selfrec')));
  await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=window.__gum});
  await p.click('#selfrec');await p.waitForSelector('#selfrec.live');await p.waitForTimeout(700);await p.click('#selfrec');
  await p.waitForSelector('#selfout audio',{timeout:5000});
  log('recording plays back on the device',await p.$eval('#selfout audio',a=>a.src.startsWith('blob:')));
  await p.click('#selfrec');await p.waitForSelector('#selfrec.live');await p.click('#sh-x');await p.waitForTimeout(200);
  log('closing the sheet stops recording',await p.evaluate(()=>!selfRec));
  p=P0;
  console.log('page errors:',errs);await b.close();srv.close();
  if(errs.length)process.exit(1);
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
