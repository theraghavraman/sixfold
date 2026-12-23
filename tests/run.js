// npm test: every check at once, each in its own process
const {spawn}=require('child_process'),path=require('path'),{boot}=require('./h');
const ids=boot().w.Engine.G.map(g=>g.id),N=5,part=k=>ids.filter((_,i)=>i%N===k).join(',');
const jobs=[['build','../build.js','--check'],['flow','flow.js'],['drag','drag.test.js'],['words','words.test.js'],['scenes','scenes.test.js'],['edge','edge.test.js'],['answers','answers.test.js'],...Array.from({length:N},(_,k)=>['play '+(k+1),'play.js',part(k),'1','0,3'])];
const t0=Date.now();Promise.all(jobs.map(([n,f,...a])=>new Promise(done=>{const p=spawn(process.execPath,[path.join(__dirname,f),...a]);let o='';p.stdout.on('data',d=>o+=d);p.stderr.on('data',d=>o+=d);p.on('close',c=>{const l=o.trim().split('\n');console.log((c?'FAIL ':'pass ')+n.padEnd(8)+(c?'\n'+o:l[l.length-1]));done(!c)})}))).then(r=>{const bad=r.filter(x=>!x).length;console.log(`${r.length-bad} of ${r.length} passed in ${Math.round((Date.now()-t0)/1000)}s`);process.exit(bad?1:0)});
