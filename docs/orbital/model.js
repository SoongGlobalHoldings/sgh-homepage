import * as T from './vendor/three.module.min.js';

export const DESIGN = Object.freeze({
  wide: {radius:3.16, width:.63, thickness:.103, bevel:.047, tilt:73, bearing:41},
  slim: {radius:2.94, width:.26, thickness:.079, bevel:.036, tilt:54, bearing:-27},
  sphereRadius:.68
});
const rad = T.MathUtils.degToRad;

// Rounded rectangle in radial/axial space. Sweep it around the local Z axis.
// The axial dimension is the broad face of the ribbon, not the tube radius.
export function ribbonGeometry({radius,width,thickness,bevel}, steps=224) {
  const a=thickness/2, b=width/2, q=Math.min(bevel,a-.001,b-.001);
  const ring=[];
  for (let corner=0;corner<4;corner++) {
    const axis=corner*Math.PI/2;
    const cx=(corner===0||corner===3?1:-1)*(a-q);
    const cy=(corner<2?1:-1)*(b-q);
    for(let k=0;k<=8;k++){
      const angle=axis+k*Math.PI/16;
      const x=cx+Math.cos(angle)*q;
      const z=cy+Math.sin(angle)*q;
      ring.push([x,z,Math.cos(angle),Math.sin(angle)]);
    }
  }
  const p=[],n=[],uv=[],indices=[], cols=ring.length+1;
  for(let i=0;i<=steps;i++){
    const t=i/steps*2*Math.PI, ct=Math.cos(t), st=Math.sin(t);
    for(let k=0;k<=ring.length;k++){
      const [offset,z,nr,nz]=ring[k%ring.length];
      p.push((radius+offset)*ct,(radius+offset)*st,z);
      n.push(nr*ct,nr*st,nz);
      uv.push(i/steps,k/ring.length);
      if(i<steps&&k<ring.length){
        const at=i*cols+k;
        indices.push(at,at+cols,at+cols+1,at,at+cols+1,at+1);
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  g.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);
  g.computeBoundingSphere();
  return g;
}

function hairline() {
  const w=512,h=64,data=new Uint8Array(w*h*4);
  const wave=(x,k)=>Math.sin(x*k*2*Math.PI/w);
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
    const stripe=127+14*wave(x+y*.028,121)+11*wave(x,169)+8*wave(x-y*.03,83)+6*wave(x,31);
    const i=(y*w+x)*4;
    data[i]=data[i+1]=data[i+2]=stripe;data[i+3]=255;
  }
  const map=new T.DataTexture(data,w,h,T.RGBAFormat);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;
  map.needsUpdate=true;
  return map;
}

function orient(spec){
  const twist=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),rad(spec.bearing));
  const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),rad(spec.tilt));
  return twist.multiply(tilt);
}

export function makeOrbitalObject(mobile=false){
  const scratch=hairline();
  const steel=(color,roughness,bumpScale)=>new T.MeshPhysicalMaterial({
    color, metalness:1, roughness, bumpMap:scratch, bumpScale, envMapIntensity:1.08
  });
  const group=new T.Group();group.name='SGH_ORBITAL_OBJECT';
  const wide=new T.Mesh(ribbonGeometry(DESIGN.wide,mobile?196:336),steel(0xe0e2e5,.207,.010));
  const slim=new T.Mesh(ribbonGeometry(DESIGN.slim,mobile?168:296),steel(0xd7d9dc,.178,.004));
  const orb=new T.Mesh(new T.SphereGeometry(DESIGN.sphereRadius,mobile?52:88,mobile?32:56),new T.MeshPhysicalMaterial({
    color:0xedefF2, metalness:1, roughness:.094, envMapIntensity:1.12
  }));
  wide.name='RIBBON_01_WIDE';slim.name='RIBBON_02_NARROW';orb.name='CENTER_CHROME';
  const qWide=orient(DESIGN.wide),qSlim=orient(DESIGN.slim);
  wide.quaternion.copy(qWide);slim.quaternion.copy(qSlim);
  group.add(wide,slim,orb);
  return {group,wide,slim,orb,qWide,qSlim,dispose(){
    for(const part of group.children){part.geometry.dispose();part.material.dispose()}
    scratch.dispose();
  }};
}

