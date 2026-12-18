import {phoenix} from "./phoenix.js"
import {group} from './model.js'
import {dragon} from './dragon.js'
export function heavens(scene){
 const flight=group(scene)
 const long=dragon(flight),feng=phoenix(flight)
 return (t,camera)=>{
  const size=Math.min(1,camera.aspect/1.57)
  const lift=Math.tan(camera.fov*Math.PI/360)
  flight.position.copy(camera.position)
  flight.rotation.order='YXZ'
  flight.rotation.y=camera.rotation.y*.74
  flight.rotation.x=camera.rotation.x+Math.atan(.62*lift)-.233
  flight.rotation.z=camera.rotation.z*.41
  flight.scale.setScalar(size)
  flight.translateY(62*.237*(1-size));flight.translateZ(-62*(1-size))
  long(t,size);feng(t)
 }
}
