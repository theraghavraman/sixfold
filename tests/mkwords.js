const fs=require('fs');
const w=fs.readFileSync(__dirname+'/../node_modules/word-list/words.txt','utf8').split('\n').filter(x=>/^[a-z]{3,8}$/.test(x)&&!/q/.test(x)).sort();
let p='',o='';for(const x of w){let i=0;while(i<9&&i<p.length&&p[i]===x[i])i++;o+=i+x.slice(i);p=x}
fs.writeFileSync(__dirname+'/../source/words.js','// Word list for the two spelling games: every 3 to 8 letter word, sorted. Each entry is the number of letters\n// it shares with the word before it, then the rest. Source: npm "word-list" (MIT).\nwindow.WORDS="'+o+'";\n');
const back=[];let q='';for(const m of o.matchAll(/(\d)([a-z]*)/g)){q=q.slice(0,+m[1])+m[2];back.push(q)}
console.log(w.length,o.length,JSON.stringify(back)===JSON.stringify(w));
