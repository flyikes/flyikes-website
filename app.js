(function(){
"use strict";
var d=document,h=d.documentElement;h.classList.add('js');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var V='202612230340';

/* header turns solid after the top */
var top=d.querySelector('.top'),tk=false;
function onScroll(){if(tk)return;tk=true;requestAnimationFrame(function(){tk=false;if(top)top.classList.toggle('solid',scrollY>24);});}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* language: English is in the page; other languages load only when picked */
var T=null,cur='en',orig=new Map();
d.querySelectorAll('[data-t]').forEach(function(el){orig.set(el,el.innerHTML);});
function loadT(cb){if(window.FLY_T){T=window.FLY_T;cb();return;}var s=d.createElement('script');s.src='lang.js?v='+V;s.onload=function(){T=window.FLY_T;cb();};d.head.appendChild(s);}
function setLang(l){
  if(l!=='en'&&!window.FLY_T){loadT(function(){setLang(l);});return;}
  T=window.FLY_T;if(l!=='en'&&(!T||!T[l]))l='en';cur=l;h.lang=l;
  var t=l==='en'?null:T[l];
  d.querySelectorAll('[data-t]').forEach(function(el){
    if(!t){el.innerHTML=orig.get(el);return;}
    var k=el.getAttribute('data-t'),v=t[k];
    if(v==null&&k==='h1x'&&t.h1a)v=t.h1a+' '+String(t.h1b||'').replace(/[.。]$/,'');
    if(v==null&&el.hasAttribute('data-tf'))v=t[el.getAttribute('data-tf')];
    el.innerHTML=v==null?orig.get(el):v;
  });
  var s=d.getElementById('lang');if(s)s.value=l;
  try{localStorage.setItem('fly_lang',l);}catch(e){}
  try{d.dispatchEvent(new Event('flylang'));}catch(e){}
}
var saved=null;try{saved=localStorage.getItem('fly_lang');}catch(e){}
if(saved&&saved!=='en')setLang(saved);
var sel=d.getElementById('lang');
if(sel){sel.value=cur;sel.addEventListener('change',function(){setLang(sel.value);});}
function lbl(k,f){return (T&&T[cur]&&T[cur][k])||f;}

/* reveal on scroll */
var els=d.querySelectorAll('.rv');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -6% 0px',threshold:.12});
  els.forEach(function(el){io.observe(el);});
}else{els.forEach(function(el){el.classList.add('in');});}

/* copy buttons */
d.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
  var v=b.getAttribute('data-copy'),done=function(){b.textContent=lbl('copied','Copied');setTimeout(function(){b.textContent=lbl('copy','Copy');},1800);};
  try{navigator.clipboard.writeText(v).then(done,function(){pick(b.previousElementSibling);});}catch(e){pick(b.previousElementSibling);}
});});
function pick(el){try{var r=d.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);}catch(e){}}

/* on a computer a UPI link can't open an app, so point to the QR and the UPI ID */
var pb=d.querySelector('.paybtn');
if(pb&&!matchMedia('(pointer:coarse)').matches){pb.addEventListener('click',function(e){e.preventDefault();var u=d.querySelector('.upi');if(u){u.scrollIntoView({behavior:'smooth',block:'center'});u.classList.remove('flash');void u.offsetWidth;u.classList.add('flash');}});}

/* share */
var URL_='https://flyikes.in/',E=encodeURIComponent;
function msg(){return lbl('shMsg',"India's own social media is coming: Flyikes. Join the waitlist:");}
function setLinks(){var m=E(msg()),u=E(URL_),L={wa:'https://wa.me/?text='+m+'%20'+u,sc:'https://www.snapchat.com/share?link='+u,tg:'https://t.me/share/url?url='+u+'&text='+m,fb:'https://www.facebook.com/sharer/sharer.php?u='+u,x:'https://x.com/intent/post?text='+m+'&url='+u};
  for(var k in L){var a=d.querySelector('a[data-share="'+k+'"]');if(a)a.href=L[k];}}
