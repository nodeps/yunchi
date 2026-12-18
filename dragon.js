import {brow,shingles} from './plumage.js'
import * as T from 'three'
import {V,group,ball,texture,PI,sin,cos,rng} from './model.js'
import {fixed,skyMaterial,align,grid,loft,up} from './skycraft.js'
const jade=0x008b86,deep=0x07515d,light=0x37bcc0,gold=0xf6ab33,cream=0xffdf92,ivory=0xfff1bf,ink=0x13262b

function scaleMap(){
 const rand=rng(367)
 const map=texture(1024,512,c=>{
 c.fillStyle='#064f5a';c.fillRect(0,0,1024,512)
 // Overlapping scalloped scales with two-tone enamel and gilt edges.
 for(let i=-3;i<18;i++)for(let j=-1;j<=22;j++){
 let x=(j+.5*(i&1))*1024/22,y=i*32
 c.save();c.translate(x,y)
 const g=c.createLinearGradient(-12,-27,10,27)
 g.addColorStop(0,'#50efc6');g.addColorStop(.42,rand()>.5?'#009c99':'#078587')
 g.addColorStop(1,'#00354b')
 c.fillStyle=g
 c.beginPath();c.moveTo(-24,-10);c.quadraticCurveTo(-25,14,0,31);c.quadraticCurveTo(25,14,24,-10);c.lineTo(0,-42);c.closePath()
 c.strokeStyle='#053d52';c.lineWidth=6;c.stroke();c.fill();c.lineWidth=2.1;c.strokeStyle='#f0ba52';c.stroke()
 c.beginPath();c.moveTo(-18,0);c.quadraticCurveTo(-9,17,1,21);c.strokeStyle='#affbcd';c.lineWidth=2.4;c.stroke()
 c.restore()
 }
 const shade=c.createLinearGradient(360,0,664,0)
 for(let [a,k] of [[0,'#925522'],[.16,'#ffbf4c'],[.5,'#fff1ae'],[.84,'#ffc351'],[1,'#9d5d22']])shade.addColorStop(a,k)
 c.fillStyle=shade;c.fillRect(362,0,300,512)
 for(let i=-1;i<=8;i++){
 c.beginPath();c.moveTo(365,i*64);c.quadraticCurveTo(512,i*64+49,659,i*64)
 c.strokeStyle='#a55b16';c.lineWidth=6;c.stroke()
 c.translate(0,5);c.strokeStyle='#fffcc5';c.lineWidth=4;c.stroke();c.translate(0,-5)
 }
 for(let x of [362,662]){c.fillStyle='#ffc94e';c.fillRect(x-5,0,10,512)}
 })
 map.wrapT=T.RepeatWrapping
 return map
}
function head(g){
 const h=group(g),skull=group(h),mane=group(h),jaw=group(h,.14,-.56,0),rand=rng(81)
 // The face points along local +X. Shape the brow, muzzle and mandible separately.
 loft(skull,jade,[[-2,0,0,.15],[-1.32,.16,0,1.24,1.35],[-.36,.18,0,1.46,1.46],[.55,.2,0,1.19,1.31],[1.52,.02,0,.76,.86],[2.47,.02,0,.53,.72],[3.22,.1,0,.47,.82],[3.69,.17,0,.05,.18]],26,20)
 loft(skull,deep,[[.13,-.49,0,.41,1.07],[1.64,-.47,0,.22,.81],[3.29,-.28,0,.22,.73],[3.56,-.13,0,.034,.51]],16,12)
 ball(skull,0x68191c,1.96,-.61,0,1.54,.175,.715,16)
 loft(jaw,deep,[[-.92,0,0,.3,.69],[0,-.09,0,.46,.99],[1.61,-.12,0,.235,.72],[2.85,.04,0,.25,.535],[3.2,.2,0,.045,.32]],18,12)
 ball(jaw,0xdd4e27,1.59,.064,0,1.37,.2,.574)
 for(let s of [-1,1]){
 const strand=(k,pts,n=13,b=8)=>loft(skull,k,pts.map(([x,y,z,...r])=>[x,y,s*z,...r]),n,b)
 // Split antlers, swept ears, cheek blades.
 strand(0xe7921d,[[-.48,1.07,.69,.37],[-1.35,2.22,1,.294],[-2.92,2.97,1.32,.177],[-3.98,3.49,1.51,.104],[-4.68,4.84,1.62,.008]],23,10)
 strand(cream,[[-1.66,2.34,1.08,.223],[-1.86,3.22,1.18,.143],[-1.21,4.39,1.27,.012]])
 strand(gold,[[-2.98,2.98,1.3,.169],[-3.17,3.64,1.37,.131],[-3.04,4.61,1.45,.007]])
 strand(jade,[[-.96,.5,1.15,.31],[-1.76,1.12,1.61,.43,.25],[-2.98,1.52,2.12,.008]])
 strand(cream,[[-.67,-.15,1.24,.3],[-1.61,-.07,1.82,.38,.15],[-2.92,.46,2.12,.007]])
 brow(skull,jaw,s)
 // Carved horn grooves and a fan of short auricular quills.
 for(let j=0;j<4;j++){
  const a=j*PI*.5
  strand(j%2?0xffe8aa:0xce7422,[[-.63,1.51+.19*cos(a),.86+.281*sin(a),.041],[-1.38,2.18+.21*cos(a),1+.282*sin(a),.036],[-2.95,2.99+.15*cos(a),1.32+.17*sin(a),.032],[-3.99,3.51+.051*cos(a),1.51+.083*sin(a),.016],[-4.61,4.73,1.608,.002]],21,5)
 }
 for(let j=0;j<7;j++){
  const u=j/6
  strand([0xffefa9,0x0c6d69,0x1bc6ac][j%3],[[-.214,1.02-u*.72,1.29,.086],[-.91,1.09-u*.62,1.54,.127,.062],[-1.64,1.51-u*.74,1.84,.095,.054],[-2.57-u*.61,1.97-u*.77,2.14,.004]],14,6)
 }
 // Gold eye ring, lids and tear duct.
 strand(0xb56519,[[.727,.402,1.33,.014],[.895,.314,1.36,.032],[1.15,.318,1.31,.018],[1.389,.38,1.16,.003]])
 strand(0x254243,[[.432,.703,1.224,.031],[.886,.688,1.337,.064],[1.242,.526,1.281,.035],[1.46,.331,1.073,.007]])
 for(let j=0;j<18;j++){
  const u=j/18,l=6.61+rand()*3.56,z=1.2+1.84*sin(u*2.7),y=.41+cos(PI*u)*2.77
  loft(mane,j%3?0xfff4d0:0xffbe56,[[-.84,y*.46,s*z*.42,.056],[-2.31,y*.76,s*z*.74,.067],[-l*.52,y+.26,s*z,.056],[-l*.82,y-.38,s*(z+.51),.032],[-l,y+.88,s*(z+.33),.003]],23,5)
 }
 // Narrow amber eye, pupil, raised brow and bridge of nose.
 ball(skull,ink,.86,.54,s*1.06,.612,.284,.237,16).rotation.z=-.27
 ball(skull,'!#ff9f20',.94,.505,s*1.243,.322,.179,.114,16).rotation.z=-.3
 ball(skull,ink,1.021,.471,s*1.34,.079,.158,.052,14)
 ball(skull,'!#ffffd8',1.063,.552,s*1.386,.052,.044,.031)
 strand(gold,[[1.71,.45,.75,.04],[1.06,.84,1.18,.177],[.24,1.12,1.32,.266],[-.54,1.52,1.51,.15],[-1.44,1.98,1.8,.009]])
 strand(cream,[[1.53,.55,1,.059],[.51,1.12,1.41,.107],[.05,1.72,1.52,.005]])
 strand(light,[[.28,1.34,.47,.17],[1.42,.63,.42,.11],[2.57,.44,.48,.016]])
 ball(skull,0x15766c,3.06,.226,s*.48,.538,.45,.434,16)
 ball(skull,ink,3.29,.416,s*.78,.25,.14,.069,14).rotation.z=.27
 strand(gold,[[.19,-.64,1.08,.083],[1.63,-.56,.869,.09],[3.13,-.34,.8,.117],[3.6,-.08,.49,.008]])
 loft(jaw,cream,[[.16,-.19,s*.94,.096],[1.8,-.26,s*.703,.06],[3.13,.13,s*.375,.046]])
 for(let i=0;i<7;i++){
 let x=1.02+.319*i,z=.773-.035*i,y=-.55+.043*i,h=i===5?.784:.31+.088*sin(i*4)
 strand(ivory,[[x,y,z,.128],[x-.016,y-h*.59,z,.082],[x-.19,y-h,z-.083,.008]],6)
 loft(jaw,ivory,[[x,.026,s*(z-.044),.094],[x-.12,i===4?.485:.282,s*z,.008]],4,6)
 }
 // Curving locks are individual tapered volumes, in three warm tones.
 for(let j=0;j<46;j++){
 const a=j/45*3.28-.26,y=cos(a),z=sin(a),l=3.6+rand()*4.9,r=.097+rand()*.152
 const e=rand()*.76
 loft(mane,[cream,ivory,0xd99741,0xffedaf][j%4],[[-.42,y*1.02,s*z*1.17,r],[-1.82,y*(1.81+e),s*z*1.88,r*1.24],[-l*.6,y*(2.09+e)+.56,s*z*(2.22+e),r*.88],[-l*.83,y*(1.77+e)+.57,s*z*2.22,r*.37],[-l,y*(2.64+e)+.79,s*z*2.48,.006]],22,7)
 if(j%3!==1)loft(mane,ivory,[[-.92,y*1.47,s*z*1.3,.048],[-3,y*(2.31+e),s*z*2.38,.054],[-5,y*2.72+.91,s*z*2.74,.06],[-7.23,y*2.41+.18,s*z*2.34,.039],[-8-e*2,y*2.56+.91,s*z*2.93,.003]],21,5)
 }
 for(let j=0;j<4;j++){
 loft(jaw,j%2?ivory:gold,[[2.88,-.11,s*j*.132,.164],[2.61,-.65,s*.21,.14],[1.9-j*.23,-1.06,s*.33,.101],[1.43-j*.32,-1.68-j*.145,s*.55,.007]])
 }
 }
 for(let i=0;i<5;i++){
 const x=i*.43
 ball(skull,i%2?gold:jade,x,1.61-x*.44,0,.385,.149,.49-i*.05).rotation.z=-.41
 }
 fixed(skull);fixed(jaw);fixed(mane)
 const guide=V(),inverse=new T.Quaternion(),wind={value:0}
 const flowing=skyMaterial({vertexColors:true,roughness:.62})
 const prepare=flowing.onBeforeCompile
 flowing.customProgramCacheKey=()=>'manes'
 flowing.onBeforeCompile=s=>{
 prepare(s)
 s.uniforms.flow={value:guide};s.uniforms.time=wind
 s.vertexShader='uniform vec3 flow; uniform float time;\n'+s.vertexShader.replace('#include <begin_vertex>',`
 #include <begin_vertex>
 float trail=smoothstep(.7,8.6,-position.x);
 float lag=position.x*.93+time*2.93+position.z*.76;
 float ripple=sin(lag*1.7+position.y*.85);
 transformed+=trail*(flow+vec3(.22*ripple,.44*sin(lag)+.17*ripple,.31*cos(lag+position.y)));
 `)
 }
 mane.children[0].material=flowing
 // Paired free whiskers. Their distal ends lag behind the muzzle.
 const whiskers=[-1,1].map(s=>{
 const w=grid(h,skyMaterial({color:0xffcb58,emissive:0x874211}),64,8)
 const knots=Array.from({length:65},()=>V()),D=V(),N=V(),B=V(),P=V()
 return t=>{
 for(let j=0;j<=64;j++){
  const u=j/64,a=u*PI*1.56,wind=1.74*t-6*u+.52*s
  knots[j].set(3.09+sin(a)*2.61-u*u*3.58+.64*u*cos(wind),
    -.12+1.19*sin(a*1.29+t*1.12)*u+.66*sin(u*PI)+.54*u*sin(wind),
    s*(.75+u*4.61+.46*u*sin(a-t)+.56*u*u*cos(wind)))
 }
 B.set(0,0,1)
 for(let j=0;j<=64;j++){
  const u=j/64,r=.083*(1-.935*u**1.22)
  D.subVectors(knots[Math.min(64,j+1)],knots[Math.max(0,j-1)]).normalize()
  N.crossVectors(B,D).normalize();B.crossVectors(D,N).normalize()
  for(let k=0;k<=8;k++){
   P.copy(knots[j]).addScaledVector(N,r*cos(k*PI/4)).addScaledVector(B,r*sin(k*PI/4))
   w.pos.setXYZ(j*9+k,P.x,P.y,P.z)
  }
 }
 w.finish()
 }
 })
 return {h,move(t,target){
 wind.value=t
 guide.copy(target).sub(h.position).applyQuaternion(inverse.copy(h.quaternion).invert()).multiplyScalar(1/h.scale.x)
 guide.x+=7.3
 guide.multiplyScalar(.72).clampLength(0,4.63)
 jaw.rotation.z=-.182-.174*Math.pow(.5+.5*sin(t*1.19+.62),2)-.021*sin(t*3.27);whiskers.forEach(f=>f(t))}}
}
function limb(g,sign,hind){
 const root=group(g),arm=group(root),elbow=group(root,-1.23,-1.48,sign*.53)
 ball(arm,jade,0,0,0,.69,.71,.67)
 loft(arm,jade,[[0,0,0,.655],[-.81,-.73,.36*sign,.61],[-1.23,-1.48,sign*.53,.38]])
 loft(arm,gold,[[-.68,-1.05,sign*.62,.215],[-2.15,-1.43,sign*.71,.26],[-3.6,-.95,sign*.87,.01]])
 for(let j=0;j<4;j++){
 let x=-.32-j*.239
 loft(arm,j%2?cream:gold,[[x,x-.08,.671*sign,.104],[x-.77,x-.51,.782*sign,.12],[x-1.89,x-.27,1.029*sign,.003]])
 for(let i=0;i<3;i++)ball(arm,[deep,jade,light][i],x+.21*i,x-.171*i,sign*(.61+j*.089),.263,.194,.128,10)
 }
 fixed(arm)
 loft(elbow,light,[[0,0,0,.414],[1,-.73,sign*.21,.333],[1.98,-1.1,sign*.45,.49]])
 ball(elbow,jade,2,-1.2,.47*sign,.589,.36,.52)
 for(let i=-1;i<=1;i++){
 let z=sign*(.46+i*.49),x=2.98-.2*Math.abs(i)
 loft(elbow,gold,[[1.84,-1.1,.45*sign,.21],[x,-1.25,z,.16],[x+.2,-1.62,z,.1]])
 loft(elbow,ivory,[[x+.2,-1.52,z,.142],[x+.136,-1.97,z,.09],[x-.174,-2.21,z,.009]])
 }
 for(let j=0;j<6;j++){
 let x=.2+j*.301
 ball(elbow,j%2?jade:deep,x,-.664*x,sign*(.351+x*.206),.234,.193,.114)
 }
 fixed(elbow)
 return (P,Q,r,t)=>{
 root.position.copy(P);root.quaternion.copy(Q);root.translateY(-r*.43);root.translateZ(sign*r*.7)
 root.rotateX(-sign*(.42+.12*cos(t*1.47)))
 root.rotateZ((hind?-.38:.14)+.31*sin(t*1.53+sign+(hind?PI:0)))
 elbow.rotation.z=.32*cos(t*1.53+sign)-.07
 }
}

