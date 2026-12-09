/* 設定（このドリル専用）。画面・採点・復習・記録は ../shared/core.js が共通で処理します */
Drill({key:'kobun-renbetsu-drill-v1',app:'renbetsu',title:'古文 重要連語15',sub:'かひなし〜われか（No.311〜325）を、クイズで身につける｜日南学園高等学校',
 rule:'<b>コツ</b>　連語は<b>分解して意味を組み合わせる</b>。例：かひ（効果）＋なし → 効果がない／せむ（する）＋かた（方法）＋なし → どうしようもない',
 src:'出典：古文単語 第5章 重要連語15（311〜325）をもとに作成。',
 T,MODES:['mean','ex','rev','comp','rel','mix'],Q,
 listLabel:'連語一覧を見る（15語）',listTitle:'連語一覧',
 items:W.map(w=>({t:w.w+(w.kj||'')+w.m.join(''),h:`<div class="wh"><span class="no">${w.no}</span><b>${w.w}</b><span class="obj">${w.kj?w.kj+'｜':''}${w.pos}</span></div><div class="wm">${w.m.map((s,i)=>`<span>${'①②③④⑤⑥'[i]} ${s}</span>`).join('')}<span class="rel">${w.note||''}</span></div>`}))
});
