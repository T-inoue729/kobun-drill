const MODES=[['①単語の意味','古文単語 → 意味'],['②例文中の意味','傍線部の意味を4択で'],['③意味から単語','意味 → 古文単語'],['④活用の種類','活用の種類を選ぶ'],['⑤入試ポイント','要点の○×'],['⑥現代語とのちがい・紛らわしい語','現代語と違う語・似た語の見分け'],['⑦関連語・派生語','語のつながり・派生'],['⑧間違えた問題の復習','間違えた語だけを集中して出題']];
const $=s=>document.querySelector(s),KEY='kobun-nyushi-v1',app=$('#app');
let st=JSON.parse(localStorage.getItem(KEY)||'{}');
const save=()=>localStorage.setItem(KEY,JSON.stringify(st));
const sh=a=>[...a].sort(()=>Math.random()-.5),U=a=>[...new Set(a)];
const pick=(a,n,ex)=>sh(U(a).filter(x=>!ex.includes(x))).slice(0,n);
const hl=s=>s.replace(/｜(.+?)｜/g,'<b>$1</b>');
const allM=w=>WORDS.filter(x=>x!==w).flatMap(x=>x.m);
function kats(w){
 if(w.p!=='動詞')return pick(['ク活用','シク活用','ナリ活用','タリ活用'],3,[w.k]);
 if(w.k==='サ変')return['カ変','ラ変','サ行四段'];
 const row=w.k.slice(0,2),ty=w.k.slice(2),T=['四段','下二段','上二段'],R=['カ行','サ行','タ行','ハ行','マ行','ラ行'];
 const o=T.filter(t=>t!==ty)[0],r=R.filter(x=>x!==row);
 return U([row+o,r[w.n%5]+ty,r[(w.n+2)%5]+T.filter(t=>t!==ty)[1],r[(w.n+3)%5]+o]).slice(0,3);
}
function make(mode,w){
 const C=(q,c,wr,e,extra={})=>{const ch=sh([c,...wr]);return{n:w.n,w:w.w,q,ch,a:ch.indexOf(c),e,...extra}};
 if(mode===0){const c=sh(w.m)[0];return C(`「<b>${w.w}</b>」の意味は？`,c,pick(allM(w),3,w.m),`${w.w}［${w.y||'—'}］（${w.p}・${w.k}）<br>${w.m.map((m,i)=>'①②③④⑤'[i]+m).join('<br>')}`)}
 if(mode===1){const x=sh(w.ex)[0],c=w.m[x.a];return C(`<span class="ex">${hl(x.t)}</span><small>（${x.s}）</small><br>傍線部「${w.w}」の意味は？`,c,[...sh(w.m.filter(y=>y!==c)),...pick(allM(w),3,w.m)].slice(0,3),`${x.e}<br>${w.m.map((m,i)=>'①②③④⑤'[i]+m).join('<br>')}`)}
 if(mode===2){const m=sh(w.m)[0];return C(`「${m}」を意味する古語は？`,w.w,pick(WORDS.filter(x=>x.m.every(y=>!w.m.includes(y))).map(x=>x.w),3,[w.w]),`${w.w}［${w.y||'—'}］：${w.m.join(' ／ ')}`)}
 if(mode===3)return C(`「<b>${w.w}</b>」（${w.p}）の活用の種類は？`,w.k,kats(w),`${w.w}は<b>${w.k}</b>。`);
 return C(w.pt[0],'○ 正しい',['× 誤り'],`${w.pt[1]?'○ 正しい。':'× 誤り。'}${w.pt[2]}`,{});
}
function mk6(g){if(typeof g[0]==='string'){const[w,m,tr,nt]=g,ch=sh([m,tr,...pick(GAPS.map(x=>x[1]),2,[m,tr])]);
 return{n:'⑥',w,q:`「<b>${w}</b>」の古文での意味は？<small>現代語の意味に注意</small>`,ch,a:ch.indexOf(m),e:`<b>${w}</b>：${m}<br>⚠ 現代語の「${tr}」とは違う。${nt}`}}
 const t=sh(g)[0],ex=g.map(x=>x[0]),ch=sh([...ex,...pick(GROUPS.filter(x=>typeof x[0]!=='string').flat().map(x=>x[0]),4-ex.length,ex)]).slice(0,4);
 if(!ch.includes(t[0]))ch[0]=t[0];return{n:'⑥',w:t[0],q:`「${t[1]}」を表す語は？`,ch,a:ch.indexOf(t[0]),e:g.map(x=>`<b>${x[0]}</b>：${x[1]}`).join('<br>')}}
function mk7(r){const ch=sh([r[1],...pick(RELS.filter(x=>x[0]!==r[0]).map(x=>x[1]),3,[r[1]])]);
 return{n:'⑦',w:r[1],q:`「<b>${r[0]}</b>」から派生した（関連する）語は？`,ch,a:ch.indexOf(r[1]),e:`${r[0]} → <b>${r[1]}</b>：${r[2]}`}}
