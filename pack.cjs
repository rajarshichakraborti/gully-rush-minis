// Export a single file for offline play.
const fs=require('node:fs'),path=require('node:path');
const dest=process.argv[2];if(!dest)throw Error('Supply an output path');
const read=n=>fs.readFileSync(path.join('docs',n),'utf8').trimEnd();
const embed=(n,m)=>'data:'+m+';base64,'+fs.readFileSync(path.join('docs',n)).toString('base64');
const file=read('index.html')
 .replace('href="logo.svg"',()=> 'href="'+embed('logo.svg','image/svg+xml')+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+read('style.css')+'</style>')
 .replace('src="logo.svg"',()=>'src="'+embed('logo.svg','image/svg+xml')+'"')
 .replace(/<script src="([\w.]+)"><\/script>/g,(_,n)=>'<script>'+read(n).replace("sky.src='sky.jpg'",()=>"sky.src='"+embed('sky.jpg','image/jpeg')+"'")+'</script>');
if(file.includes('src="logo.svg"')||file.includes('script src=')||file.includes("sky.src='sky.jpg'"))throw Error('Incomplete export');
fs.writeFileSync(dest,file);console.log('Arcade ready',fs.statSync(dest).size,'bytes');
