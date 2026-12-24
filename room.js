// Coordinates are percentages of the square scene, anchored at the item's feet.
// Each crop is [left, top, width, height] in the original 1254px sprite sheet.
const furnishings = {
  sofa:  {name:'海色ソファ', price:0, size:35, at:[26,57], crop:[2,28,454,346]},
  table: {name:'レモンテーブル', price:0, size:23, at:[36,81], crop:[463,28,383,347]},
  palm:  {name:'モンステラ', price:0, size:18, at:[87,55], crop:[873,2,362,391]},
  books: {name:'小さな本棚', price:40, size:25, at:[59,50], crop:[23,377,387,419]},
  bed:   {name:'花柄ベッド', price:180, size:32, at:[79,77], crop:[426,381,400,415]},
  bear:  {name:'くまのリコ', price:80, size:15, at:[17,91], crop:[877,397,341,400]},
  lamp:  {name:'お花ランプ', price:120, size:17, at:[10,72], crop:[49,799,337,450]},
  piano: {name:'ミントピアノ', price:360, size:29, at:[77,64], crop:[420,810,397,426]},
  fish:  {name:'金魚の水槽', price:500, size:21, at:[62,94], crop:[857,798,381,447]}
};
const roomKey='english-quest-room-v1';
const roomDialog=document.getElementById('cottage');
const floorEl=document.getElementById('floor');
const hint=document.getElementById('roomHint');
const catalog=document.getElementById('catalog');
let layout, selected, drag, roomSnapshot;

