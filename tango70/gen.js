/* 問題づくり（このドリル専用）。共通エンジンは ../shared/core.js */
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

