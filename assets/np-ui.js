/* NEXT PICK 2026 — 학생 화면 공용 동작 (v0.7). np-core.js 다음에 불러온다.
   헬퍼($, toast, copy) · 공통 값 채우기(마감·문의처·장소) · 시기 판정(phase) · 내비 · 탭 · 주소(#) 직접 열기 · 안내 자료 뷰어 · 히어로 영상 · 모바일 고정바 */
(function(root){
'use strict';
const NP=root.NP, C=NP.CONFIG;
const $=(s,r)=>(r||document).querySelector(s), $$=(s,r)=>Array.from((r||document).querySelectorAll(s));
const E=NP.esc, reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function toast(m){const t=$('#toast');if(!t)return;t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),2400);}
async function copy(text){try{await navigator.clipboard.writeText(text);return true;}catch(e){const ta=document.createElement('textarea');ta.value=text;ta.style.cssText='position:fixed;opacity:0';document.body.appendChild(ta);ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(_){ }ta.remove();return ok;}}
const smooth=el=>el&&el.scrollIntoView({behavior:reduce?'auto':'smooth',block:'start'});

/* 날짜 */
const DL=new Date(C.DEADLINE).getTime(), WD='일월화수목금토';
const kst=t=>{const d=new Date(new Date(t).getTime()+9*36e5);return{y:d.getUTCFullYear(),m:d.getUTCMonth()+1,d:d.getUTCDate(),w:WD[d.getUTCDay()],hh:String(d.getUTCHours()).padStart(2,'0'),mm:String(d.getUTCMinutes()).padStart(2,'0')};};
const fmtTs=t=>{if(!t)return '-';const k=kst(t);return `${k.y}. ${k.m}. ${k.d}.(${k.w}) ${k.hh}:${k.mm}`;};
const passed=()=>Date.now()>DL;
const SC=Object.fromEntries(NP.SCHEDULE.map(s=>[s.key,s]));
const today=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
/* 시기: open(접수 중) · closed(마감~1차 발표 전) · result(1차 발표 후) */
function phase(){if(!passed())return 'open';const r=SC.result1;const t=today();return (r&&r.start&&t>=r.start&&(Date.now()>=new Date(r.start+'T17:00:00+09:00').getTime()))?'result':'closed';}
function dday(){const left=DL-Date.now(),d=Math.floor(left/864e5);return left<=0?'':d===0?'D-DAY':'D-'+d;}

/* 공통 값 채우기: 같은 정보는 한 곳(np-core.js)에서만 */
function fill(){
  const k=kst(DL);
  $$('[data-deadline-text]').forEach(x=>x.textContent=`${k.m}월 ${k.d}일(${k.w}) ${k.hh}:${k.mm} 마감`);
  $$('[data-deadline-short]').forEach(x=>x.textContent=`${k.m}. ${k.d}.(${k.w}) ${k.hh}:${k.mm}`);
  $$('[data-deadline-full]').forEach(x=>x.textContent=`${k.y}. ${k.m}. ${k.d}.(${k.w}) ${k.hh}:${k.mm}`);
  $$('[data-dday]').forEach(x=>x.textContent=dday());
  $$('[data-result1]').forEach(x=>x.textContent=SC.result1.date);
  $$('[data-result2]').forEach(x=>x.textContent=SC.result2.date);
  $$('[data-coach-when]').forEach(x=>x.textContent=SC.coach.date);
  $$('[data-final-when]').forEach(x=>x.textContent=SC.final.date);
  $$('[data-final-place]').forEach(x=>x.textContent=SC.final.place);
  $$('[data-final-wait]').forEach(x=>x.textContent=SC.final.wait);
  const tel=C.CONTACT_TEL||'',mail=C.CONTACT_EMAIL||'';
  $$('[data-contact]').forEach(x=>{const pre=x.dataset.contact===''?'문의 대학일자리본부 ':x.dataset.contact;x.innerHTML=E(pre)+(tel?`<a href="tel:${tel.replace(/\D/g,'')}">${E(tel)}</a>`:'')+(tel&&mail?' · ':'')+(mail?`<a href="mailto:${E(mail)}">${E(mail)}</a>`:'');});
  $$('[data-form-dl]').forEach(a=>{a.href=C.FORM_FILE;a.setAttribute('download',C.FORM_NAME);});
  $$('[data-link]').forEach(a=>{const l=NP.LINKS[a.dataset.link];if(l)a.href=l.url;});
  document.addEventListener('click',e=>{const a=e.target.closest('[data-form-dl]');if(a&&a.hasAttribute('download'))NP.track('form_download_click',{pos:a.dataset.pos||''});});
}

/* 내비(랜딩): 히어로를 지나면 흰 배경 · 모바일 고정바 */
function nav(){
  const n=$('#nav'),hero=$('.hero'),mbar=$('#mbar');if(!n)return;
  const h=()=>hero?hero.offsetHeight-70:0;
  function onScroll(){n.classList.toggle('solid',scrollY>h());if(mbar)mbar.classList.toggle('on',hero?scrollY>hero.offsetHeight*.6:scrollY>200);}
  addEventListener('scroll',onScroll,{passive:true});addEventListener('resize',onScroll);onScroll();
  const as=$$('.nav-links a');
  if(as.length){const so=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting)as.forEach(a=>a.classList.toggle('cur',a.getAttribute('href')==='#'+en.target.id));}),{rootMargin:'-45% 0px -50% 0px'});$$('main section[id]').forEach(s=>so.observe(s));}
}

