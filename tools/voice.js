// Records the narrator's fixed sentences with Microsoft Azure's neural voice Ana (en-US-AnaNeural)
// and lists them in index.html (CLIPS), so the narrator sounds the same on every device.
//
//   node tools/voice.js            list the sentences, record the missing ones, update CLIPS
//   node tools/voice.js --list     only write tools/voice-lines.csv (every sentence, nothing recorded)
//
// Needs Playwright (to collect the sentences from the game itself) and an Azure Speech key:
// AZURE_SPEECH_KEY and AZURE_SPEECH_REGION (default southeastasia). In a Claude cloud session the
// key is added by the network proxy instead, so the key can be any placeholder there; run it with
// NODE_USE_ENV_PROXY=1 so Node's fetch goes through the proxy.
// Run it again after changing any text the narrator reads; only new sentences are recorded, and clips
// no longer used are deleted. A sentence that is not recorded is read by the device's own voice.
const {chromium}=require('playwright');const fs=require('fs');const path=require('path');
const ROOT=path.join(__dirname,'..'),HTML=path.join(ROOT,'index.html'),DIR=path.join(ROOT,'voice','ana');
const REGION=process.env.AZURE_SPEECH_REGION||'southeastasia',KEY=process.env.AZURE_SPEECH_KEY||'proxy-injected';
const VOICE='en-US-AnaNeural';

