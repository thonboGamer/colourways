/* hueprint shared background effects */
window.HP=(()=>{
/* ---- 2D canvas effects: each is a factory returning frame(ctx,t,dt,mx,my,C,k) ---- */
const FX2D={
constellation:()=>{let P=[];return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,n=Math.max(30,Math.min(140,Math.round(W*H/7000))),R=Math.min(W,H)*.2,M={x:mx*W,y:my*H};
 while(P.length<n)P.push({x:Math.random()*W,y:Math.random()*H,vx:(Math.random()-.5)*40,vy:(Math.random()-.5)*40,c:P.length%3,s:1.5+Math.random()*2.5});P.length=n;
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 for(const p of P){const dx=M.x-p.x,dy=M.y-p.y,d=Math.hypot(dx,dy)||1;if(d<R*1.6){p.vx+=dx/d*60*dt;p.vy+=dy/d*60*dt}const v=Math.hypot(p.vx,p.vy);if(v>70){p.vx*=70/v;p.vy*=70/v}if(v<12){p.vx+=(Math.random()-.5)*8;p.vy+=(Math.random()-.5)*8}
  p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.x<0||p.x>W)p.vx*=-1;if(p.y<0||p.y>H)p.vy*=-1;p.x=Math.max(0,Math.min(W,p.x));p.y=Math.max(0,Math.min(H,p.y))}
 c.lineWidth=1.2;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){const a=P[i],b=P[j],d=Math.hypot(a.x-b.x,a.y-b.y);if(d<R){c.globalAlpha=(1-d/R)*.8*k;c.strokeStyle=C[a.c];c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
 for(const p of P){const d=Math.hypot(p.x-M.x,p.y-M.y);if(d<R){c.globalAlpha=(1-d/R)*.5*k;c.strokeStyle=C[2];c.beginPath();c.moveTo(p.x,p.y);c.lineTo(M.x,M.y);c.stroke()}c.globalAlpha=k;c.fillStyle=C[p.c];c.beginPath();c.arc(p.x,p.y,p.s,0,7);c.fill()}c.globalAlpha=1}},
terrain:()=>(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,hz=H*(.28+(1-my)*.08),rows=34,cols=60;
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 const mix=(a,b,f)=>{const A=parseInt(a.slice(1),16),B=parseInt(b.slice(1),16);const ch=s=>Math.round(((A>>s)&255)*(1-f)+((B>>s)&255)*f);return`rgb(${ch(16)},${ch(8)},${ch(0)})`};
 for(let r=rows;r>=1;r--){const z=r*.6,f=H*.9/z,pts=[];
  for(let i=0;i<=cols;i++){const x=(i/cols-.5)*8,wx=x+(mx-.5)*2;const h=Math.sin(wx*1.3+t*.8)*.35+Math.sin(z*.9-t*1.6)*.3+Math.sin((wx+z)*.7+t*.5)*.25+Math.exp(-((x-(mx-.5)*8)**2+(z-6)**2)*.15)*1.2;
   pts.push([W/2+x*f*.5,hz+(1.6-h)*f*.35])}
  c.beginPath();c.moveTo(pts[0][0],H);pts.forEach(p=>c.lineTo(p[0],p[1]));c.lineTo(pts[cols][0],H);c.closePath();c.fillStyle='#fff';c.fill();
  const g=r/rows;c.strokeStyle=g>.5?mix(C[1],C[0],(1-g)*2):mix(C[0],C[2],1-g*2);c.globalAlpha=k*(1-g*.7);c.lineWidth=Math.max(1,2.4-g*2);c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.stroke();c.globalAlpha=1}},
warp:()=>{let S=[];return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,cx=W*(.3+mx*.4),cy=H*(.3+my*.4),sc=Math.max(W,H)*.6;
 while(S.length<420)S.push({x:(Math.random()-.5)*2,y:(Math.random()-.5)*2,z:Math.random()+.05,c:S.length%3});
 c.fillStyle='rgba(255,255,255,.35)';c.fillRect(0,0,W,H);c.lineCap='round';
 for(const s of S){const pz=s.z;s.z-=dt*.35;if(s.z<=.02){s.x=(Math.random()-.5)*2;s.y=(Math.random()-.5)*2;s.z=1;continue}
  const x1=cx+s.x/pz*sc,y1=cy+s.y/pz*sc,x2=cx+s.x/s.z*sc,y2=cy+s.y/s.z*sc;if(x2<-50||x2>W+50||y2<-50||y2>H+50){s.z=1;continue}
  c.strokeStyle=C[s.c];c.globalAlpha=Math.min(1,(1-s.z)*1.4)*k;c.lineWidth=(1-s.z)*4+.5;c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2);c.stroke()}c.globalAlpha=1}},
