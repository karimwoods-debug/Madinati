// Smoke test: node tests/smoke.js /absolute/path/to/index.html (needs playwright). Set SHOTS=dir for screenshots.
const {chromium}=require('playwright');
(async()=>{
  const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:400,height:800}});const p=await ctx.newPage();
  const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
  await p.goto('file://'+process.argv[2]);
  const log=(k,v)=>console.log(k.padEnd(34),v);
  // the level-up card shows after a sheet closes; close it before the next tap, and count it
  let levelUps=0;const click=async(s,o)=>{if(await p.$('#lvl:not([hidden])')){levelUps++;await p.click('#lvl-ok')}return p.click(s,o)};
  // the map and the rooms are drawn with Phaser; buttons over the canvas (.hits) make them usable without it
  const inRoom=()=>p.evaluate(()=>room);
  const toTown=async()=>{if(await p.$('#rm-out')){await click('#rm-out');await p.waitForSelector('.hits .bld',{timeout:15000})}};
  // the long run would tire the avatar out, so it rests before each place (the meters are checked on their own below)
  const rest=()=>p.evaluate(()=>{needSet({e:100,f:100,d:100,b:0});const c=clk();if(c.t>900){c.t=480;c.p=[];c.az='';save();renderClock()}});
  const enter=async b=>{await rest();if(await inRoom()===b)return;await toTown();await click(`.bld[data-b="${b}"]`);await p.waitForSelector('#rm-menu',{timeout:15000});await p.waitForSelector('.hits .prop')};
  const visit=async b=>{await enter(b);await click('#rm-menu');await p.waitForSelector('#ov:not([hidden]) .act')};
  await p.waitForSelector('.hits .bld',{timeout:15000});
  log('Phaser world is on',await p.evaluate(()=>WORLD.on&&!!document.querySelector('.stage canvas')));
  log('reward dots on the map',await p.$$eval('.hits .bld[aria-label$="Reward waiting"]',a=>a.length));
  log('overlay hidden at load',await p.$eval('#ov',e=>getComputedStyle(e).display==='none'));
  // open masjid
  await visit('masjid');
  log('masjid menu items',await p.$$eval('.act',a=>a.length));
  // dzikir check quiz: answer all
  await click('.act:nth-child(4)');
  for(let i=0;i<5;i++){await p.waitForSelector('.ch');const q=await p.$eval('.q',e=>e.textContent);await click('.ch');await click('#nx');}
  log('quiz finished',(await p.textContent('#sh-b')).includes('/'));
  log('result stars',await p.$eval('.stars',e=>e.getAttribute('aria-label')));
  await click('#sh-x');
  log('closed',await p.$eval('#ov',e=>getComputedStyle(e).display==='none'));
  log('every place has a dot or a tick',await (async()=>{await toTown();return (await p.$$eval('.hits .bld[aria-label$="Reward waiting"],.hits .bld[aria-label$="Done today"]',a=>a.length))===4})());
  // the back button closes the sheet instead of leaving the game
  await visit('library');await p.evaluate(()=>history.back());
  await p.waitForSelector('#ov',{state:'hidden'});log('back button closes the sheet',p.url().startsWith('file:')&&await inRoom()==='library');
  await p.evaluate(()=>history.back());await p.waitForSelector('.hits .bld',{timeout:15000});
  log('back button leaves the room',p.url().startsWith('file:')&&await inRoom()===null);
  // inside a room: activities are things to tap, toys react, the floor can be walked on
  await enter('masjid');
  log('masjid room activities',await p.$$eval('.hits .prop',a=>a.map(x=>x.dataset.a).join(',')));
  await click('.prop[data-a="4"]');await p.waitForSelector('#sh-b .q');log('masjid prayer lamp, no prayer due yet',await p.textContent('#sh-b .q'));await click('#sh-x');
  const toys=await p.evaluate(()=>ROOMS.masjid.props.filter(q=>q.toy).length);log('masjid room toys',toys);
  await p.evaluate(()=>{const s=WORLD.props.lamp;s.emit('pointerdown')});await p.waitForTimeout(300);
  const box=await p.$eval('.stage canvas',e=>{const r=e.getBoundingClientRect();return {x:r.left,y:r.top,w:r.width,h:r.height}});
  const me0=await p.evaluate(()=>WORLD.me.x);await p.mouse.click(box.x+box.w*.8,box.y+box.h*.9);await p.waitForTimeout(1500);
  log('tap the floor to walk',await p.evaluate(()=>Math.round(WORLD.me.x))>me0+40);
  await click('.prop[data-a="2"]');await p.waitForSelector('#ov:not([hidden]) #tap',{timeout:15000});
  log('tasbih in the room opens dzikir',true);await click('#sh-x');
  await p.keyboard.press('Escape');await p.waitForSelector('.hits .bld',{timeout:15000});log('Escape leaves the room',await inRoom()===null);
  log('menu icons and badges',await (async()=>{await visit('masjid');const r=await p.$$eval('.act',a=>a.map(x=>!!x.querySelector('.ico svg')+'/'+!!x.querySelector('.pay')).join(' '));await click('#sh-x');return r})());
  // dzikir counter: tap through first step quickly with delays
  await visit('masjid');await click('.act:nth-child(3)');
  await p.waitForSelector('#tap');await click('#tap');await p.waitForTimeout(400);await click('#tap');
  log('dzikir count after 2 taps',await p.textContent('#tap'));
  await click('#sh-x');
  // madrasa -> recite -> mic unsupported falls back
  await visit('madrasa');
  log('madrasa menu items',await p.$$eval('.act',a=>a.length));
  await click('.act:nth-child(1)');await p.waitForSelector('.act');await click('.act:nth-child(2)');
  await p.waitForSelector('#mic');await click('#mic');await p.waitForTimeout(600);
  log('mic fallback message',(await p.textContent('#res')).slice(0,60));
  for(const c of await p.$$('[data-ck]'))await c.click();
  log('listener confirm enabled',await p.$eval('#ok',e=>!e.disabled));
  await click('#sh-x');
  // memory check
  await visit('madrasa');await click('.act:nth-child(2)');await p.waitForSelector('.act');await click('.act:nth-child(2)');
  await p.waitForSelector('#rev');await click('#rev');await click('#lk');
  log('memory next enabled',await p.$eval('#ok',e=>!e.disabled));
  await click('#sh-x');
  // hifz quiz
  await visit('madrasa');await click('.act:nth-child(3)');await p.waitForSelector('.act');await click('.act:nth-child(1)');
  await p.waitForSelector('.ch');log('hifz question',(await p.textContent('.q')));
  await click('#sh-x');
  // riverside quarter: walk through the gate
  await toTown();await click('.bld[data-b="gate"]');await p.waitForSelector('.bld[data-b="home"]',{timeout:15000});
  log('riverside places',await p.$$eval('.bld',a=>a.map(x=>x.dataset.b).join(',')));
  // home: dua of the day, practise with the listener checkboxes
  await visit('home');await click('.act:nth-child(1)');
  await p.waitForSelector('#pr');log('dua of the day',(await p.textContent('.q')));await click('#pr');
  await p.waitForSelector('[data-ck]');for(const c of await p.$$('[data-ck]'))await c.click();await click('#ok');
  log('dua practised',(await p.textContent('#sh-b')).includes('practised'));await click('#sh-x');
  // which dua quiz
  await visit('home');await click('.act:nth-child(2)');
  for(let i=0;i<5;i++){await p.waitForSelector('.ch');await click('.ch');await click('#nx');}
  log('dua quiz finished',(await p.textContent('#sh-b')).includes('/'));await click('#sh-x');
  // the bathroom off My Home: the dua at the door going in and coming out, and the manners game
  await visit('home');await click('.act:nth-child(4)');await p.waitForSelector('#go');
  log('bathroom door dua',(await p.textContent('.q')).trim());
  await click('#go');await p.waitForFunction(()=>room==='bath',null,{timeout:8000});await p.waitForSelector('.prop[data-a="0"]');
  log('inside the bathroom',await p.evaluate(()=>room+' / '+document.querySelector('#rm-out').textContent));
  await click('.prop[data-a="0"]');await p.waitForSelector('.step',{timeout:8000});
  {const m=await p.$$eval('.step',a=>a.length);for(let i=0;i<m;i++)await click(`.step[data-i="${i}"]`)}
  log('bathroom manners done',(await p.textContent('#fb')).includes('clean'));await click('#home');
  await click('.prop[data-a="exit"]');await p.waitForSelector('#go',{timeout:8000});log('coming out dua',(await p.textContent('.q')).trim());
  await click('#go');await p.waitForFunction(()=>room==='home',null,{timeout:8000});
  log('back in the living room, door reward paid',await p.evaluate(()=>paid('bath:door')&&LAYERS.join(',')));
  await click('#rm-out');await p.waitForFunction(()=>!room,null,{timeout:8000}).catch(()=>{});
  // home life: the meters, a meal, the bedroom, sleeping and the tired prompt
  await enter('home');await p.evaluate(()=>needSet({e:30,f:10,d:10,b:0}));
  log('meters show low food',await p.$$eval('#needs .need.low',a=>a.map(x=>x.dataset.need).join(',')));
  await click('.prop[data-a="5"]');await p.waitForSelector('[data-f]');await click('[data-f="rice"]');await click('[data-d="milk"]');await click('#eat');
  for(let i=0;i<5;i++){await p.waitForSelector('#nx');await click('#nx')}await p.waitForSelector('#da');
  log('meal fills food and drink',await p.evaluate(()=>S.need.f===100&&S.need.d===100&&S.need.b>0));await click('#sh-x');
  await click('.prop[data-a="4"]');await p.waitForFunction(()=>room==='bed',null,{timeout:8000});await p.waitForSelector('.prop[data-a="1"]');
  await click('.prop[data-a="1"]');await p.waitForSelector('#sh-b [data-b]');for(const c of await p.$$('#sh-b [data-b]'))await c.click();
  await p.waitForSelector('#zz');log('bedtime sunnah ticked',(await p.textContent('#fb')).includes('ready for bed'));
  await click('#zz');await p.waitForFunction(()=>!document.querySelector('#night'),null,{timeout:10000});await p.waitForSelector('#pr',{timeout:5000});
  log('slept: energy full, waking dua shown',await p.evaluate(()=>S.need.e)+' / '+(await p.textContent('#sh-t')));await click('#sh-x');
  await click('.prop[data-a="2"]');await p.waitForSelector('#tap');log('dhikr before sleeping',(await p.textContent('#sh-t')));await click('#sh-x');
  await click('.prop[data-a="exit"]');await p.waitForFunction(()=>room==='home',null,{timeout:8000});
  await toTown();await p.evaluate(()=>needSet({e:0}));
  await click('.bld[data-b="wudu"]');await p.waitForSelector('.hits .prop',{timeout:15000});await click('.prop[data-a="0"]');
  await p.waitForSelector('#nap',{timeout:8000});log('empty energy asks for a rest',(await p.textContent('#sh-t')));
  await click('#nap');await p.waitForFunction(()=>!document.querySelector('#night'),null,{timeout:8000});log('nap gives energy',await p.evaluate(()=>S.need.e));
  await rest();
  // day and night: the game clock, the azan card, praying, and the night look
  await toTown();await p.evaluate(()=>{const c=clk();c.t=740;c.p=[];c.az='';save();track('test')});
  await p.waitForSelector('#azan',{timeout:5000});log('azan card',(await p.textContent('#azan b')));
  await click('#azan');await p.waitForSelector('#did');await click('#did');await p.waitForSelector('#home');
  log('prayed Dhuhr, reward paid',await p.evaluate(()=>clk().p.includes('dhuhr')&&paid('pray:dhuhr')));await click('#home');
  log('azan card gone after praying',!await p.$('#azan'));
  await p.evaluate(()=>{clk().t=1190;save();track('test')});await p.waitForFunction(()=>WORLD.built&&WORLD.built.includes('night'),null,{timeout:10000});
  log('night falls on the town',await p.textContent('#clock b'));await p.waitForSelector('.hits .bld',{timeout:15000});
  await enter('home');await click('.prop[data-a="4"]');await p.waitForFunction(()=>room==='bed',null,{timeout:8000});await p.waitForSelector('.prop[data-a="4"]');
  await p.evaluate(()=>{const c=clk();c.t=1250;c.p=[];c.az='';save()});
  await click('.prop[data-a="4"]');await p.waitForSelector('#did');log('pray at home (bedroom mat)',await p.textContent('#sh-t'));await click('#sh-x');
  await click('.prop[data-a="exit"]');await p.waitForFunction(()=>room==='home',null,{timeout:8000});
  await p.evaluate(()=>{const c=clk();c.t=480;c.p=[];c.az='';save();renderTown()});await p.waitForSelector('.hits .prop',{timeout:15000});
  // good deeds: Hillside, its three places, home chores and the daily quests
  await p.evaluate(()=>{S.quest={d:today(),ids:['q-toys','q-pack','q-shop'],done:[]};save();renderQuests()});
  log('quests button',await p.textContent('#qbtn'));
  await toTown();await rest();await click('[data-z="hill"]');await p.waitForFunction(()=>zone==='hill',null,{timeout:20000});await p.waitForSelector('.hits .bld[data-b="elder"]',{timeout:15000});
  log('Hillside places',await p.$$eval('.hits .bld',a=>a.map(x=>x.dataset.b).join(',')));
  // the hands-on games: put every thing in its place by tapping it and then a place (trying each place in turn), or rub and water spots by tapping them
  const placeAll=async(only=()=>true)=>{const nz=await p.$$eval('#sh-b .pz',a=>a.length);
    for(const [i,l] of await p.$$eval('#sh-b .pi',a=>a.map(x=>[x.dataset.i,x.getAttribute('aria-label')]))){if(!only(l))continue;
      for(let z=0;z<nz&&!await p.$(`#sh-b .pi[data-i="${i}"].done`);z++){await p.click(`#sh-b .pi[data-i="${i}"]`);await p.click(`#sh-b .pz[data-z="${z}"]`)}}
    await p.waitForSelector('#again',{timeout:5000})};
  const rubAll=async sel=>{for(const t of await p.$$(sel))for(let k=0;k<3;k++)await t.click();await p.waitForSelector('#again',{timeout:5000})};
  await enter('elder');await click('.prop[data-a="0"]');await p.waitForSelector('.pi');
  log('shopping places',await p.$$eval('.pz',a=>a.map(x=>x.getAttribute('aria-label')).join(', ')));
  await p.click('.pi[aria-label="Milk"]');await p.click('.pz[aria-label="Fruit bowl"]');log('milk in the fruit bowl refused',await p.textContent('#fb'));
  await placeAll();log('put the shopping away, quest done',await p.evaluate(()=>paid('elder:shop')&&S.quest.done.includes('q-shop')));await click('#home');
  await click('.prop[data-a="1"]');await p.waitForSelector('.ps');await click('.ps[aria-label="Happy plant"]');log('happy plant refused',await p.textContent('#fb'));
  await rubAll('.ps[aria-label="Thirsty plant"]');log('watered the plants',await p.evaluate(()=>paid('elder:plants')));await click('#home');
  await enter('pantry');await click('.prop[data-a="0"]');await p.waitForSelector('.tlist');
  const list=await p.textContent('.tlist');await placeAll(l=>list.includes(l));log('food box packed',await p.evaluate(()=>paid('pantry:pack')&&S.quest.done.includes('q-pack')));await click('#home');
  await enter('orphan');await click('.prop[data-a="0"]');await p.waitForSelector('.story');for(let i=0;i<3;i++)await click('#nx');
  await p.waitForSelector('#sh-b .ch');log('story time question',await p.textContent('#sh-b .q'));await click('#sh-x');
  await toTown();await rest();await click('[data-z="river"]');await p.waitForFunction(()=>zone==='river',null,{timeout:20000});await p.waitForSelector('.hits .bld[data-b="home"]',{timeout:15000});
  await enter('home');await click('.prop[data-a="6"]');await p.waitForSelector('#sh-b .act');log('chores',await p.$$eval('#sh-b .act b',a=>a.length));
  await click('#sh-b .act:nth-of-type(2)');await p.waitForSelector('.pi');
  { // drag a book onto the bookshelf, the way a finger would
    const a=await (await p.$('.pi[aria-label="Book"]')).boundingBox(),t=await (await p.$('.pz[aria-label="Bookshelf"]')).boundingBox();
    await p.mouse.move(a.x+a.width/2,a.y+a.height/2);await p.mouse.down();await p.mouse.move(a.x+30,a.y+30,{steps:4});await p.mouse.move(t.x+t.width/2,t.y+t.height/2,{steps:8});await p.mouse.up();
    log('dragged a book onto the shelf',await p.$eval('.pi.done',e=>e.getAttribute('aria-label')));}
  await placeAll();
  await p.waitForFunction(()=>paid('quests'),null,{timeout:6000});log('all three quests: bonus paid',await p.evaluate(()=>S.quest.done.length));await click('#home');
  // the Sadaqah Market: give to a cause, pay the exact price at the stall, build waqf land, save in a jar and go on hajj
  await toTown();await rest();await click('[data-z="old"]');await p.waitForFunction(()=>zone==='old',null,{timeout:20000});await p.waitForSelector('.hits .bld[data-b="market"]',{timeout:15000});
  await p.evaluate(()=>{S.coins=600;S.has=0;save();renderTop()});await enter('market');
  log('market activities',await p.$$eval('.hits .prop[data-a]:not([data-a="exit"])',a=>a.length));
  await click('.prop[data-a="0"]');await p.waitForSelector('.purse .pc');await click('.pc[data-v="5"]');await click('.cz[data-t="1"]');
  log('gave sadaqah: good deeds and stars',await p.evaluate(()=>[S.has,paid('give')].join(' ')));
  await click('#seed');for(let i=0;i<4;i++)await click('#sd');log('one seed, seven ears',await p.textContent('#st'));await click('#sh-x');
  await click('.prop[data-a="1"]');await p.waitForSelector('[data-s]');await click('[data-s="0"]');await p.waitForSelector('.tray');
  await click('.pc[data-v="5"]');await click('.tray');log('paying too much',await p.textContent('#fb'));await click('.tcn[data-r="0"]');
  await click('.pc[data-v="2"]');await click('.tray');await p.waitForSelector('#eat',{timeout:5000});await click('#eat');log('bought water and drank it',await p.evaluate(()=>paid('stall')));await click('#home');
  await click('.prop[data-a="2"]');await p.waitForSelector('[data-w]');await click('[data-w="0"]');await click('[data-k="1"]');for(let i=0;i<4;i++)await click('#bd');
  log('built a waqf well',await p.evaluate(()=>waqfOf()[0]+' '+paid('waqf')));await click('#home');await click('#sh-x');
  log('jariyah gives each new day',await p.evaluate(()=>{const h=S.has;jariyah();return S.has-h}));
  await click('.prop[data-a="3"]');await p.waitForSelector('.purse .pc');for(let i=0;i<25;i++){await click('.pc[data-v="10"]');await click('.cz[data-t="1"]')}
  log('hajj jar full',await p.textContent('#fb'));await click('#go-hajj');
  for(let step=0;step<45&&!await p.$("#sh-b .big");step++){
    if(await p.$('#sh-b #nx'))await click('#sh-b #nx');
    else if(await p.$('#sh-b #one'))await click('#sh-b #one');
    else if(await p.$('#sh-b .pi:not(.done)')){const k=await p.$$eval('#sh-b .pi:not(.done)',a=>a.find(x=>x.getAttribute('aria-label')==='Pebble').dataset.i);await click(`#sh-b .pi[data-i="${k}"]`);await click('#sh-b .pz[data-z="0"]')}
    await p.waitForTimeout(900);}
  log('hajj journey complete',await p.evaluate(()=>paid('hajj')&&jarOf().hajj===0));await click('#home');
  await toTown();await rest();await click('[data-z="river"]');await p.waitForFunction(()=>zone==='river',null,{timeout:20000});await p.waitForSelector('.hits .bld[data-b="wudu"]',{timeout:15000});
  // wudu order game: tap the steps in their true order
  await visit('wudu');await click('.act:nth-child(1)');
  await p.waitForSelector('.step');const n=await p.$$eval('.step',a=>a.length);
  for(let i=0;i<n;i++)await click(`.step[data-i="${i}"]`);
  log('coins fly to the counter',await p.$$eval('.fx',a=>a.length>0));
  log('wudu steps done',(await p.textContent('#fb')).includes('complete'));
  log('wudu stars',await p.$eval('.stars',e=>e.getAttribute('aria-label')));await click('#home');
  // pillars order game
  await visit('pillars');await click('.act:nth-child(1)');
  await p.waitForSelector('.step');for(let i=0;i<5;i++)await click(`.step[data-i="${i}"]`);
  log('pillars done',(await p.textContent('#fb')).includes('Masha'));await click('#home');
  // letter match: peek at every card, then click matching pairs
  await visit('park');await click('.act:nth-child(1)');
  await p.waitForSelector('.mc');
  const L={};for(let i=0;i<12;i+=2){await click(`.mc[data-i="${i}"]`);await click(`.mc[data-i="${i+1}"]`);
    L[i]=await p.$eval(`.mc[data-i="${i}"]`,e=>e.textContent);L[i+1]=await p.$eval(`.mc[data-i="${i+1}"]`,e=>e.textContent);await p.waitForTimeout(1000);}
  const names=await p.evaluate(()=>Object.fromEntries(LETTERS));
  const left=[...Array(12).keys()].filter(i=>!(names[L[i]]&&false));
  for(const i of left){if(!names[L[i]])continue;const j=left.find(k=>L[k]===names[L[i]]);
    if(await p.$eval(`.mc[data-i="${i}"]`,e=>e.disabled))continue;await click(`.mc[data-i="${i}"]`);await click(`.mc[data-i="${j}"]`);await p.waitForTimeout(50);}
  log('letter match done',(await p.textContent('#fb')).includes('found them all'));await click('#home');
  // kind or not quiz
  await visit('park');await click('.act:nth-child(2)');
  await p.waitForSelector('.ch');log('kind question',(await p.textContent('.q')));await click('#sh-x');
  // date harvest: a green date is refused, then pick every ripe one
  await visit('orchard');await click('.act:nth-child(1)');
  await p.waitForSelector('.dt');
  const green=await p.$('.dt[aria-label="Green date"]');if(green)await green.click();
  log('green date refused',await p.$eval('#got',e=>e.textContent)==='0');
  while(await p.$('.dt[aria-label="Ripe date"]:not(.fall)')){await click('.dt[aria-label="Ripe date"]:not(.fall)');}
  await p.waitForSelector('#fb .fb');log('harvest done',(await p.textContent('#fb')).includes('picked'));await click('#home');
  // sums
  await visit('orchard');await click('.act:nth-child(2)');
  for(let i=0;i<5;i++){await p.waitForSelector('.ch');await click('.ch');await click('#nx');}
  log('sums finished',(await p.textContent('#sh-b')).includes('/'));await click('#sh-x');
  await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-river.png'});
  // simple graphics, then back to the old town with the district buttons
  await click('#set');await p.waitForSelector('#setb');
  log('settings menu',await p.$$eval('#setb h3',a=>a.map(x=>x.textContent).join(', ')));
  await click('[data-gfx="simple"]');log('simple graphics',await p.$eval('[data-gfx="simple"]',e=>e.getAttribute('aria-pressed')));
  await click('#sh-x');await toTown();await p.waitForFunction(()=>WORLD.built&&!WORLD.pending&&!room,null,{timeout:15000});
  await p.waitForTimeout(3000);
  log('simple town rests when still',await p.evaluate(()=>!WORLD.game.loop.running));
  await click('.hits .bld[data-b="park"]');await p.waitForTimeout(150);
  log('wakes on a tap',await p.evaluate(()=>WORLD.game.loop.running));
  await p.waitForFunction(()=>room==='park'&&WORLD.built.startsWith('room:'),null,{timeout:15000});
  await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-river-simple.png'});
  await click('#set');await p.waitForSelector('#setb');await click('[data-gfx="detailed"]');await click('#sh-x');
  await toTown();await click('[data-z="old"]');await p.waitForSelector('.bld[data-b="masjid"]',{timeout:15000});log('back in old town',true);
  // wardrobe try-on
  await click('[data-tab="wardrobe"]');await click('[data-w="carry"]');
  await click('[data-k="hand"][data-v="lantern"]');
  log('trying-on bar',(await p.textContent('.tryrow')).replace(/\s+/g,' ').slice(0,70));
  log('coins unchanged',await p.textContent('#coins'));
  await click('[data-rm="hand"]');log('try-on removed',await p.$$eval('.tryrow',a=>a.length)===0);
  await click('[data-w="head"]');await click('[data-k="gender"]').catch(()=>{});
  await click('[data-w="body"]');await click('[data-k="gender"][data-v="boy"]');await click('[data-w="head"]');
  await click('[data-k="hat"][data-v="ghutra"]');log('boy ghutra try-on',await p.$$eval('.tryrow',a=>a.length)===1);
  const before=+await p.textContent('#coins');
  await click('[data-tab="deeds"]');await click('[data-d="fajr"]');await p.waitForTimeout(1600);log('deed adds 3 coins',+await p.textContent('#coins')-before);
  await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-deeds.png'});
  await click('[data-tab="town"]');await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-town.png'});
  // parent view
  await click('[data-tab="parents"]');await p.waitForSelector('.stats');
  log('parent stats',await p.$$eval('.stat',a=>a.map(x=>x.textContent.replace(/\s+/g,' ').trim()).join(' | ')));
  log('today activities',(await p.textContent('.day')).replace(/\s+/g,' ').slice(0,120));
  log('fajr ticked today',await p.$eval('.tbl tbody tr td:nth-last-child(2)',e=>e.textContent));
  log('quiz rows',await p.$$eval('.card:nth-of-type(5) tbody tr',a=>a.length));
  await p.emulateMedia({media:'print'});await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-parents-print.png',fullPage:true});await p.emulateMedia({media:'screen'});
  await p.screenshot({path:(process.env.SHOTS||'.')+'/shot-parents.png',fullPage:true});
  // sound: off by default, then effects and narrator
  await click('[data-tab="town"]');
  log('no settings cards on the town page',!(await p.$('#view [data-snd]')));
  await click('#set');await p.waitForSelector('#setb');
  log('sound off by default',await p.$eval('[data-snd="off"]',e=>e.getAttribute('aria-pressed')));
  await click('[data-snd="all"]');await click('#sh-x');
  await p.evaluate(()=>{const f=say;window.__how=[];window.say=(...a)=>{say.how='';f(...a);if(say.how)__how.push([say.rec?'clips':'device',say.last])}});
  log('narrator available',await p.evaluate(()=>'speechSynthesis' in window));
  await visit('library');await click('.act:nth-child(1)');await p.waitForSelector('.ch');
  const q=await p.textContent('.q');log('narrator read the question',(await p.evaluate(()=>say.last||'')).startsWith(q.slice(0,20)));
  log('read aloud button',!!(await p.$('#ra')));
  await click('#sh-x');
  await toTown();await click('[data-z="river"]');await p.waitForSelector('.bld[data-b="home"]',{timeout:15000});
  await visit('home');await click('.act:nth-child(1)');await p.waitForSelector('#pr');
  const spoken=await p.evaluate(()=>say.last||'');
  const tr=await p.textContent('.translit');
  log('dua narration has no Arabic',!/[\u0600-\u06FF]/.test(spoken));
  log('dua narration skips transliteration',!spoken.includes(tr.trim()));
  await click('#pr');await p.waitForSelector('#mic');
  log('recite narration has no Arabic',!/[\u0600-\u06FF]/.test(await p.evaluate(()=>say.last||'')));
  await click('#sh-x');
  await visit('home');await click('.act:nth-child(2)');await p.waitForSelector('.ch');await click('.ch');
  log('dua quiz narration skips transliteration',await p.evaluate(()=>!DUAS.some(d=>(say.last||'').includes(d.t))));
  await click('#sh-x');
  await click('#set');await click('[data-snd="off"]');await click('#sh-x');
  log('narrator lines from recordings',await p.evaluate(()=>{const n=__how.filter(x=>x[0]==='clips').length;return n+' of '+__how.length}));
  log('lines read by the device voice',await p.evaluate(()=>[...new Set(__how.filter(x=>x[0]!=='clips').map(x=>x[1].slice(0,50)))].join(' | ')||'none'));
  log('level-up cards seen',levelUps+' (stars now '+await p.textContent('#stars')+')');
  console.log('page errors:',errs);
  await b.close();
})().catch(e=>{console.error('FAIL',e.message);process.exit(1)});
