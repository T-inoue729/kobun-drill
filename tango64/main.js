/* 設定（このドリル専用）。画面・採点・復習・記録は ../shared/core.js が共通で処理します */
Drill({key:'kobun-tango64-drill-v1',app:'tango64',title:'古文単語 入試重要語64',sub:'No.183〜246｜動詞・形容詞・形容動詞・名詞・副詞など、クイズで身につける｜日南学園高等学校',
 rule:'<b>学び方</b>　まず<b>基本の意味</b>（①）→<b>例文の中で</b>どの意味か（②）→<b>逆引き</b>（③）→<b>活用</b>（④）→<b>入試の要点</b>（⑤⑥）の順がおすすめ。',
 src:'出典：古文単語帳 第3章「入試重要語64」（No.183〜246）をもとに作成。例文は本文から抜粋しています。',
 T,MODES:['mean','ex','rev','conj','pt','mix'],Q,
 listLabel:'単語一覧を見る（64語）',listTitle:'単語一覧',
 items:W.map(w=>({t:disp(w)+w.s.join('')+(w.kj||''),h:`<div class="wh"><span class="no">${w.n}</span><b>${disp(w)}</b><span class="obj">${w.kj?w.kj+'｜':''}${w.p}${w.c?'・'+cLabel(w).replace(w.p+'・',''):''}</span></div><div class="wm">${w.s.map((s,i)=>`<span>${'①②③④⑤⑥'[i]} ${s}</span>`).join('')}</div>`}))
});
