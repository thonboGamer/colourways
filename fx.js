/* hueprint shared background effects: a small, refined set */
window.HP=(()=>{
/* ---- 2D canvas effects: factory -> frame(ctx,t,dt,mx,my,C,k); mx,my 0..1 from top-left ---- */
const FX2D={
constellation:()=>{let P=[];return(c,t,dt,mx,my,C,k)=>{
 const W=c.canvas.width,H=c.canvas.height,u=Math.max(1,W/1000),n=Math.max(24,Math.min(110,Math.round(W*H/16000))),R=Math.min(W,H)*.17,M={x:mx*W,y:my*H};
 while(P.length<n)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*14*u,vy:(Math.random()-.5)*14*u});P.length=n;
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 for(const p of P){const dx=M.x-p.x,dy=M.y-p.y,d=Math.hypot(dx,dy)||1;if(d<R*1.4){p.x+=dx/d*8*u*dt;p.y+=dy/d*8*u*dt}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1}
 c.lineWidth=u*.8;
 for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=P[i],b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<R){
  const near=Math.max(0,1-Math.hypot((a.x+b.x)/2-M.x,(a.y+b.y)/2-M.y)/(R*1.6));
  c.globalAlpha=(1-d/R)*(.16+near*.6)*k;c.strokeStyle=near>.05?C[0]:'#121212';c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
 for(const p of P){const near=Math.max(0,1-Math.hypot(p.x-M.x,p.y-M.y)/(R*1.4));c.globalAlpha=(.35+near*.65)*k;c.fillStyle=near>.05?C[0]:'#121212';c.beginPath();c.arc(p.x,p.y,(1.3+near*1.6)*u,0,7);c.fill()}
 c.globalAlpha=1}},
globe:()=>{const N=1600,pts=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.39996;pts.push([Math.cos(th)*r,y,Math.sin(th)*r])}let ry=0,rx=-.25;
 return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,u=Math.max(1,W/1000),R=Math.min(W,H)*.34;ry+=dt*(.12+(mx-.5)*.5);rx+=((my-.5)*.8-.25-rx)*.03;
  c.fillStyle='#fff';c.fillRect(0,0,W,H);
  const cy=Math.cos(ry),sy=Math.sin(ry),cxr=Math.cos(rx),sxr=Math.sin(rx),band=Math.sin(t*.25)*.7,ox=W*.5,oy=H*.5;
  for(const[x,y,z]of pts){const X=x*cy-z*sy,Z0=x*sy+z*cy,Y=y*cxr-Z0*sxr,Z=y*sxr+Z0*cxr;const p=3/(3+Z);
   const front=Z<0,hi=Math.exp(-((y-band)**2)*60);
   c.globalAlpha=(front?.7:.14)*k+(front?hi*.45*k:0);c.fillStyle=hi>.3&&front?C[0]:'#121212';
   const s=(front?1.7:1)*u*(1+hi*.8);c.fillRect(ox+X*R*p-s/2,oy+Y*R*p-s/2,s,s)}
  c.globalAlpha=1}},