flow:()=>{let P=[],init=0;return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height;
 if(!init||init!==W*H){c.fillStyle='#fff';c.fillRect(0,0,W,H);init=W*H;P=[]}
 while(P.length<700)P.push({x:Math.random()*W,y:Math.random()*H,a:Math.random()*200,c:P.length%3});
 c.globalAlpha=1;c.fillStyle='rgba(255,255,255,.045)';c.fillRect(0,0,W,H);c.lineWidth=1.3;
 const M={x:mx*W,y:my*H};
 for(const p of P){let ang=Math.sin(p.x*.006+t*.15)*2+Math.cos(p.y*.007-t*.12)*2+Math.sin((p.x+p.y)*.002+t*.1);
  const dx=p.x-M.x,dy=p.y-M.y,d=Math.hypot(dx,dy);if(d<160)ang=ang*(d/160)+(Math.atan2(dy,dx)+1.6)*(1-d/160);
  const nx=p.x+Math.cos(ang)*60*dt,ny=p.y+Math.sin(ang)*60*dt;c.strokeStyle=C[p.c];c.globalAlpha=.55*k;c.beginPath();c.moveTo(p.x,p.y);c.lineTo(nx,ny);c.stroke();p.x=nx;p.y=ny;p.a-=dt*20;
  if(p.a<0||p.x<0||p.x>W||p.y<0||p.y>H){p.x=Math.random()*W;p.y=Math.random()*H;p.a=100+Math.random()*150}}c.globalAlpha=1}},
globe:()=>{const N=900,pts=[];for(let i=0;i<N;i++){const y=1-2*(i+.5)/N,r=Math.sqrt(1-y*y),th=i*2.39996;pts.push([Math.cos(th)*r,y,Math.sin(th)*r])}let ry=0,rx=0;
 return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,R=Math.min(W,H)*.36;ry+=dt*.35+(mx-.5)*dt*2;rx+=((my-.5)*1.2-rx)*.05;
 c.fillStyle='#fff';c.fillRect(0,0,W,H);const cy=Math.cos(ry),sy=Math.sin(ry),cx_=Math.cos(rx),sx_=Math.sin(rx);
 const out=pts.map(([x,y,z])=>{let X=x*cy-z*sy,Z=x*sy+z*cy;let Y=y*cx_-Z*sx_;Z=y*sx_+Z*cx_;const wave=1+.08*Math.sin(y*8+t*2);const p=2.6/(2.6+Z);return[W/2+X*R*p*wave,H/2+Y*R*p*wave,Z,y]}).sort((a,b)=>b[2]-a[2]);
 for(const[x,y,z,lat]of out){const band=lat>.33?0:lat<-.33?2:1;c.globalAlpha=(z<0?1:.25)*k;c.fillStyle=C[band];c.beginPath();c.arc(x,y,(z<0?2.6:1.6)*(1-z*.3),0,7);c.fill()}c.globalAlpha=1}},
