// Each row is a permanent unlock at a cumulative number of saved attempts.
const slots = ['お洋服','髪かざり','アクセサリー','くつ'];
const gifts = [
  [1,1,'プルメリア'],[3,0,'いちごミルク'],[6,3,'ベリーシューズ'],[10,2,'真珠のネックレス'],
  [15,1,'大きなリボン'],[22,0,'マリンボーダー'],[30,3,'マリンブーツ'],[40,2,'星のペンダント'],
  [55,1,'麦わら帽子'],[70,0,'ひまわりドレス'],[85,2,'花のレイ'],[100,3,'金のくつ'],
  [130,0,'星空のドレス'],[160,1,'ティアラ'],[200,2,'ハートの宝石'],[250,3,'虹のスニーカー']
];
const basics = ['ミントワンピ','なし','なし','白いくつ'];
const outfitKey = 'english-quest-outfit-v1';
let outfit = [0,0,0,0];
try {
  const values = JSON.parse(localStorage.getItem(outfitKey));
  if(Array.isArray(values)) outfit = outfit.map((_,i)=>
    gifts.some(([id,slot])=>slot===i && id===values[i]) ? values[i] : 0);
} catch {}
function attempts(entries){
  return Array.isArray(entries) ? entries.filter(a=>a && a.answer!=='わからない').length : 0;
}
function totalAttempts(){
  return store.sessions.reduce((sum,s)=>sum+attempts(s.history),0);
}
function wearing(total){
  return outfit.map(id=>id<=total?id:0);
}
function avatar([dress,hair,jewel,shoe]){
  const color = ({3:'#fa839c',22:'#3468ab',70:'#ffbf35',130:'#664aa0'})[dress] || '#39bbaa';
  const shoes = ({6:'#ed4670',30:'#264e86',100:'#efab20',250:'#9b62df'})[shoe] || '#fff';
  const star = '<path d="M0 -7L2 -2L7 -2L3 1L4 6L0 3L-4 6L-3 1L-7 -2L-2 -2Z" fill="#ffdf62" stroke="#c18537" stroke-width=".8"/>';
  function flower(x,y,scale,fill){
    return `<g transform="translate(${x} ${y}) scale(${scale})" fill="${fill}">${[0,72,144,216,288].map(a=>`<ellipse cy="-6" rx="5" ry="7" transform="rotate(${a})"/>`).join('')}<circle r="4" fill="#ffbc35"/></g>`;
  }
  const hat = {
    1:flower(109,42,1.2,'#fff5ef'),
    15:'<path d="M100 32Q65 4 75 42L100 37Q125 62 122 26Z" fill="#f15277" stroke="#ac354c"/><circle cx="99" cy="35" r="6" fill="#ffd385"/>',
    55:'<path d="M34 35Q37 1 75 2T116 35" fill="#efb859"/><path d="M35 27H115V37H35Z" fill="#e86853"/><ellipse cx="75" cy="37" rx="66" ry="8" fill="#ffdb87"/>',
    160:`<path d="M48 30L42 8L62 19L75 2L88 19L108 8L102 30Z" fill="#ffdc62" stroke="#bf8427" stroke-width="2"/><path fill="#fa5476" d="M75 10l6 9-6 7-6-7Z"/>`
  }[hair]||'';
  const necklace = jewel===85 ? [0,1,2,3,4,5,6].map(i=>flower(54+i*7,102+17*Math.sin(i*Math.PI/6),.48,i%2?'#fff':'#ff6587')).join('') :
    jewel ? `<path d="M56 100Q75 138 94 100" fill="none" stroke="${jewel===10?'white':'#ffe28b'}" stroke-width="${jewel===10?6:3}" stroke-linecap="round" stroke-dasharray="${jewel===10?'1 6':'none'}"/>
    <g transform="translate(75 121)">${jewel===40?star:jewel===200?'<path fill="#e13969" stroke="white" d="M0 8C-19 -4 -6 -14 0 -6C6 -14 19 -4 0 8"/>':''}</g>`:'';
  const print = dress===22?'<path stroke="white" stroke-width="5" d="M51 128h48M46 141h58M41 154h68"/>' :
    [0,1,2,3,4].map(i=>`<g transform="translate(${39+18*i} ${148+i%2*7})">${dress===130?star:flower(0,0,.5,dress===70?'#fff4b9':'#ffffffad')}</g>`).join('');
  return `<svg class="doll" viewBox="0 0 150 212" aria-hidden="true">
   <ellipse cx="75" cy="201" rx="51" ry="6" fill="#2a586524"/>
   <path fill="#4b2d32" d="M26 60C14 -8 129 -11 124 60Q120 96 134 107Q119 130 75 111Q22 126 16 106Q30 91 26 60"/>
   ${[1,-1].map(dir=>`<g transform="translate(${dir===1?0:150} 0) scale(${dir} 1)">
    <path stroke="#f6b58c" stroke-width="14" stroke-linecap="round" d="M59 161L55 193M48 111L22 139"/>
    <path d="M46 192L48 ${shoe===30?172:186}H64V201H36Q34 192 46 192" fill="${shoes}" stroke="#634453" stroke-width="1.5"/>
    ${shoe===250?'<path stroke="#ffbf56" stroke-width="4" d="M38 198H63"/><path stroke="#fa709a" stroke-width="3" d="M45 194H63"/>':''}
   </g>`).join('')}
   <path fill="${color}" stroke="#583948" stroke-width="1.6" d="M61 96Q44 96 32 117L46 129L53 121L${dress===130?16:25} 163Q75 181 ${dress===130?134:125} 163L97 121L104 129L118 117Q106 96 89 96Z"/>
   ${print}<path d="M51 130H99" stroke="#fff8" stroke-width="5"/>
   <circle cx="75" cy="96" r="11" fill="#f6b58c"/>
   <ellipse cx="75" cy="61" rx="44" ry="39" fill="#ffcca4"/>
   <path fill="#523139" d="M29 59Q26 13 75 13T121 60Q90 53 83 32Q70 51 29 59"/>
   ${[54,96].map(x=>`<ellipse cx="${x}" cy="67" rx="6" ry="8" fill="#372735"/><circle cx="${x-2}" cy="64" r="2.5" fill="white"/><ellipse cx="${x}" cy="79" rx="8" ry="3.5" fill="#f28e83"/>`).join('')}
   <path d="M68 80Q75 89 82 80" fill="none" stroke="#983f48" stroke-width="3" stroke-linecap="round"/>
   ${necklace}${hat}</svg>`;
}