export function dragon(world){
 const g=group(world),face=head(g),map=scaleMap(),rows=160,cols=32,ds=.333
 const skin=grid(g,skyMaterial({map,bumpMap:map,bumpScale:.087,roughness:.36,metalness:.19}),rows,cols,true)
 const plates=shingles(g,rows)
 const spine=group(g)
 loft(spine,gold,[[.46,-.13,0,.14],[.17,.41,0,.43,.18],[-.49,.93,0,.207,.11],[-1.23,1.18,0,.016]])
 loft(spine,cream,[[.38,.01,0,.058],[-.06,.84,0,.08],[-1.24,1.19,0,.017]])
 for(const side of [-1,1]){
  loft(spine,0x0da69c,[[.42,-.13,side*.226,.156,.126],[-.12,.27,side*.384,.173,.089],[-.64,.51,side*.449,.104,.053],[-1.39,.62,side*.513,.004]])
  loft(spine,cream,[[.37,-.084,side*.29,.037],[-.23,.36,side*.475,.043],[-.81,.562,side*.481,.026],[-1.39,.62,side*.513,.003]],11,5)
 }
 fixed(spine)
 const fin=spine.children[0],ridge=new T.InstancedMesh(fin.geometry,fin.material,50)
 g.remove(spine);g.add(ridge);ridge.frustumCulled=false
 const crest=group(g)
 for(let j=-14;j<=14;j++){let v=j/14;loft(crest,[cream,light,gold,ivory][(j+14)%4],[[0,0,0,.102],[-2,v*.6,sin(j)*.668,.111],[-4,v*2.14+.76,sin(j)*1.17,.087],[-7+sin(j*2.17),v*2.916+1.211,cos(j)*1.712,.006]],15,5)}
 for(let i=-6;i<=6;i++){
 let u=i/6,L=5.69+cos(i*3.4)*1.28
 loft(crest,[gold,cream,jade,ivory][(i+6)%4],[[0,0,0,.25],[-1.9,u*.89,.577*sin(i),.44,.25],[-3.4,u*1.83+.62,sin(i)*.96,.31,.18],[-L,u*2.41+1.71,sin(i)*1.39,.008]])
 }
 fixed(crest)
 const streamTime={value:0}
 const material=skyMaterial({vertexColors:true})
 const lit=material.onBeforeCompile
 material.customProgramCacheKey=()=>'tailFan'
 material.onBeforeCompile=shader=>{
  lit(shader);shader.uniforms.finsTime=streamTime
  shader.vertexShader='uniform float finsTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float trail=smoothstep(.0,6.51,-position.x);
   float lag=1.93*finsTime+position.x*.66+position.z*.36;
   transformed.y+=trail*(.76*sin(lag)+.33*cos(lag*1.82+position.y));
   transformed.z+=trail*(.81*cos(lag+.31*position.y));
  `)
 }
 crest.children[0].material=material
 const legs=[limb(g,-1,false),limb(g,1,false),limb(g,-1,true),limb(g,1,true)]
 const path=Array.from({length:rows+1},()=>V())
 const segment=new T.Object3D(),tangent=V(),N=V(),B=V(),p=V()
 const pos=skin.pos,uv=skin.geom.attributes.uv
 for(let i=0;i<=rows;i++)for(let k=0;k<=cols;k++)uv.setY(i*(cols+1)+k,i*ds/9.2+1.9*(i/rows)**5)
 const sinA=[],cosA=[]
 for(let k=0;k<=cols;k++){sinA.push(sin(2*PI*k/cols));cosA.push(cos(2*PI*k/cols))}
 // Parameterize a moving spatial curve by chord length. The body wave
 // travels through the spine, while a second slower wave steers the tail.
 function point(out,a,t){
 const wave=a*4.12+.61*t-2.44
 const R=1+.091*sin(3*a+t*.71)+.044*cos(5.3*a+t*.29)
 const depth=62-18*R*cos(a)
 return out.set(-15.04+17.65*R*sin(a)+3.27*cos(a),depth*.237+2.29*sin(wave)+.76*cos(a*2.6-t*.39)+.41*sin(a*5.81+t*.38),-depth)
 }
 return (t,small)=>{
 streamTime.value=t
 const start=.27+t*.248+.095*sin(.51*t)+.031*sin(.94*t)
 let a=start
 point(path[0],a,t)
 for(let i=1;i<=rows;i++){
 const P=path[i],prev=path[i-1]
 let step=ds*.01/point(P,a-.01,t).distanceTo(prev)
 step=step*ds/point(P,a-step,t).distanceTo(prev)
 a-=step;point(P,a,t)
 }
 let finIndex=0
 for(let i=0;i<=rows;i++){
 let P=path[i],u=i/rows,r=(1.51+.22*sin(u*PI*1.65))*(1-.88*u**3.17)
 tangent.subVectors(path[Math.max(0,i-1)],path[Math.min(i+1,rows)]).normalize()
 align(segment,tangent,.162*sin(i*.047-t*1.49)+.104*cos(start*2.34-i*.022))
 N.set(0,1,0).applyQuaternion(segment.quaternion)
 B.set(0,0,1).applyQuaternion(segment.quaternion)
 for(let k=0;k<=cols;k++){
 p.copy(P).addScaledVector(N,r*cosA[k]).addScaledVector(B,r*.959*sinA[k])
 pos.setXYZ(i*(cols+1)+k,p.x,p.y,p.z)
 }
 plates(i,P,tangent,N,B,r)
 if(i>3&&i%3===0&&finIndex<50){
 segment.position.copy(P).addScaledVector(N,r*.89)
 segment.scale.set(1.26+.23*cos(i),r*(.53+.09*sin(i*.58)+.079*cos(i*1.97)),r*.76)
 segment.rotateX(.143*sin(i*.174-t*3.29))
 segment.updateMatrix()
 ridge.setMatrixAt(finIndex++,segment.matrix)
 }
 if(i===0){
 face.h.position.copy(P)
 // Look a short distance into the bend before the spine rolls.
 const dir=point(V(),start+.14,t+.131).sub(P).normalize()
 dir.y=.42*dir.y-.151+.059*cos(1.42*t)
 dir.z+=.566*cos(start)+.052*sin(1.71*t)
 align(face.h,dir.normalize(),.143*sin(t*1.15)+.051*sin(2.24*t))
 face.h.scale.setScalar(1.215)
 }
 if(i===29||i===96){
 let j=i===29?0:2
 legs[j](P,segment.quaternion,r,t);legs[j+1](P,segment.quaternion,r,t)
 }
 if(i===rows){crest.position.copy(P);crest.quaternion.copy(segment.quaternion);crest.rotateZ(.252*sin(t*2.21))}
 }
 ridge.count=finIndex;ridge.instanceMatrix.needsUpdate=true;skin.finish();face.move(t,path[26])
 }
}
