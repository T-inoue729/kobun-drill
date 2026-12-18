const $=id=>document.getElementById(id);
const KEY='kobun-tango70-drill-v1';
const LS=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const setLS=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const uniq=a=>[...new Set(a)];
const disp=w=>w.dw||w.w;
const mk=s=>s.replace(/【(.+?)】/g,'<b>$1</b>');
const tk=x=>x.split(/[・、]/).map(t=>t.replace(/[（(].*?[）)]/g,'').trim()).filter(Boolean);
const overlap=(a,b)=>{const A=tk(a);return tk(b).some(t=>A.includes(t))};

/* ===== 活用表 ===== */
const ROW={カ:'かきくけ',ガ:'がぎぐげ',サ:'さしすせ',タ:'たちつて',ナ:'なにぬね',ハ:'はひふへ',バ:'ばびぶべ',マ:'まみむめ',ヤ:'やいゆえ',ラ:'らりるれ',ワ:'わゐうゑ'};
function conjForms(w){
 const c=w.c,b=w.w;
 if(c==='サ行変格'){const st=b.slice(0,-1);return [st+'せ',st+'し',st+'す',st+'する',st+'すれ',st+'せよ']}
 if(/活用$/.test(c)){
  const st=b.slice(0,-1),l=b.slice(-1);
  if(c==='ク活用')return [st+'く/'+st+'から',st+'く/'+st+'かり',b,st+'き/'+st+'かる',st+'けれ',st+'かれ'];
  if(c==='シク活用')return [st+l+'く/'+st+l+'から',st+l+'く/'+st+l+'かり',b,st+l+'き/'+st+l+'かる',st+l+'けれ',st+l+'かれ'];
  if(c==='ナリ活用'){const s2=b.replace(/なり$/,'');return [s2+'なら',s2+'に/'+s2+'なり',s2+'なり',s2+'なる',s2+'なれ',s2+'なれ']}
 }
 if(/変格$/.test(c)){const st=b.slice(0,-1);if(c==='ラ行変格')return [st+'ら',st+'り',st+'り',st+'る',st+'れ',st+'れ']}
 const r=ROW[c[0]],k=c.slice(2),st=b.slice(0,-1),[a,i,u,e]=r;
 if(k==='上一段'){const s=b.slice(0,-1);return [s,s,s+'る',s+'る',s+'れ',s+'よ']}
 if(k==='四段')return [st+a,st+i,st+u,st+u,st+e,st+e];
 if(k==='上二段')return [st+i,st+i,st+u,st+u+'る',st+u+'れ',st+i+'よ'];
 if(k==='下二段')return [st+e,st+e,st+u,st+u+'る',st+u+'れ',st+e+'よ'];
 return null;
}
const CN=['未然','連用','終止','連体','已然','命令'];
function conjTxt(w){const f=conjForms(w);return f?'<br>活用：'+f.map((x,i)=>CN[i]+' '+x).join('／'):''}
const cLabel=w=>w.p==='形容詞'||w.p==='形容動詞'?w.p+'・'+w.c:/変格$/.test(w.c)?w.c+'活用':w.c;

