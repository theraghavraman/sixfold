// save each screen's real markup, with sample history, so a page renderer can draw it
const {boot}=require('./h'),fs=require('fs');
const css=fs.readFileSync(__dirname+'/../source/style.css','utf8');
const now=Date.now(),D=864e5,store={me:{setup:true,goals:['memory','language'],sound:true,resetAt:0,today:null,at:1},plays:[]};
const {w}=boot();const G=w.Engine.G;let n=0;
for(let d=24;d>=0;d--){if(d===9||d===15||d===16)continue;for(let i=0;i<(d?4+d%3:2);i++){const g=G[(n++*5)%19];const f=.45+(24-d)*.022+((n*37)%10)/40;store.plays.push([now-d*D-i*1000-60000,g.id,Math.round(g.target*f/5)*5,20,3,12])}}
const out=(name,win)=>fs.writeFileSync(`${__dirname}/out/pages/${name}.html`,`<!DOCTYPE html><html><head><meta charset="utf-8"><style>${css}</style></head><body>${win.document.getElementById('app').outerHTML}</body></html>`);
fs.mkdirSync(__dirname+'/out/pages',{recursive:true});
out('welcome',boot().w);
const b=boot({store}).w,S=b.Store;
const l=S.today();for(const id of l.slice(0,2))S.add(id,{score:Math.round(S.by(id).target*.8/5)*5,right:22,wrong:2,best:14});
for(const v of ['today','games','progress','you']){b.App.show(v);out(v,b)}
b.App.show('pre','ice');out('pre',b);b.App.show('pre','shoal');out('pre2',b);
// a real result screen
b.Engine.play=(g,r,h,done)=>done({score:4380,right:31,wrong:3,best:15});b.App.show('pre','half');b.document.querySelector('#playb').click();out('result',b);
b.App.open(['glow','ice','twins'],2,'Memory run');b.App.q.got=[{id:'glow',score:3200},{id:'ice',score:4100}];b.document.querySelector('#playb').click();b.document.querySelector('#nextb').click();out('done',b);
process.exit();
