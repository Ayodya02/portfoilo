(function(){
'use strict';
var KEY='rainbow-portfolio-v1', THEME_KEY='rainbow-portfolio-theme';
var COLORS=['pink','orange','yellow','green','blue','purple'];
var HEX={pink:'#ff3d81',orange:'#ff8a1f',yellow:'#ffd60a',green:'#1fc77e',blue:'#2f7bff',purple:'#8a3ffc'};
var $=function(s,r){return (r||document).querySelector(s)};
var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var uid=function(){return Math.random().toString(36).slice(2,9)};
var fmt=function(d){try{return new Date(d).toLocaleDateString(undefined,{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}};
var paras=function(t){return String(t||'').split(/\n\s*\n/).filter(Boolean).map(function(p){return '<p>'+esc(p).replace(/\n/g,'<br>')+'</p>'}).join('')};

function art(n){
  var h=COLORS.map(function(c){return HEX[c]});
  var a=h[n%6],b=h[(n+2)%6],c=h[(n+4)%6],d=h[(n+1)%6];
  var svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 450'><rect width='600' height='450' fill='"+a+"'/><circle cx='"+(120+n*40%300)+"' cy='"+(140+n*30%120)+"' r='"+(110+n*10%50)+"' fill='"+b+"'/><rect x='320' y='"+(200-n*8%60)+"' width='220' height='220' rx='"+(n%2?110:24)+"' fill='"+c+"' transform='rotate("+(12+n*9)+" 430 310)'/><path d='M0 380 Q150 "+(300+n*10%50)+" 300 380 T600 360 V450 H0Z' fill='"+d+"'/><circle cx='470' cy='90' r='36' fill='#fff' opacity='.85'/></svg>";
  return 'data:image/svg+xml;utf8,'+encodeURIComponent(svg);
}

function defaults(){
  var today=new Date();
  var iso=function(back){var d=new Date(today.getTime()-back*864e5);return d.toISOString().slice(0,10)};
  return {
    settings:{
      name:'Maya Lee',role:'Illustrator and web designer',
      tagline:'I turn loud ideas into bright, friendly things that people love to click.',
      about:"I'm a designer who believes the internet should be more fun to look at. I mix hand-drawn illustration with clean, fast websites, and I work with small brands, cafes, schools and creative people.\n\nWhen I'm not at my desk you will find me sketching in a notebook, collecting colour swatches or hunting for the best street snacks.",
      location:'Anywhere with Wi-Fi',email:'hello@example.com',status:'Open for new projects',
      skills:'Illustration, Branding, Web design, Motion, Typography, Packaging, Photography',
      avatar:'',password:'admin123'
    },
    posts:[
      {id:uid(),title:'Sunrise Cafe rebrand',category:'Branding',color:'orange',summary:'A warm new identity, menu and signage for a neighbourhood cafe.',body:"The cafe wanted to feel like the first ten minutes of a good morning.\n\nI built a palette from sunrise colours, drew a set of friendly mascots and designed menus that are easy to read at a glance.\n\nFoot traffic went up in the first month and the owners now sell tote bags with the mascots on them.",date:iso(3),published:true},
      {id:uid(),title:'The 30 day doodle challenge',category:'Illustration',color:'pink',summary:'One tiny drawing every day, a lot of paint and one very tired wrist.',body:"I set a rule: one drawing a day for 30 days, no erasing, no redoing.\n\nThe early ones were rough. By week three I had a style I actually liked, and some of the doodles became stickers.\n\nThe full set lives in the gallery below.",date:iso(12),published:true},
      {id:uid(),title:'Bloom flower shop website',category:'Web design',color:'green',summary:'A fast, colourful online shop with a bouquet builder.',body:"Bloom needed customers to pick flowers and a delivery date in under a minute.\n\nI designed a bouquet builder with big colour chips, simple steps and a live price. The site loads in under two seconds on a phone.",date:iso(25),published:true},
      {id:uid(),title:'Notes on picking colours',category:'Journal',color:'blue',summary:'Three rules I use when a palette feels too loud or too dull.',body:"Rule one: choose one colour to be the star and let the others support it.\n\nRule two: dark text on a pale tint almost always reads better than white text on a bright colour.\n\nRule three: look at it on a phone in sunlight before you call it done.",date:iso(40),published:true}
    ],
    gallery:[0,1,2,3,4,5].map(function(i){return {id:uid(),src:art(i),caption:['Doodle day 1','Sunrise mascot','Bloom petals','Paper cut study','Colour test','Sticker sheet'][i]}}),
    messages:[]
  };
}

var S;
function load(){try{var r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return null}
function init(){
  var d=defaults(),l=load();
  if(!l||typeof l!=='object')return d;
  l.settings=Object.assign({},d.settings,l.settings||{});
  l.posts=Array.isArray(l.posts)?l.posts:d.posts;
  l.gallery=Array.isArray(l.gallery)?l.gallery:d.gallery;
  l.messages=Array.isArray(l.messages)?l.messages:[];
  return l;
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('Could not save. The browser storage is full or blocked.');return false}}
S=init();

var authed=false,tab='dashboard',editing=null,openMsg=null,exportText='';

/* ---------- toast, modal, confirm ---------- */
var toastT;
function toast(m){var t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(toastT);toastT=setTimeout(function(){t.hidden=true},2800)}
var lastFocus=null;
function openModal(html,color){lastFocus=document.activeElement;$('#dialog').style.setProperty('--c','var(--'+(color||'pink')+')');$('#modal-body').innerHTML=html;$('#modal').hidden=false;$('#modal-x').focus()}
function closeModal(){$('#modal').hidden=true;if(lastFocus&&lastFocus.focus)lastFocus.focus()}
function ask(msg,okLabel){return new Promise(function(res){
  var d=$('#confirm');$('#confirm-msg').textContent=msg;$('#confirm-ok').textContent=okLabel||'Delete';d.hidden=false;$('#confirm-cancel').focus();
  function done(v){d.hidden=true;res(v)}
  $('#confirm-ok').onclick=function(){done(true)};$('#confirm-cancel').onclick=function(){done(false)};
})}
function copy(text,btn){
  function fallback(){var ta=document.createElement('textarea');ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Copied')}catch(e){toast('Select and copy the text manually')}ta.remove()}
  try{navigator.clipboard.writeText(text).then(function(){toast('Copied')},fallback)}catch(e){fallback()}
}

/* ---------- theme ---------- */
function setTheme(t){document.documentElement.setAttribute('data-theme',t);try{localStorage.setItem(THEME_KEY,t)}catch(e){}}
try{var tv=localStorage.getItem(THEME_KEY);if(tv==='dark'||tv==='light')document.documentElement.setAttribute('data-theme',tv)}catch(e){}
$('#theme-btn').addEventListener('click',function(){
  var cur=document.documentElement.getAttribute('data-theme')||(window.matchMedia&&matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');
  setTheme(cur==='dark'?'light':'dark');
});

/* ---------- public site ---------- */
function initials(n){return String(n).trim().split(/\s+/).slice(0,2).map(function(w){return w[0]||''}).join('').toUpperCase()||'?'}
function renderSite(){
  var s=S.settings;
  $('#logo-name').textContent=s.name;
  $('#hero-name').textContent=s.name;
  $('#hero-role').textContent=s.role;
  $('#hero-tag').textContent=s.tagline;
  $('#avatar').innerHTML=s.avatar?'<img src="'+esc(s.avatar)+'" alt="">':esc(initials(s.name));
  $('#stk1').textContent=s.role;$('#stk2').textContent=s.status;
  var sk=s.skills.split(',').map(function(x){return x.trim()}).filter(Boolean);
  if(!sk.length)sk=['Creative'];
  var chips=sk.map(function(k,i){return '<span class="chip" style="--c:var(--'+COLORS[i%6]+')">'+esc(k)+'</span>'}).join('');
  $('#track').innerHTML=chips+chips;
  $('#about-text').innerHTML=paras(s.about);
  var live=S.posts.filter(function(p){return p.published}).length;
  $('#facts').innerHTML=
    '<div class="fact" style="--c:var(--pink)"><small>Status</small><b>'+esc(s.status)+'</b></div>'+
    '<div class="fact" style="--c:var(--yellow)"><small>Based</small><b>'+esc(s.location)+'</b></div>'+
    '<div class="fact" style="--c:var(--green)"><small>Published work</small><b>'+live+' project'+(live===1?'':'s')+'</b></div>';
  var posts=S.posts.filter(function(p){return p.published});
  $('#cards').innerHTML=posts.length?posts.map(function(p){
    return '<article class="card" style="--c:var(--'+esc(p.color)+')"><span class="pill">'+esc(p.category)+'</span><h3>'+esc(p.title)+'</h3><p>'+esc(p.summary)+'</p><span class="date">'+fmt(p.date)+'</span><button class="link" type="button" data-open-post="'+p.id+'">Read more</button></article>';
  }).join(''):'<p class="note">No work published yet. Add a post in the admin panel.</p>';
  $('#gal').innerHTML=S.gallery.length?S.gallery.map(function(g){
    return '<button class="tile" type="button" data-open-img="'+g.id+'"><img src="'+esc(g.src)+'" alt="'+esc(g.caption)+'" loading="lazy"><span class="cap">'+esc(g.caption)+'</span></button>';
  }).join(''):'<p class="note">No pictures yet. Upload some in the admin panel.</p>';
  $('#c-email').textContent=s.email;
  $('#c-where').textContent='Based: '+s.location;
  $('#foot').textContent='© '+new Date().getFullYear()+' '+s.name;
}

document.addEventListener('click',function(e){
  var t=e.target;
  var op=t.closest('[data-open-post]');
  if(op){var p=S.posts.filter(function(x){return x.id===op.getAttribute('data-open-post')})[0];if(p)openModal('<span class="pill" style="--c:var(--'+esc(p.color)+');background:var(--'+esc(p.color)+');color:#1d1535;font-weight:700;font-size:.78rem;padding:.2rem .7rem;border-radius:999px;border:2px solid var(--fg)">'+esc(p.category)+'</span><h2>'+esc(p.title)+'</h2><p class="date" style="margin-bottom:1rem">'+fmt(p.date)+'</p><div class="prose">'+paras(p.body)+'</div>',p.color);return}
  var oi=t.closest('[data-open-img]');
  if(oi){var g=S.gallery.filter(function(x){return x.id===oi.getAttribute('data-open-img')})[0];if(g)openModal('<img class="big" src="'+esc(g.src)+'" alt="'+esc(g.caption)+'"><h2>'+esc(g.caption)+'</h2>','blue');return}
  if(t.id==='modal'||t.id==='modal-x'){closeModal();return}
  if(t.id==='copy-email'){copy(S.settings.email);return}
  if(t.id==='admin-btn'){location.hash='admin';openAdmin();return}
  var a=t.closest('[data-act]');
  if(a&&$('#admin').contains(a))adminAct(a);
});

$('#contact-form').addEventListener('submit',function(e){
  e.preventDefault();
  var n=$('#cf-name').value.trim(),m=$('#cf-email').value.trim(),x=$('#cf-text').value.trim(),note=$('#cf-note');
  if(!n||!/^\S+@\S+\.\S+$/.test(m)||!x){note.innerHTML='<p class="err">Please add your name, a valid email and a message.</p>';return}
  S.messages.unshift({id:uid(),name:n,email:m,text:x,date:new Date().toISOString(),read:false});
  if(save()){note.innerHTML='<p class="ok">Thanks '+esc(n)+'! Your message is sent.</p>';this.reset()}
});

/* ---------- admin ---------- */
var TABS=[['dashboard','Dashboard','blue'],['posts','Posts','pink'],['gallery','Gallery','green'],['messages','Messages','orange'],['settings','Settings','purple']];
function unread(){return S.messages.filter(function(m){return !m.read}).length}
function openAdmin(){$('#admin').hidden=false;document.body.classList.add('lock');renderAdmin()}
function closeAdmin(){$('#admin').hidden=true;document.body.classList.remove('lock');if(location.hash==='#admin')location.hash='top'}
function route(){if(location.hash==='#admin')openAdmin();else if(!$('#admin').hidden){$('#admin').hidden=true;document.body.classList.remove('lock')}}
window.addEventListener('hashchange',route);

function renderAdmin(){
  var el=$('#admin-body');$('#logout-btn').hidden=!authed;
  if(!authed){
    el.innerHTML='<form class="form login" id="login-form"><h3 style="font-family:var(--font-d);font-size:2rem;font-weight:800">Admin login</h3><label class="f" for="pw">Password<input type="password" id="pw" autocomplete="current-password"></label><div id="login-err" role="alert"></div><div><button class="btn primary" type="submit">Log in</button></div>'+(S.settings.password==='admin123'?'<p class="note">First time here? The starting password is <b>admin123</b>. Change it in Settings after you log in.</p>':'')+'</form>';
    setTimeout(function(){var p=$('#pw');if(p)p.focus()},0);return;
  }
  var nav=TABS.map(function(t){
    return '<button type="button" data-act="tab" data-tab="'+t[0]+'" style="--c:var(--'+t[2]+')"'+(tab===t[0]?' aria-current="page"':'')+'>'+t[1]+(t[0]==='messages'&&unread()?'<span class="badge">'+unread()+'</span>':'')+'</button>';
  }).join('');
  el.innerHTML='<div class="ad-grid"><nav class="ad-nav" aria-label="Admin sections">'+nav+'</nav><div class="ad-main">'+view()+'</div></div>';
}
function view(){
  if(tab==='posts')return editing?postForm():postsView();
  if(tab==='gallery')return galleryView();
  if(tab==='messages')return messagesView();
  if(tab==='settings')return settingsView();
  return dashView();
}
function dashView(){
  var live=S.posts.filter(function(p){return p.published}).length;
  var recent=S.messages.slice(0,3).map(function(m){return '<div class="row"><div class="grow"><b>'+esc(m.name)+'</b><br><small>'+esc(m.text.slice(0,90))+(m.text.length>90?'…':'')+'</small></div><small>'+fmt(m.date)+'</small></div>'}).join('')||'<p class="note">No messages yet.</p>';
  return '<h3>Dashboard</h3><div class="stats">'+
    '<div class="stat" style="--c:var(--pink)"><b>'+S.posts.length+'</b>Posts ('+live+' live)</div>'+
    '<div class="stat" style="--c:var(--green)"><b>'+S.gallery.length+'</b>Gallery images</div>'+
    '<div class="stat" style="--c:var(--orange)"><b>'+unread()+'</b>Unread messages</div></div>'+
    '<div class="panel"><h3 style="font-size:1.3rem;margin-bottom:.4rem">Latest messages</h3>'+recent+'</div>'+
    '<div class="panel"><div class="copyrow"><button class="btn primary small" type="button" data-act="newpost">Write a new post</button><button class="btn small" type="button" data-act="tab" data-tab="gallery">Add pictures</button><button class="btn small" type="button" data-act="tab" data-tab="settings">Edit site text</button></div></div>';
}
function postsView(){
  var rows=S.posts.map(function(p){
    return '<div class="row"><span class="status '+(p.published?'live':'draft')+'">'+(p.published?'Live':'Draft')+'</span><div class="grow"><b>'+esc(p.title)+'</b><br><small>'+esc(p.category)+' · '+fmt(p.date)+'</small></div><button class="btn small" type="button" data-act="editpost" data-id="'+p.id+'">Edit</button><button class="btn small" type="button" data-act="togglepub" data-id="'+p.id+'">'+(p.published?'Unpublish':'Publish')+'</button><button class="btn danger small" type="button" data-act="delpost" data-id="'+p.id+'">Delete</button></div>';
  }).join('')||'<p class="note">No posts yet.</p>';
  return '<div class="copyrow"><h3 style="margin-right:auto">Posts</h3><button class="btn primary small" type="button" data-act="newpost">New post</button></div><div class="panel">'+rows+'</div>';
}
function postForm(){
  var p=editing;
  var sw=COLORS.map(function(c){return '<label class="swatch" style="--c:var(--'+c+')"><input type="radio" name="p-color" value="'+c+'"'+(p.color===c?' checked':'')+'><span></span><span class="sr">'+c+'</span></label>'}).join('');
  return '<h3>'+(p.id?'Edit post':'New post')+'</h3><form class="form" id="post-form" novalidate>'+
    '<div class="fgrid two"><label class="f" for="p-title">Title<input type="text" id="p-title" value="'+esc(p.title)+'"></label><label class="f" for="p-cat">Category<input type="text" id="p-cat" value="'+esc(p.category)+'"></label></div>'+
    '<div class="f">Card colour<div class="swatches" role="radiogroup" aria-label="Card colour">'+sw+'</div></div>'+
    '<label class="f" for="p-sum">Short summary<input type="text" id="p-sum" value="'+esc(p.summary)+'"></label>'+
    '<label class="f" for="p-body">Full text (leave a blank line between paragraphs)<textarea id="p-body" style="min-height:220px">'+esc(p.body)+'</textarea></label>'+
    '<label class="f" for="p-pub" style="display:flex;gap:.6rem;align-items:center"><input type="checkbox" id="p-pub"'+(p.published?' checked':'')+'> Show on the website</label>'+
    '<div class="copyrow"><button class="btn primary" type="submit">Save post</button><button class="btn" type="button" data-act="cancelpost">Cancel</button></div></form>';
}
function galleryView(){
  var items=S.gallery.map(function(g){
    return '<div class="aimg"><img src="'+esc(g.src)+'" alt="'+esc(g.caption)+'"><div><label class="sr" for="cap-'+g.id+'">Caption</label><input type="text" id="cap-'+g.id+'" data-cap="'+g.id+'" value="'+esc(g.caption)+'"><button class="btn danger small" type="button" data-act="delimg" data-id="'+g.id+'">Delete</button></div></div>';
  }).join('')||'<p class="note">The gallery is empty.</p>';
  return '<div class="copyrow"><h3 style="margin-right:auto">Gallery</h3><label class="btn primary small" for="up-img" style="cursor:pointer">Upload pictures</label><input class="sr" type="file" id="up-img" accept="image/*" multiple><button class="btn small" type="button" data-act="addsample">Add sample art</button></div><p class="note">Pictures are shrunk to fit and saved in this browser. Edit a caption and click outside the box to save it.</p><div class="agrid">'+items+'</div>';
}
function messagesView(){
  var list=S.messages.map(function(m){
    var open=openMsg===m.id;
    return '<div class="row" style="align-items:flex-start"><div class="grow"><button class="link" type="button" data-act="togglemsg" data-id="'+m.id+'" aria-expanded="'+open+'">'+(m.read?'':'<span class="badge" style="margin-right:.4rem">new</span>')+esc(m.name)+'</button> <small>'+esc(m.email)+' · '+fmt(m.date)+'</small>'+(open?'<div class="msg-body">'+esc(m.text)+'</div><div class="copyrow"><button class="btn small" type="button" data-act="copytext" data-text="'+esc(m.email)+'">Copy email</button><button class="btn small" type="button" data-act="markunread" data-id="'+m.id+'">Mark unread</button></div>':'')+'</div><button class="btn danger small" type="button" data-act="delmsg" data-id="'+m.id+'">Delete</button></div>';
  }).join('')||'<p class="note">No messages yet. Messages sent from the contact form show up here.</p>';
  return '<h3>Messages</h3><p class="note">Messages are stored in the browser where the form was sent.</p><div class="panel">'+list+'</div>';
}
function settingsView(){
  var s=S.settings;
  function f(id,label,val,type){return '<label class="f" for="'+id+'">'+label+'<input type="'+(type||'text')+'" id="'+id+'" value="'+esc(val)+'"></label>'}
  return '<h3>Settings</h3><form class="form" id="settings-form" novalidate>'+
    '<div class="fgrid two">'+f('s-name','Your name',s.name)+f('s-role','What you do',s.role)+'</div>'+
    f('s-tag','Tagline',s.tagline)+
    '<label class="f" for="s-about">About text<textarea id="s-about" style="min-height:170px">'+esc(s.about)+'</textarea></label>'+
    '<div class="fgrid two">'+f('s-email','Email',s.email,'email')+f('s-loc','Location',s.location)+'</div>'+
    f('s-status','Availability message',s.status)+
    f('s-skills','Skills (separate with commas)',s.skills)+
    '<div class="f">Profile picture<div class="copyrow">'+(s.avatar?'<img src="'+esc(s.avatar)+'" alt="" style="width:64px;height:64px;border-radius:50%;object-fit:cover;border:3px solid var(--fg)">':'')+'<label class="btn small" for="s-avatar" style="cursor:pointer">Choose picture</label><input class="sr" type="file" id="s-avatar" accept="image/*">'+(s.avatar?'<button class="btn danger small" type="button" data-act="rmavatar">Remove</button>':'')+'</div></div>'+
    '<h3 style="font-size:1.3rem;margin-top:.6rem">Change password</h3><div class="fgrid two">'+f('s-pw','New password (6+ characters)','','password')+f('s-pw2','Repeat new password','','password')+'</div>'+
    '<p class="note">This password is a simple lock for this browser. It is not strong security.</p>'+
    '<div id="s-err" role="alert"></div><div><button class="btn primary" type="submit">Save settings</button></div></form>'+
    '<div class="panel"><h3 style="font-size:1.3rem;margin-bottom:.6rem">Backup and reset</h3><p class="note" style="margin-bottom:.8rem">Copy a backup to keep your content safe, or paste one to restore it.</p><div class="copyrow"><button class="btn small" type="button" data-act="exportdata">Show backup</button><button class="btn small" type="button" data-act="copyexport">Copy backup</button><button class="btn small" type="button" data-act="importdata">Restore from pasted backup</button><button class="btn danger small" type="button" data-act="resetdata">Reset to sample content</button></div><label class="f" for="backup-box" style="margin-top:.8rem">Backup text<textarea class="mono" id="backup-box"></textarea></label></div>';
}

function fileToData(file,max){return new Promise(function(res,rej){
  var fr=new FileReader();
  fr.onload=function(){var img=new Image();img.onload=function(){
    var k=Math.min(1,max/Math.max(img.width,img.height)),w=Math.round(img.width*k),h=Math.round(img.height*k);
    var c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(img,0,0,w,h);res(c.toDataURL('image/jpeg',.82));
  };img.onerror=rej;img.src=fr.result};
  fr.onerror=rej;fr.readAsDataURL(file);
})}
function byId(arr,id){return arr.filter(function(x){return x.id===id})[0]}

function adminAct(a){
  var act=a.getAttribute('data-act'),id=a.getAttribute('data-id');
  if(act==='closeadmin'){closeAdmin();return}
  if(act==='logout'){authed=false;editing=null;renderAdmin();return}
  if(act==='tab'){tab=a.getAttribute('data-tab');editing=null;renderAdmin();return}
  if(act==='newpost'){tab='posts';editing={id:'',title:'',category:'',color:'pink',summary:'',body:'',published:true};renderAdmin();return}
  if(act==='editpost'){tab='posts';editing=Object.assign({},byId(S.posts,id));renderAdmin();return}
  if(act==='cancelpost'){editing=null;renderAdmin();return}
  if(act==='togglepub'){var p=byId(S.posts,id);p.published=!p.published;save();renderSite();renderAdmin();return}
  if(act==='delpost'){ask('Delete this post? This cannot be undone.').then(function(ok){if(ok){S.posts=S.posts.filter(function(x){return x.id!==id});save();renderSite();renderAdmin();toast('Post deleted')}});return}
  if(act==='delimg'){ask('Delete this picture?').then(function(ok){if(ok){S.gallery=S.gallery.filter(function(x){return x.id!==id});save();renderSite();renderAdmin();toast('Picture deleted')}});return}
  if(act==='addsample'){var n=S.gallery.length;S.gallery.push({id:uid(),src:art(n+Math.floor(Math.random()*6)),caption:'New artwork'});save();renderSite();renderAdmin();return}
  if(act==='togglemsg'){var m=byId(S.messages,id);openMsg=openMsg===id?null:id;if(openMsg){m.read=true;save()}renderAdmin();return}
  if(act==='markunread'){byId(S.messages,id).read=false;openMsg=null;save();renderAdmin();return}
  if(act==='delmsg'){ask('Delete this message?').then(function(ok){if(ok){S.messages=S.messages.filter(function(x){return x.id!==id});save();renderAdmin();toast('Message deleted')}});return}
  if(act==='copytext'){copy(a.getAttribute('data-text'));return}
  if(act==='rmavatar'){S.settings.avatar='';save();renderSite();renderAdmin();return}
  if(act==='exportdata'){var c=JSON.parse(JSON.stringify(S));c.settings.password='';exportText=JSON.stringify(c);$('#backup-box').value=exportText;return}
  if(act==='copyexport'){var b=$('#backup-box');if(!b.value){var c2=JSON.parse(JSON.stringify(S));c2.settings.password='';b.value=JSON.stringify(c2)}b.select();copy(b.value);return}
  if(act==='importdata'){
    try{
      var d=JSON.parse($('#backup-box').value);
      if(!d||!Array.isArray(d.posts)||!Array.isArray(d.gallery))throw new Error('bad');
      ask('Replace your current content with this backup?','Restore').then(function(ok){if(!ok)return;
        var pw=S.settings.password;S.posts=d.posts;S.gallery=d.gallery;S.messages=Array.isArray(d.messages)?d.messages:[];
        S.settings=Object.assign({},defaults().settings,d.settings||{},{password:pw});save();renderSite();renderAdmin();toast('Backup restored')});
    }catch(err){toast('That backup text could not be read')}
    return;
  }
  if(act==='resetdata'){ask('Reset everything to the sample content? Your posts, pictures and messages will be lost.','Reset').then(function(ok){if(ok){var pw=S.settings.password;S=defaults();S.settings.password=pw;save();renderSite();renderAdmin();toast('Sample content restored')}});return}
}

document.addEventListener('submit',function(e){
  var f=e.target;
  if(f.id==='login-form'){
    e.preventDefault();
    if($('#pw').value===S.settings.password){authed=true;renderAdmin()}
    else $('#login-err').innerHTML='<p class="err">That password is not right. Try again.</p>';
  }
  if(f.id==='post-form'){
    e.preventDefault();
    var title=$('#p-title').value.trim();
    if(!title){toast('Please add a title');$('#p-title').focus();return}
    var col=document.querySelector('input[name="p-color"]:checked');
    var data={title:title,category:$('#p-cat').value.trim()||'Work',color:col?col.value:'pink',summary:$('#p-sum').value.trim(),body:$('#p-body').value.trim(),published:$('#p-pub').checked};
    if(editing.id){Object.assign(byId(S.posts,editing.id),data)}
    else S.posts.unshift(Object.assign({id:uid(),date:new Date().toISOString().slice(0,10)},data));
    if(save()){editing=null;renderSite();renderAdmin();toast('Post saved')}
  }
  if(f.id==='settings-form'){
    e.preventDefault();
    var pw=$('#s-pw').value,pw2=$('#s-pw2').value,err=$('#s-err');
    if(pw||pw2){
      if(pw.length<6||pw!==pw2){err.innerHTML='<p class="err">The new password needs 6 or more characters and both boxes must match.</p>';return}
      S.settings.password=pw;
    }
    var s=S.settings;
    s.name=$('#s-name').value.trim()||s.name;s.role=$('#s-role').value.trim();s.tagline=$('#s-tag').value.trim();s.about=$('#s-about').value.trim();
    s.email=$('#s-email').value.trim();s.location=$('#s-loc').value.trim();s.status=$('#s-status').value.trim();s.skills=$('#s-skills').value.trim();
    if(save()){renderSite();renderAdmin();toast('Settings saved')}
  }
});
document.addEventListener('change',function(e){
  var t=e.target;
  if(t.matches&&t.matches('[data-cap]')){var g=byId(S.gallery,t.getAttribute('data-cap'));if(g){g.caption=t.value.trim()||'Untitled';save();renderSite();toast('Caption saved')}}
  if(t.id==='up-img'&&t.files.length){
    var files=Array.prototype.slice.call(t.files);
    Promise.all(files.map(function(f){return fileToData(f,900).then(function(src){return {id:uid(),src:src,caption:f.name.replace(/\.[^.]+$/,'').slice(0,40)||'New picture'}}).catch(function(){return null})})).then(function(list){
      list=list.filter(Boolean);if(!list.length){toast('Those files could not be read as pictures');return}
      S.gallery=S.gallery.concat(list);if(save()){renderSite();renderAdmin();toast(list.length+' picture'+(list.length>1?'s':'')+' added')}else{S.gallery=S.gallery.slice(0,S.gallery.length-list.length)}
    });
  }
  if(t.id==='s-avatar'&&t.files.length){
    fileToData(t.files[0],500).then(function(src){S.settings.avatar=src;if(save()){renderSite();renderAdmin();toast('Picture updated')}}).catch(function(){toast('That file could not be read as a picture')});
  }
});
document.addEventListener('keydown',function(e){
  if(e.key!=='Escape')return;
  if(!$('#confirm').hidden){$('#confirm-cancel').click();return}
  if(!$('#modal').hidden){closeModal();return}
  if(!$('#admin').hidden)closeAdmin();
});

renderSite();route();
})();
