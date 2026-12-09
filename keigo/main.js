/* 設定（このドリル専用）。画面・採点・復習・記録は ../shared/core.js が共通で処理します */
/* 敬意の方向は4ステップ（STEP1 読む → STEP2 種類 → STEP3 向く先 → STEP4 だれからだれへ） */
function steps(q){
 $('think').hidden=true;
 const WHO=['動作の為手（する人）','動作の受け手（される人）','聞き手（読み手）'],KI={尊:0,謙:1,丁:2};
 const defs=[
  {t:'STEP1　文を読む',p:'下線の敬語に注目しよう。だれが、だれに対する動作・会話かを考える。',btn:'考えたら次へ'},
  {t:'STEP2　敬語の種類は？',o:['尊敬語','謙譲語','丁寧語'],a:KI[q.k],why:`${KN[q.k]}です。`},
  {t:'STEP3　敬意はだれに向かう？',o:WHO,a:KI[q.k],why:`${KN[q.k]}は${WHO[KI[q.k]]}に敬意を表します。`}
 ];
 let n=0;const box=$('steps');
 const next=()=>{
  if(n>=defs.length){$('opts').hidden=false;box.insertAdjacentHTML('beforeend','<div class="stephead">STEP4　だれからだれへの敬意？答えを選ぼう</div>');box.appendChild($('opts'));$('opts').scrollIntoView({block:'nearest',behavior:'smooth'});return}
  const d=defs[n++];const el=document.createElement('div');el.className='sblock';
  if(!d.o){el.innerHTML=`<div class="stephead">${d.t}</div><div class="shint">${d.p}</div><button class="big think" style="margin-top:8px">${d.btn}</button>`;
   el.querySelector('button').onclick=e=>{e.target.hidden=true;next()};}
  else{el.innerHTML=`<div class="stephead">${d.t}</div><div class="opts">${d.o.map((o,i)=>`<button class="opt" data-j="${i}">${o}</button>`).join('')}</div><div class="shint"></div>`;
   el.querySelectorAll('.opt').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;
    if(j===d.a){el.querySelectorAll('.opt').forEach(x=>{x.disabled=true;if(+x.dataset.j===d.a)x.classList.add('ok')});el.querySelector('.shint').innerHTML='○ '+d.why;next()}
    else{b.disabled=true;b.classList.add('ng');el.querySelector('.shint').textContent='もう一度考えてみよう'}});}
  box.appendChild(el);el.scrollIntoView({block:'nearest',behavior:'smooth'});
 };
 next();
}

Drill({key:'kobun-keigo-drill-v1',app:'keigo',title:'古文 敬語',sub:'尊敬語・謙譲語・丁寧語を、クイズで身につける｜日南学園高等学校',
 rule:'<b>敬意の向き</b>　<span class="pill r1">尊敬語</span>→動作の<b>為手</b>　<span class="pill r2">謙譲語</span>→動作の<b>受け手</b>　<span class="pill r3">丁寧語</span>→<b>聞き手（読み手）</b>',
 src:'出典：敬語のまとめ（第6章 主な敬語一覧・再掲載18語）をもとに作成。',
 T,MODES:['kind','mean','base','rev','dir','mix'],Q,stepsFor:q=>q.t==='dir',steps,
 listLabel:'敬語一覧を見る（全項目）',listTitle:'敬語一覧',
 items:S.map(s=>({t:s.w+(s.f||'')+s.mean+(s.base||'')+(s.obj||''),h:`<div class="wh"><b>${s.w}</b><span class="obj">${KN[s.k]}${s.obj?'｜'+s.obj:''}</span></div><div class="wm"><span>${s.mean}</span>${s.base?`<span class="rel">もとの言葉：${s.base}</span>`:''}</div>`}))
});