pixels:()=>{let E=[],cw=0,lm=null;return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,s=Math.max(18,Math.round(Math.min(W,H)/22)),nx=Math.ceil(W/s),ny=Math.ceil(H/s);
 if(cw!==nx*ny){E=new Float32Array(nx*ny);cw=nx*ny}
 const gx=mx*W/s,gy=my*H/s;if(lm){const sp=Math.hypot(gx-lm[0],gy-lm[1]);for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const d=Math.hypot(i+.5-gx,j+.5-gy);if(d<2.6)E[j*nx+i]=Math.min(1,E[j*nx+i]+(1-d/2.6)*(.25+sp*.6))}}lm=[gx,gy];
 const auto=[(Math.sin(t*.7)*.4+.5)*nx,(Math.cos(t*.5)*.35+.5)*ny];
 c.fillStyle='#fff';c.fillRect(0,0,W,H);
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const id=j*nx+i;const da=Math.hypot(i-auto[0],j-auto[1]);E[id]=Math.max(E[id]*(1-dt*1.2),da<1.8?.5*(1-da/1.8):0);const e=E[id];
  if(e>.02){const sz=s*(.3+.62*e);c.globalAlpha=k*Math.min(1,e*1.4);c.fillStyle=e>.66?C[2]:e>.33?C[1]:C[0];c.beginPath();c.roundRect(i*s+(s-sz)/2,j*s+(s-sz)/2,sz,sz,sz*.22);c.fill()}
  else{c.globalAlpha=.18;c.fillStyle='#9a9a95';c.fillRect(i*s+s/2-1,j*s+s/2-1,2,2)}}c.globalAlpha=1}},
bokeh:()=>{let B=[];return(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,M={x:mx*W,y:my*H};
 while(B.length<38)B.push({x:Math.random()*W,y:Math.random()*H,r:(.03+Math.random()*.09)*Math.min(W,H),v:10+Math.random()*30,c:B.length%3,ph:Math.random()*6});
 c.fillStyle='#fff';c.fillRect(0,0,W,H);c.globalCompositeOperation='multiply';
 for(const b of B){b.y-=b.v*dt;b.x+=Math.sin(t*.6+b.ph)*12*dt;const dx=b.x-M.x,dy=b.y-M.y,d=Math.hypot(dx,dy)||1;if(d<b.r*2.5){b.x+=dx/d*120*dt;b.y+=dy/d*120*dt}
  if(b.y<-b.r){b.y=H+b.r;b.x=Math.random()*W}
  const g=c.createRadialGradient(b.x,b.y,0,b.x,b.y,b.r);g.addColorStop(0,C[b.c]);g.addColorStop(.7,C[b.c]);g.addColorStop(1,C[b.c]+'00');c.globalAlpha=.42*k;c.fillStyle=g;c.beginPath();c.arc(b.x,b.y,b.r,0,7);c.fill();
  c.globalAlpha=.6*k;c.strokeStyle=C[b.c];c.lineWidth=1.5;c.beginPath();c.arc(b.x,b.y,b.r*.72,0,7);c.stroke()}
 c.globalCompositeOperation='source-over';c.globalAlpha=1}},
