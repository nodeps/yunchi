import * as T from 'three'
import {group,mesh,ball,rod,rope,cyl,ring,pack,PI,sin,cos,rng,gold,hi,iron,wood,red} from './model.js'
import {gilt,bronze,steel,polish,hide,assets,form,bevel,rosette,finish} from './workshop.js'
import {loft} from './skycraft.js'
const blued=finish(0x364554,.66,.29),edge=finish(0x744224,.69,.33)
function hoop(g,k,x,r,w,thickness){
 const pts=[]
 for(let [angle,a,b] of [[0,1,1],[1,1,-1],[2,-1,-1],[3,-1,1]]){
  const bevel=Math.min(.012,thickness*.29)
  for(let j=0;j<4;j++){
   const t=PI/2*(angle+j/3)
   pts.push(new T.Vector2(r+(thickness/2-bevel)*a+bevel*cos(t),(w/2-bevel)*b-bevel*sin(t)))
  }
 }
 pts.push(pts[0].clone())
 const lathe=new T.LatheGeometry(pts,56)
 return mesh(g,lathe,k,x,0,0).rotateZ(-PI/2)
}
function wheel(parent,side,hero){
 const g=group(parent,1.168*side,.724,0)
 hoop(g,steel,0,.685,.178,.073)
 hoop(g,polish,0,.593,.151,.126)
 for(let f of [-1,1]){
  hoop(g,bronze,f*.079,.615,.023,.082)
  hoop(g,gilt,f*.084,.659,.031,.023)
  hoop(g,gilt,f*.08,.553,.022,.024)
  hoop(g,bronze,f*.062,.719,.021,.011)
 }
 for(let j=0;j<18;j++){
  const mount=group(g);mount.rotation.x=PI*j/9
  form(mount,j%2?polish:edge,'y',[[0,.111,0,.062,.023],[0,.234,0,.043,.028],[0,.36,0,.027,.022],[0,.56,0,.038,.03]],7,7)
  cyl(mount,gilt,0,.503,0,.035,.032,.036,8)
  for(let k of [-1,1])ball(mount,hi,k*.099,.603,0,.012,.024,.024,7)
  if(j%3===0){
   for(let x of [-.091,.091])bevel(mount,edge,x,.624,0,.019,.159,.098,.005)
   bevel(mount,bronze,0,.719,0,.196,.014,.094,.005)
  }
  if(hero){
   for(let k of [-1,1]){
    ball(mount,bronze,k*.039,.722,0,.015,.008,.018,6)
    ball(mount,gilt,k*.039,.722,.112,.013,.007,.013,6)
   }
  }
 }
 form(g,polish,'x',[[-.208,0,0,.11],[-.161,0,0,.156],[-.074,0,0,.173],[.074,0,0,.173],[.161,0,0,.156],[.208,0,0,.112]],12,22)
 for(let f of [-1,1]){
  for(let [x,r,w] of [[.176,.153,.037],[.112,.165,.032],[.044,.168,.018]])hoop(g,gilt,f*x,r,w,.019)
  rosette(g,f*.215,0,0,.127,0x198777).rotation.y=f*PI/2
 }
 return pack(g)
}

