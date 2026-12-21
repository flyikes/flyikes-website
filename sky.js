/* Flyikes sky: a custom WebGL shader made for this site. Flowing pink-orange light on near-black. */
(function(){
var hero=document.querySelector('.hero');if(!hero)return;
if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
var c=document.createElement('canvas');c.className='glsky';c.setAttribute('aria-hidden','true');
var gl=c.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:false,powerPreference:'low-power'});if(!gl){hero.setAttribute("data-sky","nogl");return;}
var vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
var fs='precision mediump float;uniform vec2 r;uniform float t;uniform vec2 m;'+
'float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}'+
'float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}'+
'float fb(vec2 p){float v=0.,a=.5;for(int k=0;k<5;k++){v+=a*n(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}'+
'void main(){vec2 uv=gl_FragCoord.xy/r;vec2 p=(gl_FragCoord.xy-.5*r)/min(r.x,r.y);'+
'p+=(m-.5)*.25;float tt=t*.06;'+
'vec2 q=vec2(fb(p*1.6+tt),fb(p*1.6-tt+3.1));'+
'float f=fb(p*1.3+q*2.2+vec2(tt*1.6,-tt));'+
'vec3 pink=vec3(1.,0.,.48),coral=vec3(1.,.23,.21),orng=vec3(1.,.54,0.);'+
'vec3 col=mix(pink,coral,smoothstep(.3,.65,q.x));col=mix(col,orng,smoothstep(.5,.8,f));'+
'float glow=smoothstep(.28,.72,f)*(1.-smoothstep(.35,1.5,length(p*vec2(.7,.9))));'+
'float lines=smoothstep(.985,1.,sin((p.y+f*.6)*42.+t*.8))*.5*glow;'+
'gl_FragColor=vec4(min(col+lines,1.),clamp(glow*.5+lines*.6,0.,.62));}';
function sh(type,src){var s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null;}
var v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);if(!v||!f)return;
var pr=gl.createProgram();gl.attachShader(pr,v);gl.attachShader(pr,f);gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return;
gl.useProgram(pr);
var b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
var loc=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
var uR=gl.getUniformLocation(pr,'r'),uT=gl.getUniformLocation(pr,'t'),uM=gl.getUniformLocation(pr,'m');
hero.insertBefore(c,hero.firstChild);
var mx=.5,my=.5,tx=.5,ty=.5;
addEventListener('pointermove',function(e){tx=e.clientX/innerWidth;ty=1-e.clientY/innerHeight;},{passive:true});
function size(){var s=Math.min(devicePixelRatio||1,1)*.6;var w=Math.max(1,Math.round(hero.clientWidth*s)),hh=Math.max(1,Math.round(hero.clientHeight*s));if(c.width!==w||c.height!==hh){c.width=w;c.height=hh;gl.viewport(0,0,w,hh);}}
size();addEventListener('resize',size,{passive:true});
var on=true,last=0,t0=performance.now();
if('IntersectionObserver' in window)new IntersectionObserver(function(es){on=es[0].isIntersecting;if(on)requestAnimationFrame(fr);}).observe(hero);
document.addEventListener('visibilitychange',function(){if(!document.hidden&&on)requestAnimationFrame(fr);});
function fr(now){if(!on||document.hidden)return;requestAnimationFrame(fr);if(now-last<33)return;last=now;
mx+=(tx-mx)*.05;my+=(ty-my)*.05;gl.uniform2f(uR,c.width,c.height);gl.uniform1f(uT,(now-t0)/1000);gl.uniform2f(uM,mx,my);gl.drawArrays(gl.TRIANGLES,0,3);}
hero.setAttribute("data-sky","on");requestAnimationFrame(function(){c.classList.add("on");fr(performance.now());});
})();
