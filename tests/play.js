// a bot plays every game from start to finish. Fails if a game breaks, never ends or never scores
// node tests/play.js all 3 0,3      games, plays of each, ranks
const {boot,sleep}=require('./h'),bot=require('./bot');
(async()=>{const only=process.argv[2]?.split(','),reps=+process.argv[3]||3,ranks=(process.argv[4]||'0,3').split(',').map(Number);const {w,errs}=boot();w.App;const idle=[];let n=0;
 for(const g of w.Engine.G){if(only&&only[0]!=='all'&&!only.includes(g.id))continue;n++;const row=[g.id.padEnd(9),g.target];
  for(const rk of ranks){const sc=[];let last;for(let r=0;r<reps;r++){bot.used.clear();let res=null;w.Engine.play(g,rk,w.document.getElementById('app'),x=>{res=x});await sleep(5);const ok=w.document.getElementById('okb');if(ok)ok.click();
    for(let i=0;i<200&&w.document.getElementById('over')&&!w.document.getElementById('over').hidden;i++)await sleep(5);
    const cu=w.Engine.cur,c=cu.c,b=bot(w,g.id,c);let t=0;while(w.Engine.cur===cu&&t<400){try{cu.tick(16);b(.016)}catch(e){errs.push(g.id+' '+e.stack);t=999}t+=.016;if(c.g.secs?t>g.secs+.1:c.el.classList.contains('done'))break}
    await sleep(30);const n=w.document.querySelector('[data-n]');if(n){n.click()}for(let i=0;i<100&&!res;i++)await sleep(5);if(!res){errs.push(g.id+' never ended');break}last={...res,lv:Math.round(c.lv),t:Math.round(t)};sc.push(res.score);if(!(res.right>0&&res.score>0))idle.push(g.id+' at rank '+rk)}
   row.push(`r${rk}: ${Math.round(sc.reduce((a,b)=>a+b,0)/sc.length)} [${Math.min(...sc)}-${Math.max(...sc)}] ok${last?.right} bad${last?.wrong} lv${last?.lv} ${last?.t}s`)}
  console.log(row.join(' | '))}
 console.log(n+' games played, script errors: '+errs.length,[...new Set(errs)].slice(0,6).join('\n'),idle.length?'\nnever scored: '+idle.join(', '):'');process.exit(n&&!errs.length&&!idle.length?0:1)})();
