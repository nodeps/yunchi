import * as T from 'three'
import {rng,texture,mesh,PI,emblem} from './model.js'
function paving(){
 const rand=rng(133)
 const map=texture(2048,1536,(c,w,h)=>{
 c.fillStyle='#272432';c.fillRect(0,0,w,h)
 const a=204.8,b=128
 for(let j=0;j<12;j++)for(let i=-1;i<11;i++){
 const x=i*a+(j%2)*a/2,y=j*b,f=rand()*29+102
 c.fillStyle='rgb('+f+','+(f+3)+','+(f+7)+')'
 c.beginPath();c.roundRect(x+1.5,y+1,a-2.9,b-2.8,3);c.fill()
 c.fillStyle='#c9c5b3';c.fillRect(x+4,y+2,a-8,1.46)
 c.fillStyle='#73747e';c.fillRect(x+2,y+3,1.8,b-7)
 }
 for(let side of [-1,1]){
 const x=w/2+side*923
 c.fillStyle='#533b32';c.fillRect(x-31,0,62,h)
 c.fillStyle='#deab5e'
 for(let z of [-1,1]){c.fillRect(x+z*27-2,0,4,h);c.fillRect(x+z*18,0,1,h)}
 for(let j=0;j<24;j++){c.save();c.translate(x,j*64+32);c.rotate(PI/4);c.fillRect(-10,-10,20,20);c.restore()}
 }
 for(let j=0;j<42000;j++){
 c.fillStyle=rand()<.5?'rgba(247,237,199,.087)':'rgba(30,20,28,.12)'
 c.fillRect(rand()*w,rand()*h,rand()*6,rand()*2)
 }
 let img=c.getImageData(0,0,w,h),p=img.data
 for(let size of [2,8,24,64,128]){
 let cols=Math.ceil(w/size)+1,tab=Array.from({length:cols*(Math.ceil(h/size)+1)},()=>rand()-.5)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
 const i=(y*w+x)*4,x0=x/size|0,y0=y/size|0,dx=x/size-x0,dy=y/size-y0,k=x0+y0*cols
 const noise=((tab[k]*(1-dx)+tab[k+1]*dx)*(1-dy)+(tab[k+cols]*(1-dx)+tab[k+cols+1]*dx)*dy)*(size==2?27:17)
 for(let j=0;j<3;j++)p[i+j]+=noise
 }
 }
 c.putImageData(img,0,0)
 })
 map.wrapT=T.RepeatWrapping;map.anisotropy=8
 return map
}
export function road(scene){
 const rt=new T.WebGLRenderTarget(640,360,{generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter})
 const size=new T.Vector2(1,1)
 let material=new T.MeshStandardMaterial({map:paving(),roughness:.52,color:0xece2d4})
 material.onBeforeCompile=s=>{
  s.uniforms.mirror={value:rt.texture};s.uniforms.resolution={value:size}
  s.fragmentShader='uniform sampler2D mirror; uniform vec2 resolution;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   vec2 uv0=gl_FragCoord.xy/resolution;
   vec2 mUV=vec2(uv0.x,1.-uv0.y);
   float n=diffuseColor.g-.16;
   vec3 ref=texture2D(mirror,mUV+vec2(n*.041,n*.165),1.6).rgb;
   float wet=clamp(.235+n*.92,.01,.42);
   outgoingLight=mix(outgoingLight,ref,wet);
   float sheen=exp(-abs(uv0.x-.628)*13.)*smoothstep(.0,.48,uv0.y);
   outgoingLight+=vec3(1.,.65,.27)*sheen*clamp(.32+n*2.,.01,.63);
   #include <opaque_fragment>`)
 }
 let b=new T.PlaneGeometry(18,240,1,120);b.rotateX(-Math.PI/2)
 let o=mesh(scene,b,material);o.castShadow=false;o.frustumCulled=false
 let a=b.attributes.position,uv=b.attributes.uv,cam=new T.PerspectiveCamera()
 return {update(s,X){
 for(let j=0;j<=120;j++){
 let d=Math.floor(s.d/2)*2-12+(120-j)*2
 for(let i=0;i<2;i++){a.setXYZ(j*2+i,X(d)+(i?9:-9),0,s.d-d);uv.setXY(j*2+i,i,d/13.5)}
 }
 a.needsUpdate=uv.needsUpdate=true
 },reflect(r,camera){
 r.getDrawingBufferSize(size)
 rt.setSize(Math.ceil(size.x*.38),Math.ceil(size.y*.38))
 cam.copy(camera);cam.layers.set(2);cam.position.y*=-1;cam.rotation.x*=-1;cam.rotation.z*=-1
 o.visible=false;r.setRenderTarget(rt);r.render(scene,cam);r.setRenderTarget(null);o.visible=true
 }}
}