/* 탭 */
const tabGroups={};
function tabs(){
  $$('[data-tabs]').forEach(list=>{const g=list.dataset.tabs,btns=$$('button',list);list.setAttribute('role','tablist');tabGroups[g]={list,btns};
    btns.forEach(b=>{const id=b.dataset.tab,p=$(`[data-panel="${g}:${id}"]`);b.setAttribute('role','tab');b.type='button';b.id=`tab-${g}-${id}`;p.id=`panel-${g}-${id}`;b.setAttribute('aria-controls',p.id);p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',b.id);p.tabIndex=0;});
    list.addEventListener('click',e=>{const b=e.target.closest('button[data-tab]');if(b)openTab(g,b.dataset.tab);});
    list.addEventListener('keydown',e=>{if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return;const i=btns.indexOf(document.activeElement);if(i<0)return;const n=btns[(i+(e.key==='ArrowRight'?1:-1)+btns.length)%btns.length];n.focus();openTab(g,n.dataset.tab);});
    openTab(g,btns[0].dataset.tab);});
  document.addEventListener('click',e=>{const go=e.target.closest('[data-go]');if(!go)return;const [g,id]=go.dataset.go.split(':');openTab(g,id);});
}
function openTab(g,id){const G=tabGroups[g];if(!G)return;G.btns.forEach(b=>{const on=b.dataset.tab===id;b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('#'+b.getAttribute('aria-controls')).hidden=!on;});}

/* 주소(#id)로 닫힌 탭·접힘을 열고 이동. 별칭: #judge-doc, #judge-interview */
const ALIAS={'judge-doc':['judging','judge:doc'],'judge-interview':['judging','judge:interview'],'help-tk2':['xbox'],'help-tk5':['tk-tk5'],'q-guide':['questions']};
function reveal(id,scroll){
  if(!id)return;const al=ALIAS[id];const el=document.getElementById(al?al[0]:id);if(!el)return;
  if(al&&al[1]){const [g,t]=al[1].split(':');openTab(g,t);}
  const panel=el.closest('[data-panel]');if(panel&&panel.hidden){const [g,t]=panel.dataset.panel.split(':');openTab(g,t);}
  for(let d=el.closest('details');d;d=d.parentElement&&d.parentElement.closest('details'))d.open=true;
  if(el.tagName==='DETAILS')el.open=true;
  if(scroll)requestAnimationFrame(()=>smooth(el));
}
function hashes(){
  addEventListener('hashchange',()=>reveal(decodeURIComponent(location.hash.slice(1)),true));
  document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const id=decodeURIComponent(a.getAttribute('href').slice(1));
    if(id&&location.hash==='#'+id){e.preventDefault();reveal(id,true);}});
  if(location.hash)setTimeout(()=>reveal(decodeURIComponent(location.hash.slice(1)),true),50);
}

/* 안내 자료 보기 (PDF 쪽 이미지) */
function viewer(){
  const v=$('#viewer');if(!v)return;const body=$('#viewerBody');let last=null;
  function open(key){const g=NP.GUIDES[key];if(!g)return;last=document.activeElement;$('#viewerTitle').textContent=g.title;$('#viewerLink').href=g.url;
    body.innerHTML=Array.from({length:g.pages},(_,i)=>`<img src="${g.img}${i+1}.webp" alt="${E(g.title)} ${i+1}쪽" loading="${i?'lazy':'eager'}">`).join('');v.hidden=false;document.body.style.overflow='hidden';body.scrollTop=0;$('#viewerClose').focus();}
  function close(){v.hidden=true;document.body.style.overflow='';if(last)last.focus();}
  document.addEventListener('click',e=>{const b=e.target.closest('[data-guide]');if(b){e.preventDefault();open(b.dataset.guide);}if(e.target===v||e.target.closest('#viewerClose'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!v.hidden)close();});
}

/* 히어로 영상: 화면 너비에 맞는 파일, 화면 밖이면 정지, 멈춤 버튼, 동작 줄이기면 첫 장면에서 멈춤 */
function heroVideo(){
  const hero=$('.hero'),v=$('#heroVideo'),tg=$('#vidToggle');if(!hero||!v)return;
  const src=innerWidth<=720?C.HERO_VIDEO_MOBILE:C.HERO_VIDEO;if(!src)return;
  let userPaused=false;
  v.src=src;v.hidden=false;v.play().catch(()=>{});
  v.addEventListener('error',()=>{v.hidden=true;if(tg)tg.hidden=true;});
  if(tg){tg.hidden=false;const set=()=>{tg.setAttribute('aria-pressed',userPaused);$('use',tg).setAttribute('href',userPaused?'#i-play':'#i-pause');$('span',tg).textContent=userPaused?'영상 재생':'영상 멈춤';};set();
    tg.addEventListener('click',()=>{userPaused=!userPaused;if(userPaused)v.pause();else v.play().catch(()=>{});set();});}
  new IntersectionObserver(es=>{if(es[0].isIntersecting){if(!userPaused)v.play().catch(()=>{});}else v.pause();}).observe(hero);
}

root.UI={$,$$,E,reduce,toast,copy,smooth,kst,fmtTs,passed,phase,dday,DL,SC,today,fill,nav,tabs,openTab,reveal,hashes,viewer,heroVideo};
})(window);
