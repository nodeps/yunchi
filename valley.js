import * as T from 'three'
import {V,group,mesh,pack,PI,sin,cos,rng,ball,rod,box} from './model.js'
import {roof,lattice} from './architecture.js'
import {loft} from './skycraft.js'

// A periodic density field. The channels contain fBm, coarse billows,
// fine spray, and a light-facing derivative, in linear space.
function vapour(){
 const n=512,rand=rng(2711),data=new Uint8Array(n*n*4),f=new Float32Array(n*n),grain=new Float32Array(n*n)
 for(let size=8;size<=512;size*=2){
  const tile=Float32Array.from({length:size*size},()=>rand())
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const i=y*n+x,X=x/n*size,Y=y/n*size,a=X|0,b=Y|0,c=(a+1)%size,d=(b+1)%size
   const u=(X-a)**2*(3-2*(X-a)),v=(Y-b)**2*(3-2*(Y-b))
   const s=(tile[b*size+a]*(1-u)+tile[b*size+c]*u)*(1-v)+(tile[d*size+a]*(1-u)+tile[d*size+c]*u)*v
   f[i]+=(s-.5)*(.61*(8/size)**.76)
   if(size===16)data[4*i+1]=255*Math.min(1,Math.max(0,.5+f[i]))
   if(size>=64)grain[i]+=(s-.5)*(.66*(64/size)**.72)
  }
 }
 for(let i=0;i<n*n;i++){
  const d=f[(i+2*n+2)%(n*n)]-f[i]
  data[4*i]=255*Math.min(1,Math.max(0,.5+f[i]))
  data[4*i+2]=255*Math.min(1,Math.max(0,.5+grain[i]))
  data[4*i+3]=255*Math.min(1,Math.max(0,.5+4*d))
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

const mistShader=`
uniform sampler2D air;
uniform float time;
vec3 wisp(vec3 col,vec2 p,float amount,float speed){
 float t=time*speed;
 vec2 q=vec2(.54*p.x-t,p.y*.69);
 vec4 swirl=texture2D(air,q*vec2(.84,.79)+vec2(-.32*t,.05*t));
 vec4 billow=texture2D(air,q+vec2(swirl.g,swirl.r)*.101);
 float density=billow.r*.71+swirl.r*.29;
 float cover=smoothstep(.382,.69,density);
 vec3 tint=mix(vec3(.54,.73,.86),vec3(1.,.963,.85),smoothstep(.29,.74,density+.39*(billow.a-.5)));
 tint+=vec3(.19,.121,.064)*smoothstep(.46,.65,density)*(1.-smoothstep(.61,.79,density));
 return mix(col,tint,amount*cover);
}
`
export function firmament(scene,sky,windowUV){
 const uniforms={time:{value:0},air:{value:vapour()}}
 const dome=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
  uniforms:{...uniforms,atlas:{value:sky},windowUV:{value:windowUV}},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader:mistShader+`
  uniform sampler2D atlas;uniform vec4 windowUV;varying vec2 v;
  // Veins of falling water on the two distant ridges, in atlas space.
  float cataract(vec2 p,vec2 lip,float w,float length){
   vec2 u=(p-lip)*vec2(1./w,-1./length);
   float d=u.y;
   u.x+=.067*sin(9.*d+time)+.15*d;
   float a=(1.-smoothstep(.03,.64,abs(u.x)))*smoothstep(0.,.08,d)*(1.-smoothstep(.64,1.,d));
   return a*(.23+.76*texture2D(air,vec2(u.x*.21,.58*sqrt(max(d,0.))-time*.43)).r);
  }
  void main(){
   vec2 p=(v-vec2(.5,1.))*windowUV.xy+windowUV.zw;
   vec3 c=texture2D(atlas,p).rgb;
   float fog=smoothstep(.0,.14,p.y);
   c=mix(vec3(.61,.77,.81),c,fog);
   if(p.y>.393){
    float bank=.49*smoothstep(.393,.495,p.y)*exp(-abs(p.y-.545)*10.)+.27*smoothstep(.66,1.,p.y);
    c=wisp(c,vec2(2.9*p.x,p.y*3.1+.46*sin(4.*p.x)),bank,.008);
    c=wisp(c,vec2(1.92*p.x,4.29*p.y-.32*sin(9.*p.x)),smoothstep(.55,1.,p.y)*.246,.015);
   }else{
    float falls=cataract(p,vec2(.120,.266),.016,.163)+cataract(p,vec2(.897,.315),.014,.174)
    +cataract(p,vec2(.921,.335),.009,.121)+cataract(p,vec2(.839,.211),.009,.158);
    c=mix(c,vec3(.97,1.,1.),falls*.83);
    c=wisp(c,vec2(p.x*3.3,p.y*3.9),.93*(1.-smoothstep(.119,.385,p.y)),.027);
   }
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`,depthWrite:false,depthTest:false}))
 dome.frustumCulled=false;dome.renderOrder=-100;scene.add(dome)
 return uniforms
}

