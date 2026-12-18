import * as T from 'three'

// Depth-aware contact shade, with opposed taps so flat surfaces at grazing
// angles remain smooth. Work in linear light, then send to the sRGB display.
export function contactPass(renderer,scene,camera){
 const size=new T.Vector2(),screen=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const target=new T.WebGLRenderTarget(8,8,{
   samples:4,depthTexture:new T.DepthTexture(8,8,T.UnsignedIntType),
   colorSpace:T.SRGBColorSpace
 })
 const uniforms={beauty:{value:target.texture},depth:{value:target.depthTexture},res:{value:size}}
 // Diffuse bright sunlit edges at quarter resolution in linear space.
 const glow=new T.WebGLRenderTarget(8,8,{depthBuffer:false})
 uniforms.light={value:glow.texture}
 const extract=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{beauty:uniforms.beauty,res:uniforms.res},
  vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader:`uniform sampler2D beauty;
  uniform vec2 res; varying vec2 v;
  void main(){
   vec3 rgb=vec3(0.);
   for(int i=0;i<4;i++){
    vec2 d=vec2((i==0||i==2)?1.:-1.,i<2?1.:-1.);
    vec3 c=texture2D(beauty,v+d/res).rgb;
    rgb+=.25*c*smoothstep(.53,.96,dot(c,vec3(.37,.52,.11)));
   }
   gl_FragColor=vec4(rgb,1.);
  }`})
 const shader=new T.ShaderMaterial({uniforms,depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 v;
  void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`uniform sampler2D beauty,depth,light;
   uniform vec2 res;
   varying vec2 v;
   float viewZ(vec2 p){
    return 34.65/(231.-texture2D(depth,p).r*230.85);
   }
   float horizon(float delta,float r,float falloff){
    return delta*inversesqrt(delta*delta+r*r)*(1.-smoothstep(falloff*.25,falloff,abs(delta)));
   }
   void main(){
    float z=viewZ(v);
    vec3 color=texture2D(beauty,v).rgb;
    if(z<93.){
     float occ=0.;
     vec2 d=vec2(.934,.357);
     for(int i=0;i<10;i++){
      float radius=(1.7+float(i*i)*.156)*res.y/900.;
      vec2 offset=d*radius/res;
      float r=radius*z/res.y;
      float range=clamp(z*.072,.31,4.2);
      float a=horizon(z-viewZ(v+offset),r,range);
      float b=horizon(z-viewZ(v-offset),r,range);
      occ+=max(.0,a+b-.085);
      d=mat2(.362,.932,-.932,.362)*d;
     }
     color*=max(vec3(.36,.401,.432),vec3(1.)-occ*vec3(.084,.079,.066)*(1.-smoothstep(13.,84.,z)));
     color*=vec3(.957,.952,.972);
    }
    color=pow(max(vec3(0.),color),vec3(1.032));
    vec3 haze=texture2D(light,v).rgb*.12;
    vec2 ray=vec2(1.,0.);
    for(int i=0;i<7;i++){
      float k=(float(i)+1.)*.236;
      haze+=texture2D(light,v+ray*(k*14.)/res).rgb*.12571;
      ray=mat2(-.737,.676,-.676,-.737)*ray;
    }
    color+=haze*vec3(.205,.145,.094)*(1.-color);
    // Soft shoulder for gold highlights and cool skylight in the shadows.
    float luma=dot(color,vec3(.2126,.7152,.0722));
    color=mix(vec3(luma),color,.963);
    color+=vec3(.0021,.0058,.0085)*(1.-smoothstep(.006,.135,luma));
    color*=mix(vec3(.956,.994,1.028),vec3(1.026,1.006,.965),smoothstep(.057,.68,luma));
    color-=.17*max(color-.74,vec3(0.));
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`})
 const screenMesh=new T.Mesh(new T.PlaneGeometry(2,2),shader)
 screenMesh.frustumCulled=false;screen.add(screenMesh)
 return ()=>{
   renderer.getDrawingBufferSize(size)
   if(renderer.capabilities.maxSamples<4||matchMedia('(pointer:coarse)').matches){
    renderer.render(scene,camera);return
   }
   target.setSize(size.x,size.y)
   renderer.setRenderTarget(target);renderer.render(scene,camera)
   glow.setSize(Math.ceil(size.x/4),Math.ceil(size.y/4))
   screenMesh.material=extract;renderer.setRenderTarget(glow);renderer.render(screen,ortho)
   screenMesh.material=shader
   renderer.setRenderTarget(null);renderer.render(screen,ortho)
 }
}