// Linear HDR reflection rig: softboxes, luminous strips, charcoal flags,
// and a blue cyclorama. All values are generated locally, with no photo/HDRI.
export function makeStudio(renderer,mobile=false){
  const w=mobile?256:512,h=w/2,pixels=new Uint16Array(w*h*4);
  const smooth=T.MathUtils.smoothstep;
  // Bright cores taper into feathered elliptical wings. No emissive rectangle
  // or harsh cut-out is reflected by the convex polished parts.
  const boxes=[
    [[-.62,.70,.36],.71,.34,3.45,[1,.986,.967],-.38],
    [[ .63,.51,-.63],.57,.25,3.05,[.93,.976,1],.22],
    [[ .76,-.32,.46],.57,.18,1.65,[.95,.979,1],.28],
    [[-.80,-.43,-.22],.61,.26,.96,[.88,.943,1],-.16],
    [[ .01,.97,-.22],.79,.34,1.12,[1,.991,.983],.52],
  ].map(([pos,sx,sy,power,tint,roll])=>{
    const d=new T.Vector3(...pos).normalize();
    const u0=new T.Vector3().crossVectors(new T.Vector3(0,1,0),d).normalize();
    const v0=new T.Vector3().crossVectors(d,u0).normalize();
    const u=u0.clone().multiplyScalar(Math.cos(roll)).addScaledVector(v0,Math.sin(roll));
    return {d,u,v:new T.Vector3().crossVectors(d,u).normalize(),sx,sy,power,tint};
  });
  const d=new T.Vector3(),half=T.DataUtils.toHalfFloat;
  for(let y=0;y<h;y++){
    const phi=((y+.5)/h-.5)*Math.PI;
    for(let x=0;x<w;x++){
      const theta=((x+.5)/w-.5)*Math.PI*2;
      d.set(Math.cos(phi)*Math.cos(theta),Math.sin(phi),Math.cos(phi)*Math.sin(theta));
      const fill=.032+.123*smooth(d.y,-.55,.79)+.021*Math.max(0,-d.z);
      const horizon=.076*Math.exp(-Math.pow((d.y+.29)/.29,2))*(.32+.68*Math.max(0,d.x));
      const shade=.56+.44*smooth(d.x,-.8,.40);
      const cool=Math.max(0,-d.z)*.049+Math.max(0,d.x)*.019;
      let r=(fill*.86+horizon*.85)*shade,g=(fill*.93+horizon*.93)*shade,b=(fill*(1+cool)+horizon)*shade;
      for(const l of boxes){
        const f=d.dot(l.d);if(f<.24)continue;
        const ax=d.dot(l.u)/f/l.sx, ay=d.dot(l.v)/f/l.sy;
        const elliptical=Math.sqrt(ax*ax+ay*ay);
        const core=Math.exp(-1.75*Math.pow(elliptical,2.75));
        const feather=Math.exp(-1.34*elliptical*elliptical);
        const gain=(core*.71+feather*.29)*l.power;
        r+=gain*l.tint[0];g+=gain*l.tint[1];b+=gain*l.tint[2];
      }
      const i=(y*w+x)*4;pixels[i]=half(r);pixels[i+1]=half(g);pixels[i+2]=half(b);pixels[i+3]=half(1);
    }
  }
  const data=new T.DataTexture(pixels,w,h,T.RGBAFormat,T.HalfFloatType);
  data.mapping=T.EquirectangularReflectionMapping;data.colorSpace=T.LinearSRGBColorSpace;
  data.minFilter=data.magFilter=T.LinearFilter;data.needsUpdate=true;
  const pmrem=new T.PMREMGenerator(renderer);
  const filtered=pmrem.fromEquirectangular(data);
  data.dispose();pmrem.dispose();
  return filtered;
}
