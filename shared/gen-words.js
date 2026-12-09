/* 語彙ドリル用の問題づくり（頻出112・入試注目64で共通）
   data.js の WORDS / GROUPS / GAPS / RELS から、単語70・単語64と同じ7種類の問題を作る */
const T={
 mean:{name:'単語の意味',desc:'まずは基本の意味を選ぶ',ic:'意'},
 ex:{name:'例文中の意味',desc:'この文ではどの意味？（4択）',ic:'例'},
 rev:{name:'意味から単語',desc:'意味にあてはまる古語は？',ic:'逆'},
 conj:{name:'活用・品詞',desc:'活用の種類／品詞を答える',ic:'活'},
 pt:{name:'入試ポイント',desc:'要点の説明は正しい？（○×）',ic:'試'},
 mix:{name:'ちがい・見分け',desc:'現代語との違い・まぎらわしい語',ic:'辨'},
 rel:{name:'関連語・派生語',desc:'語のつながり・派生',ic:'関'}
};
const Q=[];
const hl=s=>s.replace(/｜(.+?)｜/g,'<b>$1</b>');
const tk=x=>x.split(/[・、]/).map(t=>t.replace(/[（(].*?[）)]/g,'').trim()).filter(Boolean);
const overlap=(a,b)=>{const A=tk(a);return tk(b).some(t=>A.includes(t))};
const dists=(c,cands,n,pref)=>{
 const p=uniq(cands).filter(x=>x!==c&&!overlap(x,c));
 const a=shuf(p.filter(x=>pref&&pref(x))),b=shuf(p.filter(x=>!(pref&&pref(x))));
 return uniq([...a,...b]).slice(0,n);
};
const lab=w=>`「<b>${w.w}</b>」<span class="obj">（${w.p}）</span>`;
const NUM='①②③④⑤⑥';
const wLine=w=>`<b>${w.w}</b>${w.y?'（'+w.y+'）':''}＝${w.m.map((x,i)=>NUM[i]+x).join('／')}`;
const KL=w=>w.p==='形容詞'||w.p==='形容動詞'?w.p+'・'+w.k:w.k;
const ROWS=uniq(WORDS.filter(w=>w.p==='動詞'&&w.k&&!/変$/.test(w.k)).map(w=>w.k.slice(0,2)));

