import * as T from 'three'
import {group,mesh,texture,rod,PI,sin,cos,rng,ball} from './model.js'
import {assets,finish,bronze,gilt,bevel,polish} from './workshop.js'
import {breeze} from './groves.js'

// The text is typeset independently from the relief so every pass has its
// own inscription, with legible strokes at oblique angles and in backlight.
function inscription(title){
 const map=texture(1152,384,c=>{
  c.fillStyle='#291913';c.fillRect(0,0,1152,384)
  const board=assets.board.image
  c.drawImage(board,board.width*.007,board.height*.037,board.width*.986,board.height*.92,0,0,1152,384)
  const foil=c.createLinearGradient(0,63,0,328)
  for(let [v,k] of [[0,'#ffe998'],[.31,'#fff9d0'],[.48,'#ffd369'],[.72,'#ffefaa'],[1,'#e4952d']])foil.addColorStop(v,k)
  c.font='239px Brush';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round'
  for(let i=0;i<title.length;i++){
   c.save()
   c.translate(576+(i-1)*224,194+[3,-3,2][i])
   c.transform(.97,0,-.075,1,0,0)
   const word=title[i]
   c.strokeStyle='#080907';c.lineWidth=7.5;c.strokeText(word,0,6)
   c.strokeStyle='#9b4a0d';c.lineWidth=3.2;c.strokeText(word,0,3)
   c.strokeStyle='#ffdc8b';c.lineWidth=1.95;c.strokeText(word,0,0)
   c.fillStyle=foil;c.fillText(word,0,0);c.restore()
  }
 })
 return finish(0xffead1,.17,.46,{map,emissiveMap:map,emissive:0xfff0d6,emissiveIntensity:.63,bumpMap:map,bumpScale:.024})
}
export function sign(g,title){
 const mount=group(g,0,6.75,2.665)
 for(let x of [-3.21,0,3.21]){
  bevel(g,polish,x,6.93,1.68,.17,.19,1.83,.035)
  rod(g,bronze,[x,6.181,.74],[x,6.906,2.496],.082,.082)
 }
 mount.rotation.x=.084
 const w=7.26,h=2.42
 bevel(mount,polish,0,0,0,w+.26,h+.245,.38,.095)
 bevel(mount,bronze,0,0,.145,w+.15,h+.132,.16,.054)
 mesh(mount,new T.PlaneGeometry(w,h),inscription(title),0,0,.229)
 for(let side of [-1,1]){
  rod(mount,gilt,[-w/2,side*(h/2+.021),.22],[w/2,side*(h/2+.021),.22],.026,.026,8)
  for(let a of [-1,1])ball(mount,gilt,side*(w/2+.013),a*(h/2+.015),.228,.072,.072,.052)
 }
 return mount
}

const flags=new Map()
function fabric(text,reverse){
 const id=(text?2:0)+Number(reverse)
 if(flags.has(id))return flags.get(id)
 const map=texture(480,1200,c=>{
  if(reverse){c.translate(480,0);c.scale(-1,1)}
  const rand=rng(123)
  c.fillStyle='#711017';c.fillRect(0,0,480,1200)
  c.drawImage(assets.damask.image,0,0,480,1200)
  if(text){
   c.fillStyle='#760912e9';c.fillRect(17,0,446,1200)
  }
  let silk=c.createLinearGradient(0,0,480,0)
  for(let [x,k] of [[0,'#26051198'],[.21,'#f648191f'],[.46,'#67020a3a'],[.76,'#ff81131a'],[1,'#190814ab']])silk.addColorStop(x,k)
  c.fillStyle=silk;c.fillRect(0,0,480,1200)
  for(let j=0;j<2400;j++){
   c.fillStyle=rand()<.45?'#ffb35410':'#1a0b081a'
   c.fillRect(0,rand()*1200,480,rand()*1.52)
  }
  c.strokeStyle='#e5a04b';c.lineWidth=6;c.strokeRect(12,11,456,1178)
  c.lineWidth=2;c.strokeRect(27,23,426,1154)
  if(text){
   c.shadowColor='#420911';c.shadowBlur=8;c.shadowOffsetY=8
   c.drawImage(assets.mark.image,53,171,374,817)
   c.shadowBlur=0;c.shadowOffsetY=0
   for(let side of [0,1]){
    c.save();c.translate(240,side?1200:0);if(side)c.scale(1,-1)
    c.lineWidth=5
    for(let dir of [-1,1]){
     c.save();c.scale(dir,1)
     c.beginPath();c.moveTo(0,127);c.bezierCurveTo(29,127,20,63,58,63);c.bezierCurveTo(83,63,78,97,63,94);c.bezierCurveTo(45,92,51,76,61,79)
     c.moveTo(31,113);c.bezierCurveTo(107,53,129,126,180,58)
     c.moveTo(82,126);c.bezierCurveTo(124,104,178,121,192,87);c.stroke()
     c.restore()
    }
    c.rotate(PI/4);c.fillStyle='#ffd77e';c.fillRect(43,43,22,22);c.restore()
   }
  }
 })
 const mat=finish(0xffe5d0,.07,.64,{map,emissiveMap:map,emissive:0xffdfbf,emissiveIntensity:.36,bumpMap:map,bumpScale:.003})
 mat.onBeforeCompile=sh=>{
  sh.uniforms.wind=breeze
  sh.vertexShader='uniform float wind;\n'+sh.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   float lag=1.-uv.y,phase=wind*2.33-6.3*lag+uv.x*2.7;
   transformed.z+=lag*(.22*sin(phase)+.069*sin(1.99*phase));
   transformed.x+=lag*lag*.12*cos(phase*.74);
   transformed.y+=lag*lag*(.063+.042*sin(phase*1.71));
  `)
 }
 flags.set(id,mat);return mat
}
export function standard(g,text,reverse){
 for(let x of [.36,.71,1.1,1.49,1.86])rod(g,bronze,[x,5.98,0],[x,5.804,0],.032,.032)
 const o=mesh(g,new T.PlaneGeometry(1.64,4.16,20,26),fabric(text,reverse),1.106,3.745,0)
 const p=o.geometry.attributes.position
 for(let j=0;j<p.count;j++){
  const u=p.getX(j),v=(2.08-p.getY(j))/4.16
  p.setZ(j,(.045+.089*v)*sin(u*6.2+v*3.7)-.41*v*v)
  p.setY(j,p.getY(j)-.267*(1-Math.abs(u)/.82)*v**8)
 }
 o.geometry.computeVertexNormals()
}
