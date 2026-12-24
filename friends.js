// Only friendship progress and island appearance live in this storage key.
// Words, choices, and the mini-quiz score stay in memory for one visit.
const Friends=(()=>{
  const key='english-quest-friends-v1';
  const dialog=document.getElementById('friends');
  const visit=document.getElementById('visit');
  const cast=[
    {
      name:'ホヌ',role:'海の郵便屋',special:'お手紙',
      chats:[
        ['波の音がする手紙、誰に届けよう？','レイ先生に','砂浜の貝がらを切手にしておくね。','島のみんなに','じゃあ、桟橋で読み聞かせをしよう！'],
        ['今日はどっちから配達しようかな？','滝のそばから','水しぶきでぬれないように、かばんを閉めようっと。','海の道から','ウミガメ便の泳ぎを見てて！'],
        ['未来の自分に書くなら、どんな手紙？','夢のこと','届くころには、ひとつかなってるかもね。','今日のこと','今日覚えた言葉も書き足しておこう。']
      ],
      cheer:'よくできたね！ はなまるの切手をぺたり。',again:'お手紙に書いて、もう一度読んでみよう。'
    },
    {
      name:'ピコ',role:'森の花屋',special:'花束',
      chats:[
        ['お店の前にどんな花を植えよう？','赤いハイビスカス','おひさまみたい！ 遠くからも見えるね。','白いプルメリア','ふわっと甘い香りがするよ。'],
        ['ひまわりの種を見つけたよ。どうしよう？','一緒に植えよう','芽が出たら一番に教えるね！','少し分けて','はい、どうぞ。おそろいのお庭にしようね。'],
        ['花かんむりに何を飾ろう？','小さな貝がら','歩くとカラカラ、海の音！','緑の葉っぱ','お花の色がもっときれいに見えるね。']
      ],
      cheer:'正解！ ぱっとお花が咲いたよ。',again:'ゆっくりでいいよ。答えを見てみよう。'
    },
    {
      name:'モカ',role:'子犬の相棒',special:'青いボール',
      chats:[
        ['モカがしっぽをふって駆けてきた！','なでなで','目を細めて、手にすりすり。','ボールを投げる','砂浜を走ってボールを取ってきたよ！'],
        ['モカがちょこんとおすわりしてるよ。','お手','小さな前足をそっとのせてくれた！','一緒にお散歩','ぴょん！ 桟橋までかけっこだ。'],
        ['あれ？ モカがあくびをしてる。','背中をなでる','うとうと……気持ちよさそう。','そばに座る','ひざにあごをのせて、すやすや。']
      ],
      cheer:'ワン！ モカも飛び上がって喜んでるよ。',again:'モカと一緒に答えを見てみよう。'
    }
  ];
  const levels=[1,3,6];
  const backButton=document.getElementById('backToIsland');
  let id, state, round, scene, pose, line, notice;
  const lastScene=[-1,-1,-1];

  function read(){
    const data=JSON.parse(localStorage.getItem(key)??'null');
    if(data===null) return {buddy:null,friends:cast.map(()=>({hearts:0,look:0}))};
    if(!Array.isArray(data.friends)||data.friends.length!==cast.length||
      !(data.buddy===null||[0,1,2].includes(data.buddy))||
      !data.friends.every(p=>p&&Number.isSafeInteger(p.hearts)&&p.hearts>=0&&[0,1,2].includes(p.look))){
      throw Error('Invalid friendship data');
    }
    return data;
  }
  function sprite(i,n){
    return `<span class="palPic" aria-hidden="true" style="background-position:${n*50}% ${i*50}%"></span>`;
  }
  function view(){
    let data;
    try{data=read()}catch{return {buddy:'',list:'<small>なかまの記録を読み込めません。保存設定を確認してね。</small>'}}
    const b=data.buddy;
    const buddy=b===null?'':`<button class="companion" aria-label="${cast[b].name}と遊ぶ" onclick="Friends.open(${b})">${sprite(b,data.friends[b].look)}</button>`;
    const list=`<div class="palStrip" role="group" aria-label="島のなかま">${cast.map((p,i)=>
      `<button onclick="Friends.open(${i})">${sprite(i,data.friends[i].look)}<span>${p.name}<small>♥ ${data.friends[i].hearts}</small></span></button>`
    ).join('')}</div>`;
    return {buddy,list};
  }
  function save(change){
    try{
      const data=read();
      const msg=change(data.friends[id],data);
      localStorage.setItem(key,JSON.stringify(data));
      state=data;
      notice=msg;
    }catch{
      notice='保存できませんでした。端末の空き容量や保存設定を確認してね。';
    }
  }
  function earn(activity){
    const date=today();
    save((p,data)=>{
      if(p[activity]===date) return '今日の分は獲得済み。何度でも遊べるよ！';
      p[activity]=date;
      p.hearts++;
      if(data.buddy===null && data.friends.every(f=>f===p?f.hearts===1:f.hearts===0)) data.buddy=id;
      return 'なかよし ♥ ＋1'+(levels.includes(p.hearts)?'　新しいシールをゲット！':'');
    });
  }
  function greet(){
    const options=cast[id].chats;
    lastScene[id]=(lastScene[id]+1)%options.length;
    scene=options[lastScene[id]];
    line=scene[0];
    pose=0;
    round=null;
    notice='';
  }
  function open(i){
    try{state=read()}catch{alert('なかまの記録を開けませんでした。保存設定を確認してね。');return;}
    id=i;
    greet();
    render();
    dialog.showModal();
    dialog.scrollTop=0;
  }
  function studyCount(){
    const day=today();
    return store.sessions.reduce((n,s)=>n+(s.date===day?attempts(s.history):0),0);
  }
  // Pick unique prompts, preferring words with previous mistakes.
  function practice(){
    const prompts=new Map();
    for(const row of shuffle(records).sort((a,b)=>b.errors-a.errors)){
      const w=word(row.id);
      if(!prompts.has(w.en)) prompts.set(w.en,w);
      if(prompts.size===3) break;
    }
    round={words:[...prompts.values()],index:0,score:0};
    ask();
  }
  function ask(){
    const q=round.words[round.index];
    const accepted=new Set(master.filter(w=>w.en===q.en).map(w=>w.ja));
    const other=[...new Set(master.map(w=>w.ja).filter(ja=>!accepted.has(ja)))];
    round.options=shuffle([q.ja,...shuffle(other).slice(0,2)]);
    round.answered=false;
    line='この言葉の意味はどれかな？';
    pose=0;
    notice='';
  }
  function check(n){
    if(round.answered) return;
    round.answered=true;
    const q=round.words[round.index];
    const ok=round.options[n]===q.ja;
    if(ok) round.score++;
    pose=ok?1:0;
    line=ok?cast[id].cheer:cast[id].again;
    if(round.index===round.words.length-1) earn('practice');
  }
  function quizPanel(){
    const q=round.words[round.index];
    const last=round.index===round.words.length-1;
    return `<div class="palQuiz"><small>ことばあそび　${round.index+1} / ${round.words.length}</small>
      <strong>${esc(q.en)}</strong>
      ${round.answered?
        `<div>答え　${esc(q.ja)}</div>${last?`<b>${round.words.length}問中 ${round.score}問正解！</b>`:''}
        <button data-do="${last?'again':'next'}">${last?'おしゃべりに戻る':'次の問題'}</button>`:
        round.options.map((label,i)=>`<button data-do="answer" data-index="${i}">${esc(label)}</button>`).join('')}
      <small>練習なので、成績やコインは変わらないよ。</small></div>`;
  }
  function menu(p){
    const date=today(), count=studyCount();
    const done=activity=>p[activity]===date?'✓':'♡';
    const buddy=state.buddy===id;
    return `<div class="palActions">
      ${scene?`<div class="palPair"><button data-do="reply" data-index="1">${scene[1]}</button><button data-do="reply" data-index="3">${scene[3]}</button></div>`:
        '<button data-do="again">もっと遊ぶ</button>'}
      <small>今日のハート　交流 ${done('chat')}　練習 ${done('practice')}　報告 ${done('report')}</small>
      <button class="practice" data-do="practice">一緒にことばあそび</button>
      <button data-do="report" ${count?'':'disabled'}>${count?'今日の学習を報告（'+count+'問）':'今日の回答を端末保存すると報告できるよ'}</button>
      <div class="palAlbum"><b>なかよしシール</b><span>選んで島に連れていこう</span></div>
      <div class="palStickers">${levels.map((min,i)=>{
        const unlocked=p.hearts>=min;
        const active=buddy&&p.look===i;
        return `<button data-do="wear" data-index="${i}" aria-pressed="${active}" ${unlocked?'':'disabled'}>
          ${sprite(id,i)}${unlocked?(active?'一緒にいる':['いつもの顔','にっこり',cast[id].special][i]):'♥ '+min+' で入手'}</button>`;
      }).join('')}</div>
      ${buddy?'<button data-do="rest">島でひと休みしてもらう</button>':''}
      <small>交流・練習・報告でそれぞれ1日1回、ひとりずつハートが増えるよ。</small>
    </div>`;
  }
  function render(){
    const p=state.friends[id];
    visit.innerHTML=`<div class="palScene">${sprite(id,pose)}
      <div><small>${cast[id].role}</small><strong>${cast[id].name} <em>♥ ${p.hearts}</em></strong>
      <p>${line}</p></div></div>
      <div role="status">${notice}</div>${round?quizPanel():menu(p)}`;
  }
  visit.onclick=e=>{
    const button=e.target.closest('button[data-do]');
    if(!button||button.disabled) return;
    const n=Number(button.dataset.index);
    switch(button.dataset.do){
      case 'reply':
        line=scene[n+1];pose=n===1?1:2;scene=null;earn('chat');break;
      case 'again': greet();break;
      case 'practice': practice();break;
      case 'answer': check(n);break;
      case 'next': round.index++;ask();break;
      case 'report':
        if(!studyCount()) return;
        line=['がんばったね！ お祝いの手紙を届けにきたよ。','今日の分のお花をどうぞ！','モカがごほうびにボールを持ってきたよ。'][id];
        pose=2;scene=null;earn('report');break;
      case 'wear':
        save((p,data)=>{
          if(p.hearts<levels[n]) return 'もう少し仲良くなろう！';
          data.buddy=id;p.look=n;
          return cast[id].name+'と島で一緒に過ごせるよ！';
        });
        pose=n;line='島でもこのポーズで待ってるよ！';scene=null;break;
      case 'rest': save((p,data)=>{data.buddy=null;return 'またシールを選ぶと島に呼べるよ。'});break;
    }
    render();
    dialog.scrollTop=0;
    if(e.detail===0) visit.querySelector('button:enabled')?.focus({preventScroll:true});
  };
  backButton.onclick=()=>dialog.close();
  dialog.onclose=()=>{
    round=null;
    visit.replaceChildren();
    const island=document.getElementById('aloha');
    if(island) island.innerHTML=islandView();
  };
  return {view,open};
})();
