const sharp=require('sharp'); const path=require('path'); const root = path.join(__dirname, '..');
const CAP=path.join(root,'art','smartcap.png');
async function sq(out,s){
  const pad=Math.round(s*0.08);
  const inner=await sharp(CAP).resize(s-pad*2,s-pad*2,{fit:'contain',background:{r:255,g:255,b:255,alpha:0}}).toBuffer();
  await sharp({create:{width:s,height:s,channels:4,background:{r:255,g:255,b:255,alpha:1}}})
    .composite([{input:inner,gravity:'center'}]).png().toFile(path.join(root,out));
  console.log('device',out,s);
}
(async()=>{
  await sq('drivers/trap/assets/images/small.png',75);
  await sq('drivers/trap/assets/images/large.png',500);
  await sq('drivers/trap/assets/images/xlarge.png',1000);
})().catch(e=>{console.error(e);process.exit(1);});
