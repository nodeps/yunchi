import * as T from 'three'
import {group,ball,PI,V,sin,cos,rng,rope} from './model.js'
import {loft,skyMaterial} from './skycraft.js'

// A hollow, recurved scale. A raised midrib splits the specular highlight,
// with a thin gilt margin on the lip that overlaps the next plate.
export function shingles(parent,rows){
 const pos=[],indices=[],colors=[],count=12
 for(let [layer,z,col] of [[.01,.146,0x41d7ae],[.76,.096,0x008a89],[.92,.069,0x087277],[1,.028,0xffc754]]){
  for(let i=0;i<count;i++){
   const a=PI*2*i/count,x=cos(a),y=sin(a),idx=pos.length/3
   pos.push(layer*x*(.56-.24*y),y*layer*.65,z-.117*x*x*layer+.12*y*layer)
   const shade=new T.Color(col).multiplyScalar((.64+.38*y)*(1-.22*x))
   if(layer===1&&y<-.28)shade.setHex(0x10585b)
   colors.push(...shade.toArray())
   if(idx>=count){
    const next=(idx-i)+(i+1)%count
    indices.push(idx-count,idx,next,next,next-count,idx-count)
   }
  }
 }
 const geom=new T.BufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute(pos,3));geom.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geom.setIndex(indices);geom.computeVertexNormals()
 const scales=new T.InstancedMesh(geom,skyMaterial({vertexColors:true,roughness:.31,metalness:.29}),rows*24)
 scales.frustumCulled=false;scales.instanceMatrix.setUsage(T.DynamicDrawUsage);parent.add(scales)
 const mat=new T.Matrix4(),U=V(),D=V(),P=V(),S=V(),F=V()
 let idx=0
 return function add(i,center,tangent,N,B,r){
  if(!i)idx=0
  if(i<rows-3){
   for(let j=-10;j<=10;j++){
    const a=(j+.5*(i%2))*2*PI/32
    const h=cos(a),v=sin(a)
    S.copy(N).multiplyScalar(h).addScaledVector(B,v).normalize()
    U.copy(N).multiplyScalar(v).addScaledVector(B,-h)
    F.copy(tangent).negate()
    P.copy(center).addScaledVector(N,h*r*1.004).addScaledVector(B,v*r*.963)
    mat.makeBasis(U,F,S).scale(D.set(.303*r,.655,.568*r)).setPosition(P)
    scales.setMatrixAt(idx++,mat)
   }
  }
  if(i===rows){scales.count=idx;scales.instanceMatrix.needsUpdate=true}
 }
}
export function brow(skull,jaw,s){
 const gold=0xf9bf50,ivory=0xffe7a5,jade=0x137b7b,ink=0x113a41
 const streak=(k,points)=>loft(skull,k,points.map(([x,y,z,r,w])=>[x,y,s*z,r,w]),14,8)
 // Layered zygomatic ridge sweeping back to the temples.
 for(let j=0;j<6;j++){
  const x=.41-j*.116,y=.165-j*.156
  streak([jade,0x0e5b66,0x155162][j%3],[[x+.33,y,1.19,.104],[x-.27,y-.018,1.428,.193,.15],[x-1.013,y+.17,1.671,.142,.103],[x-1.74,y+.59,1.831,.002]])
  streak(gold,[[x+.286,y-.087,1.321,.038],[x-.25,y-.127,1.564,.034],[x-.96,y+.118,1.756,.028],[x-1.74,y+.59,1.831,.002]])
 }
 streak(ink,[[1.67,.471,.958,.045],[1.08,.821,1.218,.271,.164],[.35,1.02,1.417,.233],[-.9,1.49,1.591,.008]])
 streak(gold,[[1.6,.38,1.028,.028],[.96,.695,1.356,.067],[.145,.953,1.486,.114],[-.556,1.459,1.561,.001]])
 streak(ivory,[[1.41,.343,1.019,.041],[.889,.262,1.296,.062],[.451,.414,1.372,.037],[-.245,.713,1.633,.006]])
 for(let j=0;j<4;j++){
  const h=j*.212
  streak(j%2?gold:ivory,[[1.182-h,.753+h*.32,1.261,.124],[.12-h,1.193+h*.48,1.465,.157],[.03-h,1.526+h*.84,1.555,.086],[-.88-h,1.886+h*1.34,1.658,.004]])
 }
 // Subnasal folds and nostril rim, with overlapping scales along the snout.
 streak(gold,[[2.76,.29,.811,.055],[3.10,.584,.855,.072],[3.414,.57,.778,.098],[3.595,.314,.751,.056],[3.524,.036,.802,.016]])
 streak(jade,[[2.62,-.04,.799,.15],[3.012,.101,.875,.071],[3.472,.094,.774,.115],[3.625,.31,.64,.035]])
 for(let j=0;j<5;j++){
  let x=1.558+j*.25,y=.34-j*.046,z=.796-.032*j
  for(let i=0;i<3;i++){
   let a=ball(skull,[0x187b78,0x1a666a,0x0a565c][i],x-.106*(i%2),y-i*.181,s*(z+.054*i),.189,.126,.081,10)
   a.rotation.z=-.4
  }
 }
 for(let i=0;i<8;i++){
  const v=i/7
  loft(jaw,i%2?0xfdb644:ivory,[[2.47-.36*v,-.15,s*(.23+v*.32),.09],[2.25,-.672,s*(.34+.366*v),.083],[1.22-v,-1.021,s*(.606+.575*v),.052],[.4-v*1.45,-1.188-.417*sin(v*6),s*(.59+v*.748),.003]],12,6)
 }
}
export function feathers(body,head,s){
 const rnd=rng(s+8)
 for(let j=0;j<7;j++)for(let i=0;i<10;i++){
  const t=i/9,x=1.514-j*.414,tone=rnd(),a=t*2.37
  const r=(.54+.52*sin((j+.114)*.528))
  const y=.546-.139*j,z=s*r*sin(a),h=y-r*cos(a)
  const color=[0xffc047,0xff9b12,0xff5613,0xe62f11,0xb81912,0x991219,0xe0390c][Math.min(6,Math.floor(.38*j+3*t+tone))]
  loft(body,color,[[x,h+.092,z*.88,.093],[x-.372,h-.157,z*1.015,.155,.152],[x-.601,h-.201,z*1.09,.137,.088],[x-1.09-.36*tone,h-.114+.267*t,z*1.062,.008]],10,6)
 }
 for(let j=0;j<9;j++){
  const a=j/8,base=.505-a*.53
  loft(head,[0xff9e12,0xf1370c,0xffdc66][j%3],[[1.148,base,s*.471,.067],[.377,base-.051,s*.625,.093],[-.266,base+.132,s*.675,.054],[-1.5-.55*sin(j),base+.814-.763*a,s*.863,.004]],12,6)
 }
 for(let j=0;j<8;j++){
  const u=j/7
  loft(head,[0xffd568,0xea2e0d,0xff8218][j%3],[[.94,.993,s*.22,.053],[-.106,1.242+.38*u,s*.508,.083],[-1.207,1.272+.575*u,s*.694,.049],[-2.108,1.573+.588*u,s*.822,.027],[-2.67-.657*u,1.63+1.154*u,s*1.106,.001]],14,5)
 }
}