setLinks();d.addEventListener('flylang',setLinks);
var toast=d.querySelector('.sh-toast'),tt;
function say(x){if(!toast)return;toast.textContent=x;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on');},2600);}
function copyLink(then){try{navigator.clipboard.writeText(URL_).then(then,function(){prompt('',URL_);});}catch(e){prompt('',URL_);}}
function native(){if(navigator.share)navigator.share({title:'Flyikes',text:msg(),url:URL_}).catch(function(){});}
var mob=matchMedia('(pointer:coarse)').matches;
d.querySelectorAll('[data-share]').forEach(function(b){var k=b.getAttribute('data-share');
 if(k==='ln')b.addEventListener('click',function(){copyLink(function(){say(lbl('linkCopied','Link copied'));});});
 else if(k==='ig')b.addEventListener('click',function(){if(mob&&navigator.share)native();else copyLink(function(){say(lbl('igCopied','Link copied. Paste it in Instagram.'));});});
 else if(k==='more'){if(!navigator.share)b.hidden=true;else b.addEventListener('click',native);}
});
var nm=d.querySelector('.nomail');
d.querySelectorAll('a[href^="mailto:"]').forEach(function(a){a.addEventListener('click',function(){if(nm)setTimeout(function(){nm.classList.add('show');},1200);});});

/* suggest the visitor's own language once, never forced */
var asked=null;try{asked=localStorage.getItem('fly_lang')||localStorage.getItem('fly_sug');}catch(e){}
if(asked||!sel)return;
var Q={hi:['hi','हिन्दी में पढ़ें?'],bn:['bn','বাংলায় পড়বেন?'],mr:['mr','मराठीत वाचायचं?'],ta:['ta','தமிழில் படிக்கவா?'],te:['te','తెలుగులో చదవాలా?'],gu:['gu','ગુજરાતીમાં વાંચશો?'],kn:['kn','ಕನ್ನಡದಲ್ಲಿ ಓದಬೇಕೆ?']};
var langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']),p=null;
for(var i=0;i<langs.length&&!p;i++){var b=String(langs[i]).toLowerCase().split('-')[0];if(Q[b])p=Q[b];}
if(!p)return;
var box=d.createElement('div');box.className='lsug';box.setAttribute('role','region');box.setAttribute('aria-label','Language');box.lang=p[0];
box.innerHTML='<span>'+p[1]+'</span><button type="button" class="y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button><button type="button" class="n" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
function done(){try{localStorage.setItem('fly_sug','1');}catch(e){}box.classList.remove('on');setTimeout(function(){box.remove();},500);}
box.querySelector('.y').setAttribute('aria-label',p[1]);
box.querySelector('.y').addEventListener('click',function(){sel.value=p[0];sel.dispatchEvent(new Event('change'));done();});
box.querySelector('.n').addEventListener('click',done);
d.body.appendChild(box);setTimeout(function(){box.classList.add('on');},2500);
})();
/* r11b: hero tiles drift with the pointer, cards light up under it */
(function(){
var d=document;if(matchMedia('(prefers-reduced-motion: reduce)').matches||!matchMedia('(hover:hover)').matches)return;
var st=d.querySelector('.stage'),g=st&&st.querySelector('.glass'),fl=st?[].slice.call(st.querySelectorAll('.fl')):[],raf=0,px=0,py=0;
function apply(){raf=0;fl.forEach(function(e,i){var k=(i%3+1)*7;e.style.translate=(px*k)+'px '+(py*k)+'px';});if(g)g.style.transform='rotateY('+(px*8)+'deg) rotateX('+(-py*8)+'deg)';}
if(st)addEventListener('pointermove',function(e){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5;if(!raf)raf=requestAnimationFrame(apply);},{passive:true});
d.querySelectorAll('.row').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');});});
})();
/* r12: hero words rise in once, in English */
(function(){var h=document.querySelector('.hero h1');if(!h||matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.lang!=='en')return;
h.innerHTML=h.textContent.trim().split(/\s+/).map(function(w,i){return '<span class="hw" style="--i:'+i+'"><span>'+w.replace(/</g,'&lt;')+'</span></span>';}).join(' ');})();
/* r14: feature explorer */
(function(){var w=document.getElementById('all');if(!w)return;var tabs=[].slice.call(w.querySelectorAll('.ax-tab')),ps=[].slice.call(w.querySelectorAll('.ax-p'));
ps.forEach(function(p){if(p.querySelector('.ax-soon'))p.classList.add('has-soon');});
function go(t,f){tabs.forEach(function(x){var on=x===t;x.classList.toggle('on',on);x.setAttribute('aria-selected',on);x.tabIndex=on?0:-1;});
ps.forEach(function(p){p.classList.toggle('on',p.id==='p-'+t.dataset.c);});if(f)t.focus();
if(t.scrollIntoView&&window.innerWidth<=720){var r=t.parentNode;r.scrollTo({left:t.offsetLeft-r.clientWidth/2+t.offsetWidth/2,behavior:'smooth'});}}
tabs.forEach(function(t,i){t.addEventListener('click',function(){go(t);});t.addEventListener('keydown',function(e){var k=e.key,n=null;if(k==='ArrowRight')n=tabs[(i+1)%tabs.length];else if(k==='ArrowLeft')n=tabs[(i-1+tabs.length)%tabs.length];else if(k==='Home')n=tabs[0];else if(k==='End')n=tabs[tabs.length-1];if(n){e.preventDefault();go(n,1);}});});
if(matchMedia('(hover:hover)').matches)w.addEventListener('pointermove',function(e){var c=e.target.closest&&e.target.closest('.ax-c');if(!c)return;var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');},{passive:true});
var n=w.querySelector('.ax-n');if(n&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var T=+n.dataset.n;var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();var s=null;function st(ts){if(!s)s=ts;var k=Math.min(1,(ts-s)/1100);n.textContent=Math.round(T*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st);}requestAnimationFrame(st);},{threshold:.6});o.observe(n);}
})();
/* r15: live bento */
(function(){var b=document.querySelector('.bento');if(!b)return;var red=matchMedia('(prefers-reduced-motion: reduce)').matches,on=false,svg=b.querySelector('.lv-map svg');
function setOn(v){on=v;b.classList.toggle('lvon',v);if(svg&&svg.pauseAnimations){v&&!red?svg.unpauseAnimations():svg.pauseAnimations();}}
if('IntersectionObserver' in window){new IntersectionObserver(function(es){setOn(es[0].isIntersecting);},{threshold:.05}).observe(b);}else setOn(true);
if(red&&svg&&svg.pauseAnimations)svg.pauseAnimations();
/* scramble chat text */
var sc=b.querySelector('.lscr');if(sc&&!red){var ph=sc.dataset.p.split('|'),k=0,G='!<>-_/[]{}=+*^?#',busy=false;setInterval(function(){if(!on||busy)return;busy=true;k=(k+1)%ph.length;var t=ph[k],n=0,len=Math.max(t.length,sc.textContent.length);sc.classList.add('lmix');var iv=setInterval(function(){n++;var out='';for(var i=0;i<t.length;i++){out+=t[i];}sc.textContent=out;if(n/2>=t.length){clearInterval(iv);sc.textContent=t;sc.classList.remove('lmix');busy=false;}},40);},3600);}
/* tic-tac-toe */
var bs=[].slice.call(b.querySelectorAll('.ttt button')),st=b.querySelector('.ltst'),g=['','','','','','','','',''],over=false,W=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
function win(p){for(var i=0;i<8;i++){var w=W[i];if(g[w[0]]===p&&g[w[1]]===p&&g[w[2]]===p)return w;}return null;}
function put(i,p){g[i]=p;var e=bs[i];e.textContent=p==='x'?'X':'O';e.classList.add(p,'pop');e.disabled=true;e.setAttribute('aria-label','Square '+(i+1)+', '+(p==='x'?'X':'O'));}
function reset(){g=['','','','','','','','',''];over=false;bs.forEach(function(e,i){e.textContent='';e.className='';e.disabled=false;e.setAttribute('aria-label','Square '+(i+1));});st.textContent='Your turn. Tap a square.';}
function end(msg,w){over=true;st.textContent=msg;if(w)w.forEach(function(i){bs[i].classList.add('w');});bs.forEach(function(e){e.disabled=true;});setTimeout(reset,1800);}
function ai(){var free=g.map(function(v,i){return v?-1:i;}).filter(function(i){return i>=0;});
 function pick(p){for(var j=0;j<free.length;j++){g[free[j]]=p;var w=win(p);g[free[j]]='';if(w)return free[j];}return -1;}
 var m=pick('o');if(m<0)m=pick('x');if(m<0&&!g[4])m=4;if(m<0)m=free[Math.random()*free.length|0];return m;}
bs.forEach(function(e,i){e.addEventListener('click',function(){if(over||g[i])return;put(i,'x');var w=win('x');if(w)return end('You win! Nice one.',w);if(g.indexOf('')<0)return end("It's a draw.");st.textContent='Thinking…';bs.forEach(function(x){x.disabled=true;});setTimeout(function(){var m=ai();put(m,'o');var w2=win('o');bs.forEach(function(x,j){if(!g[j])x.disabled=false;});if(w2)return end('Flyikes wins this one.',w2);if(g.indexOf('')<0)return end("It's a draw.");st.textContent='Your turn.';},420);});});
/* cheer */
var cb=b.querySelector('.lchb'),hz=b.querySelector('.lhz'),hs=cb?cb.innerHTML:'';
function burst(n){if(!hz)return;for(var i=0;i<n;i++){var s=document.createElement('span');s.innerHTML=hs;s.style.setProperty('--x',(Math.random()*120-60)+'px');s.style.setProperty('--s',(.7+Math.random()*.8).toFixed(2));s.style.setProperty('--r',(Math.random()*50-25)+'deg');s.style.animationDelay=(i*70)+'ms';s.style.color=['#FF007A','#FF3B35','#FF6410','#FF8A00'][i%4];hz.appendChild(s);setTimeout(function(x){x.remove();},1700+i*70,s);}}
if(cb){cb.addEventListener('click',function(){cb.classList.remove('beat');void cb.offsetWidth;cb.classList.add('beat');if(!red)burst(7);});if(!red)setInterval(function(){if(on&&document.visibilityState==='visible')burst(3);},4200);}
})();
/* r20b reels: play only while visible, tap the speaker for sound */
(function(){var vs=[].slice.call(document.querySelectorAll('.reel video,video.ew-v'));if(!vs.length)return;
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
if('IntersectionObserver' in window&&!reduce){var io=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;if(e.isIntersecting){v.preload='auto';var p=v.play();if(p&&p.catch)p.catch(function(){});}else v.pause();});},{threshold:.35});vs.forEach(function(v){io.observe(v);});}
[].forEach.call(document.querySelectorAll('.reel .snd'),function(b){b.addEventListener('click',function(){var v=b.parentNode.querySelector('video');var on=v.muted;
vs.forEach(function(o){o.muted=true;});[].forEach.call(document.querySelectorAll('.reel .snd'),function(x){x.setAttribute('aria-pressed','false');x.setAttribute('aria-label','Turn sound on');});
if(on){v.muted=false;var p=v.play();if(p&&p.catch)p.catch(function(){});b.setAttribute('aria-pressed','true');b.setAttribute('aria-label','Turn sound off');}});});})();

