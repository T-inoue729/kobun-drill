/* 問題づくり（このドリル専用）。共通エンジンは ../shared/core.js */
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