stripes:()=>(c,t,dt,mx,my,C,k)=>{const W=c.canvas.width,H=c.canvas.height,sp=Math.max(26,W/26),M={x:mx*W,y:my*H};
 c.fillStyle='#fff';c.fillRect(0,0,W,H);c.lineCap='round';c.lineWidth=sp*.42;
 for(let i=-6,n=Math.ceil(W/sp)+12;i<n;i++){c.strokeStyle=C[((i%3)+3)%3];c.globalAlpha=k;c.beginPath();
  for(let y=-20;y<=H+20;y+=8){const bx=i*sp+y*.35+Math.sin(y*.012+t*1.1+i*.35)*14;const dx=bx-M.x,dy=y-M.y,d2=(dx*dx+dy*dy)/(150*150);const off=Math.exp(-d2)*sp*1.6*Math.sign(dx||1);const x=bx+off;y<-12?c.moveTo(x,y):c.lineTo(x,y)}c.stroke()}c.globalAlpha=1}
};
/* ---- WebGL shader effects ---- */
const COMMON=`precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;uniform vec3 c1;uniform vec3 c2;uniform vec3 c3;uniform float k;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<5;i++){v+=a*n(p);p*=2.02;a*=.5;}return v;}
vec3 pal(float x){x=fract(x);return x<.333?mix(c1,c2,x*3.):x<.666?mix(c2,c3,(x-.333)*3.):mix(c3,c1,(x-.666)*3.);}
`;
const GLFX={
'old0':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float tt=t*.07;vec2 q=vec2(fbm(p*1.3+tt),fbm(p*1.3-tt+4.));float f=fbm(p*1.1+q*1.7+vec2(tt*1.5,-tt)+(m-.5)*.6);vec3 col=mix(c1,c2,smoothstep(.3,.7,q.x));col=mix(col,c3,smoothstep(.5,.85,q.y)*.7);float d=distance(p,m*vec2(r.x/r.y,1.));float a=clamp(smoothstep(.3,.75,f)*smoothstep(1.15,.35,uv.y)*smoothstep(-.2,.45,uv.y)*.9+smoothstep(.35,0.,d)*.4,0.,.9)*k;gl_FragColor=vec4(mix(vec3(1.),col,a),1.);}`,
'old1':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*1.4;float tt=t*.12;p+=(m-.5)*.5;for(int i=1;i<5;i++){float fi=float(i);p.x+=.35/fi*sin(fi*2.*p.y+tt+.3*fi);p.y+=.35/fi*cos(fi*1.6*p.x+tt*.8);}float v=.5+.5*sin(p.x+p.y);vec3 col=mix(mix(c1,c2,v),c3,.5+.5*sin(p.y*1.3-tt));gl_FragColor=vec4(mix(vec3(1.),col,k),1.);}`,
'old2':`void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;float tt=t*.5;vec2 mm=(m-.5)*vec2(r.x/r.y,1.);float v=sin(uv.x*6.+tt)+sin((uv.y*6.+tt)*.7)+sin(length(uv-mm)*10.-tt*1.5)+sin(length(uv+vec2(sin(tt*.3),cos(tt*.4)))*8.);vec3 col=pal(v*.18+tt*.03);gl_FragColor=vec4(mix(vec3(1.),col,k),1.);}`,
'old3':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float a=r.x/r.y;float tt=t*.4;float s=0.;vec3 acc=vec3(0.);for(int i=0;i<5;i++){float fi=float(i);vec2 c=vec2(a*(.5+.38*sin(tt*(.6+fi*.13)+fi*1.7)),.5+.36*cos(tt*(.5+fi*.11)+fi*2.3));float w=.045/dot(p-c,p-c);s+=w;acc+=w*pal(fi/5.);}vec2 mc=m*vec2(a,1.);float wm=.06/dot(p-mc,p-mc);s+=wm;acc+=wm*c3;vec3 col=acc/s;float e=smoothstep(.9,1.1,s*.25);gl_FragColor=vec4(mix(vec3(1.),col,e*k),1.);}`,
'old4':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float a=r.x/r.y;vec2 a1=vec2(a*(.3+.1*sin(t*.3)),.7+.1*cos(t*.25));vec2 a2=m*vec2(a,1.);float g1=exp(-3.*distance(p,a1)*distance(p,a1)*2.);float g2=exp(-4.*distance(p,a2)*distance(p,a2)*2.);vec3 col=vec3(1.);col=mix(col,c1,g1*k);col=mix(col,c2,g2*k*.9);col=mix(col,c3,smoothstep(.6,0.,uv.y)*.35*k);col+=(h(gl_FragCoord.xy+fract(t))-.5)*.08;gl_FragColor=vec4(col,1.);}`,
'old5':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);vec2 c=m*vec2(r.x/r.y,1.);float d=distance(p,c);float w=sin(d*40.-t*4.)*exp(-d*3.);float w2=sin(distance(p,vec2(.2,.2))*30.-t*3.)*exp(-distance(p,vec2(.2,.2))*2.5)*.6;float v=w+w2;vec3 col=mix(c1,c2,smoothstep(-.5,.5,v));col=mix(col,c3,smoothstep(.6,1.,v));float a=(.25+.75*abs(v))*k;gl_FragColor=vec4(mix(vec3(1.),col,clamp(a,0.,1.)),1.);}`,
'old6':`vec2 hh(vec2 p){return vec2(h(p),h(p+17.3));}void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.)*5.;vec2 i=floor(p),f=fract(p);float md=9.,md2=9.;vec2 id;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(x,y);vec2 o=hh(i+g);o=.5+.45*sin(t*.6+6.28*o);float d=length(g+o-f);if(d<md){md2=md;md=d;id=i+g;}else if(d<md2)md2=d;}vec2 mp=m*vec2(r.x/r.y,1.)*5.;float near=smoothstep(2.5,0.,distance(id+.5,mp));vec3 col=pal(h(id)+near*.3);float edge=smoothstep(.0,.08,md2-md);col=mix(vec3(1.),col,edge*k*(.55+.45*near));gl_FragColor=vec4(col,1.);}`,
'old7':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float tt=t*.25;p+=(m-.5)*.3;float v=0.;for(int i=0;i<4;i++){float fi=float(i);v+=sin(p.x*(2.+fi)+sin(p.y*(1.5+fi*.7)+tt*(1.+fi*.3))*1.8+tt);}v/=4.;float sh=.5+.5*sin(v*6.);vec3 col=mix(c1,c2,.5+.5*v);col=mix(col,c3,pow(sh,6.)*.8);col=mix(col,vec3(1.),pow(sh,20.)*.6);gl_FragColor=vec4(mix(vec3(1.),col,k),1.);}`,
'old8':`void main(){float s=22.;vec2 g=gl_FragCoord.xy/s;vec2 i=floor(g),f=fract(g)-.5;vec2 c=(i+.5)*s/r;vec2 a=vec2(r.x/r.y,1.);float d=distance(c*a,m*a);float wave=.5+.5*sin(c.x*6.+c.y*4.-t*1.5);float rad=.12+.3*wave+.35*smoothstep(.45,0.,d);vec3 col=pal(c.x*.6+c.y*.3+t*.03);float dot_=smoothstep(rad,rad-.06,length(f));gl_FragColor=vec4(mix(vec3(1.),col,dot_*k),1.);}`,
'old9':`void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=uv*vec2(r.x/r.y,1.);float f=fbm(p*2.2+vec2(t*.05,t*.03)+(m-.5)*.6);float l=abs(fract(f*14.)-.5);float line=smoothstep(.08,0.,l);vec3 col=pal(f*1.4);vec3 base=mix(vec3(1.),col,.12*k);gl_FragColor=vec4(mix(base,col,line*k),1.);}`,
tunnel:`void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;uv-=(m-.5)*.5;float a=atan(uv.y,uv.x)/6.2832,d=length(uv);float v=.35/d+t*.6;float u=a+t*.03+.15/d*.2;
 float chk=step(.5,fract(u*12.))*.5+step(.5,fract(v*2.))*.5;float id=floor(v*2.);vec3 col=pal(id*.333+chk*.15);float ring=smoothstep(.04,0.,abs(fract(v*2.)-.5)-.44);col=mix(col,vec3(1.),ring*.5);
 float fog=smoothstep(.02,.35,d);gl_FragColor=vec4(mix(vec3(1.),col,fog*k),1.);}`,