async function collect(){
  const b=await chromium.launch();const p=await b.newPage({viewport:{width:400,height:800}});
  const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file://'+HTML+'?classic');
  const out=await p.evaluate(async()=>{
    const L=new Map();let SRC='';
    const add=(...parts)=>sayParts(parts).segs.forEach(t=>{if(!L.has(t))L.set(t,SRC)});
    window.say=(...parts)=>add(...parts);
    const deck=(d,src)=>{SRC=src;d.items.forEach(q=>{add(q.q);if(!q.big&&!q.long)q.o.forEach(x=>{x=speakable(x);for(const t of ['Is it '+x+'?','Or '+x+'?'])if(!L.has(t))L.set(t,SRC+' (option)')});
      add('Not this time. The answer is '+(q.big||q.long?'shown in green':q.a)+'.',q.se!=null?q.se:q.e)})};
    window.quiz=(id,custom)=>{if(custom)deck(custom,'Quiz: '+custom.title);else deck(DECKS[id],'Quiz: '+DECKS[id].title)};
    Object.values(DECKS).forEach(d=>deck(d,'Quiz: '+d.title));
    SRC='Quiz';add('Masha Allah, correct!','Masha Allah! Perfect.','Well done. Keep learning.','Good effort. Try again to learn more.');
    for(let m=1;m<=12;m++)for(let n=0;n<=m;n++)add(`You got ${n} out of ${m}`);
    const places=Object.keys(PLACES);
    for(const b of places){SRC='Menu: '+PLACES[b];openPlace(b);closeSheet()}
    for(const b of places){SRC='Menu: '+PLACES[b];add(PLACES[b],'Choose one: '+placeActs(b).map(x=>x[0]).join(', '))} // the room menus
    SRC='Room';for(const b of places)add(PLACES[b]+'. Tap the things in the room to play.');
    SRC='Menu';for(const f of [reciteMenu,memMenu,hifzMenu,duaList]){try{f()}catch(e){}closeSheet()}
    SRC='Hifz quiz';try{SURAHS.forEach(s=>hifzQuiz([s.id],s.n))}catch(e){}
    SRC='Dua quiz';try{duaQuiz()}catch(e){}
    // these quizzes pick questions at random, so every possible one is listed here
    DUAS.forEach(d=>add(`Which dua do we say ${d.when}?`,'It means: '+d.m));
    SRC='Hifz quiz';SURAHS.forEach(s=>s.a.forEach((_,i)=>{add('Which ayah comes next?',`That is ${s.n}, ayah ${i+2}. Keep repeating it with your teacher.`);add('Which word is missing?',`That is ${s.n}, ayah ${i+1}.`)}));
    SRC='Letters';try{letterQuiz()}catch(e){}LETTERS.forEach(([g,n])=>{add(`Tap the letter ${n}.`);add(`${g} is ${n}.`)});
    SRC='Letter match';try{matchGame()}catch(e){}closeSheet();LETTERS.forEach(([g,n])=>add(n));
    for(let n=4;n<=40;n++)add(`Masha Allah, you found them all in ${n} turns!`);
    for(const [f,name] of [[orderGame,'Prayer order'],[wuduGame,'Wudu steps'],[pillarsGame,'Five pillars'],[bathGame,'Bathroom manners'],[visitGame,'Visiting manners']]){
      SRC=name;f();const steps=[...document.querySelectorAll('.step')].sort((a,b)=>a.dataset.i-b.dataset.i);
      steps.forEach((s,i)=>{add('Step '+(i+1)+'. '+s.textContent.trim());if(i)add('Not yet. Think about step '+(i+1)+'.')});
      add('The steps are: '+steps.map(s=>s.textContent.trim()).join('. '));
      steps.forEach(s=>s.click());await new Promise(r=>setTimeout(r,1500));closeSheet();
    }
    SRC='Bathroom';bathIn();closeSheet();bathOut();closeSheet();enterSub('bath');closeSheet();bathVisit=false;
    add('Bathroom','Choose one: '+placeActs('bath').map(x=>x[0]).join(', '));add('The bathroom. Tap the things in the room to play.');
    SRC='Good deeds';choreMenu();closeSheet();
    // the hands-on games: each says its title and how to play when it opens
    [...CHORES.map(c=>c[3]),packBox,elderShop,elderPlants].forEach(f=>{f();closeSheet()});
    add('All clean! Now put each thing away: plates in the rack, the cup on a hook, the bowl in the cupboard and spoons in the drawer.');
    ['Everything is in its place. Your room is tidy!','Your bed is neat. A lovely start to the day!','All clean and put away. Thank you for helping your parents!','The floor is clean and shiny.','The table is ready. Your parents say jazakallahu khayran!',
     'The box is packed and on its way to the family. May Allah accept it!','All the shopping is put away. Your neighbour says jazakallahu khayran!','The plants are green and happy again.'].forEach(t=>add('Masha Allah!',t));
    // sharing picks the number of children, the number each and the thing at random, so every choice is listed
    add('Share with the children','Share them so every child gets the same.','Drag each one to a child, or tap it and then tap a child.');
    for(const k of [3,4])for(const e of [2,3])for(const w of ['crayons','apples','balloons','stickers','books'])add(`You brought ${k*e} ${w}.`);
    [2,3].forEach(e=>add(`Everyone has ${e}. That is fair sharing!`));
    SRC='Sadaqah Market';{const c0=S.coins;S.coins=500;
      market();seedStory();stall();STALL.forEach(it=>payFor(it));waqf();waqfPick(0);jars();closeSheet();S.coins=c0}
    CAUSES.forEach(c=>add(`A new ${c[2]} is ready. Jazakallahu khayran!`));
    ['Tap again to water it.','It is growing. Tap to let it grow tall.','Seven ears! Tap to count the grains.','7 ears, with 100 grains in each. That is 700 grains from one seed!'].forEach(t=>add(t));
    add('Thank you!','Will you eat it now, or give it to someone who is hungry?','Say Bismillah, eat with your right hand and say Alhamdulillah at the end.','Masha Allah!','You gave food to someone who was hungry. Feeding people is a beautiful deed.');
    add('Tap to build it!');WAQF.forEach(w=>add(waqfReady(w[0],w[1]),'It will keep giving every day.'));add('Your sadaqah jariyah kept giving while you slept.');
    JARS.forEach(([,n])=>add(`The ${n.toLowerCase()} jar is full! You can go on ${n.toLowerCase()} now.`));
    [...UMRAH_STEPS,...HAJJ_STEPS].forEach(s=>add(...(typeof s==='function'?s.lines:[s[0]+'.',s[1]])));
    for(let n=1;n<7;n++)add('Round '+n+'.');
    ['umrah','hajj'].forEach(n=>add('Masha Allah!','Your '+n+' is complete. May Allah accept it! One day, in sha Allah, you may go for real.'));
    STORIES.forEach(st=>{st.p.forEach(t=>add(t));deck({title:'Story time: '+st.t,items:[{q:st.q,o:st.o,a:st.a,e:'Kindness makes everyone feel at home.'}]},'Story time')});
    SRC='Good deeds';
    questSheet();closeSheet();QUESTS.forEach(q=>{add('Quest done: '+q.n+'.');add(placeName(q.b).replace(/^t/,'T')+' is in '+zoneName(q.z)+'.');add('Go back to town first, then walk to '+placeName(q.b)+'.')});
    add('All three good deed quests done today. Masha Allah!');
    SRC='Day and night';{const c=clk(),t0=c.t,p0=c.p.slice();c.p=[];
      PRAYERS.forEach(p=>{c.t=p.from;pray();closeSheet();add('Azan! It is time for '+p.n+'. Pray at the Masjid or at home.','Masha Allah! You prayed '+p.n+'.')});
      c.t=600;pray();closeSheet();PRAYERS.forEach(p=>add('The next prayer is '+p.n+'. The azan will remind you.'));c.t=t0;c.p=p0}
    SRC='Home life';meal();closeSheet();bedtime();closeSheet();bedMenu();closeSheet();tiredSheet();closeSheet();bedDzikir();closeSheet();enterSub('bed');closeSheet();
    [...MEAL_STEPS,...DRINK_STEPS].forEach(t=>add(t));add('Bedroom','Choose one: '+placeActs('bed').map(x=>x[0]).join(', '));
    add('Alhamdulillah! You ate and drank with the sunnah.','Alhamdulillah! You had a drink with the sunnah.','Masha Allah! You are ready for bed.','Good morning! You slept well.','A short rest is a sunnah. You have more energy now.','Masha’Allah! You used the bathroom duas.');
    add('Your bedroom.','Tap the things in the room to play.');
    SRC='Dua cards';DUAS.forEach(d=>{duaCard(d,true);closeSheet();duaCard(d,false);closeSheet()});
    SRC='Recitation';SURAHS.forEach(s=>s.a.forEach((_,i)=>{add(`Ayah ${i+1} of ${s.a.length}. Read it out loud, then tap record. Or ask a listener to tick what they heard.`);add(`Ayah ${i+1} of ${s.a.length}. Say it from memory without looking, then tap record.`)}));
    add('Say the dua out loud, then tap record. Or ask a listener to tick what they heard.');
    SRC='Date harvest';for(let n=6;n<=9;n++){add(`Date harvest. Pick the ${n} ripe brown dates. Leave the green ones on the tree to grow.`);add(`Masha Allah, you picked ${n} dates! Sharing food with family and neighbours is a good deed.`)}
    add('That one is still green. Let it ripen.');
    SRC='Dzikir counter';try{dzikirCounter()}catch(e){}closeSheet();add('Take your time. Say it first, then tap.','Step done. Next dhikr!');
    SRC='Market';try{market()}catch(e){}closeSheet();add('A new well was built. Jazakallahu khayran!');
    SRC='Wardrobe';Object.values(OWN).forEach(([,list])=>(list||[]).forEach(it=>it&&it.n&&it.cost&&add(it.n+' unlocked!')));
    SRC='Levels';LEVELS.forEach((l,i)=>add('Masha Allah! You reached level '+(i+1)+': '+l+'.'));
    SRC='Town';Object.keys(ZONES).forEach(z=>add('Welcome to '+zoneName(z)+'!'));
    SRC='Settings';add('The narrator is on. I will read the questions to you.');add('Hello! This is how I will read the questions to you.');
    add('Madinati is on your home screen.');add('Characters have no face.');add('Faces updated. See them in the Wardrobe.');
    return [...L].map(([t,s])=>({t,s,id:clipId(t)}));
  });
  await b.close();
  if(errs.length)console.log('page errors while collecting:',errs);
  return out;
}
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
async function tts(text){
  const body=`<speak version='1.0' xml:lang='en-US'><voice name='${VOICE}'>${esc(text)}</voice></speak>`;
  const r=await fetch(`https://${REGION}.tts.speech.microsoft.com/cognitiveservices/v1`,{method:'POST',body,
    headers:{'Ocp-Apim-Subscription-Key':KEY,'Content-Type':'application/ssml+xml','X-Microsoft-OutputFormat':'audio-24khz-48kbitrate-mono-mp3','User-Agent':'madinati-voice'}});
  return {status:r.status,retry:+r.headers.get('retry-after')||0,buf:Buffer.from(await r.arrayBuffer())};
}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
  const lines=await collect();
  const csv=['id,where,sentence,characters',...lines.map(x=>[x.id,x.s,x.t,x.t.length].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(','))].join('\n');
  fs.writeFileSync(path.join(__dirname,'voice-lines.csv'),'\ufeff'+csv+'\n');
  console.log('sentences',lines.length,'characters',lines.reduce((n,x)=>n+x.t.length,0));
  if(process.argv.includes('--list'))return;
  fs.mkdirSync(DIR,{recursive:true});
  const want=new Set(lines.map(x=>x.id));
  const todo=lines.filter(x=>!fs.existsSync(path.join(DIR,x.id+'.mp3')));
  console.log('to record',todo.length);
  let done=0,fails=0;
  for(const x of todo){
    for(let tries=0;;tries++){
      let r;try{r=await tts(x.t)}catch(e){r={status:0,retry:0}}
      if(r.status===200&&r.buf.length>500){fs.writeFileSync(path.join(DIR,x.id+'.mp3'),r.buf);done++;break}
      if((r.status===429||r.status>=500||r.status===0)&&tries<8){await sleep((r.retry||2**tries)*1000);continue}
      console.log('failed',r.status,x.t);fails++;break;
    }
    if(done%50===0&&done)console.log('recorded',done,'of',todo.length);
  }
  // delete clips no longer used, then write the list into index.html
  for(const f of fs.readdirSync(DIR))if(f.endsWith('.mp3')&&!want.has(f.slice(0,-4)))fs.unlinkSync(path.join(DIR,f));
  const have=lines.filter(x=>fs.existsSync(path.join(DIR,x.id+'.mp3'))).map(x=>x.id).sort();
  const html=fs.readFileSync(HTML,'utf8').replace(/\/\*CLIPS\*\/'[^']*'\/\*\/CLIPS\*\//,`/*CLIPS*/'${have.join(' ')}'/*/CLIPS*/`);
  fs.writeFileSync(HTML,html);
  const size=fs.readdirSync(DIR).reduce((n,f)=>n+fs.statSync(path.join(DIR,f)).size,0);
  console.log('recorded now',done,'failed',fails,'clips in the game',have.length,'size MB',(size/1e6).toFixed(1));
})();
