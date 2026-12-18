import {render} from './render.js'
import {init,tick} from './race.js'
import {$,clock,hud,han} from './hud.js'
import {fx,unlock,toggle,hoof} from './audio.js'
let s=init(),view=0,paused=false,auto=false,last=0,draw,keys=new Set(),dirty=true
const keysActive=['KeyW','ArrowUp','KeyA','ArrowLeft','KeyD','ArrowRight','KeyS','ArrowDown','ShiftRight','ShiftLeft','Space']
if(matchMedia('(pointer:coarse)').matches){
 $('instructions').innerHTML='啟程後駿馬自馳。<br>左手控韁，右手勒馬、回韁或疾馳。<br>轉彎時按住回韁蓄勢，鬆手即可疾行。<br>沿途取金環，蓄力以御風。'
}
function begin(cruise){
 if(s.phase!=='ready'||!draw)return
 unlock();s.phase='running';auto=cruise;fx('start')
}
function reset(){view=0;document.body.classList.remove('clear');
 s=init();keys.clear();paused=auto=false;$('modal').hidden=true;dirty=true
}
function pause(){
 document.body.classList.remove('clear')
 if(s.phase==='done')return
 paused=!paused
 keys.clear();document.querySelectorAll('.down').forEach(e=>e.classList.remove('down'))
 $('modal').hidden=!paused
 if(paused){
 $('heading').textContent='駐馬小憩';$('stats').hidden=true;$('instructions').hidden=false
 $('resume').textContent=s.phase==='ready'?'重返古道':'再啟程';$('restart').hidden=s.phase==='ready'
 }
 last=performance.now()
}
function finish(){
 document.body.classList.remove('clear')
 let best=0
 try{best=+(localStorage.getItem('yunchi.best')||0);if(!best||best>s.t)localStorage.setItem('yunchi.best',s.t)}catch{}
 $('modal').hidden=false;$('heading').textContent=s.rank===1?'一騎絕塵':'鳴金收韁'
 $('stats').hidden=false;$('instructions').hidden=true;$('restart').hidden=true
 $('stats').innerHTML='第'+han(s.rank)+'名　·　'+clock(s.t)+'<br>'+(best&&best<=s.t?'前番佳績　'+clock(best):best?'今勝往昔':'初試鋒芒')
 $('resume').textContent='再競一回';keys.clear()
}
function resume(){
 if(s.phase==='done'){reset();begin(true)}
 else if(paused)pause()
}
$('go').onclick=()=>begin(true)
$('pause').onclick=pause;$('restart').onclick=reset;$('resume').onclick=resume
$('audio').onclick=()=>{
 let on=toggle();$('audio').title=on?'止樂 (M)':'啟樂 (M)';$('audio').setAttribute('aria-label',$('audio').title)
 $('sound').setAttribute('d',on?'M16 8q4 4 0 8m3-11q7 7 0 14':'M16 9l6 6m0-6-6 6')
 if(on)fx('coin')
}
if(!document.fullscreenEnabled)$('full').hidden=true
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{}}
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return
 const k=e.code
 if(keysActive.includes(k)||k==='Enter')e.preventDefault()
 if(e.repeat)return
 if(k==='Escape'||k==='KeyP'){pause();return}
 if(k==='KeyR'){reset();return}
 if(k==='KeyM'){$('audio').click();return}
 if(k==='KeyF'){$('full').click();return}
 if(k==='Enter'){if(paused||s.phase==='done')resume();else begin(true);return}
 if(paused||s.phase==='done')return
 if(k==='KeyH'){document.body.classList.toggle('clear');return}
 if(k==='KeyC'){view=(view+1)%3;return}
 if(k==='KeyW'||k==='ArrowUp'){auto=false;begin(false)}
 if(keysActive.includes(k))keys.add(k)
})
addEventListener('keyup',e=>keys.delete(e.code))
for(let b of document.querySelectorAll('[data-key]')){
 b.onpointerdown=e=>{
 e.preventDefault();b.setPointerCapture(e.pointerId);keys.add(b.dataset.key);b.classList.add('down')
 }
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>{keys.delete(b.dataset.key);b.classList.remove('down')}
}
addEventListener('contextmenu',e=>e.preventDefault())
addEventListener('blur',()=>{keys.clear();if(s.phase==='running'&&!paused)pause()})
addEventListener('resize',()=>dirty=true)
function loop(now){
 let dt=Math.min((now-last)/1000,.15);last=now
 if((!paused&&s.phase!=='done')||dirty){
 if(!paused&&s.phase==='running'){
 if(auto)keys.add('Auto')
 else keys.delete('Auto')
 for(let rem=dt;rem>0&&s.phase==='running';rem-=1/120)tick(s,Math.min(1/120,rem),keys,fx)
 hoof(s,dt)
 if(s.phase==='done')finish()
 }
 draw(s,paused?0:dt,view);hud(s)
 if(dirty){dirty=false;$('loading').hidden=true}
 }
 requestAnimationFrame(loop)
}
async function boot(){
 await Promise.all(['Brush','Kai'].map(f=>document.fonts.load('60px '+f)));draw=await render()
 last=performance.now();loop(last)
 const canvas=document.querySelector('body>canvas')
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();if(!paused)pause()})
 canvas.addEventListener('webglcontextrestored',()=>dirty=true)
}
boot().catch(e=>{$('loadtext').textContent='請使用支援 WebGL 2 的瀏覽器並開啟硬體加速';console.error(e)})