lines:()=>(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,u=Math.max(1,W/1000),rows=46,M={x:mx*W,y:my*H};
 c.fillStyle='#fff';c.fillRect(0,0,W,H);c.lineWidth=u*.9;
 for(let r=0;r<rows;r++){const y0=H*(r+.5)/rows;let near=0;c.beginPath();
  for(let x=0;x<=W+8;x+=8*u){const f=x/W;let y=y0+Math.sin(f*5+t*.35+r*.22)*H*.018+Math.sin(f*11-t*.22+r*.5)*H*.008;
   const dx=x-M.x,dy=y0-M.y,g=Math.exp(-(dx*dx+dy*dy)/(2*(W*.12)**2));y-=g*H*.07;near=Math.max(near,g);x?c.lineTo(x,y):c.moveTo(x,y)}
  c.globalAlpha=(.13+near*.55)*k;c.strokeStyle=near>.25?C[0]:'#121212';c.stroke()}
 c.globalAlpha=1}
};
/* ---- WebGL shader effects (soft, mixed toward white, with film grain) ---- */
const COMMON=`precision highp float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
vec3 soft(vec3 c){return mix(c,vec3(1.),.12);}
vec3 grain(vec3 c){return c+(h(gl_FragCoord.xy+fract(t*7.))-.5)*.035;}
`;
const GLFX={
aurora:`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float tt=t*.05;vec2 q=vec2(fbm(p*1.2+tt),fbm(p*1.2-tt+4.));
 float f=fbm(p*1.0+q*1.6+vec2(tt*1.4,-tt)+(m-.5)*.5);vec3 col=mix(soft(c1),soft(c2),smoothstep(.3,.7,q.x));col=mix(col,soft(c3),smoothstep(.55,.85,q.y)*.6);
 float a=smoothstep(.32,.78,f)*smoothstep(1.15,.3,uv.y)*smoothstep(-.25,.45,uv.y)*1.1*k;gl_FragColor=vec4(grain(mix(vec3(1.),col,a)),1.);}`,
mesh:`void main(){vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 p=uv*vec2(a,1.);float tt=t*.12;
 vec2 w=vec2(fbm(p*1.5+tt),fbm(p*1.5-tt+7.))-.5;p+=w*.35;
 vec2 b1=vec2(a*(.25+.12*sin(tt*.9)),.75+.1*cos(tt*.7)),b2=vec2(a*(.78+.1*cos(tt*.8)),.62+.14*sin(tt*.6)),b3=vec2(a*(.5+.15*sin(tt*.5+2.)),.2+.1*cos(tt*.9)),b4=m*vec2(a,1.);
 float g1=exp(-6.*dot(p-b1,p-b1)),g2=exp(-6.*dot(p-b2,p-b2)),g3=exp(-5.*dot(p-b3,p-b3)),g4=exp(-9.*dot(p-b4,p-b4))*.8;
 float s=g1+g2+g3+g4+.0001;vec3 col=(soft(c1)*g1+soft(c2)*g2+soft(c3)*g3+soft(c1)*g4)/s;float cov=clamp(s,0.,1.)*.85*k;
 gl_FragColor=vec4(grain(mix(vec3(1.),col,cov)),1.);}`,
rays:`void main(){vec2 uv=gl_FragCoord.xy/r;float a=r.x/r.y;vec2 src=vec2((.3+m.x*.4)*a,1.25);vec2 d=uv*vec2(a,1.)-src;float ang=atan(d.x,-d.y),dist=length(d);
 float ray=0.;ray+=.55*pow(.5+.5*sin(ang*13.+t*.25+fbm(vec2(ang*4.,t*.1))*3.),3.);ray+=.45*pow(.5+.5*sin(ang*7.-t*.18+1.3),4.);
 float fade=smoothstep(1.6,.2,dist)*smoothstep(.0,.35,dist);vec3 col=mix(soft(c1),soft(c2),smoothstep(-.6,.6,ang));col=mix(col,soft(c3),.25*(.5+.5*sin(ang*3.+t*.1)));
 float al=ray*fade*.55*k;gl_FragColor=vec4(grain(mix(vec3(1.),col,al)),1.);}`
};
const FX=[
['Aurora','Northern lights that drift slowly toward the pointer','gl','aurora'],
['Mesh gradient','Soft colour fields that melt together, one follows the mouse','gl','mesh'],
['Light rays','Gentle beams falling from above, steered by the mouse','gl','rays'],
['Constellation','Fine hairline network that lights up near the mouse','2d','constellation'],
['Dot globe','A slow globe of fine dots with a travelling colour band','2d','globe'],
['Contour lines','Hairline waves that lift and colour under the mouse','2d','lines']
];
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const v3=x=>{const q=parseInt(x.slice(1),16);return[(q>>16)/255,(q>>8&255)/255,(q&255)/255]};
function makeGL(cv,opts){const gl=cv.getContext('webgl',opts);if(!gl)return null;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const progs={};
 for(const key in GLFX){const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(key,gl.getShaderInfoLog(s));return s};const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,COMMON+GLFX[key]));gl.linkProgram(p);const U=q=>gl.getUniformLocation(p,q);progs[key]={p,loc:gl.getAttribLocation(p,'p'),r:U('r'),t:U('t'),m:U('m'),c:[U('c1'),U('c2'),U('c3')],k:U('k')}}return{gl,progs}}
function renderGL(G,key,w,h,time,mx,my,cols,k){const{gl,progs}=G,P=progs[key];gl.viewport(0,0,w,h);gl.useProgram(P.p);gl.enableVertexAttribArray(P.loc);gl.vertexAttribPointer(P.loc,2,gl.FLOAT,false,0,0);gl.uniform2f(P.r,w,h);gl.uniform1f(P.t,time);gl.uniform2f(P.m,mx,my);P.c.forEach((u,j)=>gl.uniform3fv(u,cols[j]));gl.uniform1f(P.k,k);gl.drawArrays(gl.TRIANGLES,0,3)}
return{FX2D,GLFX,COMMON,FX,VS,v3,makeGL,renderGL};
})();
