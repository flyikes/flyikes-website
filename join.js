(function(){
  'use strict';
  var PRE='shantora:circle:';
  var raw=(location.hash||'').slice(1).replace(/\s+/g,'');
  try{raw=decodeURIComponent(raw);}catch(e){}
  var m=/^(?:shantora:circle:|flyikes:circle:)?([A-Za-z0-9_-]{20,600})$/.exec(raw);
  var $=function(i){return document.getElementById(i);};
  if(!m){$('bad').hidden=false;return;}
  var key=m[1], code=PRE+key;
  var name='', exp=0;
  try{
    var b=atob(key.replace(/-/g,'+').replace(/_/g,'/')), u=new Uint8Array(b.length);
    for(var i=0;i<b.length;i++)u[i]=b.charCodeAt(i);
    var nb=null;
    if(u[0]===2&&u.length>=42){nb=u.slice(42,66);}
    else if(u[0]===3&&u.length>=48){var nl=Math.min(24,u[47]);nb=u.slice(48,48+nl);exp=new DataView(u.buffer).getUint32(43)*60e3+60e3;}
    else if(u[0]!==123){$('bad').hidden=false;return;}
    if(nb&&nb.length){
      name=new TextDecoder('utf-8',{fatal:false}).decode(nb);
      name=name.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069\ufeff]/g,'').replace(/\s+/g,' ').trim().slice(0,24);
    }
  }catch(e){name='';}
  if(exp&&exp<Date.now()){
    $('btitle').textContent='This invite has expired';
    $('bsub').textContent='Invites only work for a short time to keep you safe. Ask '+(name?name:'your friend')+' to send a new one.';
    $('bad').hidden=false;return;
  }
  if(name){$('title').textContent=name+' invited you to Flyikes';document.title=name+' invited you to Flyikes';}
  if(exp){var d=new Date(exp);$('exp').textContent='This invite works until '+d.toLocaleString([], {day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})+'.';$('exp').hidden=false;}
  $('open').setAttribute('href','flyikes://join#'+key);
  var box=$('code'), hint=$('hint'), btn=$('copy');
  box.value=code;
  function done(){btn.textContent='Copied';btn.classList.add('ok');hint.textContent='Copied. Now paste it in Flyikes.';setTimeout(function(){btn.textContent='Copy code';btn.classList.remove('ok');},2400);}
  function manual(){box.focus();box.select();try{box.setSelectionRange(0,box.value.length);}catch(e){}hint.textContent='Your phone blocked copying. Long-press the code and tap Copy.';}
  function legacy(){box.focus();box.select();try{box.setSelectionRange(0,box.value.length);}catch(e){}var ok=false;try{ok=document.execCommand('copy');}catch(e){}if(ok){window.getSelection&&window.getSelection().removeAllRanges();box.blur();done();}else manual();}
  btn.addEventListener('click',function(){
    if(navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(code).then(done,legacy);}else legacy();
  });
  box.addEventListener('focus',function(){box.select();});
  $('ok').hidden=false;
})();