WORDS.forEach(w=>{
 const others=WORDS.filter(o=>o!==w),same=o=>o.p===w.p;
 const okm=x=>!w.m.some(s=>overlap(x,s));       // この語の別の意味と重ならない
 // ① 意味
 {const d=dists(w.m[0],others.filter(same).map(o=>o.m[0]).filter(okm),3);
  const d2=uniq([...d,...dists(w.m[0],others.map(o=>o.m[0]).filter(okm),3)]).slice(0,3);
  Q.push({id:w.n+'-m',t:'mean',p:`${lab(w)}の意味は？`,a:w.m[0],d:d2,why:wLine(w)});}
 // ② 例文中の意味
 (w.ex||[]).forEach((e,i)=>{
  const a=w.m[e.a];
  const mine=w.m.filter((s,j)=>j!==e.a&&!overlap(s,a));
  const sp=others.filter(same).map(o=>o.m[0]),pool=sp.concat(others.map(o=>o.m[0])).filter(okm);
  const d=uniq([...shuf(mine).slice(0,2),...dists(a,pool,6,x=>sp.includes(x))]).filter(x=>x!==a&&!overlap(x,a)).slice(0,3);
  Q.push({id:w.n+'-e'+i,t:'ex',p:`<div class="ex">${hl(e.t)}</div><div class="src">${e.s}</div><div class="sub">例文の「<b>${w.w}</b>」は、ここではどんな意味？</div>`,
   a,d,why:`<b>${w.w}</b>は、この文では「${a}」。<br>訳：${e.e}<br>${wLine(w)}`});
 });
 // ③ 意味から単語
 {const c=others.filter(o=>!o.m.some(s=>w.m.some(t=>overlap(s,t))));
  const d=uniq([...shuf(c.filter(same)),...shuf(c.filter(o=>!same(o)))].map(o=>o.w)).filter(x=>x!==w.w).slice(0,3);
  Q.push({id:w.n+'-r',t:'rev',p:`「<b>${w.m[0]}</b>」の意味を持つ${w.p}は？`,a:w.w,d,why:wLine(w)});}
 // ④ 活用・品詞
 {if(w.k){
   let a=KL(w),d;
   if(w.p==='形容詞'||w.p==='形容動詞')d=['形容詞・ク活用','形容詞・シク活用','形容動詞・ナリ活用','形容動詞・タリ活用'].filter(x=>x!==a);
   else if(/変$/.test(w.k))d=['サ変','カ変','ナ変','ラ変','サ行四段'].filter(x=>x!==a).slice(0,3);
   else{const row=w.k.slice(0,2),ty=w.k.slice(2),TY=['四段','上二段','下二段'],ot=shuf(TY.filter(t=>t!==ty)),orr=shuf(ROWS.filter(r=>r!==row));
    d=uniq([row+ot[0],orr[0]+ty,orr[1]+ot[0],row+ot[1],orr[2]+ty]).filter(x=>x!==a).slice(0,3);}
   Q.push({id:w.n+'-c',t:'conj',p:`「<b>${w.w}</b>」${w.y?'（'+w.y+'）':''}の${w.p==='動詞'?'活用の種類':'品詞・活用'}は？`,a,d,why:`<b>${w.w}</b>は<b>${a}</b>。<br>${wLine(w)}`});
  }else{
   const d=['名詞','副詞','接続詞','感動詞','連体詞'].filter(x=>x!==w.p).slice(0,3);
   Q.push({id:w.n+'-c',t:'conj',p:`「<b>${w.w}</b>」（${w.m[0]}）の品詞は？`,a:w.p,d,why:`<b>${w.w}</b>は<b>${w.p}</b>（活用しない語）。<br>${wLine(w)}`});
  }}
 // ⑤ 入試ポイント（○×）
 if(w.pt){const good=!!w.pt[1];
  Q.push({id:w.n+'-p',t:'pt',p:`<div class="ex">${w.pt[0]}</div><div class="sub">「${w.w}」についての説明は正しい？</div>`,
   a:good?'○ 正しい':'× 誤り',d:[good?'× 誤り':'○ 正しい'],fixed:true,o:['○ 正しい','× 誤り'],
   why:`${good?'○ 正しい。':'× 誤り。'}${w.pt[2]}<br><span class="rel">▶ ${wLine(w)}</span>`});}
});
// ⑥ ちがい・見分け（現代語との違い／まぎらわしい語の組）
(typeof GAPS!=='undefined'?GAPS:[]).forEach((g,i)=>{
 const d=uniq([g[2],...dists(g[1],GAPS.map(x=>x[1]),3)]).filter(x=>x!==g[1]).slice(0,3);
 Q.push({id:'gap'+i,t:'mix',p:`「<b>${g[0]}</b>」の古文での意味は？<div class="sub">現代語の意味に注意</div>`,a:g[1],d,
  why:`<b>${g[0]}</b>＝${g[1]}<br>⚠ 現代語の「${g[2]}」とは違います。${g[3]||''}`});
});
const GR=(typeof GROUPS!=='undefined'?GROUPS:[]).filter(g=>Array.isArray(g[0])&&g.length>1);
const GW=uniq(GR.flat().map(x=>x[0]));
GR.forEach((g,gi)=>g.forEach((t,j)=>{
 const mem=g.map(x=>x[0]);
 const d=uniq([...mem.filter(x=>x!==t[0]),...shuf(GW.filter(x=>!mem.includes(x)))]).slice(0,3);
 Q.push({id:'grp'+gi+'-'+j,t:'mix',p:`「<b>${t[1]}</b>」を表す語は？<div class="sub">まぎらわしい語の見分け</div>`,a:t[0],d,
  why:g.map(x=>`<b>${x[0]}</b>：${x[1]}`).join('<br>')});
}));
// ⑦ 関連語・派生語
(typeof RELS!=='undefined'?RELS:[]).forEach((r,i)=>{
 const d=shuf(uniq(RELS.filter(x=>x[0]!==r[0]&&x[1]!==r[1]).map(x=>x[1]))).slice(0,3);
 Q.push({id:'rel'+i,t:'rel',p:`「<b>${r[0]}</b>」から派生した（関連する）語は？`,a:r[1],d,why:`${r[0]} → <b>${r[1]}</b>：${r[2]}`});
});
const bad=Q.filter(q=>q.d.length<(q.fixed?1:3));if(bad.length)console.warn('選択肢が少ない問題',bad.map(q=>q.id));

/* 一覧画面用 */
const wordItems=()=>WORDS.map(w=>({t:w.w+(w.y||'')+w.m.join(''),
 h:`<div class="wh"><span class="no">${w.n}</span><b>${w.w}</b><span class="obj">${w.y?w.y+'｜':''}${w.p}${w.k?'・'+w.k:''}</span></div><div class="wm">${w.m.map((s,i)=>`<span>${NUM[i]} ${s}</span>`).join('')}</div>`}));
