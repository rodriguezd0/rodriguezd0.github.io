(()=>{var{sin:l,cos:p,PI:oe,hypot:re}=Math,G=2*oe,W=t=>{let e=re(...t);return t.map(r=>r/e)},X=(t,e)=>[t[1]*e[2]-t[2]*e[1],t[2]*e[0]-t[0]*e[2],t[0]*e[1]-t[1]*e[0]],ne=(t,e)=>t.map((r,m)=>r-e[m]),Z=[{path:t=>[l(t)+2*l(2*t),p(t)-2*p(2*t),-1.08*l(3*t)],radius:.792,twist:1.5,lines:50,tilt:[-.04,-.15,1.48],scale:.252},{path:t=>[2.33*p(t),2.33*l(t),.8*l(2*t)],radius:1.16,twist:-2,flat:.6,lines:54,tilt:[-.66,-.25,-.35],scale:.27},{path:t=>[2.62*p(t),1.5*l(2*t),1.15*l(t)],radius:1.1,twist:1,flat:.48,lines:52,tilt:[-.49,-.2,.74],scale:.264}];function ie({path:t,radius:e,lines:r,twist:m=0,flat:T=1},a=280,f=64){let Y=Array.from({length:72},(o,c)=>t(c*G/72)),R=new Float32Array((a+1)*(f+1)*12),z=new Uint16Array(a*f*6),n=0,g=0;for(let o=0;o<=a;o++){let c=o*G/a,S=t(c),h=W(ne(t(c+1e-4),t(c-1e-4))),B=W(X(h,[0,0,1])),P=X(h,B),C=B.map((u,y)=>u*p(c*m)+P[y]*l(c*m)),K=X(h,C);for(let u=0;u<=f;u++){let y=u*G/f,U=W(C.map((i,s)=>i*p(y)*T+K[s]*l(y))),I=S.map((i,s)=>i+e*(p(y)*C[s]+l(y)*K[s]*T)),J=0;for(let i of Y){let s=i[0]-I[0],O=i[1]-I[1],q=i[2]-I[2],Q=s*s+O*O+q*q,te=Math.max(0,s*U[0]+O*U[1]+q*U[2]+.28);J+=te/(Q*Q+.01)}if(R.set([...I,...U,...h,u/f*r,o/a*156,1/(1+J*e*.57)],g),g+=12,o<a&&u<f){let i=o*(f+1)+u,s=i+f+1;z.set([i,s,i+1,s,s+1,i+1],n),n+=6}}}return{data:R,triangles:z}}var se=`#version 300 es
in vec3 position,normal,tangent,uvs;
uniform vec3 angle;
uniform vec2 scale;
out vec3 N,T,coords,pos;
mat2 rotation(float a) {return mat2(cos(a),sin(a),-sin(a),cos(a));}
vec3 rotate(vec3 v){
  v.yz=rotation(angle.x)*v.yz;
  v.xz=rotation(angle.y)*v.xz;
  v.xy=rotation(angle.z)*v.xy;
  return v;
}
void main() {
  pos=rotate(position);
  gl_Position=vec4(pos.xy*scale,-pos.z*.11,1.-pos.z*.027);
  N=rotate(normal); T=rotate(tangent); coords=uvs;
}`,ae=`#version 300 es
precision highp float;
in vec3 N,T,coords,pos;
out vec4 color;
void main() {
  vec3 n=normalize(N), v=normalize(vec3(-.027*pos.xy,1.));
  vec3 t=normalize(T);
  vec3 b=normalize(cross(t,n));
  float u=coords.x;
  float strength=1.-smoothstep(.32,.96,fwidth(u));
  float f=fract(u)-.5;
  float groove=pow(abs(2.*f),5.)*strength;
  vec3 bump=normalize(n+.78*strength*2.*f*b);
  vec3 L=normalize(vec3(-.65,.89,.52));
  float light=clamp(.52+.48*dot(n,L),0.,1.);
  float fine=dot(bump,L);
  float ao=clamp(coords.z,.05,1.);
  vec3 c=mix(vec3(.006,.009,.24),vec3(.052,.206,1.14),light);
  c+=vec3(.08,.14,.16)*pow(light,6.);
  c*=.83+.17*fine;
  vec3 r=reflect(-v,bump);
  float strip=smoothstep(.62,.86,r.y-.26*r.x)*(1.-smoothstep(.86,1.08,r.y-.26*r.x));
  float rim=pow(1.-clamp(dot(n,v),0.,1.),3.);
  float key=pow(max(0.,dot(bump,normalize(v+L))),22.);
  c+=vec3(.57,.69,1.)*(.61*strip+.66*key+.4*rim);
  c*=1.-.72*groove;
  c*=vec3(ao,ao,pow(ao,.7));
  color=vec4(c,1.);
}`;function $(t){let e=t.getContext("webgl2",{antialias:!0,alpha:!0,premultipliedAlpha:!0});if(!e)return;let r=e.createProgram();for(let[n,g]of[[e.VERTEX_SHADER,se],[e.FRAGMENT_SHADER,ae]]){let o=e.createShader(n);if(e.shaderSource(o,g),e.compileShader(o),!e.getShaderParameter(o,e.COMPILE_STATUS))throw Error(e.getShaderInfoLog(o));e.attachShader(r,o),e.deleteShader(o)}if(e.linkProgram(r),!e.getProgramParameter(r,e.LINK_STATUS))throw Error(e.getProgramInfoLog(r));e.useProgram(r);let m=e.createBuffer(),T=e.createBuffer();e.bindBuffer(e.ARRAY_BUFFER,m),e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,T),["position","normal","tangent","uvs"].forEach((n,g)=>{let o=e.getAttribLocation(r,n);e.enableVertexAttribArray(o),e.vertexAttribPointer(o,3,e.FLOAT,!1,48,g*12)}),e.enable(e.DEPTH_TEST);let a=n=>e.getUniformLocation(r,n),f=a("angle"),Y=a("scale"),R,z;return(n,g=n.tilt,o=1)=>{if(R!==n){let{data:B,triangles:P}=ie(n);e.bufferData(e.ARRAY_BUFFER,B,e.STATIC_DRAW),e.bufferData(e.ELEMENT_ARRAY_BUFFER,P,e.STATIC_DRAW),R=n,z=P.length}let c=e.drawingBufferWidth,S=e.drawingBufferHeight,h=Math.min(c,S)*n.scale*o;e.viewport(0,0,c,S),e.clear(e.COLOR_BUFFER_BIT|e.DEPTH_BUFFER_BIT),e.uniform2f(Y,h/c,h/S),e.uniform3fv(f,g),e.drawElements(e.TRIANGLES,z,e.UNSIGNED_SHORT,0)}}var v,w,ee=!1,V=0,_=0,d=!0,D=!0,H=!1,x=0,N=0,k=1,b=0,F=0,M=0,L=0,A=0,E=0;function j(){!V&&w&&D&&(V=requestAnimationFrame(ce))}function ce(t){if(V=0,!w||!D){_=0;return}let e=_?Math.min((t-_)/1e3,.05):0;if(d&&!H&&e&&e<.03){j();return}_=t,d&&!H&&(x+=e);let r=Z[N];d&&(A+=(M-A)*Math.min(1,e*6),E+=(L-E)*Math.min(1,e*6)),k=d?Math.min(1,k+e*.9):1;let[m,T,a]=r.tilt;w(r,[m+F+E+.19*Math.sin(.46*x),T+b+A+.22*Math.sin(.34*x),a+.23*Math.sin(.27*x)+x*.047],1-(1-k)**2*3),ee||(postMessage("ready"),ee=!0),d&&j()}self.onmessage=({data:t})=>{if(t.surface){if(v=t.surface,v.width=v.height=t.size,v.addEventListener("webglcontextlost",()=>{w=null,postMessage("fallback")}),typeof requestAnimationFrame!="function"||!(w=$(v))){postMessage("fallback");return}N=t.index}w&&(t.running!==void 0&&(d=t.running),t.visible!==void 0&&(D=t.visible,D||(_=0)),t.size&&v.width!==t.size&&(v.width=v.height=t.size),t.index!==void 0&&t.index!==N&&(N=t.index,x=b=F=M=L=A=E=0,k=d?.75:1),t.hover&&([M,L]=t.hover),t.reset&&(x=b=F=A=E=M=L=0),t.dragging!==void 0&&(H=t.dragging,H&&(b+=A,F+=E,A=E=L=M=0)),t.move&&(b+=t.move[0],F+=t.move[1]),j())};})();
