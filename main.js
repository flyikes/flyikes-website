(function(){
"use strict";
var d=document,h=d.documentElement;
if(d.querySelector('.hero'))h.classList.add('snap');
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;

/* photos: if one can't load, the drawing underneath stays */
d.querySelectorAll('img.ph-img,.photo img,.tile img').forEach(function(im){
  function gone(){var f=im.closest('.photo');if(f)f.classList.add('none');im.remove();}
  if(im.complete&&im.naturalWidth===0&&im.getAttribute('src'))gone();else im.addEventListener('error',gone);
});

/* header turns solid after the top */
var top=d.querySelector('.top'),ticking=false;
function onScroll(){if(ticking)return;ticking=true;requestAnimationFrame(function(){ticking=false;if(top)top.classList.toggle('solid',scrollY>24);});}
addEventListener('scroll',onScroll,{passive:true});onScroll();

/* intro trailer: tap to skip */
var intro=d.getElementById('intro');
if(intro){
  intro.addEventListener('click',function(){intro.classList.add('go');h.style.setProperty('--d0','.1s');});
  intro.addEventListener('animationend',function(e){if(e.animationName==='lift')intro.remove();});
}

/* language */
var T=window.FLY_T,cur='en';
/* the translations load only when someone picks another language, so the page opens faster */
function loadT(cb){if(window.FLY_T){T=window.FLY_T;cb();return;}var s=d.createElement('script');s.src='lang.js?v=202612191615';s.onload=function(){T=window.FLY_T;cb();};d.head.appendChild(s);}
function words(el,txt,start){el.innerHTML=txt.split(/\s+/).map(function(w,i){return '<span class="w" style="--i:'+(start+i)+'">'+w+'</span>';}).join(' ');}
function setLang(l){
  if(l!=='en'&&!window.FLY_T){loadT(function(){setLang(l);});return;}
  T=window.FLY_T;if(T&&!T[l])l='en';cur=l;h.lang=l;
  if(T){var t=T[l];
  d.querySelectorAll('[data-t]').forEach(function(el){
    var k=el.getAttribute('data-t'),v=t[k];if(v==null)return;
    if(el.hasAttribute('data-w')){words(el,v,k==='h1b'?String(t.h1a).split(/\s+/).length:0);}else{el.innerHTML=v;}
  });}
  var s=d.getElementById('lang');if(s)s.value=l;
  try{localStorage.setItem('fly_lang',l);}catch(e){}
  try{d.dispatchEvent(new Event('flylang'));}catch(e){}
}
var saved=null;try{saved=localStorage.getItem('fly_lang');}catch(e){}
if(saved&&saved!==cur)setLang(saved);
var sel=d.getElementById('lang');
if(sel){sel.value=cur;sel.addEventListener('change',function(){setLang(sel.value);});}

/* reveal on scroll, with a small stagger inside each group */
/* every block of the page fades in as it comes into view */
['.fgrid .fc','.band','.prin .pc','.tease','.mosaic .tile','.sup .card','.pay','.hello','.qa','.wl .in>*','footer .fwrap','footer .fine'].forEach(function(q){d.querySelectorAll(q).forEach(function(el){el.classList.add('rv');});});
var ph=d.querySelector('#why .photo');if(ph)ph.classList.add('rv','r');
var els=d.querySelectorAll('.rv');
if('IntersectionObserver' in window&&!reduce){
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}});},{rootMargin:'0px 0px -8% 0px',threshold:.15});
  var seen=new Map();
  els.forEach(function(el){var p=el.parentElement,n=seen.get(p)||0;if(!el.style.getPropertyValue('--dl'))el.style.setProperty('--dl',(Math.min(n,6)*.15)+'s');seen.set(p,n+1);io.observe(el);});
}else{els.forEach(function(el){el.classList.add('in');});}

/* copy the UPI ID */
function lbl(k,f){return (T&&T[cur]&&T[cur][k])||f;}
d.querySelectorAll('[data-copy]').forEach(function(b){b.addEventListener('click',function(){
  var v=b.getAttribute('data-copy'),done=function(){b.textContent=lbl('copied','Copied');setTimeout(function(){b.textContent=lbl('copy','Copy');},1800);};
  try{navigator.clipboard.writeText(v).then(done,function(){pick(b.previousElementSibling);});}catch(e){pick(b.previousElementSibling);}
});});
function pick(el){try{var r=d.createRange();r.selectNodeContents(el);var s=getSelection();s.removeAllRanges();s.addRange(r);}catch(e){}}
})();