export function chassis(frame,root,k,hero){
 const g=group(frame)
 bevel(g,polish,0,.625,0,2.007,.189,1.39,.044)
 rod(g,steel,[-1.425,.699,0],[1.425,.699,0],.088)
 for(let i=-5;i<=5;i++)bevel(g,wood,i*.156,.72,0,.154,.067,1.18,.012)
 bevel(g,bronze,0,.562,.694,2.016,.049,.077)
 // Bowed carved rear panel framed with bronze flanges.
 const panel=mesh(g,new T.PlaneGeometry(1.788,.455,36,6),assets.carving,0,.874,.686)
 const p=panel.geometry.attributes.position
 for(let i=0;i<p.count;i++)p.setZ(i,.075*(1-(p.getX(i)/.894)**2))
 panel.geometry.computeVertexNormals()
 bevel(g,polish,0,.878,.603,1.964,.499,.148,.03)
 for(let [y,b,m] of [[.638,.037,gilt],[1.105,.038,gilt],[1.143,.037,polish],[1.177,.012,gilt],[.599,.013,edge]]){
  rope(g,m,[[-.98,y,.664],[-.59,y,.731],[0,y,.761],[.59,y,.731],[.98,y,.664]],b,24)
 }
 for(let a of [-1,1]){
  let x=.932*a
  bevel(g,polish,x,1.027,0,.131,.743,1.328,.032)
  bevel(g,k,x,1.009,0,.143,.373,1.195)
  const sidePanel=mesh(g,new T.PlaneGeometry(1.13,.402),assets.carving,a*1.011,1.021,0)
  sidePanel.rotation.y=a*PI/2
  for(let y of [.724,.79,1.248,1.303,1.411])bevel(g,y===1.303?polish:gilt,x,y,0,.154,y===1.303?.083:.028,1.344,.011)
  for(let z of [-.614,.624]){
   form(g,bronze,'y',[[x,.493,z,.076],[x,.514,z,.112],[x,.715,z,.078],[x,1.213,z,.071],[x,1.414,z,.112],[x,1.464,z,.058]],16,14)
   for(let y of [.569,.665,1.092,1.253,1.391,1.449])cyl(g,gilt,x,y,z,.1,.1,.021,14)
   // Reverse scroll finial, tapered on its outer end.
   loft(g,gilt,[[x,1.416,z,.064],[x,1.536,z,.081],[x+a*.035,1.596,z+.052,.049],[x+.083*a,1.666,z+.073,.008]],10,8)
   if(z>0){
    rosette(g,x,.862,z+.101,.101,0x22a997)
    for(let h of [.524,.751,.993,1.198,1.333])ball(g,hi,x,h,z+.081,.031,.031,.024,8)
    if(hero){
     ring(g,bronze,x,.753,z+.135,.062,.012,18)
     cyl(g,red,x,.625,z+.144,.017,.034,.151,12)
     cyl(g,gilt,x,.674,z+.144,.029,.029,.034,12)
    }
   }
  }
  rod(g,polish,[a*.682,.714,-.39],[a*1.456,1.235,-3.76],.066,.052)
  for(let i=0;i<=7;i++){
   const t=i/7
   rod(g,gilt,[a*(.68+.775*t),.714+.521*t,-.39-3.37*t],[a*(.694+.775*t),.724+.521*t,-.455-3.37*t],.069-.01*t)
  }
 }
 bevel(g,polish,0,1.251,-3.66,2.924,.112,.137,.03)
 pack(g)
 return [wheel(root,1,hero),wheel(root,-1,hero)]
}
function shoulder(body,s,hero){
 // Nested angular lames with curved lower lips and paired brass fasteners.
 for(let row=0;row<5;row++){
  const x=s*(.305+row*.031),y=1.838-.074*row,z=-.155-.029*row
  const w=.2-.012*row,d=.283-.009*row
  form(body,row%2?steel:blued,'y',[[x,y-.068,z,d,w],[x,y-.026,z,d*1.02,w*1.02],[x,y+.072,z,d*.764,w*.78],[x,y+.108,z,d*.32,w*.24]],6,16,(p,a)=>p.y+=.043*sin(a)*s)
  const pts=[]
  for(let j=0;j<=10;j++){
   const a=j*2*PI/10
   pts.push([x+sin(a)*w,y-.054+.043*sin(a)*s,z+cos(a)*d])
  }
  rope(body,row===0?gilt:bronze,pts,row===0?.023:.013,16)
  if(hero)for(let j=-1;j<=1;j++)ball(body,gilt,x+j*.079,y-.001+s*j*.014,z+d*Math.sqrt(1-(j*.079/w)**2),.017,.019,.013,7)
 }
}
export function driver(frame,k,hero){
 const body=group(frame)
 form(body,steel,'y',[[0,1.059,-.116,.199,.281],[0,1.328,-.12,.204,.242],[0,1.65,-.168,.242,.339],[0,1.795,-.171,.225,.354],[0,1.919,-.189,.181,.165]])
 for(let a of [-1,1]){
  rod(body,iron,[a*.146,1.26,-.14],[a*.28,.71,.04],.145,.113)
  rod(body,steel,[a*.253,1.735,-.138],[a*.454,1.511,-.356],.142,.115)
  rod(body,hide,[a*.454,1.511,-.356],[a*.43,1.59,-.714],.116,.071)
  rod(body,gilt,[a*.444,1.561,-.569],[a*.439,1.566,-.61],.096,.094)
  shoulder(body,a,hero)
 }
 ball(body,0xac633d,0,1.986,-.239,.194,.248,.197,18)
 for(let i=0;i<6;i++){
  const y=1.205+i*.082
  cyl(body,i%2?steel:blued,0,y,-.137,.284+i*.007,.308+i*.007,.079,16)
  cyl(body,bronze,0,y-.035,-.137,.309+i*.007,.309+i*.007,.012,16)
 }
 const z=-.218
 // Flared five-tier aventail, radial gilt helmet ribs, and a jade stud.
 for(let i=0;i<5;i++){
  const r=.263-.011*i,y=1.86+.048*i
  cyl(body,i%2?steel:blued,0,y,z,r-.01,r,.072,24)
  cyl(body,i===4?gilt:bronze,0,y-.032,z,r+.003,r+.002,.013,24)
  if(hero)for(let j=-4;j<=4;j++){
   let a=j*.333;ball(body,j%2?red:gilt,r*sin(a),y,z+r*cos(a),.012,.012,.013,6)
  }
 }
 form(body,steel,'y',[[0,2.063,z,.227],[0,2.14,z,.231],[0,2.253,z,.168],[0,2.318,z,.079],[0,2.353,z,.013]],15,28)
 for(let i=0;i<12;i++){
  const a=PI*i/6,x=sin(a),t=cos(a)
  rope(body,i%3?bronze:gilt,[[x*.228,2.078,z+t*.228],[x*.231,2.14,z+t*.231],[x*.166,2.25,z+t*.166],[0,2.353,z]],i%3?.007:.012)
 }
 cyl(body,gilt,0,2.084,z,.239,.24,.029,24)
 rosette(body,0,2.129,z+.231,.064)
 for(let [y,r] of [[2.32,.094],[2.361,.068],[2.401,.047]])cyl(body,gilt,0,y,z,r*.718,r,.059,16)
 for(let a of [-1,1]){
   if(hero){
    rosette(body,a*.252,1.993,-.316,.048,0x167f85).rotation.y=a*PI*.5
    for(let i=0;i<4;i++){
     const y=1.95-.012*i
     loft(body,i%2?bronze:gilt,[[a*.231,y,-.336,.009],[a*.251,y-.036,-.303,.012],[a*.235,y-.041,-.228,.007]],8,5)
    }
    for(let i=0;i<3;i++){
     let y=2.12+i*.015
     loft(body,i===1?bronze:gilt,[[a*.181,y,-.369,.012],[a*.211,y+.036,-.339,.013],[a*.22,y+.057,-.25,.009],[a*.194,y+.089,-.199,.001]],10,5)
    }
   }
   ball(body,hide,a*.434,1.59,-.724,.091,.08,.106)
   bevel(body,bronze,a*.211,1.982,-.302,.059,.188,.151,.021)
   bevel(body,steel,a*.223,1.985,-.323,.055,.159,.132,.017)
   bevel(body,gilt,a*.217,2.083,-.329,.063,.028,.172,.012)
   ball(body,0x50291d,a*.43,1.622,-.747,.086,.047,.083,12)
   for(let j=0;j<4;j++)
    cyl(body,hide,a*.437,1.628-j*.027,-.764,.075,.073,.025,10)
   for(let j=0;j<3;j++)rod(body,j===2?gilt:steel,[a*.444,1.562+j*.006,-.569-j*.045],[a*.439,1.569+j*.006,-.607-j*.045],.098-j*.006)
 }
 pack(body)
 const crest=group(frame,0,2.392,z),rand=rng(910)
 for(let i=0;i<(hero?77:12);i++){
  const p=rand()-.5,q=rand(),l=.473+q*.304,r=hero?.014+q*.014:.045
  loft(crest,hero?[0x7c0512,0xc6140a,0xeb2d12,0xff5c28][i%4]:k,[[p*.065,0,0,r],[p*.12,.157+q*.073,.089,r*1.38],[p*.175,.177+q*.114,l*.43,r],[p*.203+.071,.025+.155*q,l*.86,r*.6],[p*.292+.091,-.308+.274*q,l,.002]],hero?16:9,5)
 }
 pack(crest)
 return (time,v)=>{crest.rotation.z=sin(time*4.11)*.112;crest.rotation.x=-.198*Math.min(1,v/18)+.067*sin(time*6.06)}
}
