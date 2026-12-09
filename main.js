(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=document.documentElement;
const CERTS=["22320.jpg", "11220.jpg", "téléchargement (1)_page-0001.jpg", "téléchargement (2)_page-0001.jpg", "téléchargement (3)_page-0001.jpg", "téléchargement (4)_page-0001.jpg", "téléchargement (5)-page-001.jpg", "téléchargement (6)-page-001.jpg", "téléchargement (7)-page-00001.jpg", "téléchargement (8)-page-00001.jpg", "téléchargement (10)-page-001.jpg", "téléchargement (11)-page-001.jpg", "téléchargement (12)-page-001 (1).jpg", "téléchargement (13)-page-001.jpg", "téléchargement (14)-page-001.jpg", "téléchargement (15)-page-001.jpg", "téléchargement (16)-page-001.jpg", "téléchargement (17)-page-001.jpg", "téléchargement (18)-page-001.jpg", "téléchargement (19)-page-001.jpg", "téléchargement (20)-page-001.jpg", "téléchargement (21)-page-001.jpg", "téléchargement (22)-page-001.jpg", "téléchargement (23)-page-001.jpg", "téléchargement_page-0001.jpg", "124.jpg", "1414.jpg", "44242.jpg", "148.jpg", "225.jpg", "855.jpg", "1114.jpg", "7774.jpg", "8856.jpg"];
/* i18n: English lives in the HTML. Add keys (see data-i18n) to fr/ar to enable the language switcher. */
const L={fr:{},ar:{}};const base={};$$('[data-i18n]').forEach(e=>base[e.dataset.i18n]=e.innerHTML);
function lang(c){const d=c==='en'?base:L[c];$$('[data-i18n]').forEach(e=>{const v=d[e.dataset.i18n];if(v)e.innerHTML=v});R.lang=c;R.dir=c==='ar'?'rtl':'ltr'}
const sel=$('#lang');if(Object.keys(L.fr).length||Object.keys(L.ar).length){sel.hidden=false;sel.onchange=()=>lang(sel.value)}
/* theme */
const set=t=>{R.dataset.theme=t;try{localStorage.setItem('t',t)}catch(e){}};
try{const t=localStorage.getItem('t');if(t)R.dataset.theme=t}catch(e){}
$('#theme').onclick=()=>set((R.dataset.theme||(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'))==='dark'?'light':'dark');
/* menu */
const nav=$('#nav'),mb=$('#menu');mb.onclick=()=>mb.setAttribute('aria-expanded',nav.classList.toggle('o'));
nav.onclick=e=>{if(e.target.tagName==='A'){nav.classList.remove('o');mb.setAttribute('aria-expanded',false)}};
/* scroll state */
const links=$$('#nav a'),secs=$$('main section[id]');
addEventListener('scroll',()=>{const y=scrollY,m=R.scrollHeight-innerHeight;$('#bar').style.width=(m>0?y/m*100:0)+'%';$('#top').classList.toggle('v',y>500);
let cur='';secs.forEach(s=>{if(y>=s.offsetTop-120)cur=s.id});links.forEach(a=>a.classList.toggle('on',a.getAttribute('href')==='#'+cur))},{passive:true});
$('#top').onclick=()=>scrollTo({top:0});
/* project filter */
$$('.pf button').forEach(b=>b.onclick=()=>{$$('.pf button').forEach(x=>x.setAttribute('aria-pressed',x===b));
$$('.pj li').forEach(li=>li.hidden=!(b.dataset.f==='all'||li.dataset.c.split(' ').includes(b.dataset.f)))});
/* certificates */
const box=$('#certs'),lb=$('#lb');CERTS.forEach((f,i)=>{const b=document.createElement('button'),im=new Image();im.src=encodeURI(f);im.loading='lazy';im.alt='Certificate '+(i+1);b.append(im);b.setAttribute('aria-label','Open certificate '+(i+1));
b.onclick=()=>{lb.querySelector('img').src=im.src;lb.showModal()};box.append(b)});
lb.onclick=e=>{if(e.target===lb)lb.close()};
/* quick answers */
const cb=$('#cb'),cf=$('#cfab');cf.onclick=()=>cf.setAttribute('aria-expanded',cb.classList.toggle('o'));
cb.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>$('#ca').textContent=b.dataset.a);
addEventListener('keydown',e=>{if(e.key==='Escape'){cb.classList.remove('o');cf.setAttribute('aria-expanded',false)}});
/* contact form: opens the visitor's email app. For server-side delivery add Netlify Forms or Formspree. */
$('#form').onsubmit=e=>{e.preventDefault();const n=$('#fn').value.trim(),m=$('#fe').value.trim(),t=$('#fm').value.trim(),s=$('#st');
if(!n||!/^\S+@\S+\.\S+$/.test(m)||!t){s.textContent='Please enter your name, a valid email and a message.';return}
s.textContent='Opening your email app. If nothing happens, write to amenallah@benibrahim.tn.';
location.href='mailto:amenallah@benibrahim.tn?subject='+encodeURIComponent($('#fs').value+' - '+n)+'&body='+encodeURIComponent(t+'\n\n'+n+' ('+m+')')};
/* profile download */
$('#cv').onclick=e=>{e.preventDefault();const x='AMEN ALLAH BEN IBRAHIM\nFounder & CEO, Ben Ibrahim Groups\nStickly Store | edu-tn.tn\nTunisia\n\nEmail: amenallah@benibrahim.tn\nWhatsApp: +216 28 195 859\n\nSkills: HTML, CSS, JavaScript, Firebase, Python, cybersecurity, AI\n\nProjects: EshopTN, Avocat Assistant IA, Chat Tunsi, Wibe, Secure Zone, Tunisie Map';
const a=Object.assign(document.createElement('a'),{href:URL.createObjectURL(new Blob([x],{type:'text/plain'})),download:'Amen-Allah-Ben-Ibrahim.txt'});a.click()};
})();
