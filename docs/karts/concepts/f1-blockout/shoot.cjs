const {chromium}=require('playwright'); const fs=require('fs');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM??'/opt/pw-browsers/chromium',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--allow-file-access-from-files']});
const p=await b.newPage({viewport:{width:1536,height:1024}});const e=[];p.on('pageerror',x=>e.push(x.message));p.on('console',m=>{if(m.type()==='error')e.push(m.text())});
await p.goto('file://'+__dirname+'/page.html');await p.waitForFunction('window.ready',null,{timeout:60000});
for(const v of ['front','angled','side','back']){const d=await p.evaluate(v=>render(v),v);fs.writeFileSync(`${__dirname}/block-${v}.png`,Buffer.from(d.split(',')[1],'base64'));}
console.log('errors',JSON.stringify(e));await b.close();})();
