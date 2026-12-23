// Put everything in source/ into one file, Sixfold.html, that opens on its own.
// node build.js          write it
// node build.js --check  only say whether it is up to date
const fs=require('fs'),path=require('path'),S=path.join(__dirname,'source'),OUT=path.join(__dirname,'Sixfold.html');
const read=f=>fs.readFileSync(path.join(S,f),'utf8');
const html=read('index.html')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css').replace('url(lexend.woff2)',()=>'url(data:font/woff2;base64,'+fs.readFileSync(path.join(S,'lexend.woff2'),'base64')+')')+'</style>')
 .replace(/<script src="([\w-]+\.js)"(?: async)?><\/script>/g,(_,f)=>'<script>\n'+read(f)+'</script>');
if(/<script src=|href="style\.css"|url\(lexend/.test(html)){console.error('Something in index.html was not put in the file');process.exit(1)}
if(process.argv.includes('--check')){const ok=fs.existsSync(OUT)&&fs.readFileSync(OUT,'utf8')===html;console.log(ok?'Sixfold.html matches source/':'Sixfold.html is out of date. Run: npm run build');process.exit(ok?0:1)}
fs.writeFileSync(OUT,html);console.log('Sixfold.html written,',Math.round(html.length/1024),'KB');