spheres:`float sm(float a,float b,float k_){float h=clamp(.5+.5*(b-a)/k_,0.,1.);return mix(b,a,h)-k_*h*(1.-h);}
vec3 P1,P2,P3,P4;float map(vec3 p){float d1=length(p-P1)-.55,d2=length(p-P2)-.45,d3=length(p-P3)-.38,d4=length(p-P4)-.4;return sm(sm(sm(d1,d2,.45),d3,.45),d4,.45);}
vec3 col3(vec3 p){float w1=1./(.01+pow(length(p-P1)-.55,2.)),w2=1./(.01+pow(length(p-P2)-.45,2.)),w3=1./(.01+pow(length(p-P3)-.38,2.)),w4=1./(.01+pow(length(p-P4)-.4,2.));return(c1*w1+c2*w2+c3*w3+c2*w4)/(w1+w2+w3+w4);}
void main(){vec2 uv=(gl_FragCoord.xy-.5*r)/r.y;float a=r.x/r.y;
 P1=vec3(sin(t*.7)*.7,cos(t*.5)*.35,0.);P2=vec3(cos(t*.6)*.8,sin(t*.8)*.3,sin(t*.4)*.3);P3=vec3(sin(t*.9+2.)*.6,cos(t*.7+1.)*.45,.2);P4=vec3((m.x-.5)*a*2.2,(m.y-.5)*2.,.1);
 vec3 ro=vec3(0.,0.,4.2),rd=normalize(vec3(uv,-1.6));float d=0.;bool hit=false;for(int i=0;i<60;i++){float h=map(ro+rd*d);if(h<.002){hit=true;break;}d+=h;if(d>8.)break;}
 vec3 bg=vec3(1.);if(!hit){gl_FragColor=vec4(bg,1.);return;}
 vec3 p=ro+rd*d;vec2 e=vec2(.002,0.);vec3 nr=normalize(vec3(map(p+e.xyy)-map(p-e.xyy),map(p+e.yxy)-map(p-e.yxy),map(p+e.yyx)-map(p-e.yyx)));
 vec3 L=normalize(vec3(.6,.8,.7));float dif=max(dot(nr,L),0.),spec=pow(max(dot(reflect(-L,nr),-rd),0.),40.),fr=pow(1.-max(dot(nr,-rd),0.),3.);
 vec3 base=col3(p);vec3 col=base*(.35+.75*dif)+spec*.8+fr*.25;gl_FragColor=vec4(mix(bg,col,k),1.);}`
};
const FX=[
['Constellation','Drifting points joined by lines; they gather around your mouse','2d','constellation'],
['Wave terrain','3D wireframe landscape; a hill rises under your mouse','2d','terrain'],
['Star warp','Light-speed streaks; the mouse steers the centre','2d','warp'],
['Flow field','Hundreds of particles leaving ink trails; the mouse makes a whirlpool','2d','flow'],
['Dot globe','A spinning 3D sphere of dots; the mouse tilts and spins it','2d','globe'],
['Pixel grid','Tiles light up as you sweep your mouse across','2d','pixels'],
['Bokeh','Soft out-of-focus bubbles float up and dodge the mouse','2d','bokeh'],
['Bending stripes','Bold stripes that bend around your mouse','2d','stripes'],
['Tunnel','An endless 3D tunnel; the mouse moves the vanishing point','gl','tunnel'],
['3D spheres','Glossy 3D spheres that melt together; one follows your mouse','gl','spheres'],
['Aurora','Soft northern lights that drift toward the pointer','gl','old0'],
['Liquid gradient','Slow melting mesh of all three colours','gl','old1'],
['Plasma','Bold, retro colour waves','gl','old2'],
['Blobs','Gooey shapes; one follows your mouse','gl','old3'],
['Grain glow','Two soft spotlights with film grain','gl','old4'],
['Ripples','Water rings spreading from the pointer','gl','old5'],
['Cells','Moving stained-glass cells','gl','old6'],
['Silk','Flowing ribbons like folded fabric','gl','old7'],
['Halftone','Dot grid that swells near the pointer','gl','old8'],
['Lines','Contour lines like a moving map','gl','old9']
];
const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const v3=x=>{const n=parseInt(x.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
function makeGL(cv,opts){const gl=cv.getContext('webgl',opts);if(!gl)return null;const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);const progs={};
 for(const key in GLFX){const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))console.error(key,gl.getShaderInfoLog(s));return s};const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,COMMON+GLFX[key]));gl.linkProgram(p);const U=q=>gl.getUniformLocation(p,q);progs[key]={p,loc:gl.getAttribLocation(p,'p'),r:U('r'),t:U('t'),m:U('m'),c:[U('c1'),U('c2'),U('c3')],k:U('k')}}return{gl,progs}}
function renderGL(G,key,w,h,time,mx,my,cols,k){const{gl,progs}=G,P=progs[key];gl.viewport(0,0,w,h);gl.useProgram(P.p);gl.enableVertexAttribArray(P.loc);gl.vertexAttribPointer(P.loc,2,gl.FLOAT,false,0,0);gl.uniform2f(P.r,w,h);gl.uniform1f(P.t,time);gl.uniform2f(P.m,mx,my);P.c.forEach((u,j)=>gl.uniform3fv(u,cols[j]));gl.uniform1f(P.k,k);gl.drawArrays(gl.TRIANGLES,0,3)}
return{FX2D,GLFX,COMMON,FX,VS,v3,makeGL,renderGL};
})();
