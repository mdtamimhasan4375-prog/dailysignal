/* DailySignal shared app: theme, auth (local, hashed), bookmarks, toast */
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const store={get(k,d){try{const v=localStorage.getItem('ds_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){localStorage.setItem('ds_'+k,JSON.stringify(v))}};
function toast(msg){let t=$('#toast');if(!t){t=document.createElement('div');t.id='toast';document.body.appendChild(t)}t.textContent=msg;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),3400)}
async function hashPw(pw,salt){const s=salt+':'+pw;if(crypto&&crypto.subtle){const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return 'h'+h}
const users=()=>store.get('users',[]), session=()=>store.get('session',null);
const me=()=>{const s=session();return s?users().find(u=>u.email===s)||null:null};
const bookmarks=()=>store.get('bookmarks',[]);
function ago(m){if(m<60)return m+' min ago';const h=Math.round(m/60);return h+(h===1?' hr ago':' hrs ago')}
function artCard(a){const on=bookmarks().includes(a.id);return `<article class="card"><a href="article.html?id=${a.id}"><img src="${a.img}" alt="${a.alt}" loading="lazy"></a><div class="pad"><span class="cat ${a.cat}">${a.cat}</span><h3><a href="article.html?id=${a.id}">${a.title}</a></h3><p>${a.stand}</p><div class="meta"><span>${a.author} · ${ago(a.mins)} · ${a.read} min read</span><button class="bm ${on?'on':''}" data-bm="${a.id}" aria-label="Save article" title="Save for later">${on?'★':'☆'}</button></div></div></article>`}
function mini(a,img){return `<div class="mini">${img?`<a href="article.html?id=${a.id}"><img src="${a.img}" alt="${a.alt}" loading="lazy"></a>`:''}<span class="cat ${a.cat}">${a.cat}</span><h4><a href="article.html?id=${a.id}">${a.title}</a></h4><span class="small muted">${ago(a.mins)} · ${a.read} min read</span></div>`}
function bindBookmarks(root=document){root.querySelectorAll('[data-bm]').forEach(b=>b.onclick=e=>{e.preventDefault();let bm=bookmarks();const id=b.dataset.bm;if(bm.includes(id)){bm=bm.filter(x=>x!==id);toast('Removed from your saved stories')}else{bm.push(id);toast('Saved to your reading list ★')}store.set('bookmarks',bm);b.classList.toggle('on',bm.includes(id));b.textContent=bm.includes(id)?'★':'☆'})}
function initChrome(){
  const saved=store.get('theme',null);if(saved)document.documentElement.dataset.theme=saved;
  const tb=$('#themeBtn');if(tb){tb.textContent=document.documentElement.dataset.theme==='dark'?'☀️':'🌙';tb.onclick=()=>{const d=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=d?'light':'dark';store.set('theme',d?'light':'dark');tb.textContent=d?'🌙':'☀️';toast(d?'Light edition on':'Dark edition on')}}
  const d=$('#todayDate');if(d)d.textContent=new Date().toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const slot=$('#authSlot');const u=me();
  if(slot)slot.innerHTML=u?`<a class="btn small ghost" href="dashboard.html">👤 ${u.name.split(' ')[0]}</a><button class="btn small" id="logoutBtn">Log out</button>`:`<a class="btn small ghost" href="login.html">Log in</a><a class="btn small" href="subscribe.html">Subscribe</a>`;
  const lo=$('#logoutBtn');if(lo)lo.onclick=()=>{store.set('session',null);toast('Logged out. See you tomorrow.');setTimeout(()=>location.href='index.html',700)};
  const sb=$('#searchBtn');if(sb)sb.onclick=()=>{$('#searchModal').classList.add('open');setTimeout(()=>$('#searchInput').focus(),60)};
  const sm=$('#searchModal');if(sm){sm.addEventListener('click',e=>{if(e.target===sm)sm.classList.remove('open')});
    $('#searchForm').onsubmit=e=>{e.preventDefault();const q=$('#searchInput').value.trim();if(q)location.href='section.html?q='+encodeURIComponent(q)}}
  $$('.nl-form').forEach(f=>f.onsubmit=e=>{e.preventDefault();const em=f.querySelector('input').value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em)){toast('Please enter a valid email address');return}let nl=store.get('newsletters',[]);if(!nl.includes(em))nl.push(em);store.set('newsletters',nl);f.reset();toast('You are on the list — first briefing arrives tomorrow at 6am ☕')});
  bindBookmarks();
}
document.addEventListener('DOMContentLoaded',initChrome);
