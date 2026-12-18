export const length=3200
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x))
export function path(d){
 if(d<43)return 0
 let s=d-43
 return 30*(1-Math.cos(s*.012))+15*(1-Math.cos(s*.019))-46*(1-Math.cos(s*.0075))
}
export const slope=d=>(path(d+1)-path(d-1))*.5
export function init(){
 return {phase:'ready',t:0,d:0,speed:0,x:0,dx:0,power:82,boost:false,rank:6,hit:0,drift:0,flash:0,burst:0,
 bots:[[-4.7,10],[4.5,15],[-1.7,25],[2,34],[-4.5,44]].map(([x,d],i)=>({x,d,lane:x,v:0,i})),
 coins:Array.from({length:73},(_,i)=>({d:64+42*i,x:[0,-4,3.8,0,4,-3.8,-3.8,0][i%8],taken:false}))}
}
export function tick(s,dt,keys,sfx){
 let has=(...a)=>a.some(x=>keys.has(x))
 const steer=Number(has('ArrowRight','KeyD'))-Number(has('ArrowLeft','KeyA')),brake=has('KeyS','ArrowDown'),gas=has('KeyW','ArrowUp','Auto')
 s.t+=dt
 for(const k of ['hit','flash','burst'])s[k]=Math.max(0,s[k]-dt)
 let drift=has('Space')&&steer&&s.speed>12
 s.boost=(has('ShiftLeft','ShiftRight')&&s.power>0&&!brake)||s.burst>0
 if(s.boost&&s.burst===0)s.power=Math.max(0,s.power-29*dt)
 if(drift){s.power=Math.min(100,s.power+19*dt);s.drift+=dt}
 else {if(s.drift>.55&&gas){s.burst=.69;sfx('boost')}s.drift=0}
 const target=brake?0:s.boost?47:gas?33:0
 s.speed=clamp(s.speed+clamp(target-s.speed,-(brake?25:gas?8:5)*dt,(s.boost?24:11)*dt)-(drift?dt*4:0),0,47)
 const curve=(slope(s.d+6)-slope(s.d-6))/12
 const shove=-curve*s.speed*s.speed*(drift?.12:.36)
 s.dx+=(clamp(steer*(drift?13:9)+shove,-15,15)*Math.min(1,s.speed*.17)-s.dx)*(1-Math.exp(-dt*(drift?4:7)))
 s.x+=s.dx*dt
 if(Math.abs(s.x)>6.95){
 if(!s.hit){s.speed*=.71;s.hit=.46;sfx('hit')}
 s.x=Math.sign(s.x)*6.91;s.dx=-Math.sign(s.x)*3
 }
 s.d+=s.speed*dt
 for(let o of s.bots){
 o.v=Math.min(o.v+dt*(8.3+o.i*.52),27.2+o.i*1.91+Math.min(1,o.d/2000)*(1.5+o.i*.47)+Math.sin(s.t*.72+o.i)*1.67)
 o.d+=dt*o.v
 o.x=o.lane+Math.sin(o.d*.03+o.i)*1.15
 const diff=o.d-s.d,sep=s.x-o.x
 if(Math.abs(diff)<4.1&&Math.abs(sep)<2.54&&!s.hit&&o.d<length){
  s.hit=.79;sfx('hit')
  if(diff>0){s.speed*=.71;o.d=s.d+4.25}else{o.d=s.d-4.25;o.v*=.84}
  let n=Math.sign(sep)||1
  s.dx=n*6;s.x=clamp(s.x+n*.45,-6.9,6.9);o.x-=n*.7
 }
 }
 for(let o of s.coins)if(!o.taken&&Math.abs(o.d-s.d-2.5)<2&&Math.abs(s.x-o.x)<1.93){
 o.taken=true;s.power=Math.min(100,s.power+26);s.flash=.62;sfx('coin')
 }
 s.rank=1+s.bots.filter(o=>o.d>s.d).length
 if(s.d>=length){s.phase='done';s.d=length;sfx('done')}
}