/* scroll progress and section dots */
(function(){
  var d=document,h=d.documentElement;
  var bar=d.querySelector('.prog i'),nav=d.querySelector('.dots');
  var secs=[].slice.call(d.querySelectorAll('.hero,section.blk'));
  if(bar){var tick=false;function upd(){tick=false;var m=h.scrollHeight-h.clientHeight;bar.style.setProperty('--p',m>0?(h.scrollTop/m).toFixed(4):0);}
    addEventListener('scroll',function(){if(!tick){tick=true;requestAnimationFrame(upd);}},{passive:true});upd();}
  if(!nav||!secs.length||!('IntersectionObserver' in window))return;
  var links=secs.map(function(s,i){
    if(!s.id)s.id='s'+i;var k=s.querySelector('.kick,h1');
    var a=d.createElement('a');a.href='#'+s.id;var t=d.createElement('span');
    t.textContent=k?k.textContent.trim():'';a.appendChild(t);a.setAttribute('aria-label',t.textContent||('Section '+(i+1)));
    nav.appendChild(a);return a;});
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){var i=secs.indexOf(e.target);links.forEach(function(a,k){a.classList.toggle('on',k===i);});}});},{rootMargin:'-45% 0px -45% 0px'});
  secs.forEach(function(s){io.observe(s);});
})();

/* v8: words light up as you scroll, and light follows the pointer on cards */
(function(){
var d=document,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var says=[].slice.call(d.querySelectorAll('.say'));
function split(){says.forEach(function(el){
  var w=d.createTreeWalker(el,NodeFilter.SHOW_TEXT),nodes=[],n;while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(function(t){if(t.parentNode.classList&&t.parentNode.classList.contains('sw'))return;var f=d.createDocumentFragment();
    t.nodeValue.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));}else{var s=d.createElement('span');s.className='sw';s.textContent=p;f.appendChild(s);}});
    t.parentNode.replaceChild(f,t);});
});tick();}
var busy=false;
function tick(){var vh=innerHeight;says.forEach(function(el){var r=el.getBoundingClientRect(),ws=el.querySelectorAll('.sw');
  var p=reduce?1:Math.max(0,Math.min(1,(vh*.88-r.top)/(vh*.42+r.height*.5)));var k=Math.round(p*ws.length);
  for(var i=0;i<ws.length;i++)ws[i].classList.toggle('on',i<k);});}
if(says.length){split();addEventListener('scroll',function(){if(busy)return;busy=true;requestAnimationFrame(function(){busy=false;tick();});},{passive:true});addEventListener('resize',tick);
  var sel=d.getElementById('lang');if(sel)sel.addEventListener('change',function(){setTimeout(split,0);});}
if(matchMedia('(hover:hover)').matches){d.querySelectorAll('.fc,.pc').forEach(function(c){c.addEventListener('pointermove',function(e){var r=c.getBoundingClientRect();c.style.setProperty('--mx',(e.clientX-r.left)+'px');c.style.setProperty('--my',(e.clientY-r.top)+'px');});});}
})();

/* v9: section colours, word-by-word headings, phone join button */
(function(){
var d=document,b=d.body,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var secs=[].slice.call(d.querySelectorAll('[data-tone]'));
if(secs.length&&'IntersectionObserver' in window){
  var to=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting)b.style.backgroundColor=e.target.getAttribute('data-tone');});},{rootMargin:'-50% 0px -50% 0px'});
  secs.forEach(function(s){to.observe(s);});
}
function splitH(){d.querySelectorAll('.h2').forEach(function(h){
  var w=d.createTreeWalker(h,NodeFilter.SHOW_TEXT),nodes=[],n,i=0;while((n=w.nextNode()))nodes.push(n);
  nodes.forEach(function(t){if(t.parentNode.classList&&t.parentNode.classList.contains('hw'))return;var f=d.createDocumentFragment();
    t.nodeValue.split(/(\s+)/).forEach(function(p){if(!p)return;if(/^\s+$/.test(p)){f.appendChild(d.createTextNode(p));}else{var s=d.createElement('span');s.className='hw';s.style.setProperty('--i',i++);s.textContent=p;f.appendChild(s);}});
    t.parentNode.replaceChild(f,t);});
});}
if(!reduce){splitH();var sel=d.getElementById('lang');if(sel)sel.addEventListener('change',function(){setTimeout(splitH,0);});}
var dock=d.querySelector('.dock'),hero=d.querySelector('.hero'),wl=d.getElementById('waitlist');
if(dock&&hero&&'IntersectionObserver' in window){
  var heroIn=true,wlIn=false,ftIn=false,ft=d.querySelector('body>footer');function upd(){dock.classList.toggle('on',!heroIn&&!wlIn&&!ftIn);}
  if(ft)new IntersectionObserver(function(es){ftIn=es[0].isIntersecting;upd();}).observe(ft);
  new IntersectionObserver(function(es){heroIn=es[0].isIntersecting;upd();},{threshold:.15}).observe(hero);
  if(wl)new IntersectionObserver(function(es){wlIn=es[0].isIntersecting;upd();}).observe(wl);
}
})();