/* ===== 問題生成 ===== */
const T={
 mean:{name:'単語の意味',desc:'まずは基本の意味を選ぶ',ic:'意'},
 ex:{name:'例文中の意味',desc:'この文ではどの意味？（4択）',ic:'例'},
 rev:{name:'意味から単語',desc:'意味にあてはまる古語は？',ic:'逆'},
 conj:{name:'活用・品詞',desc:'活用の種類／品詞を答える',ic:'活'},
 pt:{name:'入試ポイント',desc:'語源・呼応・要点のまとめ',ic:'試'},
 mix:{name:'ちがい・見分け',desc:'現代語との違い・まぎらわしい語',ic:'辨'}
};
const Q=[];
const lab=w=>`「<b>${disp(w)}</b>」<span class="obj">（${w.p}）</span>`;
const wLine=w=>`<b>${disp(w)}</b>${w.kj?'（'+w.kj+'）':''}＝${w.s.join('／')}`;
function dists(correct,cands,n,pref){
 const c=uniq(cands).filter(x=>x!==correct&&!overlap(x,correct));
 const a=shuf(c.filter(x=>pref&&pref(x))),b=shuf(c.filter(x=>!(pref&&pref(x))));
 return uniq([...a,...b]).slice(0,n);
}
const ver=(w,o)=>o.g&&w.g&&o.g===w.g;
W.forEach(w=>{
 const others=W.filter(o=>o!==w&&!ver(w,o));
 const same=o=>o.p===w.p;
 // 意味
 {const pool=others.map(o=>({t:o.s[0],p:o.p}));
  const tp=(w.tp||[]).slice(0,1);
  const d=[...tp,...dists(w.s[0],pool.filter(x=>x.p===w.p).map(x=>x.t),3,null)];
  const d2=uniq([...d,...dists(w.s[0],pool.map(x=>x.t),3)]).filter(x=>!overlap(x,w.s[0])).slice(0,3);
  Q.push({id:w.n+'-m',t:'mean',p:`${lab(w)}の意味は？`,a:w.s[0],d:d2,why:`${wLine(w)}`});}
 // 例文
 (w.e||[]).forEach((e,i)=>{
  const a=w.s[e[1]],ex=e[4]||[];
  const mine=w.s.map((s,j)=>j).filter(j=>j!==e[1]&&!ex.includes(j)).map(j=>w.s[j]).filter(s=>!overlap(s,a));
  const d=[...shuf(mine).slice(0,2),...(w.tp||[]).filter(t=>!overlap(t,a)).slice(0,1)];
  const sp=others.filter(same).map(o=>o.s[0]);
  const pool=sp.concat(others.map(o=>o.s[0]));
  const d2=uniq([...d,...dists(a,pool,6,x=>sp.includes(x))]).filter(x=>x!==a&&!overlap(x,a)).slice(0,3);
  Q.push({id:w.n+'-e'+i,t:'ex',p:`<div class="ex">${mk(e[0])}</div>${e[3]?`<div class="src">${e[3]}</div>`:''}<div class="sub">例文の「<b>${disp(w)}</b>」は、ここではどんな意味？</div>`,
   a,d:d2,why:`<b>${disp(w)}</b>は、この文では「${a}」。<br>訳：${e[2]}<br>${wLine(w)}`});
 });
 // 意味→単語
 {const m=w.rv||w.s[0];
  const c=others.filter(o=>!overlap(o.s[0],w.s[0])&&!o.s.some(s=>overlap(s,w.s[0])));
  const d=[...shuf(c.filter(same)),...shuf(c.filter(o=>!same(o)&&o.p!=='名詞'&&w.p!=='名詞'||o.p===w.p))].map(disp);
  const d2=uniq(d).filter(x=>x!==disp(w)).slice(0,3);
  Q.push({id:w.n+'-r',t:'rev',p:`「<b>${m}</b>」の意味を持つ${w.p}は？`,a:disp(w),d:d2,why:`${wLine(w)}`});}
 // 活用・品詞
 {const f=cLabel(w);
  if(w.c){
   let opts;
   if(w.p==='形容詞'||w.p==='形容動詞')opts=['形容詞・ク活用','形容詞・シク活用','形容動詞・ナリ活用','形容動詞・タリ活用'];
   else if(w.c==='サ行変格')opts=['サ行変格活用','サ行四段','サ行下二段','ラ行変格活用'];
   else if(w.c==='ラ行変格')opts=['ラ行変格活用','ラ行四段','ラ行下二段','ナ行変格活用'];
   else{const row=w.c.slice(0,2),k=w.c.slice(2),rows=uniq(W.filter(x=>x.p==='動詞'&&!/変格$/.test(x.c)).map(x=>x.c.slice(0,2)));
    const ks=k==='上一段'?['上一段','上二段','下二段','四段']:['四段','上二段','下二段'];
    const R1=['カ行','ハ行','ナ行','マ行','ヤ行','ワ行'];
    const d=k==='上一段'?[row+'上二段',shuf(R1.filter(r=>r!==row))[0]+'上一段',row+'下二段',row+'四段']:[row+shuf(ks.filter(x=>x!==k))[0],shuf(rows.filter(r=>r!==row))[0]+k,shuf(rows.filter(r=>r!==row))[0]+shuf(ks.filter(x=>x!==k))[0],row+shuf(ks.filter(x=>x!==k))[1]];
    opts=uniq([f,...d]).slice(0,4);}
   Q.push({id:w.n+'-c',t:'conj',p:`「<b>${disp(w)}</b>」${w.kj?'（'+w.kj+'）':''}の${w.p==='動詞'?'活用の種類':'品詞・活用'}は？`,a:f,d:opts.filter(x=>x!==f),why:`<b>${disp(w)}</b>は<b>${f}</b>。${w.c2?'<br>※別の活用：'+w.c2:''}${conjTxt(w)}<br>${wLine(w)}`,fixed:w.p!=='動詞'});
  }else{
   const o=['名詞','副詞','接続詞','感動詞'];
   Q.push({id:w.n+'-c',t:'conj',p:`「<b>${disp(w)}</b>」（${w.s[0]}）の品詞は？`,a:w.p,d:o.filter(x=>x!==w.p),why:`<b>${disp(w)}</b>は<b>${w.p}</b>（活用しない語）。<br>${wLine(w)}`,fixed:true});
  }}
 // 要点・見分け
 (w.k||[]).forEach((k,i)=>Q.push({id:w.n+'-'+k[0]+i,t:k[0],p:k[1],a:k[2][0],d:k[2].slice(1),why:k[3]+`<br><span class="rel">▶ ${wLine(w)}</span>`}));
});
Q.forEach(q=>{q.d=q.d.slice(0,3)});
const bad=Q.filter(q=>q.d.length<3);if(bad.length)console.warn('少ない選択肢',bad.map(q=>q.id));

