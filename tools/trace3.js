const sharp=require('sharp'),potrace=require('potrace'),fs=require('fs'),path=require('path');
const root = path.join(__dirname, '..');
(async()=>{
  const bin=await sharp(path.join(root,'art','logo.png')).resize(1200,1200,{fit:'fill'}).greyscale().threshold(190).negate().png().toBuffer();
  // wordmark only: no background rect -> transparent; Homey tints it white on the brand circle
  const svg=await new Promise((res,rej)=>potrace.trace(bin,{color:'#ffffff',threshold:128,turdSize:2,optTolerance:0.4},(e,s)=>e?rej(e):res(s)));
  fs.writeFileSync(path.join(root,'assets','icon.svg'),svg);
  console.log('icon bytes',svg.length,'| has <rect>:',/<rect/.test(svg));
  // SIMULATE Homey: white silhouette on the orange brand circle
  const circle=Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="420" height="420"><circle cx="210" cy="210" r="210" fill="#F26522"/></svg>');
  const mark=await sharp(path.join(root,'assets','icon.svg')).resize(330,330,{fit:'contain',background:{r:0,g:0,b:0,alpha:0}}).toBuffer();
  await sharp(circle).composite([{input:mark,gravity:'center'}]).png().toFile(path.join(root,'art','_appicon_sim.png'));
  console.log('sim done');
})().catch(e=>{console.error(e);process.exit(1);});
