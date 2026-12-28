// Narrator voice check: node tests/voice.js /absolute/path/to/index.html (needs playwright).
// Gives the page a made-up list of device voices and checks the ranking (a girl's natural voice first,
// joke voices and other languages left out), the voice buttons, the parent's choice, and the fallback
// to a voice on the device when an online voice fails without the internet.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:800}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.addInitScript(()=>{
    const V=[['Bubbles','en-US',1],['Daniel','en-GB',1],['Samantha','en-US',1],['Microsoft Ana Online (Natural) - English (United States)','en-US',0],
      ['Google UK English Female','en-GB',0],['Google UK English Male','en-GB',0],['Microsoft Maisie Online (Natural) - English (United Kingdom)','en-GB',0],['Grandpa','en-US',1],['Amélie','fr-CA',1]]
      .map(([name,lang,l])=>({name,lang,localService:!!l,voiceURI:name,default:false}));
    window.__spoken=[];window.SpeechSynthesisUtterance=class{constructor(t){this.text=t}};
    speechSynthesis.getVoices=()=>V;
    speechSynthesis.speak=u=>{__spoken.push({t:u.text,v:u.voice&&u.voice.name,p:u.pitch});if(u.voice&&!u.voice.localService&&window.__offline)setTimeout(()=>u.onerror&&u.onerror({error:'network'}),10)};
  });
  await p.goto('file://'+process.argv[2]);
  await p.evaluate(()=>CLIPS.clear()); // device voices only here; tests/pwa.js checks the recorded clips
  console.log('ranked',await p.evaluate(()=>VOICES.map(v=>v.name.slice(0,22)).join(' | ')));
  await p.click('#set');await p.click('[data-snd="all"]');
  console.log('voice buttons',await p.$$eval('[data-voice]',a=>a.map(x=>x.textContent).join(' | ')));
  console.log('spoke with',await p.evaluate(()=>JSON.stringify(__spoken.at(-1))));
  await p.click('[data-voice="Samantha"]');
  console.log('chosen',await p.evaluate(()=>S.voice+' -> '+JSON.stringify(__spoken.at(-1))));
  await p.reload();await p.evaluate(()=>CLIPS.clear());console.log('kept after reload',await p.evaluate(()=>VOICE.name));
  await p.click('#set');await p.click('[data-voice=""]');await p.evaluate(()=>{window.__offline=true;say('Offline test')});await p.waitForTimeout(100);
  console.log('offline fallback',await p.evaluate(()=>JSON.stringify(__spoken.slice(-2).map(x=>x.v))));
  console.log('page errors:',errs);await b.close();if(errs.length)process.exit(1);
})();