/* r27 hi-tech: magnetic buttons on mouse devices */
(function(){
var dk=document.querySelector('.deck');if(dk&&matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var hero=document.querySelector('.hero');hero.addEventListener('pointermove',function(e){var r=dk.getBoundingClientRect();var x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;dk.style.setProperty('--ry',(x*14).toFixed(2)+'deg');dk.style.setProperty('--rx',(-y*10).toFixed(2)+'deg');});hero.addEventListener('pointerleave',function(){dk.style.setProperty('--ry','0deg');dk.style.setProperty('--rx','0deg');});}
if(matchMedia('(pointer:fine)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches){[].forEach.call(document.querySelectorAll('.btn,.paybtn'),function(b){
b.addEventListener('pointermove',function(e){var r=b.getBoundingClientRect();var x=(e.clientX-r.left-r.width/2)*.25,y=(e.clientY-r.top-r.height/2)*.35;b.style.transform='translate('+x+'px,'+y+'px)';});
b.addEventListener('pointerleave',function(){b.style.transform='';});});}})();

/* r37: tap-to-play background music (browsers block sound without a tap) */
(function(){var b=document.querySelector('.mus');if(!b)return;var a=null;function set(on){b.classList.toggle('on',on);b.setAttribute('aria-pressed',on?'true':'false');b.setAttribute('aria-label',on?'Pause music':'Play music');}b.addEventListener('click',function(){if(!a){a=new Audio('music.mp3?v=1');a.loop=true;a.volume=.55;a.addEventListener('pause',function(){set(false);});a.addEventListener('play',function(){set(true);});}if(a.paused){var p=a.play();if(p&&p.catch)p.catch(function(){set(false);});}else a.pause();});document.addEventListener('visibilitychange',function(){if(document.hidden&&a&&!a.paused)a.pause();});})();
/* r43: Instagram-like likes on Flits: double tap a video or tap the heart */
(function(){[].forEach.call(document.querySelectorAll('.rgrid .reel'),function(r){var last=0,t=null;
function like(){r.classList.add('liked');r.classList.remove('pop');void r.offsetWidth;r.classList.add('pop');clearTimeout(t);t=setTimeout(function(){r.classList.remove('pop');},900);}
r.addEventListener('click',function(e){var now=Date.now();if(e.target.closest('.rlk')){if(r.classList.contains('liked'))r.classList.remove('liked');else like();last=0;return;}if(now-last<320){like();last=0;}else last=now;});
r.addEventListener('dblclick',function(e){e.preventDefault();});});})();
