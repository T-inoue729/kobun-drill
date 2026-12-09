/* 問題づくり（このドリル専用）。共通エンジンは ../shared/core.js */
const lab=s=>`「${s.w}」${s.obj?`<span class="obj">（${s.obj}）</span>`:''}`;
const ARROW=(a,b)=>`${a} → ${b}`;

/* ===== 問題の生成 ===== */
const T={ // 種類
 kind:{name:'敬語の種類',desc:'尊敬語？謙譲語？丁寧語？',ic:'尊'},
 mean:{name:'現代語訳',desc:'敬語の意味を選ぶ',ic:'訳'},
 base:{name:'敬意のない言葉',desc:'もとの言葉（言ふ・思ふ…）',ic:'本'},
 rev:{name:'敬語を選ぶ',desc:'「言ふ」の尊敬語は？',ic:'逆'},
 dir:{name:'敬意の方向',desc:'だれからだれへの敬意？',ic:'→'},
 mix:{name:'見分け・まとめ',desc:'二重敬語・多義語・活用',ic:'辨'}
};
const Q=[];
const pickDist=(correct,pool,n,pref)=>{
  const tk=x=>x.split('・'),ov=x=>tk(x).some(t=>tk(correct).includes(t));
  const c=pool.filter(x=>x!==correct&&!ov(x));
  const a=shuf(c.filter(x=>pref&&pref(x))), b=shuf(c.filter(x=>!(pref&&pref(x))));
  return uniq([...a.slice(0,2),...b]).slice(0,n);
};
const meanPool=uniq(S.map(s=>s.mean)), basePool=uniq(S.filter(s=>s.base).map(s=>s.base));
S.forEach(s=>{
 // 種類
 Q.push({id:s.id+'-k',t:'kind',p:`${lab(s)}の敬語の種類は？`,o:['尊敬語','謙譲語','丁寧語'],a:KN[s.k],fixed:true,
  why:`${s.w}${s.obj?'（'+s.obj+'）':''}は<b>${KN[s.k]}</b>。敬意は<b>${KWHO[s.k]}</b>に向かいます。${s.mean?'<br>訳：'+s.mean:''}`});
 // 現代語訳
 const same=m=>S.filter(x=>x.mean===m).some(x=>x.k===s.k);
 Q.push({id:s.id+'-m',t:'mean',p:`${lab(s)}の現代語訳は？`,a:s.mean,
  d:pickDist(s.mean,meanPool,3,m=>same(m)),why:`<b>${s.w}</b>${s.obj?'（'+s.obj+'）':''}＝${s.mean}（${KN[s.k]}）${s.base?'<br>もとの言葉：'+s.base:''}`});
 if(s.base)Q.push({id:s.id+'-b',t:'base',p:`${lab(s)}を敬語でない言葉に直すと？`,a:s.base,
  d:pickDist(s.base,basePool,3),why:`<b>${s.w}</b>（${KN[s.k]}）の敬意のない言葉は<b>${s.base}</b>。訳：${s.mean}`});
});
R.forEach((r,i)=>{const all=[r[2],...r[3]];
 Q.push({id:'r'+i,t:'rev',p:`「<b>${r[0]}</b>」の<b>${KN[r[1]]}</b>はどれ？`,a:r[2],d:r[3],
  why:`「${r[0]}」の${KN[r[1]]}は<b>${r[2]}</b>です。`});});
D.forEach((d,i)=>{
 const rev=ARROW(d.to,d.from);let c=[ARROW(d.from,d.to),rev];
 if(d.from==='作者'){c.push(ARROW('読み手',d.to),ARROW('作者',d.e[0]));}
 else{c.push(ARROW('作者',d.to),ARROW(d.from,d.e[0]));}
 c=uniq(c);
 Q.push({id:'d'+i,t:'dir',k:d.k,p:`${d.s}<div class="sub">「${d.w}」（${KN[d.k]}）の敬意の方向は？</div>`,a:c[0],d:c.slice(1,4),
  why:`${KN[d.k]}なので、敬意は<b>${KWHO[d.k]}</b>へ。<br><b>${d.from}</b>から<b>${d.to}</b>への敬意です。`});
});
M.forEach((m,i)=>{Q.push({id:'m'+i,t:'mix',p:m.q,a:m.o[m.a],d:m.o.filter((_,j)=>j!==m.a),why:m.why});});

