const sharp=require('sharp'); const path=require('path'); const root = path.join(__dirname, '..');
const forest=path.join(root,'art','forest.webp');
async function cover(out,w,h){ await sharp(forest).resize(w,h,{fit:'cover',position:'attention'}).png().toFile(path.join(root,out)); console.log('app',out,`${w}x${h}`);}
(async()=>{
  await cover('assets/images/small.png',250,175);
  await cover('assets/images/large.png',500,350);
  await cover('assets/images/xlarge.png',1000,700);
  // icon preview on brand-green, as it appears on the app tile
  await sharp(path.join(root,'assets','icon.svg'),{density:384}).resize(300,300,{fit:'contain',background:'#78BE20'}).extend({top:40,bottom:40,left:40,right:40,background:'#78BE20'}).png().toFile(path.join(root,'art','_iconpreview.png'));
  console.log('icon preview done');
})().catch(e=>{console.error(e);process.exit(1);});