/* ===== 進捗 ===== */
let P=LS(KEY,{});
const mastered=id=>(P[id]?.s||0)>=2;
const stat=ids=>({n:ids.length,m:ids.filter(mastered).length});
const ofType=t=>Q.filter(q=>t==='all'?true:t==='wrong'?(P[q.id]?.last==='ng'):q.t===t);
const MODES=['mean','ex','rev','conj','pt','mix'];

function home(){
 const all=stat(Q.map(q=>q.id)),wr=ofType('wrong').length;
 $('app').innerHTML=`
 <header class="top"><div><h1>古文単語 最頻出70</h1><div class="sub">No.1〜70｜敬語動詞・形容詞・名詞・副詞など、クイズで身につける</div></div>
 <div class="total"><b>${all.m}</b> / ${all.n} 問 習得<div class="bar"><i style="width:${all.m/all.n*100}%"></i></div></div></header>
 <div class="rule"><b>学び方</b>　まず<b>基本の意味</b>（①）→<b>例文の中で</b>どの意味か（②）→<b>逆引き</b>（③）→<b>活用</b>（④）→<b>入試の要点</b>（⑤⑥）の順がおすすめ。</div>
 <div class="row2"><button class="big" data-go="all">ぜんぶ混ぜて10問</button></div>
 <h2>種類をえらぶ</h2><div class="grid">${MODES.map((t,i)=>{const s=stat(ofType(t).map(q=>q.id));
  return `<button class="card" data-go="${t}"><span class="ic">${T[t].ic}</span><span class="tx"><b>${i+1}　${T[t].name}</b><small>${T[t].desc}</small>
  <span class="n">${s.m} / ${s.n} 習得</span><span class="bar"><i style="width:${s.m/s.n*100}%"></i></span></span></button>`}).join('')}
  <button class="card" data-go="wrong" ${wr?'':'disabled'}><span class="ic">復</span><span class="tx"><b>7　復習</b><small>${wr?'まちがえた問題だけを出題（最大10問）':'復習する問題はありません'}</small><span class="n">復習待ち：${wr}問</span></span></button></div>
 <div class="row2"><button class="big ghost" id="lst">単語一覧を見る（70語）</button></div>
 <div class="tools"><button class="btn" id="exp">記録を書き出す</button><button class="btn" id="imp">記録を読み込む</button><button class="btn" id="rst">記録をリセット</button><button class="btn" id="fxb">演出：${FX.on()?'オン':'オフ'}</button></div>
 <div id="bk" hidden><div id="bkh" class="sub"></div><textarea id="bkt" rows="4"></textarea><div class="tools"><button class="btn" id="bkok"></button><button class="btn" id="bkx">閉じる</button><span id="bkm"></span></div></div>
 <p class="foot">まちがえた問題は自動で記録され、正解すると記録から消えます（通常のドリルでも同じ）。記録は端末のブラウザに保存されます。<br>出典：古文単語帳 第3章「最頻出70」（No.1〜70）をもとに作成。例文は本文から抜粋しています。2回続けて正解すると「習得」になります。</p>`;
 document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>start(b.dataset.go));
 $('lst').onclick=list;
 backup();
}
function list(){
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>単語一覧</span><span></span></div>
 <input id="sq" class="sq" placeholder="単語・意味で検索">
 <div id="wl">${W.map(w=>`<div class="wi" data-t="${(disp(w)+w.s.join('')+(w.kj||'')).replace(/"/g,'')}"><div class="wh"><span class="no">${w.n}</span><b>${disp(w)}</b><span class="obj">${w.kj?w.kj+'｜':''}${w.p}${w.c?'・'+cLabel(w).replace(w.p+'・',''):''}</span></div><div class="wm">${w.s.map((s,i)=>`<span>${'①②③④⑤⑥'[i]} ${s}</span>`).join('')}</div></div>`).join('')}</div>`;
 $('bk1').onclick=home;
 $('sq').oninput=e=>{const v=e.target.value.trim();document.querySelectorAll('.wi').forEach(x=>x.hidden=v&&!x.dataset.t.includes(v))};
 window.scrollTo(0,0);
}
let run=null;
function start(t){
 const pool=ofType(t);if(!pool.length)return;
 const ng=shuf(pool.filter(q=>!mastered(q.id))),ok=shuf(pool.filter(q=>mastered(q.id)));
 run={t,qs:[...ng,...ok].slice(0,10),i:0,sc:0,miss:[]};show();
}
function show(){
 const q=run.qs[run.i];
 const opts=q.fixed&&q.t==='conj'&&q.d.length===3?shuf([q.a,...q.d]):shuf([q.a,...q.d.slice(0,3)]);
 run.cur={q,opts,done:false};
 $('app').innerHTML=`<div class="qh"><button class="back" id="bk1">◀ もどる</button><span>${run.i+1} / ${run.qs.length}</span><span class="tag">${T[q.t].name}</span></div>
 <div class="bar lg"><i style="width:${run.i/run.qs.length*100}%"></i></div>
 <div class="qbox"><div class="qtext">${q.p}</div></div>
 <button class="big think" id="think">まず自分で答えを考えよう<small>考えたらタップして、選択肢を見る</small></button>
 <div class="opts" id="opts" hidden>${opts.map((o,i)=>`<button class="opt" data-i="${i}">${o}</button>`).join('')}</div>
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
 <p class="sub">復習待ち：あと${ofType('wrong').length}問</p>
 <div class="row2"><button class="big" id="again" ${run.t==='wrong'&&!ofType('wrong').length?'disabled':''}>${run.t==='wrong'?'もう一度復習する':'もう10問'}</button>${run.miss.length?'<button class="big ghost" id="redo">まちがえた問題をやり直す</button>':''}<button class="big ghost" id="hm">ホーム</button></div>`;
 $('again').onclick=()=>start(run.t);$('hm').onclick=home;
 if(s===n&&n>=5)setTimeout(()=>FX.big('🎊 全問正解！おめでとう！'),250);
 if($('redo'))$('redo').onclick=()=>{const m=run.miss,t=run.t;run={t,qs:shuf(m),i:0,sc:0,miss:[]};show()};
 window.scrollTo(0,0);
}
function backup(){
 const b64e=o=>btoa(unescape(encodeURIComponent(JSON.stringify(o))));
 const b64d=t=>JSON.parse(decodeURIComponent(escape(atob(t.replace(/\s+/g,'')))));
 let mode='';
 const open=m=>{mode=m;$('bk').hidden=false;$('bkm').textContent='';
  if(m==='exp'){$('bkh').textContent='この文字列を全部コピーして、メモなどに保存してください。';$('bkt').value=b64e({app:'kobun-tango70',v:1,p:P});$('bkt').readOnly=true;$('bkok').textContent='コピーする';}
  else{$('bkh').textContent='書き出した文字列を貼り付けて「読み込む」を押してください。';$('bkt').value='';$('bkt').readOnly=false;$('bkok').textContent='読み込む';}};
 $('exp').onclick=()=>open('exp');$('imp').onclick=()=>open('imp');$('bkx').onclick=()=>{$('bk').hidden=true};
 $('fxb').onclick=()=>{FX.toggle();home();if(FX.on())FX.pop('🎉 演出オン！')};
 $('rst').onclick=()=>{if(confirm('学習記録をすべて消します。よろしいですか？')){P={};setLS(KEY,P);home()}};
 $('bkok').onclick=async()=>{
  if(mode==='exp'){try{await navigator.clipboard.writeText($('bkt').value);$('bkm').textContent='コピーしました'}catch(e){$('bkt').select();$('bkm').textContent='選択しました。コピーしてください'}return}
  let o;try{o=b64d($('bkt').value);if(o.app!=='kobun-tango70'||!o.p)throw 0}catch(e){$('bkm').textContent='読み込めません。文字列を確認してください。';return}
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
