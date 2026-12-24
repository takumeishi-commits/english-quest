// Columns in goods.webp correspond to the four positions in the garden.
const goods = [
  ['ハイビスカス',10],['木のベンチ',60],['しろうさぎ',120],['パラソル',180],
  ['ひまわり',200],['ブランコ',350],['しまねこ',500],['泉',650],
  ['星あかり',800],['ピクニック',1000],['まめ恐竜',1500],['バラのアーチ',0]
];
const islandKey='english-quest-island-v1';
const market=document.getElementById('market');

// Derive income from saved sessions so repeated exports cannot mint coins.
function earnings(sessions){
  const misses=new Set(), days=new Set();
  let coins=0, last=0, chest=false;
  for(const session of sessions){
    let streak=0;
    last=0;
    chest=false;
    for(const a of Array.isArray(session.history)?session.history:[]){
      if(!a) continue;
      const key=session.mode+'-'+a.id;
      if(a.answer!=='わからない') last+=5;
      if(a.ok===true){
        last+=5;
        if(++streak%5===0) last+=30;
        if(misses.delete(key)) last+=50;
      }else{
        streak=0;
        if(a.ok===false) misses.add(key);
      }
    }
    if(last){
      days.add(Date.parse(session.date+'T00:00:00Z')/86400000);
      if(session.seconds>=300){ chest=true; last+=100; }
    }
    coins+=last;
  }
  let run=0,best=0,previous;
  for(const day of [...days].filter(Number.isInteger).sort((a,b)=>a-b)){
    run=day===previous+1?run+1:1;
    previous=day;
    best=Math.max(best,run);
  }
  return {coins,last,chest,best};
}
function sessionCoins(){
  const result=earnings(saved?store.sessions:[...store.sessions,{
    history,mode,date:today(),seconds:Math.floor((ended-started)/1000)
  }]);
  return `<div>🪙 ＋${result.last} コイン${result.chest?'（宝箱の100枚込み）':''}</div>`;
}
function garden(){
  const {coins,best}=earnings(store.sessions);
  let data={};
  try{data=JSON.parse(localStorage.getItem(islandKey))||{}}catch{}
  const owned=goods.map(([,price],id)=>price?data.owned?.[id]===true:best>=7);
  const placed=[0,1,2,3].map(slot=>{
    const id=data.placed?.[slot];
    return Number.isInteger(id)&&owned[id]&&id%4===slot?id:null;
  });
  const spent=goods.reduce((sum,[,price],id)=>sum+(owned[id]?price:0),0);
  return {owned,placed,best,balance:Math.max(0,coins-spent-roomCost())};
}
function prop(id){
  return `<span class="prop" role="img" aria-label="${goods[id][0]}" style="background-position:${id%4*100/3}% ${Math.floor(id/4)*50}%"></span>`;
}
function islandView(){
  const {placed,balance,owned}=garden();
  const pals=Friends.view();
  return `<div class="bayTitle"><strong>わたしのアロハ島</strong><b>🪙 ${balance.toLocaleString('ja-JP')}</b></div>
    <div class="bay">
      <button onclick="openRoom()">マイホーム</button>
      <button onclick="openShop()">ショップ</button>
      ${avatar(wearing(totalAttempts()))}
      ${pals.buddy}
      ${placed.map((id,i)=>id===null?'':`<div class="spot s${i}">${prop(id)}</div>`).join('')}
    </div>
    <div class="bayInfo"><span>島のコレクション　${owned.filter(Boolean).length} / 12</span>
    <button onclick="openShop()">島をかざる ›</button></div>
    ${pals.list}`;
}
function openShop(){
  showShop();
  market.showModal();
}
function showShop(message='',focus){
  const {owned,balance,placed,best}=garden();
  market.innerHTML=`<div class="bayTitle"><strong>アロハ商店</strong><b>🪙 ${balance}</b>
    <button onclick="market.close()">閉じる</button></div>
    <small>同じ列のアイテムは入れ替え自由。購入したものは何度でも飾れるよ。</small>
    <p role="status">${message||'島に飾りたいものを選んでね。'}</p>
    <div class="shelves">${goods.map(([name,price],id)=>{
      const active=placed.includes(id);
      const label=active?'片づける':owned[id]?'飾る':!price?'連続学習 '+best+'/7日':'🪙 '+price;
      return `<button id="buy${id}" ${!owned[id]&&(!price||price>balance)?'disabled':''}
        onclick="chooseGood(${id})">${prop(id)}${name}<b>${label}</b></button>`;
    }).join('')}</div>
    <details><summary>コインの集め方</summary>回答で5枚、正解でさらに5枚。5問連続正解ごとに30枚、同じモードで苦手克服なら50枚。回答して5分完走すると宝箱から100枚！「わからない」は回答数に含まれません。終了後に端末保存してね。7日連続で回答を保存するとバラのアーチがもらえるよ。</details>`;
  if(focus!==undefined) document.getElementById('buy'+focus).focus({preventScroll:true});
}
function chooseGood(id){
  const {owned,placed,balance}=garden();
  const [name,price]=goods[id];
  if(!owned[id]){
    if(!price||price>balance) return;
    if(!confirm(`「${name}」を${price}コインで買って島に飾る？\n残り ${balance-price} コイン`)) return;
    owned[id]=true;
  }
  const remove=placed.includes(id);
  placed[id%4]=remove?null:id;
  try{localStorage.setItem(islandKey,JSON.stringify({owned,placed}))}
  catch{return showShop('保存できませんでした。コインは減っていません。',id)}
  document.getElementById('aloha').innerHTML=islandView();
  showShop(name+(remove?'を片づけたよ。':'を飾ったよ！'),id);
}
