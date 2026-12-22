// draw each board to a PNG in tests/out/shots after some play, using the real board markup
// node tests/shots.js all        or a list of games: ink,tower
const {boot,sleep}=require('./h'),bot=require('./bot'),{Resvg}=require('@resvg/resvg-js'),fs=require('fs');const O=__dirname+'/out/shots/';fs.mkdirSync(O,{recursive:true});
(async()=>{const {w,errs}=boot(),rk=+(process.argv[3]||2),secs=+(process.argv[4]||7);const ids=(process.argv[2]||'all')==='all'?w.Engine.G.map(g=>g.id):process.argv[2].split(',');
for(const id of ids){const g=w.Store.by(id);bot.used.clear();w.Engine.play(g,rk,w.document.getElementById('app'),()=>{});await sleep(5);w.document.getElementById('okb')?.click();for(let i=0;i<200&&!w.document.getElementById('over').hidden;i++)await sleep(5);
 const cu=w.Engine.cur,b=bot(w,id,cu.c);for(let t=0;t<secs;t+=.016){cu.tick(16);b(.016)}if(id==='streets')for(let q=0;q<400&&!w.document.querySelector('#v3');q++)cu.tick(50)
 const k=w.Art.SK[g.skill];await sleep(40);let s=w.document.getElementById('board').outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replace(/viewBox="0 0 360 440"/,'viewBox="-10 0 380 440" width="380" height="440"').replace(/ aria-[a-z]+="[^"]*"/g,'');
 s=s.replace(/(<svg[^>]*>)/,`$1<rect x="-400" y="-10" width="1200" height="500" fill="${k.k}"/><style>#v3{clip-path:none}.pop rect{fill:#17292d}.pop text{fill:#fff}.pop.ok rect{fill:#fff}.pop.ok text{fill:#17292d}.off{opacity:0}.spark{opacity:.18}</style>`);
 fs.writeFileSync(O+id+'.png',new Resvg(s,{font:{fontDirs:[process.env.HOME+'/.fonts'],defaultFontFamily:'Lexend',loadSystemFonts:false}}).render().asPng())}
console.log(ids.length,'boards drawn in tests/out/shots, script errors:',errs.length,errs.slice(0,3).join('\n'));process.exit(errs.length?1:0)})();
