import * as T from './vendor/three.module.min.js';
import {HDRLoader} from './vendor/HDRLoader.js';

export async function fetchStudioCapture(){
  const embedded=document.getElementById('sgh-photo-hdr');
  let bytes;
  if(embedded){
    const raw=atob(embedded.textContent.trim());
    bytes=Uint8Array.from(raw,c=>c.charCodeAt(0)).buffer;
  }else{
    const reply=await fetch('./orbital/studio/studio_small_09_1k.hdr');
    if(!reply.ok)throw new Error('Studio HDRI '+reply.status);
    bytes=await reply.arrayBuffer();
  }
  const hdr=new HDRLoader().parse(bytes);
  const texture=new T.DataTexture(hdr.data,hdr.width,hdr.height,T.RGBAFormat,hdr.type);
  texture.mapping=T.EquirectangularReflectionMapping;
  texture.colorSpace=T.LinearSRGBColorSpace;
  texture.minFilter=texture.magFilter=T.LinearFilter;
  texture.flipY=true;texture.needsUpdate=true;
  return texture;
}
