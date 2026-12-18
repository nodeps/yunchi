let ac,out,buffer,beat=0,step=0,enabled=true
export function unlock(){
 if(!window.AudioContext)return
 if(!ac){
 ac=new AudioContext()
 out=ac.createGain();out.gain.value=enabled?.34:0;out.connect(ac.destination)
 buffer=ac.createBuffer(1,ac.sampleRate*.3,ac.sampleRate)
 let samples=buffer.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 }
 if(ac.state==='suspended')ac.resume().catch(()=>{})
}
export function toggle(){
 enabled=!enabled;unlock();if(out)out.gain.value=enabled?.34:0
 return enabled
}
function note(freq,amp,duration,delay=0,noise=false){
 const t=ac.currentTime+delay,g=ac.createGain()
 let o
 if(noise){
 o=ac.createBufferSource();o.buffer=buffer;let f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=freq;o.connect(f);f.connect(g)
 }else{
 o=ac.createOscillator();o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(freq*(freq<270?.5:.994),t+duration)
 o.connect(g)
 }
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(amp,t+.004);g.gain.exponentialRampToValueAtTime(.0001,t+duration)
 g.connect(out);o.start(t);o.stop(t+duration+.01)
}
export function fx(k){
 if(!ac||!enabled)return
 if(k==='hit'){note(900,.96,.27,0,true);note(123,.54,.35);return}
 ;({coin:[880,1320],boost:[587,880],start:[294,440,588],done:[440,587,660,880,1175]}[k]||[]).forEach((f,i)=>{
 note(f,.23,.8,i*.106);note(f*2,.061,.5,i*.106)
 })
}
export function hoof(s,dt){
 if(!ac||!enabled||s.speed<1)return
 beat-=dt
 if(beat<=0){
 let n=step++%4;beat=[.083,.114,.076,.177][n]*Math.min(2,29/s.speed)
 note([168,143,181,132][n],.28,.11);note(1100,.22,.088,.01,true)
 if(s.boost)note(600,.19,.25,.035,true)
 }
}
