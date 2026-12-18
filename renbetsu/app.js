const $=id=>document.getElementById(id);
const KEY='kobun-renbetsu-drill-v1';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const T={
 mean:{name:'意味',desc:'連語の意味を選ぶ',ic:'意'},
 ex:{name:'例文で意味',desc:'傍線部の意味は？',ic:'例'},
 rev:{name:'連語を選ぶ',desc:'意味にあたる連語は？',ic:'逆'},
 comp:{name:'成り立ち・文法',desc:'漢字表記・品詞分解',ic:'成'},
 rel:{name:'関連語',desc:'類義語・対義語・派生語',ic:'関'},
 mix:{name:'見分け・入試',desc:'三語比較・入試問題',ic:'辨'}
};
const Q=[];
const tk=x=>x.split('・');
const grp=t=>{const g=SYN.findIndex(a=>a.includes(t));return g<0?t:'#'+g};
const conflict=(x,y)=>{const a=tk(x).map(grp);return tk(y).some(t=>a.includes(grp(t)))};
const pickDist=(correct,pool,n,avoid=[])=>{
  const c=uniq(pool).filter(x=>x!==correct&&!conflict(x,correct)&&!avoid.some(a=>conflict(x,a)));
  return shuf(c).slice(0,n)};
const allMeans=uniq([...W.flatMap(w=>w.m),...W.flatMap(w=>w.ex.map(e=>w.m[e.a])),...REL.map(r=>r[1])]);
const byId=id=>W.find(w=>w.id===id);
W.forEach(w=>{
 w.m.forEach((m,i)=>{
  Q.push({id:`${w.id}-m${i}`,t:'mean',p:`「<b>${w.w}</b>」の意味として正しいものは？<div class="sub">${w.pos}</div>`,a:m,
   d:pickDist(m,allMeans,3,w.m.filter((_,j)=>j!==i)),
   why:`<b>${w.w}</b>＝${w.m.join('／')}<br>${w.note}`});
 });
 w.ex.forEach((e,i)=>{
  const a=w.m[e.a],u=(e.s.match(/<u>(.*?)<\/u>/)||[])[1]||w.w;
  Q.push({id:`${w.id}-e${i}`,t:'ex',p:`<div class="ex">${e.s}</div><div class="sub">（${e.src}）傍線部「${u}」の意味は？</div>`,a,
   d:pickDist(a,allMeans,3,w.m.filter((_,j)=>j!==e.a)),
   why:`訳：${e.tr}<br><b>${w.w}</b>＝${a}<br>${w.note}`});
 });
 Q.push({id:`${w.id}-k`,t:'comp',p:`「<b>${w.w}</b>」の語源（漢字まじりの表記）は？`,a:w.kj,
  d:shuf(uniq(W.filter(x=>x.id!==w.id&&x.kj!==w.kj).map(x=>x.kj))).slice(0,3),
  why:`<b>${w.w}</b>＝${w.kj}。${w.note}`});
});
RV.forEach(([id,q,bad])=>{const w=byId(id);
 Q.push({id:`${id}-r`,t:'rev',p:`「<b>${q}</b>」の意味になる連語はどれ？`,a:w.w,
  d:shuf(W.filter(x=>x.id!==id&&!bad.includes(x.id)).map(x=>x.w)).slice(0,3),
  why:`<b>${w.w}</b>（${w.kj}）＝${w.m[0]}<br>${w.note}`});});
REL.forEach((r,i)=>{
 Q.push({id:'rl'+i,t:'rel',p:`「<b>${r[0]}</b>」の意味は？`,a:r[1],d:pickDist(r[1],allMeans,3),why:`<b>${r[0]}</b>＝${r[1]}`});});
CP.forEach((c,i)=>{Q.push({id:'cp'+i,t:'comp',p:c[0],a:c[1],d:c[2],why:c[3]})});
MX.forEach((c,i)=>{Q.push({id:'mx'+i,t:'mix',p:c[0],a:c[1],d:c[2],why:c[3]})});

/* ===== 進捗 ===== */
let P=LS(KEY,{});
const mastered=id=>(P[id]?.s||0)>=2;
const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
const ofType=t=>Q.filter(q=>t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t);

