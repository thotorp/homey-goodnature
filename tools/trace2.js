const sharp=require('sharp'); const ImageTracer=require('imagetracerjs'); const fs=require('fs'); const path=require('path');
const root = path.join(__dirname, '..');
(async()=>{
  const {data,info}=await sharp(path.join(root,'art','logo.png')).resize(680,680,{fit:'fill'}).ensureAlpha().raw().toBuffer({resolveWithObject:true});
  const imgd={width:info.width,height:info.height,data:new Uint8ClampedArray(data)};
  const svg=ImageTracer.imagedataToSVG(imgd,{
    pal:[{r:242,g:101,b:34,a:255},{r:255,g:255,b:255,a:255}],
    colorsampling:0, numberofcolors:2, pathomit:6, ltres:1, qtres:1,
    strokewidth:0, linefilter:true, scale:1, roundcoords:1, viewbox:true, desc:false
  });
  fs.writeFileSync(path.join(root,'assets','icon.svg'), svg);
  console.log('icon.svg bytes', svg.length, 'paths', (svg.match(/<path/g)||[]).length);
  await sharp(Buffer.from(svg)).resize(360,360).png().toFile(path.join(root,'art','_ittrace.png'));
  console.log('preview done');
})().catch(e=>{console.error(e);process.exit(1);});