/* v11: on a computer a UPI link can't open an app, so point to the QR and the UPI ID instead */
(function(){
var d=document,btn=d.querySelector('.paybtn');if(!btn)return;
if(!matchMedia('(pointer:coarse)').matches){btn.addEventListener('click',function(e){e.preventDefault();var u=d.querySelector('.upi');if(u){u.scrollIntoView({behavior:'smooth',block:'center'});u.classList.remove('flash');void u.offsetWidth;u.classList.add('flash');}});}
})();

/* v12: share with friends, email fallback, language suggestion */
(function(){
var d=document;
function cur(){var s=d.getElementById('lang');return (s&&s.value)||'en';}
function t(k,f){var l=cur(),T=window.FLY_T;return (T&&T[l]&&T[l][k])||f;}
var URL_='https://flyikes.in/';
function msg(){return t('shMsg',"India's own social media is coming: Flyikes. Join the waitlist:");}
var E=encodeURIComponent;
function links(){var m=E(msg()),u=E(URL_);return {wa:'https://wa.me/?text='+m+'%20'+u,sc:'https://www.snapchat.com/share?link='+u,tg:'https://t.me/share/url?url='+u+'&text='+m,fb:'https://www.facebook.com/sharer/sharer.php?u='+u,x:'https://x.com/intent/post?text='+m+'&url='+u};}
function setLinks(){var L=links();for(var k in L){var a=d.querySelector('a[data-share="'+k+'"]');if(a)a.href=L[k];}}
setLinks();var sel=d.getElementById('lang');d.addEventListener('flylang',setLinks);
var toast=d.querySelector('.sh-toast'),tt;
function say(txt){if(!toast)return;toast.textContent=txt;toast.classList.add('on');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('on');},2600);}
function copyLink(then){var v=URL_;function ok(){then();}function bad(){prompt('',v);}try{navigator.clipboard.writeText(v).then(ok,bad);}catch(e){bad();}}
function native(fb){if(navigator.share){navigator.share({title:'Flyikes',text:msg(),url:URL_}).catch(function(){});}else fb();}
var mob=matchMedia('(pointer:coarse)').matches;
d.querySelectorAll('[data-share]').forEach(function(b){var k=b.getAttribute('data-share');
 if(k==='ln')b.addEventListener('click',function(){copyLink(function(){say(t('linkCopied','Link copied'));b.classList.add('ok');setTimeout(function(){b.classList.remove('ok');},1800);});});
 else if(k==='ig')b.addEventListener('click',function(){if(mob&&navigator.share)native(function(){});else copyLink(function(){say(t('igCopied','Link copied. Paste it in Instagram.'));});});
 else if(k==='more'){if(!navigator.share)b.hidden=true;else b.addEventListener('click',function(){native(function(){});});}
});
/* email app may not open on every phone: offer the address to copy */
var nm=d.querySelector('.nomail');
d.querySelectorAll('a[href^="mailto:"]').forEach(function(a){a.addEventListener('click',function(){if(nm)setTimeout(function(){nm.classList.add('show');},1200);});});
/* suggest the visitor's own language once, never forced */
var asked=null;try{asked=localStorage.getItem('fly_lang')||localStorage.getItem('fly_sug');}catch(e){}
if(asked||!sel)return;
var Q={hi:['hi','हिन्दी में पढ़ें?'],bn:['bn','বাংলায় পড়বেন?'],mr:['mr','मराठीत वाचायचं?'],ta:['ta','தமிழில் படிக்கவா?'],te:['te','తెలుగులో చదవాలా?'],gu:['gu','ગુજરાતીમાં વાંચશો?'],kn:['kn','ಕನ್ನಡದಲ್ಲಿ ಓದಬೇಕೆ?']};
var langs=(navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||'']),pick=null;
for(var i=0;i<langs.length&&!pick;i++){var b=String(langs[i]).toLowerCase().split('-')[0];if(Q[b])pick=Q[b];}
if(!pick)return;
var box=d.createElement('div');box.className='lsug';box.setAttribute('role','region');box.setAttribute('aria-label','Language');box.lang=pick[0];
box.innerHTML='<span>'+pick[1]+'</span><button type="button" class="y"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></button><button type="button" class="n" aria-label="Close"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
function done(){try{localStorage.setItem('fly_sug','1');}catch(e){}box.classList.remove('on');setTimeout(function(){box.remove();},500);}
box.querySelector('.y').setAttribute('aria-label',pick[1]);
box.querySelector('.y').addEventListener('click',function(){sel.value=pick[0];sel.dispatchEvent(new Event('change'));done();});
box.querySelector('.n').addEventListener('click',done);
d.body.appendChild(box);var wait=(d.getElementById('intro')&&!d.documentElement.classList.contains('seen'))?15500:2500;setTimeout(function(){box.classList.add('on');},wait);
})();