/* ===== 画面 ===== */
const MODES=['mean','ex','rev','comp','rel','mix'];
function home(){
 const all=stat(Q.map(q=>q.id)),wr=ofType('wrong').length;
 $('app').innerHTML=`
 <header class="top"><div><h1>古文 重要連語ドリル</h1><div class="sub">重要連語15（かひなし〜われか）を、クイズで身につける｜日南学園高等学校</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="rule"><b>コツ</b>　連語は<b>分解して意味を組み合わせる</b>。例：かひ（効果）＋なし → 効果がない／せむ（する）＋かた（方法）＋なし → どうしようもない</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button><button class="big ghost" data-go="wrong" ${wr?'':'disabled'}>${wr?`復習する<small>まちがえた問題 あと${wr}問（最大10問）</small>`:`復習する<small>復習する問題はありません</small>`}</button></div>
 <h2>種類をえらぶ</h2><div class="grid">${MODES.map(t=>{const s=stat(ofType(t).map(q=>q.id));
  return `<button class="card" data-go="${t}"><span class="ic">${T[t].ic}</span><span class="tx"><b>${T[t].name}</b><small>${T[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.m/s.n*100}%"></i></span></span></button>`}).join('')}</div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button><button class="btn" id="fxb">演出：${FX.on()?'オン':'オフ'}</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">出典：古文単語 第5章 重要連語15（311〜325）をもとに作成。2回続けて正解すると「習得」になります。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 backup();
}
let run=null;
function start(t){
 let pool=ofType(t);
 if(!pool.length)return;
 const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
 run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};
 show();
}
function build(q){
 const opts=q.fixed?q.o.slice():shuf([q.a,...q.d.slice(0,3)]);
 return opts;
}
function show(){
 const q=run.qs[run.i];run.cur={q,opts:build(q),done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${q.p}</div></div>
 <div id="steps"></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${run.cur.opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
 <div id="fb"></div>`;
 $('think').onclick=()=>{$('think').hidden=true;$('opts').hidden=false;$('opts').scrollIntoView({block:'nearest',behavior:'smooth'})};
 $('bk1').onclick=()=>{if(confirm('ここまでの結果は保存されます。ホームに戻りますか？'))home()};
 document.querySelectorAll('.opt').forEach(b=>b.onclick=()=>answer(+b.dataset.i));
 window.scrollTo(0,0);
}
function answer(i){
 const c=run.cur;if(c.done)return;c.done=true;const q=c.q,ok=c.opts[i]===q.a;FX.cheer(ok);
 const p=P[q.id]||{s:0,n:0,w:0};p.n++;if(ok){p.s++;p.last='ok';run.sc++}else{p.s=0;p.w++;p.last='ng';run.miss.push(q)}q.pick=c.opts[i];P[q.id]=p;setLS(KEY,P);
 document.querySelectorAll('.opt').forEach((b,j)=>{b.disabled=true;if(c.opts[j]===q.a)b.classList.add('ok');else if(j===i)b.classList.add('ng')});
 $('fb').innerHTML=`<div class="fb ${ok?'ok':'ng'}"><b>${ok?'○ 正解！':'× 残念'}</b><div>${ok?'':'正解：<b>'+q.a+'</b><br>'}${ok?'':diffNote(q,q.pick)}${q.why}</div></div>
 <button class="big" id="nx">${run.i+1<run.qs.length?'次の問題へ':'結果を見る'}</button>`;
 $('nx').onclick=()=>{run.i++;run.i<run.qs.length?show():result()};
 $('nx').scrollIntoView({block:'nearest',behavior:'smooth'});
}
function result(){
 const n=run.qs.length,s=run.sc;
 $('app').innerHTML=`<h1 class="rt">結果　${s} / ${n}</h1>
 <div class="bar lg"><i style="width:${s/n*100}%"></i></div>
 <p class="sub">${s===n?'全問正解！すばらしい。':s>=n*.7?'よくできました。まちがえた問題をもう一度。':'まずは解説を読んで、もう一度挑戦しましょう。'}</p>
 ${run.miss.length?`<h2>まちがえた問題</h2>${run.miss.map(q=>`<div class="miss"><div class="qtext">${q.p}</div><div class="fb ng"><div>正解：<b>${q.a}</b><br>${diffNote(q,q.pick)}${q.why}</div></div></div>`).join('')}`:''}
 <p class="sub" id="pend">${(()=>{const w=ofType('wrong').length;return w?`復習待ち：あと${w}問`:'復習待ち：なし'})()}</p>
<div class="row2">${run.t==='wrong'&&!ofType('wrong').length?'':`<button class="big" id="again">${run.t==='wrong'?'もう一度（次の復習へ）':'もう10問'}</button>`}${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 if($('again'))$('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if(s===n&&n>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);
 if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
 window.scrollTo(0,0);
}
/* 記録の書き出し/読み込み/リセット */
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'kobun-renbetsu',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('fxb').onclick=()=>{FX.toggle();home();if(FX.on())FX.pop('🎉 演出オン！')};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='kobun-renbetsu'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
  let n=0;for(const id of Object.keys(o.p)){const a=P[id],b=o.p[id];if(!a||(b.s||0)>(a.s||0)){P[id]=b;n++}}setLS(KEY,P);$('bkm').textContent=n?`${n}問分の記録を読み込みました`:'新しく追加する記録はありませんでした';
  setTimeout(home,900)};
}
home();


/* ===== 間違えたときの「何が違うか」表示 ===== */
function _txt(h){return String(h).replace(/<[^>]+>/g,'')}
function _lab(q){
 let m=String(q.p).match(/<u>(.*?)<\/u>/)||String(q.p).match(/<b>(.*?)<\/b>/);
 if(m)return _txt(m[1]);
 const t0=_txt(q.p).replace(/[「」]/g,'');
 const t=t0;return t.length>22?t.slice(0,22)+'…':t;
}
function diffNote(q,pick){
 if(pick==null||pick===q.a)return '';
 const same=Q.filter(x=>x.id!==q.id&&x.a===pick);
 const pr=same.filter(x=>x.t===q.t);
 const hit=(pr.length?pr:same).slice(0,3);
 let h=`あなたの答え：<b>${pick}</b><br>`;
 if(q.fixed){h+=`選んだ「${pick}」ではなく、正解は<b>${q.a}</b>です。`}
 else if(hit.length){
  const labs=[...new Set(hit.map(x=>'「'+_lab(x)+'」'))].join('・');
  h+=`「${pick}」は、${labs}の答えです。<br>この問題は${'「'+_lab(q)+'」'}を問うているので、正解は<b>${q.a}</b>。`;
 }else{
  h+=`「${pick}」は、この問題の答え（<b>${q.a}</b>）とは別のものです。違いは下の解説で確認しよう。`;
 }
 return `<div class="diff"><b>▼ 何が違う？</b><br>${h}</div>`;
}
