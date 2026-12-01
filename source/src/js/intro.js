// NEXUS cinematic intro: WebGL. Smoke = flow-warped image regions + procedural fog; ring = comet traveling the ellipse extracted from the image.
export function startIntro(canvas, {onReady}={}) {
  const gl = canvas.getContext('webgl', {antialias:false, alpha:false});
  if (!gl) { onReady && onReady(false); return {stop(){}, setFade(){}}; }
  const ell = [850.59/1672, 441.01/941, 63.80/1672, 150.05/1672, 68.67*Math.PI/180]; // cx,cy,a,b(in width units),angle
  const vs = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;uv.y=1.-uv.y;gl_Position=vec4(p,0,1);}`;
  const fs = `precision highp float;varying vec2 uv;
uniform sampler2D img,msk;uniform float t,aspect,fade,reveal;uniform vec2 res;uniform vec2 ec;uniform vec4 ep;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){
 vec4 m=texture2D(msk,uv); float ring=m.r, smoke=m.g, king=m.b;
 vec2 q=vec2(uv.x*aspect*1.0,uv.y);
 // rising, drifting flow field (curl-ish) for smoke
 vec2 f1=vec2(fbm(q*3.+vec2(t*.03,-t*.07)),fbm(q*3.+vec2(5.2,1.3)+vec2(-t*.04,-t*.06)))-.5;
 vec2 f2=vec2(fbm(q*7.+vec2(t*.06,-t*.11)),fbm(q*7.+vec2(8.3,2.8)+vec2(t*.05,-t*.1)))-.5;
 vec2 d=(f1*.022+f2*.009)*smoke;
 vec3 c=texture2D(img,uv+d).rgb;
 // procedural wispy fog layered where smoke mask is
 float fog=fbm(q*4.5+vec2(t*.05,-t*.12)+f1*1.6);
 fog=smoothstep(.45,.85,fog);
 c+=vec3(.55,.56,.58)*fog*smoke*.16;
 // halo breathing behind king (additive, masked outside king)
 vec2 kc=vec2(.505,.56); float r=length((uv-kc)*vec2(aspect,1.)); 
 float breath=.5+.5*sin(t*.9);
 c+=vec3(.9)*exp(-r*r*18.)*(.035+.03*breath)*(1.-king);
 // ring: comet orbiting along the extracted ellipse
 vec2 pp=uv*vec2(1.,941./1672.*0.+1.); 
 float ca=cos(ep.w),sa=sin(ep.w);
 vec2 dv=(uv-ec)*vec2(1.,1672./941.*0.+1.); // keep in uv space; ep given in width units -> convert
 vec2 dw=vec2((uv.x-ec.x),(uv.y-ec.y)*(941./1672.));
 float u=dw.x*ca+dw.y*sa, v=-dw.x*sa+dw.y*ca;
 float th=atan(v/ep.z,u/ep.x); // angle param around ellipse (ep.x=semi along u, ep.z=semi along v)
 float ph=mod(th-t*1.15,6.2831853);
 float comet=exp(-ph*2.2)*1.0; // bright head at ph=0 with trailing tail
 float head=exp(-ph*ph*60.)+exp(-(6.2831853-ph)*(6.2831853-ph)*60.);
 float base=.55+.25*sin(th*2.+t*.8);
 float ringI=ring*(base*.8+comet*2.4+head*1.5);
 c+=vec3(.92,.95,1.)*ringI*.9;
 // soft bloom around ring
 c+=vec3(.8,.85,1.)*ring*comet*.35;
 // film feel
 vec2 cc=uv-.5; c*=1.-dot(cc,cc)*.9;
 float gr=h(uv*res+fract(t)*91.)-.5; c+=gr*.035;
 c*=reveal*fade;
 gl_FragColor=vec4(c,1);}`;
  const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(s));return s;};
  const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,vs));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  const U=n=>gl.getUniformLocation(pr,n);
  const tex=(unit,src)=>new Promise(res=>{const i=new Image();i.onload=()=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+unit);gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);res();};i.src=src;});
  const small = Math.min(innerWidth,innerHeight*1.78) < 1300;
  let raf=0, t0=performance.now(), fade=1, running=true, ok=false;
  Promise.all([tex(0,small?'assets/img/cover-1600.webp':'assets/img/cover.webp'),tex(1,'assets/img/masks.png')]).then(()=>{ok=true;gl.uniform1i(U('img'),0);gl.uniform1i(U('msk'),1);
    // ellipse params: semi-axis along angle ang is ell[2] (u), other ell[3] (v). cv2 ang rotates first axis.
    gl.uniform2f(U('ec'),ell[0],ell[1]);
    gl.uniform4f(U('ep'),ell[2],0,ell[3],ell[4]);
    onReady&&onReady(true);frame();});
  function size(){const dpr=Math.min(devicePixelRatio||1,1.5);const w=canvas.clientWidth*dpr|0,h=canvas.clientHeight*dpr|0;if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}gl.viewport(0,0,w,h);}
  function frame(){ if(!running)return; size(); const t=(performance.now()-t0)/1000;
    gl.uniform1f(U('t'),t);gl.uniform1f(U('aspect'),1672/941);gl.uniform2f(U('res'),canvas.width,canvas.height);gl.uniform1f(U('fade'),fade);gl.uniform1f(U('reveal'),Math.min(1,t/2.2));
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4); raf=requestAnimationFrame(frame);}
  return { stop(){running=false;cancelAnimationFrame(raf);}, setFade(v){fade=v;} };
}