// Missing = not owned, null = in storage, [x,y,flipped] = on the floor.
function readRoom(){
  const raw=localStorage.getItem(roomKey);
  const items=raw===null?{player:[55,73]}:JSON.parse(raw);
  if(raw===null){
    for(const [id,f] of Object.entries(furnishings)){
      if(f.price===0) items[id]=f.at;
    }
  }
  for(const [key,pos] of Object.entries(items)){
    if(key!=='player' && !Object.hasOwn(furnishings,key)) throw Error('Unknown item');
    if(pos===null && key!=='player') continue;
    if(!Array.isArray(pos)||!Number.isFinite(pos[0])||!Number.isFinite(pos[1])) throw Error('Invalid position');
  }
  if(!items.player || Array.isArray(items)) throw Error('Invalid layout');
  return {raw,items};
}
function roomCost(){
  try{
    const {items}=readRoom();
    return Object.entries(furnishings).reduce((sum,[id,f])=>sum+(Object.hasOwn(items,id)?f.price:0),0);
  }catch{
    // Do not let an unreadable purchase history create spendable coins.
    return Infinity;
  }
}
function picture(f){
  const [x,y,w,h]=f.crop;
  return `<span class="furnishing" style="aspect-ratio:${w}/${h};background-size:${125400/w}% ${125400/h}%;background-position:${100*x/(1254-w)}% ${100*y/(1254-h)}%"></span>`;
}
function positionPiece(el,[x,y,flip]){
  el.style.left=x+'%';
  el.style.top=y+'%';
  el.style.zIndex=Math.round(y*10);
  el.classList.toggle('flip',!!flip);
}
function renderFloor(){
  floorEl.replaceChildren();
  for(const [id,pos] of Object.entries(layout)){
    if(!pos) continue;
    const f=furnishings[id];
    const el=document.createElement('button');
    el.className='roomPiece';
    el.dataset.id=id;
    el.setAttribute('aria-label',f?.name||'わたし');
    el.style.width=(f?.size||19)+'%';
    el.innerHTML=f?picture(f):avatar(wearing(totalAttempts()));
    positionPiece(el,pos);
    floorEl.append(el);
  }
}
function selectPiece(id,message){
  selected=id;
  for(const el of roomDialog.querySelectorAll('[data-id]')){
    el.setAttribute('aria-pressed',String(el.dataset.id===id));
  }
  document.getElementById('turnPiece').disabled=!id;
  document.getElementById('packPiece').disabled=!id||id==='player';
  hint.textContent=message||(id?
    (furnishings[id]?.name||'わたし')+'を選択中。床をタップして移動できるよ。':
    '家具や自分をドラッグして、好きな場所へ動かそう。');
}
function renderRoom(id,message){
  const {balance}=garden();
  document.getElementById('purse').textContent='🪙 '+balance.toLocaleString('ja-JP');
  document.getElementById('pieceCount').textContent=(Object.keys(layout).length-1)+' / '+Object.keys(furnishings).length;
  renderFloor();
  catalog.innerHTML=Object.entries(furnishings).map(([key,f])=>{
    const owns=Object.hasOwn(layout,key);
    const label=layout[key]?'選ぶ':owns?'部屋に置く':'🪙 '+f.price;
    return `<button data-id="${key}" ${!owns&&balance<f.price?'disabled':''}>${picture(f)}
      <span>${f.name}</span><b>${label}</b></button>`;
  }).join('');
  selectPiece(id,message);
}
function openRoom(){
  try{
    const {raw,items}=readRoom();
    roomSnapshot=raw;
    layout=items;
  }catch{
    alert('お部屋の記録を読み込めません。保存内容は変更していません。');
    return;
  }
  renderRoom(null);
  roomDialog.showModal();
  roomDialog.scrollTop=0;
}
function commitRoom(next,id,message){
  try{
    if(localStorage.getItem(roomKey)!==roomSnapshot){
      renderRoom(null,'別の画面で更新されました。島に戻ってお部屋を開き直してね。');
      return;
    }
    const raw=JSON.stringify(next);
    localStorage.setItem(roomKey,raw);
    roomSnapshot=raw;
  }catch{
    renderRoom(null,'保存に失敗しました。変更前の状態に戻しました。');
    return;
  }
  layout=next;
  renderRoom(id,message);
  document.getElementById('aloha').innerHTML=islandView();
}
catalog.onclick=e=>{
  const id=e.target.closest('button')?.dataset.id;
  if(!id) return;
  const f=furnishings[id];
  if(layout[id]){
    selectPiece(id);
  }else{
    if(!Object.hasOwn(layout,id)){
      const {balance}=garden();
      if(balance<f.price||!confirm(`「${f.name}」を${f.price}コインで買う？\n残り ${balance-f.price} コイン`)) return;
    }
    commitRoom({...layout,[id]:f.at},id,f.name+'を置いたよ。好きな場所に動かしてね。');
  }
  roomDialog.scrollTop=0;
};
document.getElementById('leaveRoom').onclick=()=>roomDialog.close();
document.getElementById('changeLook').onclick=()=>{
  const closet=document.getElementById('closet');
  closet.addEventListener('close',()=>{
    renderFloor();
    selectPiece('player');
  },{once:true});
  openCloset();
};
document.getElementById('turnPiece').onclick=()=>{
  const [x,y,flip]=layout[selected];
  commitRoom({...layout,[selected]:[x,y,!flip]},selected,'向きを変えたよ。');
};
document.getElementById('packPiece').onclick=()=>{
  commitRoom({...layout,[selected]:null},null,'家具をしまったよ。下の一覧からまた置けるよ。');
};
function clampPosition(id,x,y){
  const edge=(furnishings[id]?.size||19)/2;
  return [Math.max(edge,Math.min(100-edge,x)),Math.max(47,Math.min(98,y)),!!layout[id][2]];
}
function movePiece(id,pos){
  commitRoom({...layout,[id]:pos},id,'位置を保存したよ。');
}
// Pointer capture keeps a drag active outside the object's original bounds.
floorEl.onpointerdown=e=>{
  if(drag||e.button!==0||!e.isPrimary) return;
  const el=e.target.closest('button');
  if(!el) return;
  const id=el.dataset.id;
  selectPiece(id);
  drag={id,el,pointer:e.pointerId,x:e.clientX,y:e.clientY};
  el.setPointerCapture(e.pointerId);
};
floorEl.onpointermove=e=>{
  if(!drag||drag.pointer!==e.pointerId) return;
  const {id,el}=drag;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
  if(!drag.pos&&Math.hypot(dx,dy)<3) return;
  const [x,y]=layout[id];
  const scale=100/floorEl.getBoundingClientRect().width;
  drag.pos=clampPosition(id,x+scale*dx,y+scale*dy);
  positionPiece(el,drag.pos);
};
floorEl.onpointerup=e=>{
  if(!drag||drag.pointer!==e.pointerId) return;
  const {id,pos}=drag;
  drag=null;
  if(pos) movePiece(id,pos);
};
floorEl.onlostpointercapture=()=>{
  if(drag){
    positionPiece(drag.el,layout[drag.id]);
    drag=null;
  }
};
floorEl.onclick=e=>{
  if(e.detail===0 && e.target.closest('button')) return selectPiece(e.target.closest('button').dataset.id);
  if(!selected||e.target!==floorEl) return;
  const rect=floorEl.getBoundingClientRect();
  const y=(e.clientY-rect.top)*100/rect.height;
  if(y>=43) movePiece(selected,clampPosition(selected,(e.clientX-rect.left)*100/rect.width,y));
  else selectPiece(null);
};
floorEl.onkeydown=e=>{
  if(drag) return;
  const delta={ArrowLeft:[-2,0],ArrowRight:[2,0],ArrowUp:[0,-2],ArrowDown:[0,2]}[e.key];
  if(!delta) return;
  e.preventDefault();
  const id=e.target.dataset.id;
  const [x,y]=layout[id];
  movePiece(id,clampPosition(id,x+delta[0],y+delta[1]));
  floorEl.querySelector('[data-id="'+id+'"]').focus({preventScroll:true});
};
