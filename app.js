(function(){
"use strict";
var d=document,h=d.documentElement;h.classList.add('js');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var V='202612210045';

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
var n=w.querySelector('.ax-n');if(n&&'IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){var T=+n.dataset.n;n.textContent='0';var o=new IntersectionObserver(function(es){if(!es[0].isIntersecting)return;o.disconnect();var s=null;function st(ts){if(!s)s=ts;var k=Math.min(1,(ts-s)/1100);n.textContent=Math.round(T*(1-Math.pow(1-k,3)));if(k<1)requestAnimationFrame(st);}requestAnimationFrame(st);},{threshold:.6});o.observe(n);}
})();