function progressLabel(total){
  const nextGift=gifts.find(([id])=>id>total);
  return nextGift ? `あと${nextGift[0]-total}問で「${nextGift[2]}」` : '全アイテムを集めたよ！';
}
function closetCard(){
  const total=totalAttempts();
  return `<div class="island">${avatar(wearing(total))}
    <div><b>マイクローゼット</b><small>集めた数　${gifts.filter(([id])=>id<=total).length} / ${gifts.length}</small>
    <small>${progressLabel(total)}</small><button onclick="openCloset()">着せ替える</button></div></div>`;
}
function rewardNotice(){
  const count=attempts(history);
  const before=totalAttempts()-(saved?count:0);
  const total=before+count;
  const prizes=gifts.filter(([id])=>id>before && id<=total);
  if(phase==='feedback'){
    if(feedback.answer==='わからない') return '';
    const item=prizes.find(([id])=>id===total);
    return `<small class="gift">${item?'🎁 保存で「'+item[2]+'」をゲット！':progressLabel(total)}</small>`;
  }
  return `<aside class="gift" role="status">${sessionCoins()}<b>${saved?'保存済み':'端末保存で獲得'}　＋${count}問</b>
    ${prizes.map(([, ,name])=>`<div>🎁 ${name}</div>`).join('')}
    <small>${progressLabel(total)}</small>
    ${saved?'<button onclick="openCloset()">着せ替える</button>':''}</aside>`;
}

let preview,category;
function openCloset(){
  preview=wearing(totalAttempts());
  category=0;
  drawCloset();
  document.getElementById('closet').showModal();
}
function drawCloset(focus){
  const total=totalAttempts();
  const dialog=document.getElementById('closet');
  const options=[[0,category,basics[category]],...gifts.filter(([,slot])=>slot===category)];
  const locked=preview.some(id=>id>total);
  dialog.innerHTML=`<div class="summary"><b id="closetTitle">マイクローゼット</b>
    <button onclick="this.closest('dialog').close()">閉じる</button></div>
    <div class="island">${avatar(preview)}<div><b>累計 ${total}問</b>
    <small>${progressLabel(total)}</small>
    <small>正解・不正解・保留を端末に保存すると増えるよ。「わからない」は対象外。</small></div></div>
    <div class="tabs">${slots.map((name,i)=>`<button id="tab${i}" aria-pressed="${i===category}" onclick="category=${i};drawCloset(this.id)">${name}</button>`).join('')}</div>
    <div class="rack">${options.map(([id,,name])=>`<button id="item${id}" aria-pressed="${preview[category]===id}" onclick="preview[category]=${id};drawCloset(this.id)">${name}
    <small>${id>total?'🔒 あと'+(id-total)+'問':preview[category]===id?'✓ 選択中':'持っている'}</small></button>`).join('')}</div>
    <small role="status" id="tryNote">${locked?'試着中。未取得のアイテムは保存できません。':'未取得のアイテムも試着できるよ。'}</small>
    <div class="tabs"><button onclick="preview=wearing(totalAttempts());drawCloset()">元に戻す</button>
    <button class="start" ${locked?'disabled':''} onclick="saveLook()">このコーデにする</button></div>`;
  if(focus) document.getElementById(focus).focus({preventScroll:true});
}
function saveLook(){
  if(preview.some(id=>id>totalAttempts())) return;
  try { localStorage.setItem(outfitKey,JSON.stringify(preview)); }
  catch { document.getElementById('tryNote').textContent='コーデを保存できませんでした。'; return; }
  outfit=preview.slice();
  document.getElementById('closet').close();
  if(phase==='home'){
    document.getElementById('wardrobe').innerHTML=closetCard();
    document.getElementById('aloha').innerHTML=islandView();
  }
}
