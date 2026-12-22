// every game has its own name, its own picture and enough company in its skill. Draws all the pictures on one sheet
const {boot}=require('./h'),assert=require('assert'),{Resvg}=require('@resvg/resvg-js'),fs=require('fs');const {w,errs}=boot(),G=w.Engine.G,ids=G.map(g=>g.id);
assert.deepEqual(ids.filter(i=>!w.Art.SCENE[i]),[],'games with no picture');assert.equal(new Set(ids).size,ids.length,'ids are unique');assert.equal(new Set(G.map(g=>g.name)).size,ids.length,'names are unique');
for(const g of G){assert(g.how.length===3&&g.how.every(Boolean),g.id+' has three how-to lines');assert(g.target>0&&(g.secs>0||g.rounds>0),g.id+' has a target and a length')}
for(const s of Object.keys(w.Art.SK)){const n=G.filter(g=>g.skill===s).length;assert(n>=8,s+' has only '+n+' games')}
const N=8,rows=Math.ceil(ids.length/N);let h=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${N*210} ${rows*140}" width="1680">`;
ids.forEach((id,i)=>{h+=`<svg x="${(i%N)*210+5}" y="${Math.floor(i/N)*140+5}" width="200" height="130" viewBox="0 0 200 130">${w.Art.SCENE[id]().replace(/^<svg[^>]*>/,'').replace(/<\/svg>$/,'')}</svg>`});
fs.mkdirSync(__dirname+'/out',{recursive:true});fs.writeFileSync(__dirname+'/out/scenes.png',new Resvg(h+'</svg>',{font:{fontDirs:[process.env.HOME+'/.fonts'],defaultFontFamily:'Lexend',loadSystemFonts:true}}).render().asPng());
console.log('scenes ok,',ids.length,'games, script errors:',errs.length);process.exit(errs.length?1:0);
