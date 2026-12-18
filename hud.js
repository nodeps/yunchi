import {path,length} from './race.js'
export const $=id=>document.getElementById(id)
const digits='零一二三四五六七八九'
export function han(n){
 if(n<10)return digits[n]
 if(n<100)return (n<20?'':digits[Math.floor(n/10)])+'十'+(n%10?digits[n%10]:'')
 if(n<1000)return digits[Math.floor(n/100)]+'百'+(n%100?(n%100<10?'零':n%100<20?'一':'')+han(n%100):'')
 return String(n).split('').map(x=>digits[x]).join('')
}
export const clock=t=>han(Math.floor(t))+'息'+digits[Math.floor(t*10)%10]+'分'+digits[Math.floor(t*100)%10]+'釐'
function distance(d){
 const steps=Math.ceil((length-d)*.75)
 if(!d)return '八里'
 if(!steps)return '已至'
 return '餘'+(steps>=300?han(Math.floor(steps/300))+'里':'')+(steps%300?han(steps%300)+'步':'')
}
const pi=Math.PI,gold='#ffdb92',paper='#fff4d6',jade='#65ffe2'
function arc(c,x,y,r,col,w=1,a=0,b=2*pi){
 c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=c.fillStyle=col
 if(w===0)c.fill();else{c.lineWidth=w;c.stroke()}
}
function line(c,x,y,x1,y1,k,w){c.beginPath();c.moveTo(x,y);c.lineTo(x1,y1);c.lineWidth=w;c.strokeStyle=k;c.stroke()}
function txt(c,x,y,s,f,k=paper){c.textAlign='center';c.textBaseline='middle';c.fillStyle=k;c.font=f;c.fillText(s,x,y)}
function base(c){
 c.resetTransform();c.clearRect(0,0,500,500)
 c.translate(c.canvas.width/2,c.canvas.height/2)
 let a=c.createRadialGradient(-30,-40,0,0,0,224);a.addColorStop(0,'#203441aa');a.addColorStop(1,'#071621ef')
 arc(c,0,0,222,a,0)
 arc(c,0,0,222,'#f9da95ca',2)
 arc(c,0,0,214,'#f9da9559',1.8)
}
function speed(s){
 const c=$('dial').getContext('2d')
 base(c)
 const from=pi*.78,len=pi*1.44,a=from+len*s.speed/50
 arc(c,0,0,197,'#ffefc142',7,from,from+len)
 arc(c,0,0,199,s.boost?jade:'#ffb34c',9,from,a)
 for(let j=0;j<=60;j++){
 const q=from+len*j/60,u=Math.cos(q),v=Math.sin(q),big=j%10===0
 let r=big?158:j%5?181:170
 line(c,u*r,v*r,u*191,v*191,j>=50?'#ff764a':q<=a?gold:big?paper:'#e0d6bb88',big?6:3)
 if(big)txt(c,u*137,v*137,han(j*.6),'27px Brush,Kai',j>=50?'#ff9369':gold)
 }
 c.save();c.rotate(a);c.beginPath();c.moveTo(207,0);c.lineTo(96,10);c.lineTo(113,0);c.lineTo(96,-10);c.closePath();c.fillStyle='#ff6b36';c.fill();c.restore()
 const pace=han(Math.round(s.speed*.75))
 txt(c,0,-2,pace,(pace.length===3?68:84)+'px Brush,Kai','#fff9e7')
 txt(c,0,71,'每 息 步 數','30px Kai',gold)
 arc(c,0,0,170,'#779f9bab',15,pi*.266,pi*.734)
 arc(c,0,0,170,jade,15,pi*.734-pi*.468*s.power/100,pi*.734)
 txt(c,0,122,s.boost?'御 風':'蓄 勢','32px Kai',jade)
}
function minimap(s){
 let c=$('map').getContext('2d')
 base(c);c.save();c.beginPath();c.arc(0,0,209,0,2*pi);c.clip()
 for(let i=0;i<38;i++){
 c.beginPath()
 for(let j=-22;j<=22;j++){
 let x=j*10,y=14*i-260+Math.sin(j*.28+i*.18)*32+Math.cos(i*.2-j*.32)*12+Math.sin(j*.51)*7
 c.lineTo(x,y)
 }
 c.lineWidth=i%4?1:2;c.strokeStyle='#9ddccd38';c.stroke()
 }
 let at=d=>[(path(d)-path(s.d))*1.21,87-(d-s.d)*1.32]
 for(let [k,w] of [['#081c24',46],['#dec99a',37],['#45656a',30],['#fff8d999',2]]){
 c.beginPath();for(let i=-120;i<=365;i+=3)c.lineTo(...at(s.d+i))
 c.lineWidth=w;c.strokeStyle=k;if(w===2)c.setLineDash([9,10]);c.stroke();c.setLineDash([])
 }
 for(let o of s.bots){
 const [x,y]=at(o.d)
 arc(c,x+o.x*2.7,y,8,'#241511',0);arc(c,x+o.x*2.7,y,6,gold,0)
 }
 if(s.d>length-345){let [x,y]=at(length);line(c,x-20,y,x+20,y,paper,9)}
 c.translate(s.x*2.7,87);c.rotate(Math.atan((path(s.d+5)-path(s.d-5))/10.91))
 c.beginPath();c.moveTo(0,-25);c.lineTo(19,18);c.lineTo(0,11);c.lineTo(-19,18);c.closePath()
 c.fillStyle='#fe522b';c.fill();c.lineWidth=4;c.strokeStyle=paper;c.stroke()
 c.restore()
 for(let j=0;j<60;j++){
 const a=j*pi/30,u=Math.cos(a),v=Math.sin(a),r=j%5?207:197
 line(c,u*r,v*r,u*214,v*214,j%5?'#ffe0a766':gold,j%5?2:4)
 }
 arc(c,0,-198,28,'#172632',0);arc(c,0,-198,28,gold,2);txt(c,0,-197,'北','37px Brush,Kai',gold)
}
export function hud(s){
 let playing=s.phase!=='ready'
 $('rank').hidden=$('progress').hidden=$('mobile').hidden=!playing
 $('start').hidden=playing
 document.body.classList.toggle('active',playing)
 $('place').textContent='第'+han(s.rank)
 $('km').textContent=distance(s.d)
 $('km').dataset.metres=String(length-s.d)
 $('time').textContent=han(Math.floor(s.t))+'息'
 $('bar').style.width=(s.d/length*100)+'%'
 $('status').textContent=s.hit>.21?'車馬受阻':s.flash?'金環入手':s.drift?'回韁蓄勢':s.burst?'乘勢而出':s.boost?'御風疾馳':''
 $('effects').style.boxShadow=s.hit?'inset 0 0 100px #c32c1299':s.boost?'inset 0 0 100px #70ffee88':s.flash?'inset 0 0 70px #ffcb5499':'none'
 speed(s);minimap(s)
}
