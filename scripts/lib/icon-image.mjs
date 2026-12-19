import sharp from 'sharp';
import {decodeIco,isIco} from 'icojs';

// ICO frames are decoded at build time; only the resulting WebP reaches visitors.
export async function prepareIcon(bytes,{status=200,contentType='image/png'}={}){
  try{
    if(!/^image\//i.test(contentType))throw Error(`not-an-image:${contentType||'no-content-type'}`);
    if(bytes.length>2*1024*1024)throw Error('over-2mb');
    let image=bytes;
    if(isIco(bytes)){
      const frames=(await decodeIco(bytes,'image/png')).filter(frame=>frame.width>=32&&frame.height>=32);
      frames.sort((a,b)=>b.width*b.height-a.width*a.height);
      if(!frames.length)throw Error('under-32px');
      image=Buffer.from(frames[0].buffer);
    }
    const processor=sharp(image,{limitInputPixels:16_000_000}),metadata=await processor.metadata();
    if((metadata.width??0)<32||(metadata.height??0)<32)throw Error('under-32px');
    if(bytes.length<1024){
      const {data,info}=await processor.clone().resize(32,32).removeAlpha().toColourspace('srgb').raw().toBuffer({resolveWithObject:true});
      let grayscale=true,solid=true;
      for(let i=0;i<data.length;i+=info.channels){
        if(Math.abs(data[i]-data[i+1])>3||Math.abs(data[i+1]-data[i+2])>3)grayscale=false;
        if(data[i]!==data[0]||data[i+1]!==data[1]||data[i+2]!==data[2])solid=false;
      }
      if(grayscale||solid)throw Error('under-1kb-monochrome-placeholder');
    }
    return image;
  }catch(error){throw Object.assign(error,{status});}
}