function torrent(parent,uniforms,x,y,z,w,h,seed){
 const geo=new T.PlaneGeometry(1,1,22,38),pos=geo.attributes.position
 for(let i=0;i<pos.count;i++){
  const u=pos.getX(i),v=.5-pos.getY(i)
  pos.setXYZ(i,u*w*(1+.34*v)+.29*sin(v*7+seed)*v,
   -.32*v-h*v*v,Math.min(5,w*.8)*(1-Math.exp(-4*v))+.34*cos(16*u+seed)-.7*u*u)
 }
 const mat=new T.ShaderMaterial({uniforms:{...uniforms,seed:{value:seed}},transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 st;uniform float time,seed;
  void main(){
   st=vec2(uv.x,1.-uv.y);
   vec3 p=position;
   p.x+=.13*st.y*sin(22.*uv.y+time*3.+seed)+2.19*pow(st.y,4.);
   p.z+=.061*sin(st.x*48.+seed+time*1.2);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
 fragmentShader:mistShader+`
  varying vec2 st;
  uniform float seed;
  void main(){
   float d=st.y;
   float t=time*.354+seed;
   float x=st.x+.012*sin(17.*d-2.*time)+.005*sin(27.*d-3.*time);
   vec4 a=texture2D(air,vec2(x*.85+seed,d*.26-t*.54));
   vec4 b=texture2D(air,vec2(x*1.67+seed,d*.71-t*1.39));
   float split=texture2D(air,vec2(x*.73+seed,seed)).g;
   float vein=.38*a.r+.24*b.r+.16*b.b+.22*split;
   float alpha=smoothstep(.21,.59,vein+.12*split)*smoothstep(.0,.22,min(st.x,1.-st.x)+.15*(split-.5));
   vec3 c=mix(vec3(.078,.27,.41),vec3(.88,.99,1.),smoothstep(.23,.68,vein+.08*split));
   c+=.102*smoothstep(.56,.75,a.r+.14*b.b)+.19*exp(-d*15.);
   gl_FragColor=vec4(c,alpha*(1.-smoothstep(.59,.961,d)));
   #include <colorspace_fragment>
  }`})
 const o=mesh(parent,geo,mat,x,y,z);o.castShadow=o.receiveShadow=false;o.renderOrder=2
}

function bank(parent,uniforms,x,y,z,w,h,seed,density){
 const m=new T.ShaderMaterial({uniforms:{...uniforms,seed:{value:seed},density:{value:density}},
 transparent:true,depthWrite:false,side:T.DoubleSide,
 vertexShader:`varying vec2 st;
 void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:mistShader+`
 varying vec2 st;uniform float seed,density;
 void main(){
  vec2 q=st-.5;
  float t=time*.034;
  vec2 p=vec2(st.x*1.3-t,st.y*.63+seed);
  vec4 a=texture2D(air,p*.68-vec2(t*.31,t*.15));
  vec4 b=texture2D(air,p+.119*a.gr);
  float falloff=1.-smoothstep(.045,.249,dot(q,q));
  float fog=smoothstep(.217,.655,b.r*.67+a.r*.33+.077*b.b);
  vec3 c=mix(vec3(.56,.749,.86),vec3(1.,.98,.916),clamp(.48+q.y+fog*.34+(b.a-.5)*.47,0.,1.));
  gl_FragColor=vec4(c,falloff*density*fog);
  #include <colorspace_fragment>
 }`})
 const o=mesh(parent,new T.PlaneGeometry(w,h),m,x,y,z)
 o.castShadow=o.receiveShadow=false;o.renderOrder=3
 return o
}

function sentinel(f,x,y,z,s,dir,rand){
 const p=group(f,x,y,z);p.scale.set(s*dir,s,s)
 loft(p,0x473b31,[[0,-.4,0,.21],[-.41,.55,0,.165],[.08,1,.1,.137],[.48,1.68,0,.089],[.98,2,.1,.04]],9,6)
 for(let j=0;j<4;j++){
  const X=j===3?.97:j%2?-1.19:1.33+j*.37,Y=.69+j*.48
  rod(p,0x41372d,[j*.18-.4,Y-.44,0],[X,Y,.04],.082,.025,5)
  for(let k=0;k<6;k++)ball(p,k%2?0x31594d:0x527452,X+rand()*1.5-.75,Y+rand()*.23,rand()-.5,.37+.49*rand(),.18+rand()*.18,.61,6)
 }
}
function cliff(seed){
 const g=group(),r=rng(seed)
 for(let j=0;j<23;j++){
  const a=j*2.4,radius=j<1?0:2.6+r()*7.3
  let x=radius*cos(a),z=radius*sin(a)*.72
  if(z>.36&&Math.abs(x)<6.33)x+=(x<0?-1:1)*(6.99-Math.abs(x))
  if(z>3.6)z-=1.27
  const top=j===0?0:-.73-r()*5.26+Math.max(0,-z)*.976
  const w=j===0?5.41:1.16+r()*2.52
  const tone=[0x425564,0x567273,0x506975,0x405b64,0x334d56][j%5]
  loft(g,tone,[[x-2,-29,z,w*.29],[x-1,-17,z,w*1.07],[x+.27,-10,z,w],[x,top-3,z,w*.93],[x,top-.43,z,w*.76],[x,top,z,w*.53],[x,top+.12,z,.02]],12,8)
  for(let k=0;k<4;k++){
   const dx=cos(k*1.57)*w*.72,dz=sin(k*1.57)*w*.72
   loft(g,k%2?0x6e8380:0x477073,[[x+dx,-19,z+dz,w*.084],[x+dx,-8,z+dz,w*.24],[x+dx*.97,top-.79,z+dz,w*.176],[x+dx*.76,top-.08,z+dz,.02]],6,5)
  }
  ball(g,j%3?0x385b46:0x697b52,x,top,z,w*.78,.53,w*.79,9)
  if(j%3===1)sentinel(g,x,top+.05,z,.63+r()*.62,j%2?1:-1,r)
 }
 return pack(g)
}
export function immortalValley(scene,uniforms){
 // Distant peaks drift more slowly than the bridge. Each waterfall has
 // a convex lip, separate channels and moving spray below the precipice.
 const valley=group(scene)
 const hall=group()
 for(let i=0;i<2;i++){
  const y=i*2.02
  box(hall,0x64251a,0,y+.76,0,3.14,1.54,2.85)
  for(let j=0;j<4;j++){
   const f=group(hall,0,y,0);f.rotation.y=j*PI/2
   mesh(f,new T.PlaneGeometry(2.64,1.04),lattice,0,.757,1.59)
   for(let x of [-1.57,-.69,.69,1.57])rod(f,0xa32412,[x,0,1.62],[x,1.58,1.62],.081,.08,6)
   box(f,0xc98134,0,.126,1.66,3.7,.139,.141)
  }
  roof(hall,y+1.52,2.79-.23*i,1.47,2.51-.23*i)
 }
 rod(hall,0xffc257,[0,4.5,0],[0,6.14,0],.14,.01)
 pack(hall)
 for(const side of [-1,1]){
  const g=group(valley,side*(side===1?45:53),side===1?6.44:5.1,side===1?-58:-72)
  const top=cliff(side===1?227:319);g.add(top)
  for(const part of top.children){
   part.castShadow=part.receiveShadow=false
   part.material=part.material.clone()
   part.material.fog=false
   part.material.onBeforeCompile=sh=>{
    sh.uniforms.vapourMap=uniforms.air
    sh.vertexShader='varying vec3 ridgeP;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
     #include <begin_vertex>
     ridgeP=position;
     float fracture=.21*sin(position.x*5.2+position.z*2.)+.13*sin(position.x*8.71-position.z*4.);
     transformed.y+=fracture;
    `)
    sh.fragmentShader='varying vec3 ridgeP;uniform sampler2D vapourMap;\n'+sh.fragmentShader.replace('#include <opaque_fragment>',`
     vec2 uvStone=vec2(ridgeP.x+.31*ridgeP.z,ridgeP.y);
     vec4 lichen=texture2D(vapourMap,uvStone*vec2(.081,.028));
     vec4 fissure=texture2D(vapourMap,uvStone*vec2(.23,.017)+.035*lichen.gr);
     float moss=smoothstep(.45,.76,lichen.r*.8+fissure.r*.2+.02*ridgeP.y);
     outgoingLight=mix(outgoingLight,outgoingLight*vec3(.68,1.38,.62),moss);
     outgoingLight*=.46+fissure.r*.78+.32*lichen.b;
     float cloud=.126+.86*(1.-smoothstep(-16.,-2.,ridgeP.y+3.*lichen.g));
     outgoingLight=mix(outgoingLight,vec3(.685,.837,.95),cloud*.94);
     #include <opaque_fragment>
    `)
   }
  }
  g.rotation.y=-side*.665
  const pagoda=hall.clone()
  pagoda.position.set(-1.78,.27,1.27);pagoda.rotation.y=.45;pagoda.scale.setScalar(.89);g.add(pagoda)
  torrent(g,uniforms,-.66,.48,3.7,3.21,28,.61)
  torrent(g,uniforms,1.62,.44,3.51,1.43,25,.35)
  torrent(g,uniforms,-3.16,-.14,3.94,1.12,25,.12)
  torrent(g,uniforms,3.87,-.71,3.84,1.81,24,.84)
  bank(g,uniforms,0,-11.81,11,39,12,.19*side,.96)
  bank(g,uniforms,1,-14,13,53,15,.64*side,1)
  bank(g,uniforms,-3,-4.98,10.4,29,4.8,.68*side,.56)
  bank(g,uniforms,2,.31,8.63,35,4.66,side*.34,.24)
 }
 return (t,s,camera)=>{
  uniforms.time.value=t
  valley.position.copy(camera.position)
  valley.rotation.order='YXZ';valley.rotation.y=.73*camera.rotation.y+.058*sin(s.d*.0087)
  valley.rotation.x=camera.rotation.x+.085
  valley.position.y-=2.46
  const portrait=Math.min(1,camera.aspect/1.29)
  valley.scale.setScalar(portrait)
  if(portrait<1){
   valley.translateZ(-53*(1-portrait))
   valley.position.y-=5*(1-portrait)
  }
 }
}