function fix5(q,w){q.ch=['○ 正しい','× 誤り'];q.a=w.pt[1]?0:1;return q}
function home(){const nm=Object.keys(st.miss||{}).length;
 app.innerHTML=`<h1>古文単語ドリル<small>入試注目64｜動詞・形容詞ほか（${WORDS.length}語）</small></h1><div class="menu">${MODES.slice(0,7).map((m,i)=>{const s=st[i]||{ok:0,ng:0},t=s.ok+s.ng;return`<button class="card" data-m="${i}"><b>${m[0]}</b><span>${m[1]}</span><em>${t?`正答率 ${Math.round(100*s.ok/t)}%（${t}問）`:'未挑戦'}</em></button>`}).join('')}<button class="card" id="rv" ${nm?'':'disabled'}><b>⑧間違えた問題を復習</b><span>これまでに間違えた語だけを出題（正解すると一覧から消えます）</span><em>${nm?nm+'問が復習待ち':'復習する問題はありません'}</em></button></div><p class="foot"><a href="#" id="rs">記録をリセット</a>　<a href="#" id="fxb">演出：${FX.on()?'オン':'オフ'}</a></p>`;
 app.querySelectorAll('[data-m]').forEach(b=>b.onclick=()=>quiz(+b.dataset.m));$('#rv').onclick=()=>quiz(7,1);
 $('#fxb').onclick=e=>{e.preventDefault();FX.toggle();home();if(FX.on())FX.pop('🎉 演出オン！')};
 $('#rs').onclick=e=>{e.preventDefault();if(confirm('記録を消しますか？')){st={};save();home()}};
}
function quiz(mode,rv){
 const qs=rv?sh(Object.keys(st.miss||{})).slice(0,10).map(k=>{const[m,n]=k.split(':').map(Number),w=WORDS.find(x=>x.n===n),q=make(m,w);return{...(m===4?fix5(q,w):q),m}}):mode<5?sh(WORDS.filter(w=>mode===3?w.k:mode===4?w.pt:1)).slice(0,10).map(w=>{const q=make(mode,w);return mode===4?fix5(q,w):q}):sh(mode===5?GROUPS:RELS).slice(0,10).map(x=>mode===5?mk6(x):mk7(x));let i=0,ok=0,ng=[];
 const show=()=>{const q=qs[i];app.innerHTML=`<div class="bar"><a href="#" id="bk">← 戻る</a><span>${MODES[mode][0]}　${i+1} / ${qs.length}</span></div><div class="q">${q.q}</div><div class="ch">${q.ch.map((c,j)=>`<button data-j="${j}">${c}</button>`).join('')}</div><div id="fb"></div>`;
  $('#bk').onclick=e=>{e.preventDefault();home()};
  app.querySelectorAll('.ch button').forEach(b=>b.onclick=()=>{const j=+b.dataset.j,good=j===q.a;
   app.querySelectorAll('.ch button').forEach((x,k)=>{x.disabled=true;if(k===q.a)x.classList.add('ok');else if(k===j)x.classList.add('ng')});
   const qm=q.m??mode,s=st[qm]=st[qm]||{ok:0,ng:0},kk=`${qm}:${q.n}`;st.miss=st.miss||{};good?(s.ok++,ok++,delete st.miss[kk]):(s.ng++,ng.push(q),qm<5&&(st.miss[kk]=1));save();FX.cheer(good);
   $('#fb').innerHTML=`<div class="exp ${good?'g':'b'}"><b>${good?'正解！':'不正解'}</b><br>${good?'':dif(q,j)}${q.e}</div><button class="next">${i+1<qs.length?'次へ':'結果を見る'}</button>`;
   $('.next').onclick=()=>{++i<qs.length?show():end()}})};
 const end=()=>{if(ok===qs.length&&qs.length>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);app.innerHTML=`<h1>結果<small>${MODES[mode][0]}</small></h1><p class="score">${ok} / ${qs.length}</p>${rv?`<p style="text-align:center">復習待ち：あと ${Object.keys(st.miss||{}).length} 問</p>`:''}${ng.length?`<h2>間違えた問題</h2>${ng.map(q=>`<div class="rv"><b>${q.n} ${q.w}</b><br>${q.e}</div>`).join('')}`:'<p>全問正解です！</p>'}<div class="row"><button class="card" id="again">もう一度</button><button class="card" id="hm">ホームへ</button></div>`;$('#again').onclick=()=>quiz(mode,rv);$('#hm').onclick=home};
 qs.length?show():home();
}
home();


/* ===== 間違えたときの「何が違うか」表示 ===== */
function dif(q,j){
 const c=q.ch[j],r=q.ch[q.a],strip=x=>String(x).replace(/<[^>]+>/g,'');
 let h=`あなたの答え：<b>${c}</b><br>`,f=[];
 if(c.startsWith('○')||c.startsWith('×')){
  h+=`この文は「${strip(r)}」が正しい判断です。`;
 }else{
  const cs=strip(c);
  WORDS.filter(w=>w.m.some(m=>strip(m)===cs)).slice(0,3).forEach(w=>f.push(`「${cs}」は<b>${w.w}</b>の意味`));
  if(!f.length)WORDS.filter(w=>w.w===cs).slice(0,1).forEach(w=>f.push(`「${cs}」は「${strip(w.m[0])}」などの意味の語`));
  if(!f.length)WORDS.filter(w=>w.k===cs).slice(0,3).forEach(w=>f.push(`「${cs}」は<b>${w.w}</b>の活用の種類`));
  if(!f.length&&typeof GAPS!=='undefined'){GAPS.forEach(g=>{if(Array.isArray(g)){if(g[1]===cs)f.push(`「${cs}」は<b>${g[0]}</b>の古文での意味`);else if(g[2]===cs)f.push(`「${cs}」は<b>${g[0]}</b>を現代語で考えたときの意味（古文では違う）`)}})}
  if(!f.length&&typeof RELS!=='undefined')RELS.filter(x=>x[1]===cs).slice(0,1).forEach(x=>f.push(`「${cs}」は<b>${x[0]}</b>から派生した語`));
  h+=f.length?`${f.slice(0,3).join('、')}です。<br>この問題の正解は<b>${r}</b>。`:`「${cs}」は、この問題の正解（<b>${r}</b>）とは別のものです。`;
 }
 return `<div class="dif"><b>▼ 何が違う？</b><br>${h}</div>`;
}
