const sharp=require('sharp'); const potrace=require('potrace'); const fs=require('fs'); const path=require('path');
const root = path.join(__dirname, '..');
(async()=>{
  const bin = await sharp(path.join(root,'art','logo.png')).resize(1200,1200,{fit:'fill'}).greyscale().threshold(190).negate().png().toBuffer();
  const svg = await new Promise((res,rej)=>potrace.trace(bin,{color:'#ffffff',background:'#F26522',threshold:128,turdSize:2,optTolerance:0.4},(e,s)=>e?rej(e):res(s)));
  fs.writeFileSync(path.join(root,'assets','icon.svg'), svg);
  console.log('icon.svg bytes', svg.length);
  await sharp(path.join(root,'assets','icon.svg'),{density:384}).resize(360,360).png().toFile(path.join(root,'art','_icontrace.png'));
  console.log('preview done');
})().catch(e=>{console.error(e);process.exit(1);});
