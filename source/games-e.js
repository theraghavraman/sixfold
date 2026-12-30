// More emotion and coordination games, so those two skills have as much to play as the others.
{
const {G,R,pick,shuffle}=Engine,{OBJ,at,T,INK,face}=Art,{range,clamp,ttl,move,btn}=Engine.lib,{POS,NEG}=Engine.feel;
const SKIN=['#ffd05c','#ffb38a','#c98b5e','#9ed8c8'],MOOD=['smile','sad','cross','wow'];
// break a sentence into lines of at most n letters, and draw them centred on x, y
const wrap=(t,n)=>{const o=[''];for(const w of t.split(' ')){const l=o.length-1;if(o[l]&&(o[l]+' '+w).length>n)o.push(w);else o[l]+=(o[l]?' ':'')+w}return o};
const lines=(x,y,t,n,z,f,w=600)=>{const l=wrap(t,n);return l.map((s,i)=>T(x,y+z*.36+(i-(l.length-1)/2)*z*1.25,s,z,f,w)).join('')};
// keys that act for as long as they are held: {arrowleft:'l'} gives an object with l true or false
const hold=(c,map)=>{const k={},h=e=>{const q=map[e.key.toLowerCase()];if(q)k[q]=e.type==='keydown'};document.addEventListener('keydown',h);document.addEventListener('keyup',h);
 c.off=()=>{document.removeEventListener('keydown',h);document.removeEventListener('keyup',h)};c.keys(Object.fromEntries(Object.keys(map).map(a=>[a,()=>{}])));return k};
const LR={arrowleft:'l',arrowright:'r',a:'l',d:'r'},ALL={...LR,arrowup:'u',arrowdown:'d',w:'u',s:'d'};
// drag from anywhere: on(dx, dy, where the finger first went down)
const pull=(c,on)=>{let p0=null,from=null;c.drag((e,t)=>{const p=c.pt(e);if(t==='pointerdown'){p0=from=p;e.preventDefault()}else if(t==='pointermove'&&p0){on(p.x-p0.x,p.y-p0.y,from);p0=p}else if(t!=='pointermove')p0=null})};

// a tall phone shows about 170 more above and below the 440 board, so things come and go beyond that
const TOP=-190,LOW=640;
// ---- emotion
const FEEL={smile:'happy cheerful joyful pleased delighted merry',sad:'sad tearful gloomy glum sorrowful heartbroken',cross:'angry annoyed furious irritated fuming enraged',wow:'surprised amazed shocked startled astonished stunned'};for(const m in FEEL)FEEL[m]=(window.Lang.words?.[m]||FEEL[m]).split(' ');
G.push({id:'mood',name:'Face Value',skill:'emotion',secs:45,spark:true,blurb:'Does the word fit the feeling on the face?',
 how:['A feeling word appears above a face.','Does the word fit the face? Yes or no.','More feelings and rarer words join in as you go.'],
 run(c){c.base=55;let truth=false,open=false,was='';c.draw('<g id="cd"></g>');const cd=c.el.querySelector('#cd');ttl(c,'Does the word fit the face?');
  const bt=c.choices([{t:'No',v:0},{t:'Yes',v:1}],a=>answer(!!a));
  // a wide open mouth could pass for delight, so that pair is never asked
  const deal=()=>{const L=c.lv,ms=MOOD.slice(0,L<1?2:L<3?3:4),m=pick(ms);truth=Math.random()<.5;const q=truth?m:pick(ms.filter(k=>k!==m&&!(m==='wow'&&k==='smile'))),w=pick(FEEL[q].slice(0,3+Math.floor(L/2)).filter(x=>x!==was));was=w;
   cd.innerHTML=`<g class="in"><rect x="60" y="62" width="240" height="58" rx="29" fill="#ffe27a"/>${T(180,100,w,w.length>10?25:28,INK)}<rect x="90" y="140" width="180" height="186" rx="30" fill="${c.k.d}"/><rect x="90" y="134" width="180" height="186" rx="30" fill="#fff"/>${at(180,227,face(m,pick(SKIN)),3.5)}</g>`;open=true;c.ans={ok:()=>bt[truth?1:0],no:()=>bt[truth?0:1]}};
  const answer=a=>{if(!open)return;open=false;c.ans={};a===truth?c.good(180,350):c.bad(180,350);c.after(120,deal)};
  c.keys({arrowleft:()=>answer(false),arrowright:()=>answer(true)});deal()}});

// what happened, a thought that helps, a thought that hurts
const LIN=(window.Lang.words?.lining||`You burnt the toast|There is more bread|I ruin everything
Your bus just left|I can enjoy the walk|My day is wrecked
A friend has not replied|They may be busy|They must hate me
You lost the match|I played better this time|I should give up
Rain spoils your picnic|We can eat indoors|Nothing nice ever lasts
You forgot a name|I can just ask again|They think I am rude
Your cake sank|It will still taste good|I cannot bake at all
You made a typo|That is easy to fix|They will all laugh at me
The queue is long|Time to hear a song|Why is it always me
You spilled your tea|A cloth will sort it out|I am so useless
You got one answer wrong|I got the others right|I am not clever enough
Your plant is drooping|It may just need water|I kill every plant
You were late today|I can leave earlier|I can never be on time
Your favourite shop shut|I might find a new one|All good things end
You were nervous on stage|I did it anyway|They all saw me shake
Your phone is flat|A rest from the screen|I am cut off from everyone
You dropped a plate|Nobody got hurt|I break all that I touch
Your plans fell through|I have a free evening|Nobody wants to see me
The test was hard|Now I know what to study|I was born bad at this
You took a wrong turn|I found a new street|I always get lost
Someone looked cross|They may have had a bad day|It must be my fault
Your idea was turned down|I can ask what would help|My ideas are worthless
You missed an open goal|I will get another chance|I let everybody down
Your drawing looks odd|It has its own charm|I have no talent
The film was dull|The popcorn was good|My whole evening is ruined
Your knee is sore|A rest day will help|I will never run again
You slept badly|I can have an early night|Today is doomed
Your guest cancelled|More soup for tomorrow|People always let me down
You lost your keys|I can retrace my steps|I cannot do anything right
The internet is down|I can read my book|This ruins everything
You said the wrong thing|I can say sorry|They will never forget it
Your shirt has a stain|Most people will not notice|Everyone will stare
It is Monday again|It is a fresh start|Five days of misery
You are new here|Everyone was new once|I will never fit in
You sang a wrong note|I knew most of the song|I should stop singing
Your bread did not rise|It makes fine toast|I waste all my time
You got some feedback|This will help me grow|They think I am hopeless
Your train is delayed|Time for a coffee|The world is against me
You are stuck on a puzzle|A short break may help|I am too slow for this
You came last|I finished the race|I should not have tried
Your friend has not called|They may be busy|They have forgotten me
It rained on your picnic|We can eat indoors|Nothing nice ever lasts
Your soup is too salty|A little water will fix it|I should never cook
You burned your finger|Cold water will help|I cannot be trusted
Your phone screen cracked|It still works|I wreck all I own
The queue is very long|I can listen to a song|My whole day is wasted
You missed the start|I can catch up quickly|There is no point now
Your haircut went wrong|Hair grows back|I look awful for ever
The power is out|We can light a candle|The night is spoiled
Your flat tyre slowed you|I know how to change one|Why is it always me
You were left out of a chat|It may be a mistake|Nobody likes me
You stumbled over a word|Everyone does sometimes|They all laughed at me
Your bag is heavy|I can stop and rest|I am so weak
Your seeds did not grow|I can plant some more|I kill all I touch
You made a typing mistake|I can send a correction|They must think I am stupid
The recipe failed|Now I know what to change|I am hopeless at this
Your knot came undone|I will tie it tighter|I cannot do simple things
A stranger was rude|Their day may be hard|People are all horrible
You could not sleep|Resting still helps|I will fail tomorrow
Your team chose another plan|I can learn from theirs|My plans are never good
You arrived too early|Time to look around|I got it wrong again
Your jumper shrank|It will fit my cousin|I ruin all my clothes
You dropped your ice cream|It was nearly finished|I cannot have nice things
Your ticket did not win|It was fun to hope|I never have any luck
The shop had no bread|I can try a new recipe|Nothing goes my way
You took too long|I did it carefully|I am slower than everyone
You were not picked|I can ask how to improve|I am not wanted
Your new shoes hurt|They will soften soon|I always buy the wrong thing
The museum was shut|We can walk by the river|The trip is ruined
You got lost in a story|I can read that page again|I am too dim for books
You feel tired today|I can do a little less|I am so lazy
Your guess was wrong|Now I know the answer|I should stop guessing
The baby cried all night|It will not last for ever|I am a bad parent
You broke a promise|I can own up and make it right|I am a terrible friend
You forgot your umbrella|I will dry off soon|I forget everything
Your drawing got wet|I can draw it again|All that work for nothing
The bus was full|The next one may be empty|The world hates me
You paid too much|I will compare prices next time|I am a fool with money
Your speech went too fast|I can slow down next time|Nobody understood a word
A plate of food fell|The dog is happy|I spoiled the party
You did not finish|I got further than before|I never finish anything
Your joke fell flat|Not every joke lands|I should keep quiet
Your watch stopped|It only needs a battery|Everything breaks on me
You were told off|I know what to do now|They cannot stand me
You are bad at a new game|I have only just started|I am bad at every game
Your parcel is late|It is on its way|It will never come
Your kite is stuck in a tree|We can fetch a long stick|I spoil every day out
You ran out of paint|I can mix a new colour|The picture is ruined
Your friend is moving away|We can still talk each week|I will have no friends left
You cannot find your seat|I can ask someone|Everyone is staring at me
The song is hard to play|One bar at a time|My fingers are useless
You had to say no|It is fine to rest|They will be angry with me
You missed a call|I can ring them back|I missed my only chance
You were stuck in traffic|I can hear the whole album|Half my life is wasted
Your boots let in water|Dry socks fix that|I cannot get anything right
You forgot the milk|Black tea is nice too|My memory is useless`).split('\n').map(l=>l.split('|'));
G.push({id:'lining',name:'Silver Lining',skill:'emotion',secs:60,blurb:'Something goes wrong. Which thought helps?',
 how:['Something small goes wrong.','Two thoughts come up. Tap the one that helps.','Choose before the yellow bar runs out.'],
 run(c){c.base=85;c.auto=3;let left=0,full=1,open=false,todo=[],es=[],k=0;c.draw(`<rect x="28" y="148" width="304" height="10" rx="5" fill="${c.k.d}"/><rect id="tm" x="28" y="148" width="304" height="10" rx="5" fill="#ffe27a"/><g id="cd"></g>`);const tm=c.el.querySelector('#tm'),cd=c.el.querySelector('#cd');ttl(c,'Which thought helps?');
  const deal=()=>{if(!todo.length)todo=shuffle(LIN);const[s,a,b]=todo.pop();k=R(2);const op=k?[b,a]:[a,b];cd.innerHTML=`<g class="in"><rect x="28" y="54" width="304" height="80" rx="24" fill="${c.k.d}"/>${lines(180,94,s,22,22,'#ffe27a',700)}</g>`;
   es=op.map((t,i)=>{const e=c.add(btn(28,174+i*96,304,80,'#fff',c.k.d,lines(180,214+i*96,t,25,19,INK)),cd);c.tap(e,()=>done(i),t);return e});full=left=Math.max(3400,7000-c.lv*330);open=true;c.ans={ok:()=>es[k],no:()=>es[1-k]}};
  const done=i=>{if(!open)return;open=false;c.ans={};es[k].querySelector('.face').setAttribute('fill','#ffe27a');i===k?c.good(180,392,.7+.6*left/full):c.bad(180,392,i<0?'Too slow':'That one hurts');c.after(i===k?220:900,deal)};
  c.frame(dt=>{if(!open)return;left-=dt;tm.setAttribute('width',Math.max(0,304*left/full).toFixed(1));if(left<=0)done(-1)});
  c.keys({1:()=>done(0),2:()=>done(1),arrowup:()=>done(0),arrowdown:()=>done(1)});deal()}});

G.push({id:'cheerup',name:'Cheer Up',skill:'emotion',secs:45,spark:true,blurb:'Spot who is sad and cheer them up',
 how:['Tap the sad faces to cheer them up before they go.','Angry faces want some space. Leave them be.','Smiling faces are fine as they are.'],
 run(c){c.base=60;c.auto=5;const seat=range(9).map(i=>({x:66+(i%3)*114,y:84+Math.floor(i/3)*136}));let sp=250;c.draw(seat.map(o=>`<g class="st"><rect x="${o.x-54}" y="${o.y-62}" width="108" height="126" rx="30" fill="transparent"/><circle class="face" cx="${o.x}" cy="${o.y}" r="47" fill="${c.k.d}"/><g class="wh"></g></g>`).join(''));
  const es=[...c.el.querySelectorAll('.st')],put=(o,m,cl='in')=>{o.m=m;o.e.innerHTML=at(o.x,o.y,`<g class="${cl}">${face(m,o.s)}</g>`,2)},clear=o=>{o.m=null;o.e.innerHTML='';o.rest=c.now()+260};
  es.forEach((e,i)=>{const o=seat[i];o.e=e.querySelector('.wh');c.tap(e,()=>{if(!o.m||o.glad)return;if(o.m==='sad'){o.glad=true;o.t=0;o.life=420;put(o,'smile','hop');c.good(o.x,o.y-34)}else{c.bad(o.x,o.y-34,o.m==='cross'?'Needs space':'Already happy');clear(o)}},'Seat '+(i+1))});
  c.frame(dt=>{sp-=dt;const up=seat.filter(o=>o.m&&!o.glad).length;if(sp<=0&&up<3+Math.floor(c.lv/3)){sp=Math.max(330,820-c.lv*44)*(.75+Math.random()*.5);const o=pick(seat.filter(q=>!q.m&&!(q.rest>c.now())));if(o){const r=Math.random();o.s=pick(SKIN);o.glad=false;o.t=0;o.life=Math.max(1150,2500-c.lv*110);put(o,r<.55?'sad':r<.8?'cross':'smile')}}
   for(const o of seat)if(o.m){o.t+=dt;if(o.t>o.life){if(o.m==='sad')c.bad(o.x,o.y-34,'Missed one');clear(o)}}});
  const find=m=>es[seat.findIndex(o=>o.m===m&&!o.glad)];c.ans={sad:()=>find('sad'),not:()=>find('cross')||find('smile')}}});

// six people you can tell apart without seeing how they feel: skin, shirt, hat
const WHO=[['#ffd05c','#2c5fe3','<path d="M-20 -13H20" stroke="#2c5fe3" stroke-width="6" stroke-linecap="round"/><path d="M-12 -14V-30Q0 -35 12 -30V-14Z" fill="#2c5fe3"/>'],
 ['#c98b5e','#24824a','<path d="M-17 -10Q-17 -31 0 -31Q17 -31 17 -10Z" fill="#24824a"/><path d="M-17 -11H17" stroke="#aee8c3" stroke-width="6" stroke-linecap="round"/><circle cy="-32" r="5" fill="#aee8c3"/>'],
 ['#ffb38a','#fdb827','<path d="M-14 -13V-29L-6 -21L0 -32L6 -21L14 -29V-13Z" fill="#fdb827" stroke="#fdb827" stroke-width="2" stroke-linejoin="round"/><circle cy="-17" r="2.500" fill="#dc4429"/>'],
 ['#9ed8c8','#7741cf','<path d="M0 -20L-15 -29V-11ZM0 -20L15 -29V-11Z" fill="#7741cf" stroke="#7741cf" stroke-width="3" stroke-linejoin="round"/><circle cy="-20" r="4.500" fill="#d9c3ff"/>'],
 ['#ffd05c','#dc4429','<path d="M-12 -13L0 -36L12 -13Z" fill="#dc4429" stroke="#dc4429" stroke-width="2" stroke-linejoin="round"/><circle cy="-36" r="4" fill="#ffe27a"/><path d="M-6 -21L8 -17" stroke="#ffe27a" stroke-width="3"/>'],
 ['#ffb38a','#0b7f83','<path d="M-20 0C-24 -30 24 -30 20 0C15 -13 -15 -13 -20 0Z" fill="#6b3a1c"/><path d="M-20 0Q-24 12 -19 16M20 0Q24 12 19 16" stroke="#6b3a1c" stroke-width="6" stroke-linecap="round" fill="none"/>']];
const person=(w,m)=>{const[s,b,h]=WHO[w];return `<path d="M-23 35Q-22 19 0 19Q22 19 23 35Z" fill="${b}" stroke="#fff" stroke-width="2"/>${m?face(m,s):`<circle r="19" fill="${s}"/>${T(0,9,'?',24,INK)}`}${h}`};
G.push({id:'felt',name:'How They Felt',skill:'emotion',secs:60,blurb:'Remember who was feeling what',
 how:['Look at how each person feels.','Then their faces hide. Tap everyone who had the feeling in question.','Later on they swap places, so remember the person, not the spot.'],
 run(c){c.base=60;c.auto=3;let ps=[],ask='',open=false,moods=[];const NAME={smile:'happy',sad:'sad',cross:'angry',wow:'surprised'};c.draw('<g id="pp"></g>');const pp=c.el.querySelector('#pp');
  const draw=(o,m)=>o.in.innerHTML=person(o.w,m),SEAT=n=>n===3?[[66,210],[180,210],[294,210]]:n===4?[[104,142],[256,142],[104,314],[256,314]]:n===5?[[66,142],[180,142],[294,142],[118,314],[242,314]]:[[66,142],[180,142],[294,142],[66,314],[180,314],[294,314]];
  const deal=()=>{const L=c.lv,n=Math.min(6,3+Math.floor((L+1)/2)),seats=SEAT(n),ms=shuffle(MOOD).slice(0,L<3?2:3);pp.innerHTML='';open=false;c.ans={};
   const give=shuffle([...ms,...range(n-ms.length).map(()=>pick(ms))]);ps=shuffle(range(6)).slice(0,n).map((w,i)=>({w,m:give[i],x:seats[i][0],y:seats[i][1],to:seats[i]}));
   for(const o of ps){o.e=c.add('<rect x="-52" y="-72" width="104" height="142" rx="24" fill="transparent"/><g class="in" transform="scale(1.75)"></g>',pp);o.in=o.e.querySelector('.in');move(o.e,o.x,o.y);draw(o,o.m);c.tap(o.e,()=>hit(o),'Person')}
   ttl(c,'Remember how they feel');moods=shuffle(ms);
   c.after(Math.max(1300,1000+n*430-L*70),()=>{ps.forEach(o=>draw(o));if(L>4){const s=shuffle(ps.map(o=>o.to));ps.forEach((o,i)=>o.to=s[i])}c.after(L>4?650:150,next)})};
  const next=()=>{ask=moods.pop();const n=ps.filter(o=>o.m===ask).length;ttl(c,`Who was ${NAME[ask]}?${n>1?' Find '+n:''}`);open=true;c.ans={ok:()=>ps.find(o=>o.m===ask&&!o.got)?.e,no:()=>ps.find(o=>o.m!==ask)?.e}};
  const hit=o=>{if(!open||o.got)return;if(o.m===ask){o.got=true;draw(o,o.m);c.good(o.x,o.y-58);if(ps.some(q=>q.m===ask&&!q.got))return;open=false;c.ans={};if(c.lv>2&&moods.length>1)c.after(350,next);else c.after(450,deal)}
   else{open=false;c.ans={};ps.forEach(q=>draw(q,q.m));c.bad(o.x,o.y-58,'Was '+NAME[o.m]);c.after(1300,deal)}};
  c.frame(dt=>{for(const o of ps){const[a,b]=o.to;if(a!==o.x||b!==o.y){const f=Math.min(1,dt/110);o.x+=(a-o.x)*f;o.y+=(b-o.y)*f;if(Math.hypot(a-o.x,b-o.y)<1){o.x=a;o.y=b}move(o.e,o.x,o.y)}}});deal()}});

G.push({id:'liftoff',name:'Lift Off',skill:'emotion',secs:60,blurb:'Catch the happy words before they float away',
 how:['Balloons rise with a word on each one.','Pop the happy words before they reach the top.','Let the unhappy ones drift away.'],
 run(c){c.base=60;c.auto=5;const X=[62,180,298],CO=['#ffe27a','#fff','#8fe3ff','#aee8c3','#ffd0b5'];let it=[],sp=0,said=[];
  c.draw(`<path d="M-400 440V404Q-40 366 70 396T260 386T760 392V840H-400Z" fill="${c.k.d}"/><g fill="#fff" opacity=".13"><ellipse cx="70" cy="110" rx="58" ry="20"/><ellipse cx="98" cy="96" rx="36" ry="20"/><ellipse cx="292" cy="230" rx="56" ry="19"/><ellipse cx="268" cy="216" rx="34" ry="19"/></g><g id="bl"></g>`);const bl=c.el.querySelector('#bl');
  const word=g=>{const w=pick((g?POS:NEG).filter(q=>!said.includes(q)));said=[w,...said].slice(0,14);return w};
  const end=o=>{o.dead=true;o.in.classList.add('popd');const e=o.e;c.after(220,()=>e.remove());it.splice(it.indexOf(o),1)};
  const add=y=>{const free=range(3).filter(l=>!it.some(o=>o.l===l&&Math.abs(o.y-y)<108));if(!free.length)return false;const l=pick(free),g=Math.random()<.55,w=word(g),o={l,g,w,y,f:Math.random()*6};
   o.e=c.add(`<g class="bn"><path d="M0 44q7 12 0 24t0 22" stroke="#fff" stroke-width="2.500" fill="none"/><path d="M-7 50L7 50L0 40Z" fill="${INK}" opacity=".45"/><ellipse class="face" rx="53" ry="44" fill="${pick(CO)}"/><path d="M-36 -14Q-30 -30 -14 -34" stroke="#fff" stroke-width="6" stroke-linecap="round" fill="none" opacity=".75"/>${T(0,7,w,w.length>7?18:20,INK)}</g>`,bl);o.in=o.e.firstChild;move(o.e,X[l],y);it.push(o);
   c.tap(o.e,()=>{if(o.dead)return;const y=Math.max(40,o.y-40);o.g?c.good(X[o.l],y):c.bad(X[o.l],y,'Let it go');end(o)},w);return true};add(330);add(420);add(530);
  c.frame(dt=>{sp-=dt;if(sp<=0)sp=add(LOW)?Math.max(420,1050-c.lv*58):120;const v=(74+c.lv*10)*dt/1000;
   for(const o of[...it]){o.y-=v;move(o.e,X[o.l]+Math.sin(c.now()/700+o.f)*5,o.y);if(o.y<30)o.e.style.opacity=clamp((o.y+50)/80,0,1).toFixed(2);if(o.y<-50){o.e.remove();it.splice(it.indexOf(o),1);if(o.g)c.bad(X[o.l],40,'Floated off')}}});
  c.ans={it:()=>it}}});

// ---- coordination
const water='#3bb4d8',grass='#7ac36a';
const lily='<ellipse cx="2" cy="6" rx="19" ry="12" fill="#2f8f4e"/><g fill="#ffb7d8"><ellipse cx="-8" cy="-1" rx="5" ry="10" transform="rotate(-42 -8 -1)"/><ellipse cx="8" cy="-1" rx="5" ry="10" transform="rotate(42 8 -1)"/><ellipse cy="-4" rx="5.500" ry="11" fill="#fff"/></g><circle cy="4" r="4" fill="#ffd84a"/>';
const barge='<path d="M0 -36Q18 -16 15 18Q13 32 0 32Q-13 32 -15 18Q-18 -16 0 -36Z" fill="#a32c16"/><path d="M0 -29Q13 -13 11 16Q9 26 0 26Q-9 26 -11 16Q-13 -13 0 -29Z" fill="#ffd9a0"/><rect x="-9" y="-6" width="18" height="24" rx="5" fill="#dc4429"/><rect x="-6" y="-2" width="12" height="7" rx="2" fill="#8fe3ff"/>';
G.push({id:'boat',name:'Narrow Boat',skill:'coordination',secs:45,blurb:'Hold your line down a winding river',
 how:['Drag left and right, or use the arrow keys, to steer the boat.','Gather the water lilies.','Keep off the banks. The river gets faster and thinner.'],
 run(c){c.base=70;c.auto=4;const Y=336,ST=22,a=R(7),b=R(7);let x=180,s=0,safe=0,lean=0,rows=[],it=[],nextL=230,nextT=-300,w=156;
  c.draw(`<rect x="-400" y="-300" width="1160" height="1240" fill="${grass}"/><path id="wt" fill="${water}" stroke="#e9dcb0" stroke-width="10" stroke-linejoin="round"/><g id="it"></g><g id="bt">${barge}</g>`);const wt=c.el.querySelector('#wt'),ig=c.el.querySelector('#it'),bt=c.el.querySelector('#bt');
  // the river is a list of rows, each with how far along it is, its middle and its width
  const row=d=>{const q=clamp((d-120)/320,0,1);w+=clamp(Math.max(90,156-c.lv*6)-w,-1.2,1.2);return{d,c:180+q*(66*Math.sin(d/165+a)+30*Math.sin(d/71+b)),w}};
  const here=d=>{const i=clamp((d-rows[0].d)/ST,0,rows.length-1.001),j=Math.floor(i),f=i-j,p=rows[j],q=rows[j+1];return{c:p.c+(q.c-p.c)*f,w:p.w+(q.w-p.w)*f}};
  for(let d=-440;d<=660;d+=ST)rows.push(row(d));
  const k=hold(c,LR),drop=o=>{o.e.remove();it.splice(it.indexOf(o),1)};pull(c,dx=>{x+=dx*1.15;lean+=dx});
  c.frame(dt=>{const t=dt/1000;s+=(118+c.lv*10)*t;const v=230*t;if(k.l){x-=v;lean-=v}if(k.r){x+=v;lean+=v}lean*=Math.max(0,1-dt/120);
   while(rows[rows.length-1].d<s+660)rows.push(row(rows[rows.length-1].d+ST));while(rows[1].d<s-440)rows.shift();
   const y=r=>(Y-(r.d-s)).toFixed(1);wt.setAttribute('d','M'+rows.map(r=>`${(r.c-r.w/2).toFixed(1)} ${y(r)}`).join('L')+'L'+[...rows].reverse().map(r=>`${(r.c+r.w/2).toFixed(1)} ${y(r)}`).join('L')+'Z');
   while(nextL<s+600){const r=here(nextL),m=r.w/2-27;it.push({d:nextL,x:r.c+(Math.random()*2-1)*m,g:true,e:c.add(lily,ig)});nextL+=105+R(50)}
   while(nextT<s+600){const r=here(nextT),q=R(2)?1:-1;it.push({d:nextT,x:r.c+q*(r.w/2+36+R(50)),e:c.add('<circle cx="3" cy="5" r="19" fill="#4d9a45"/><circle r="17" fill="#2f8f4e"/><circle cx="-5" cy="-5" r="6" fill="#63b56a"/>',ig)});nextT+=70+R(60)}
   const r=here(s),m=r.w/2-15;if(Math.abs(x-r.c)>m){if(c.now()>safe){safe=c.now()+900;c.bad(x,Y-58,'Bump');bt.classList.add('hurt');c.after(900,()=>bt.classList.remove('hurt'))}x=clamp(x,r.c-m,r.c+m)}
   for(const o of[...it]){const oy=Y-(o.d-s);move(o.e,o.x,oy);if(o.g&&Math.abs(o.x-x)<30&&Math.abs(oy-Y)<34){drop(o);c.good(x,Y-58)}else if(oy>LOW)drop(o)}
   move(bt,x,Y,` rotate(${clamp(lean*1.4,-24,24).toFixed(1)})`)});
  c.ans={state:()=>({x,to:it.filter(o=>o.g&&o.d>s-20).sort((p,q)=>p.d-q.d)[0],mid:here(s+50)}),steer:v=>x=v}}});

const bee='<ellipse cx="-5" cy="-11" rx="8" ry="7" fill="#fff" opacity=".9" transform="rotate(-20 -5 -11)"/><ellipse cx="7" cy="-11" rx="8" ry="7" fill="#fff" opacity=".9" transform="rotate(20 7 -11)"/><ellipse rx="16" ry="11" fill="#ffd84a"/><path d="M-3 -10.500V10.500M5 -10V10" stroke="#17292d" stroke-width="4.500"/><path d="M15 0L21 0" stroke="#17292d" stroke-width="3" stroke-linecap="round"/><circle cx="-10" cy="-2" r="2" fill="#17292d"/>';
G.push({id:'basket',name:'Full Basket',skill:'coordination',secs:45,blurb:'Catch the apples, dodge the bees',
 how:['Drag left and right, or use the arrow keys, to move the basket.','Catch every apple before it lands.','Bees sting, so let them pass.'],
 run(c){c.base=60;c.auto=5;const Y=372;let x=180,it=[],sp=300,lastX=180,safe=0;
  c.draw(`<rect x="-400" y="-300" width="1160" height="1240" fill="#bfe9f2"/><path d="M-400 398Q180 376 760 398V940H-400Z" fill="${grass}"/><path d="M-400 412Q180 392 760 412V940H-400Z" fill="${c.k.k}"/><path d="M-400 -300H760V30Q700 66 640 34Q590 72 520 40Q460 74 400 38Q350 70 300 40Q250 74 196 42Q140 74 92 40Q40 70 -10 36Q-70 72 -130 38Q-200 70 -260 36Q-330 68 -400 30Z" fill="#2f8f4e"/><path d="M-400 -300H760V8Q700 42 640 12Q590 48 520 16Q460 48 400 14Q350 46 300 16Q250 48 196 18Q140 48 92 16Q40 46 -10 12Q-70 46 -130 14Q-200 46 -260 12Q-330 42 -400 8Z" fill="${c.k.k}"/><g id="it"></g><g id="bk"></g>`);const ig=c.el.querySelector('#it'),bk=c.el.querySelector('#bk');
  const wide=()=>Math.max(62,86-c.lv*2);let bw=0;const basket=w=>{if(w===bw)return;bw=w;const h=w/2;bk.innerHTML=`<path d="M${-h+8} -6Q0 -58 ${h-8} -6" stroke="#8a5a2c" stroke-width="6" fill="none"/><path d="M${-h} -8H${h}L${h-11} 30H${-h+11}Z" fill="#c98f50"/><path d="M${-h+7} 8H${h-7}M${-h+10} 20H${h-10}" stroke="#a06a3c" stroke-width="4"/><rect x="${-h-4}" y="-14" width="${w+8}" height="13" rx="6.500" fill="#e0ab6c"/>`};
  const k=hold(c,LR);pull(c,dx=>x+=dx*1.2);const drop=o=>{o.e.remove();it.splice(it.indexOf(o),1)};
  c.frame(dt=>{const s=dt/1000,v=(300+c.lv*8)*s;if(k.l)x-=v;if(k.r)x+=v;basket(wide());x=clamp(x,bw/2,360-bw/2);move(bk,x,Y);
   sp-=dt;if(sp<=0){sp=Math.max(430,1000-c.lv*52);const g=Math.random()<.7,nx=clamp(lastX+(R(2)?1:-1)*(40+R(120)),30,330),px=g?(nx===lastX?180:nx):30+R(300);if(g)lastX=px;it.push({x0:px,x:px,y:34,g,f:Math.random()*6,sway:g?Math.max(0,c.lv-5)*4:26,v:g?130+c.lv*13+R(20):120+c.lv*11,e:c.add(g?OBJ.apple:bee,ig)})}
   for(const o of[...it]){o.y+=o.v*s;o.x=o.x0+Math.sin(c.now()/420+o.f)*o.sway;move(o.e,o.x,o.y,' scale(1.1)');
    if(o.y>Y-22&&o.y<Y+16&&Math.abs(o.x-x)<bw/2+(o.g?8:-4)&&(o.g||c.now()>safe)){drop(o);if(o.g)c.good(x,Y-70);else{safe=c.now()+800;c.bad(x,Y-70,'Stung');bk.classList.add('hurt');c.after(800,()=>bk.classList.remove('hurt'))}}
    else if(o.y>Y+40){if(o.g)c.bad(o.x,Y-20,'Dropped');drop(o)}}});
  c.ans={state:()=>({x,it,Y}),steer:v=>x=v}}});

G.push({id:'balance',name:'Balancing Act',skill:'coordination',secs:60,blurb:'Tilt the plank and settle the ball on the gold',
 how:['Press on the left or right to tilt the plank. Further out tilts it more.','On a computer, the arrow keys tilt it too.','Settle the ball on the gold mark. Don’t let it roll off.'],
 run(c){c.base=100;c.auto=3;const L=152,CX=180,CY=290;let u=0,v=0,tilt=0,want=0,goal=80,held=0,down=false,off=0,py=0;
  c.draw(`<circle cx="180" cy="250" r="176" fill="#fff" opacity=".06"/><path d="M-400 440V404H760V840H-400Z" fill="${c.k.d}"/><path d="M180 ${CY+4}L228 408H132Z" fill="#ffe27a"/><path d="M180 ${CY+4}L228 408H180Z" fill="#cf8a00" opacity=".35"/><g id="pl"><rect x="${-L-8}" y="-9" width="${L*2+16}" height="20" rx="10" fill="#a06a3c"/><rect x="${-L-8}" y="-11" width="${L*2+16}" height="16" rx="8" fill="#e6b377"/><g id="gl"></g><g id="ba"><circle r="19" fill="#dc4429"/><path d="M0 -19A19 19 0 0 1 0 19Q9 0 0 -19Z" fill="#a32c16"/><circle cx="-7" cy="-8" r="4.500" fill="#fff" opacity=".85"/></g></g><circle cx="180" cy="${CY+2}" r="8" fill="${INK}"/>`);const pl=c.el.querySelector('#pl'),gl=c.el.querySelector('#gl'),ba=c.el.querySelector('#ba');
  const half=()=>Math.max(20,30-c.lv),need=()=>320+c.lv*22;
  const mark=()=>{let g;do g=(R(2)?1:-1)*R(Math.min(122,70+c.lv*8));while(Math.abs(g-u)<58);goal=g;held=0;const h=half();gl.innerHTML=`<rect x="${g-h}" y="-11" width="${h*2}" height="16" rx="6" fill="#ffc021"/><path d="M${g} -96l5 11l12 1l-9 9l3 12l-11 -6.500l-11 6.500l3 -12l-9 -9l12 -1Z" fill="#ffe27a" stroke="#ffe27a" stroke-width="3" stroke-linejoin="round"/><circle id="rg" cx="${g}" cy="-79" r="27" fill="none" stroke="#fff" stroke-width="6" pathLength="1" stroke-dasharray="0 1" transform="rotate(-90 ${g} -79)"/>`};mark();
  const k=hold(c,LR);c.drag((e,t)=>{if(t==='pointerdown'){down=true;e.preventDefault()}else if(t!=='pointermove'){down=false;want=0}if(down)want=clamp((c.pt(e).x-CX)/150,-1,1)});
  c.frame(dt=>{const s=dt/1000,w=down?want:k.l?-.62:k.r?.62:c.ans.bot||0;tilt+=(w*.34-tilt)*Math.min(1,dt/85);
   if(off){off-=dt;py+=520*s;u+=v*s;ba.style.opacity=Math.max(0,off/700).toFixed(2);if(off<=0){off=0;u=v=py=0;ba.style.opacity=1;held=0}}
   else{v+=(430+c.lv*24)*Math.sin(tilt)*s;v*=1-.45*s;u+=v*s;if(Math.abs(u)>L+4){off=700;c.bad(CX+Math.sign(u)*110,CY-90,'Rolled off')}
    else{const on=Math.abs(u-goal)<half();held=on?held+dt:Math.max(0,held-dt*2);gl.querySelector('#rg').setAttribute('stroke-dasharray',`${Math.min(1,held/need()).toFixed(2)} 1`);if(held>=need()){c.good(CX+goal,CY-130);mark()}}}
   move(pl,CX,CY,` rotate(${(tilt*57.3).toFixed(2)})`);ba.setAttribute('transform',`translate(${u.toFixed(1)} ${(-30+py).toFixed(1)}) rotate(${(u*3).toFixed(0)})`)});
  c.ans={state:()=>({u,v,goal,off}),bot:0}}});

G.push({id:'tower',name:'Tall Tower',skill:'coordination',secs:60,blurb:'Drop each block squarely on the last',
 how:['A block slides from side to side above the tower.','Tap anywhere, or press space, to drop it.','Whatever hangs over the edge breaks off, so aim for the middle.'],
 run(c){c.base=65;c.auto=4;const H=30,W0=150,CO=['#ffe27a','#ff8e76','#8fe3ff','#aee8c3','#d9c3ff','#ffb7d8'];let st=[],n=0,cur=null,cam=0,dir=1,bits=[],lock=0;
  c.draw(`<circle cx="292" cy="92" r="34" fill="#fff" opacity=".12"/><g fill="#fff" opacity=".1"><ellipse cx="76" cy="130" rx="52" ry="17"/><ellipse cx="102" cy="118" rx="32" ry="17"/></g><g id="tw"><path d="M-400 396H760V1200H-400Z" fill="${c.k.d}"/><g id="bs"></g></g>`);const tw=c.el.querySelector('#tw'),bs=c.el.querySelector('#bs');
  const yOf=i=>366-i*H,slab=(w,f)=>`<rect x="${-w/2}" y="0" width="${w}" height="${H}" rx="${Math.min(7,w/3)}" fill="${f}"/><rect x="${-w/2}" y="${H-8}" width="${w}" height="8" rx="${Math.min(4,w/3)}" fill="#000" opacity=".16"/>`;
  const add=(x,w,i)=>{const o={x,w,i,f:CO[i%CO.length]};o.e=c.add(slab(w,o.f),bs);move(o.e,x,yOf(i));return o};
  const next=()=>{const t=st[st.length-1];n++;dir=n%2?1:-1;cur=add(dir>0?-20:380,t.w,n)};
  const fresh=()=>{st.forEach(o=>o.e.remove());n=0;cam=0;st=[add(180,W0,0)];next()};fresh();
  const drop=()=>{if(!cur||c.now()<lock)return;const t=st[st.length-1],d=cur.x-t.x,w=t.w-Math.abs(d),sy=yOf(n)+cam-22;
   if(w<8){bits.push({e:cur.e,x:cur.x,y:yOf(n),v:0,r:0,s:Math.sign(d)||1});cur=null;c.bad(180,Math.max(60,sy),'Missed');c.after(850,fresh);return}
   if(Math.abs(d)<5){cur.x=t.x;cur.w=Math.min(W0,t.w+8);c.good(180,Math.max(60,sy),1.6)}
   else{const cut=Math.abs(d),x=t.x+d/2,q=Math.sign(d),f=c.add(slab(cut,cur.f),bs);bits.push({e:f,x:t.x+q*(t.w/2+cut/2),y:yOf(n),v:0,r:0,s:q});cur.x=x;cur.w=w;c.good(180,Math.max(60,sy),.6+.6*w/t.w)}
   cur.e.innerHTML=slab(cur.w,cur.f);move(cur.e,cur.x,yOf(n));st.push(cur);if(st.length>16)st.shift().e.remove();lock=c.now()+130;next()};
  c.frame(dt=>{const s=dt/1000;if(cur){cur.x+=dir*(135+c.lv*17)*s;const m=Math.max(20,cur.w/2-20);if(cur.x>360-m&&dir>0||cur.x<m&&dir<0)dir*=-1;move(cur.e,cur.x,yOf(n))}
   cam+=(Math.max(0,(n-6)*H)-cam)*Math.min(1,dt/140);move(tw,0,cam);
   for(const o of[...bits]){o.v+=1100*s;o.y+=o.v*s;o.x+=o.s*60*s;o.r+=o.s*170*s;move(o.e,o.x,o.y,` rotate(${o.r.toFixed(0)})`);if(o.y+cam>620){o.e.remove();bits.splice(bits.indexOf(o),1)}}});
  c.drag((e,t)=>{if(t==='pointerdown'){e.preventDefault();drop()}});c.keys({' ':drop,enter:drop,arrowdown:drop});c.ans={gap:()=>cur&&c.now()>=lock?cur.x-st[st.length-1].x:null,width:()=>st[st.length-1].w,drop}}});

const kite=(a,b)=>`<path d="M0 26q10 10 0 20t2 20" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M-6 42l12 5M-4 57l12 4" stroke="${b}" stroke-width="5" stroke-linecap="round"/><path d="M0 -30L21 -4L0 28L-21 -4Z" fill="${a}" stroke="${a}" stroke-width="3" stroke-linejoin="round"/><path d="M0 -30L21 -4H0ZM0 28L-21 -4H0Z" fill="${b}"/>`;
const storm='<path d="M-5 14L-12 28H-3L-8 42L12 22H3L9 14Z" fill="#ffe27a"/><path d="M-22 16Q-36 14 -31 0Q-28 -11 -15 -10Q-9 -25 5 -20Q15 -27 23 -13Q36 -12 33 2Q32 16 19 16Z" fill="#3c4f63"/>';
G.push({id:'kites',name:'Twin Kites',skill:'coordination',secs:45,blurb:'One hand, two kites, mirrored',
 how:['Drag either kite and the other mirrors it. Arrow keys work too.','Gather the stars on both sides.','Steer both kites clear of the storm clouds.'],
 run(c){c.base=65;c.auto=4;let x=90,y=330,it=[],sp=200,safe=0,last=0;
  c.draw(`<rect x="-400" y="-300" width="1160" height="1240" fill="#4aa9dc"/><g fill="#fff" opacity=".2"><ellipse cx="60" cy="120" rx="54" ry="18"/><ellipse cx="86" cy="106" rx="34" ry="18"/><ellipse cx="300" cy="200" rx="54" ry="18"/><ellipse cx="276" cy="186" rx="34" ry="18"/></g><path d="M-400 440V420Q0 398 180 418T760 412V940H-400Z" fill="${c.k.k}"/><path d="M180 -300V410" stroke="#fff" stroke-width="4" stroke-dasharray="1 14" stroke-linecap="round" opacity=".7"/><g id="it"></g><g id="ka">${kite('#ff7257','#ffe27a')}</g><g id="kb">${kite('#ff7ab3','#ffe27a')}</g>`);const ig=c.el.querySelector('#it'),ka=c.el.querySelector('#ka'),kb=c.el.querySelector('#kb');
  const k=hold(c,ALL),drop=o=>{o.e.remove();it.splice(it.indexOf(o),1)};pull(c,(dx,dy,from)=>{x+=(from.x>180?-dx:dx)*1.15;y+=dy*1.15});
  const rain=(px,py,g)=>{if(!it.some(o=>Math.abs(o.y-py)<92&&Math.abs(o.x-px)<56))it.push({x:px,y:py,g,v:112+c.lv*11+R(26),e:c.add(g?`<g class="float">${OBJ.star}</g>`:storm,ig)})};
  rain(40+R(100),110,true);rain(220+R(100),10,true);rain(40+R(100),-100,false);
  c.frame(dt=>{const s=dt/1000,v=230*s;if(k.l)x-=v;if(k.r)x+=v;if(k.u)y-=v;if(k.d)y+=v;x=clamp(x,24,156);y=clamp(y,90,390);const t=Math.sin(c.now()/500)*5;move(ka,x,y,` rotate(${t.toFixed(1)})`);move(kb,360-x,y,` rotate(${(-t).toFixed(1)})`);
   sp-=dt;if(sp<=0){sp=Math.max(330,760-c.lv*40);last^=Math.random()<.65?1:0;const g=Math.random()<.58,px=(last?206:26)+R(128);rain(px,TOP,g)}
   for(const o of[...it]){o.y+=o.v*s;move(o.e,o.x,o.y);const d=Math.min(Math.hypot(o.x-x,o.y-y),Math.hypot(o.x-360+x,o.y-y));if(o.g&&d<33){drop(o);c.good(o.x,o.y-26)}else if(!o.g&&d<34&&c.now()>safe){safe=c.now()+1100;c.bad(o.x,o.y-26,'Zapped');for(const e of[ka,kb]){e.classList.add('hurt');c.after(1100,()=>e.classList.remove('hurt'))}}else if(o.y>LOW)drop(o)}});
  c.ans={state:()=>({x,y,it}),steer:(a,b)=>{x=a;y=b}}}});

// lines to trace: each gives a list of points about 6 apart
const even=f=>{const o=[];let l=null,d=0;for(let i=0;i<=1500;i++){const p=f(i/1500);if(l)d+=Math.hypot(p[0]-l[0],p[1]-l[1]);if(!l||d>=6){o.push(p);d=0}l=p}return o};
const LINE=[L=>{const A=46+L*6,n=1+Math.min(1.5,L*.16),q=R(2)?1:-1;return t=>[40+280*t,226+q*A*Math.sin(t*n*2*Math.PI)]},
 L=>{const n=1.15+Math.min(.9,L*.08),q=R(2)?1:-1;return t=>{const r=142-104*t,a=-Math.PI/2+q*t*n*2*Math.PI;return[180+r*Math.cos(a),226+r*Math.sin(a)]}},
 L=>{const A=44+L*5,n=1+Math.min(1.2,L*.13),q=R(2)?1:-1;return t=>[180+q*A*Math.sin(t*n*2*Math.PI),378-300*t]},
 L=>{const q=R(2)?1:-1;return t=>{const a=t*1.86*Math.PI+Math.PI/2+.32;return[180+q*138*Math.cos(a),226+(78+L*4)*Math.sin(2*a)]}},
 L=>{const m=3+Math.min(3,Math.floor(L/3)),A=64+L*5,q=R(2)?1:-1;return t=>{const z=t*m,i=Math.floor(z),f=z-i;return[44+272*t,226+q*(i%2?1-2*f:2*f-1)*A]}}];
G.push({id:'trace',name:'Steady Trace',skill:'coordination',secs:60,blurb:'Follow the line without slipping off',
 how:['Put your finger on the ring and follow the line to the flag.','Beads give points as you pass over them.','Slip off and you pick up again from where you left the line.'],
 run(c){c.base=60;c.auto=6;let p=[],i=0,on=false,down=false,at0=null,tol=24,beads=[],kx=0,ky=0,slip=0,lock=0,was=-1;c.draw('<g id="ln"></g><g id="pn"></g>');const ln=c.el.querySelector('#ln'),pn=c.el.querySelector('#pn');ttl(c,'Follow the line to the flag');
  const d=a=>'M'+a.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L');
  const deal=()=>{const L=c.lv;let q;do q=R(L<1?3:LINE.length);while(q===was);was=q;p=even(LINE[q](L));i=0;on=false;tol=Math.max(13,25-L*1.1);const N=p.length;beads=range(6).map(b=>Math.round((b+1)*(N-1)/7));[kx,ky]=p[0];const[ex,ey]=p[N-1];
   ln.innerHTML=`<path d="${d(p)}" fill="none" stroke="${c.k.d}" stroke-width="${(tol*2).toFixed(0)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d(p)}" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" opacity=".7"/><path id="dn" fill="none" stroke="#ffe27a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>${beads.map(b=>`<circle class="bd" cx="${p[b][0].toFixed(1)}" cy="${p[b][1].toFixed(1)}" r="7" fill="#8fe3ff"/>`).join('')}<g transform="translate(${ex.toFixed(1)} ${ey.toFixed(1)})"><path d="M0 0V-34" stroke="#fff" stroke-width="4" stroke-linecap="round"/><path d="M0 -35L22 -26L0 -17Z" fill="#ff8e76"/><circle r="6" fill="#fff"/></g>`;pn.innerHTML='<circle r="17" fill="#ffe27a" opacity=".35"/><circle r="17" fill="none" stroke="#ffe27a" stroke-width="5"/><circle r="6" fill="#fff"/>';show()};
  const by=(y,n)=>y<120?y+48:y-n;     // bubbles go under the line near the top, clear of the words
  const show=()=>{move(pn,p[i][0],p[i][1]);if(i)ln.querySelector('#dn').setAttribute('d',d(p.slice(0,i+1)))};
  const step=(x,y)=>{if(c.now()<lock)return;if(!on){if(Math.hypot(x-p[i][0],y-p[i][1])<Math.max(20,tol))on=true;else return}
   let b=i,m=1e9;for(let j=Math.max(0,i-3);j<Math.min(p.length,i+9);j++){const q=Math.hypot(x-p[j][0],y-p[j][1]);if(q<m){m=q;b=j}}
   if(m>tol){on=false;if(c.now()>slip){slip=c.now()+700;c.bad(p[i][0],by(p[i][1],40),'Slipped')}return}
   if(b>i){i=b;const bs=ln.querySelectorAll('.bd');beads.forEach((q,j)=>{if(q<=i&&!bs[j].got){bs[j].got=true;bs[j].setAttribute('fill','#ffe27a');c.good(p[q][0],by(p[q][1],34),.8)}});if(i>=p.length-2){i=p.length-1;show();on=false;at0=null;lock=c.now()+420;c.good(p[i][0],by(p[i][1],44),2);c.after(400,deal);return}show()}};
  // a fast finger skips ahead between events, so walk the gap in small steps
  const go=(x,y)=>{const[a,b]=at0||[x,y],n=Math.max(1,Math.ceil(Math.hypot(x-a,y-b)/8));for(let q=1;q<=n;q++)step(a+(x-a)*q/n,b+(y-b)*q/n);at0=c.now()<lock?null:[x,y]};
  c.drag((e,t)=>{const q=c.pt(e);if(t==='pointerdown'){down=true;at0=null;e.preventDefault();go(q.x,q.y)}else if(t==='pointermove'&&down)go(q.x,q.y);else if(t!=='pointermove'){down=false;on=false;at0=null}});
  const k=hold(c,ALL);c.frame(dt=>{const s=150*dt/1000,a=(k.r?1:0)-(k.l?1:0),b=(k.d?1:0)-(k.u?1:0);if((a||b)&&!down){if(!on)[kx,ky]=p[i];const z=a&&b?.707:1;kx+=a*s*z;ky+=b*s*z;step(kx,ky)}});
  c.ans={ahead:n=>p[Math.min(p.length-1,i+n)],go,tol:()=>tol,ready:()=>c.now()>=lock};deal()}});
}
