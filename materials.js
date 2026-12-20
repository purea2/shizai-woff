// 小田原と現場の共通操作。確定するまで在庫APIには書き込まない。
function mountStockTools(ctx){
 const cue=name=>ctx.cue?.(name)
 const beginCue=()=>ctx.beginCue?.()??(()=>{})
 const {field,$,esc,tidy}=ctx
 const style=document.createElement('style')
 style.textContent=`
 [hidden]{display:none!important}
 #quick,.stockDialog,.quickSet,.bin,.sizePlus,.qty{font-family:inherit}
 #quick{display:grid;grid-template-columns:1.16fr 1fr;gap:8px;margin:12px 12px 2px}
 #quick button,.stockDialog button,.quickSet button,.sizePlus,.bin{cursor:pointer;background:#fff;color:#153963;border:1px solid #c6d6eb;border-radius:10px;padding:9px;font:inherit;font-weight:700;min-height:42px;line-height:1.32}
 #quick button,.stockDialog button{display:flex;justify-content:center;align-items:center;gap:6px}
 #quick button{font-size:15px;min-height:46px}
 #quick svg,.stockDialog svg{width:21px;height:21px}
 #quick #talk,#listen{background:#dcf7ef;color:#005c50;border-color:#8ad4c5}
 #quick #camera{grid-column:1/-1;color:var(--blue)}
 #quick #new,.sizePlus,.stockDialog .primary,.stockDialog button[aria-pressed=true],.quickSet button[aria-pressed=true]{background:var(--blue);color:white;border-color:var(--blue)}
 #quick button:active,.stockDialog button:active,.sizePlus:active,.bin:active,.quickSet button:active{transform:scale(.97)}
 .tag h2{display:flex;align-items:center;gap:7px;padding:8px 10px;font-size:16px;overflow-wrap:anywhere}
 .tag h2 svg{width:26px;height:26px;flex:none}.tag .sizePlus{margin-left:auto;white-space:nowrap;font-size:13px;padding:5px 8px;min-height:37px}
 .tag .row{grid-template-columns:minmax(0,1fr) 42px 58px 42px 45px;gap:5px;padding:7px 8px}
 .tag .row .qty{cursor:pointer;background:#f1f6fc;color:#112841;border:0;padding:0;font-family:inherit;font-size:20px}
 .tag .row .qty.pend{background:var(--blue-soft)}
 .tag .row .bin{background:transparent;color:#ba3227;font-size:13px;border:none;padding:3px}
 .tag .ed{overflow-wrap:anywhere;min-width:0}.tag .row .b{width:100%}
 .tag .ed .who{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:11px}.tag .ed .pen{font-size:11px}
 header h1{display:flex;align-items:center;gap:9px}
 .stockDialog{margin:auto auto 0;box-sizing:border-box;background:white;border:0;border-radius:22px 22px 0 0;color:#162e49;width:min(100%,540px);max-width:100%;max-height:93vh;max-height:93dvh;overflow:auto;padding:16px 15px calc(18px + env(safe-area-inset-bottom));font-size:16px}
 .stockDialog::backdrop{background:#0b203a88}.stockDialog *{box-sizing:border-box}
 .stockDialog h3{font-size:19px;margin:0 auto 0 0}.stockDialog .top,.stockDialog .buttons,.stockDialog .lineup,.quickSet{display:flex;align-items:center;gap:8px;margin:5px 0 13px}
 .stockDialog .buttons button{flex:1}
 .stockDialog .wide,#result button,#samples button{width:100%;margin:9px 0}
 .stockDialog .close{border:none;min-width:40px;font-size:21px}
 .stockDialog .muted,.stockDialog .place,#voiceStatus,#scanStatus,#orderPlace{font-size:13px;color:#485c76;margin:6px 0 13px;overflow-wrap:anywhere}
 .stockDialog input:not([type=checkbox]){width:100%;border:1px solid #b6cae2;border-radius:10px;padding:11px;font-size:16px;background:white;color:#132b44;min-width:0}
 .quickSet{flex-wrap:wrap;display:flex;gap:6px;margin:8px 0 12px}
 .quickSet button{flex:auto;min-height:37px;font-size:14px;padding:6px 10px}
 .stockDialog .preview{padding:14px;background:#edf5ff;border-radius:11px;margin:12px 0;font-size:19px;font-weight:bold}
 .stockDialog .bad,.stockDialog .issue{color:#ac2419}.stockDialog button:disabled{opacity:.48;cursor:default}
 #listen{padding:15px 34px;border-radius:32px;margin:14px auto;background:#087965;color:white;min-width:138px}
 #listen.live{background:#b53526;animation:micPulse 1.2s infinite}
 @keyframes micPulse{50%{box-shadow:0 0 0 7px #ffe7e5}}
 #voiceStatus,.stockDialog .place{text-align:center}#samples button{font-size:14px;background:#f2f6fb;border:0;justify-content:flex-start}
 #result{margin:16px 0}#result p{font-size:14px}
 #form .quickSet{margin:5px 0 8px}
 #form .quickSet button{font-size:13px;min-height:34px;flex:1 0 18%;padding:4px}
 @media(max-width:360px){.tag .row{grid-template-columns:minmax(0,1fr) 36px 49px 36px 35px;gap:3px;padding-inline:5px}.tag .row .qty{font-size:17px}.tag h2{font-size:14px}.tag .sizePlus{font-size:12px}header h1{font-size:16px}#quick button{font-size:14px;padding:7px 4px}.stockDialog{padding-inline:11px}}
 `
 document.head.append(style)
 const mic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>'
 $('chips').insertAdjacentHTML('beforebegin',`<div id="quick" hidden><button id="new">＋ 新しい資材</button><button id="talk">${mic}音声入力</button>${field?'<button id="camera">注文書を撮影</button>':''}</div>`)
 const popup=(id,title,body)=>document.body.insertAdjacentHTML('beforeend',`<dialog id="${id}" class="stockDialog" aria-labelledby="${id}Title"><div class="top"><h3 id="${id}Title">${title}</h3><button class="close" type="button" aria-label="閉じる">×</button></div>${body}</dialog>`)
 popup('batch','まとめて増減',`<div class="place"></div><p id="current"></p><div class="buttons"><button id="out">− 持ち出し</button><button id="in">＋ 補充</button></div><label for="amount" id="unit"></label><input id="amount" inputmode="numeric" maxlength="4" placeholder="数量を入力"><div class="preview" id="after"></div><div class="issue" role="alert"></div><div class="buttons"><button class="cancel">キャンセル</button><button id="saveQty" class="primary">確定する</button></div>`)
 popup('voice','音声入力',`<div class="place"></div><button id="listen">話す</button><div id="voiceStatus" role="status" aria-live="polite"></div><input id="heard" maxlength="160" aria-label="聞き取り結果を修正" placeholder="例　エルボ25Aを5個持ち出し"><div id="result" aria-live="polite"></div><div id="samples"><span class="muted">例を押して試す</span><button>エルボ50Aを10個追加</button><button>エルボ25Aを5個持ち出し</button><button>削除の方法を教えて</button></div><p class="speechPrivacy">ブラウザの音声認識を使います。音声が端末の認識サービスに送られる場合があります。</p>`)
 const norm=s=>String(s??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,'')
 const spec=s=>norm(s).replace(/[＊*X]/g,'×').replace(/^0+(\d)/,'$1').replace(/^(\d+)$/,'$1A')
 const place=()=>ctx.place()+'　'+$('me').textContent
 const choices=(id,values,suffix='')=>{
   const input=$(id),panel=document.createElement('div')
   panel.className='quickSet';input.after(panel)
   values.forEach(v=>{
     const b=document.createElement('button');b.textContent=v+suffix;b.type='button';b.dataset.val=v
     b.onclick=()=>{if(input.value!==String(v))cue('select');input.value=v;input.dispatchEvent(new Event('input',{bubbles:true}))}
     panel.append(b)
   })
   input.addEventListener('input',()=>{for(const b of panel.children)b.setAttribute('aria-pressed',String(b.dataset.val===input.value))})
 }
 choices('amount',[1,5,10,30],'個')
 choices('fSpec',[15,20,25,32,40,50,65,80,100,125,150,200].map(s=>s+'A'))
 choices('fQty',[1,5,10,30],'個')
 const open=(id)=>{const d=$(id);d.querySelectorAll('.place').forEach(p=>p.textContent=place());d.showModal();d.scrollTop=0;cue('open')}
 const guard=fn=>{if(ctx.guard())fn()}
 const batch=$('batch'),amount=$('amount'),save=$('saveQty')
 let saving=false
 function adjust(x,sign=-1,n=''){
   const check=()=>{
     const raw=norm(amount.value),delta=sign*Number(raw),after=x.qty+delta
     $('out').setAttribute('aria-pressed',sign<0);$('in').setAttribute('aria-pressed',sign>0)
     $('unit').textContent=(sign<0?'持ち出す':'補充する')+'数量（個）'
     const error=!/^[1-9]\d*$/.test(raw)||Math.abs(delta)>50?'1〜50個で入力してください':after<0?'在庫が足りません':after>9999?'在庫の上限は9999個です':''
     save.disabled=!!error||saving
     $('after').textContent=error||x.spec+'　'+x.qty+' → '+after+' 個'
     $('after').classList.toggle('bad',!!error&&!!raw)
     return delta
   }
   $('batchTitle').textContent=tidy(x.name)+'　'+tidy(x.spec)
   $('current').textContent='現在の在庫　'+x.qty+' 個'
   batch.querySelector('.issue').textContent=''
   $('out').onclick=()=>{if(sign!==-1)cue('select');sign=-1;check()};$('in').onclick=()=>{if(sign!==1)cue('select');sign=1;check()}
   amount.value=n;amount.oninput=check;amount.dispatchEvent(new Event('input'))
   save.onclick=async()=>{
     const d=check();if(save.disabled||saving)return
     saving=true;batch.querySelectorAll('button,input').forEach(e=>e.disabled=true)
     const finishSound=beginCue()
     try{await ctx.adjust(x,d);batch.close();finishSound('saved')}
     catch(e){finishSound('error');batch.querySelector('.issue').textContent=ctx.errText(e)}
     finally{saving=false;batch.querySelectorAll('button,input').forEach(e=>e.disabled=false);check()}
   }
   open('batch')
 }
 function draft(x,size='',n='',name=''){
   ctx.openForm()
   $('formTitle').textContent=x?x.name+'　サイズ追加':'新しい資材を足す'
   if(x||name){
     $('fSheet').value=x?x.sheet:ctx.newType();$('fSheet').dispatchEvent(new Event('change'))
     if(!x)$('fSheetNew').value=name
     $('fName').value=x?x.name:name
   }
   $('fSpec').value=size;$('fQty').value=n||0
   for(const id of ['fSpec','fQty'])$(id).dispatchEvent(new Event('input'))
   if(x)setTimeout(()=>$('fSpec').focus(),80)
 }
 function remove(x){ctx.openForm(x);$('fDel').click();$('fDel').scrollIntoView({block:'nearest'})}
 $('main').addEventListener('click',e=>{
   const b=e.target.closest('[data-q],[data-sizefor],[data-bin]');if(!b)return
   const x=ctx.items().find(i=>i.id===(b.dataset.q||b.dataset.sizefor||b.dataset.bin))
   if(x)guard(()=>b.dataset.q?adjust(x):b.dataset.bin?remove(x):draft(x))
 })
 $('new').onclick=()=>guard(()=>draft())
 const valid=(body,editing)=>{
   const issue=ctx.items().some(x=>x.id!==editing?.id&&norm(x.sheet)===norm(body.sheet)&&norm(x.name)===norm(body.name)&&spec(x.spec)===spec(body.spec))
   if(issue)$('fErr').textContent='このサイズは登録済みです。一覧の数字を押して補充できます。'
   return !issue
 }
 let materialPaint=0;
function materialIcon(type,label){
  const [line,light,body,shadow,cap]=
    /黒|ブラック/.test(label)?['#101113','#636467','#242528','#0d0e10','#393a3c']:
    /赤|レッド/.test(label)?['#782621','#fa9489','#dc473d','#902322','#c4322a']:
    /白|ホワイト/.test(label)?['#54585d','#ffffff','#ffffff','#bec3c8','#e4e7e9']:
    ['#4d5156','#f4f5f5','#d5d7da','#9da2a8','#b6babe'];
  const paint='part-shade-'+(++materialPaint);
  const rims={elbow:'M2 4h3v8H2zM12 19h8v3h-8z',angle:'M2 5h3v8H2zM14 19l6-6 2 2-6 6Z',tee:'M2 4h3v8H2zM19 4h3v8h-3zM8 18h8v3H8z',socket:'M2 6h4v12H2zM18 6h4v12h-4z',reduce:'M2 4h4v16H2zM17 8h5v8h-5z',pipe:'M2 8h2v8H2zM20 8h2v8h-2z',valve:'M2 7l10 5-10 5Z',box:'M3 7l9-5 9 5-9 5Z'};
  return `<svg viewBox="0 0 24 24" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs><linearGradient id="${paint}" x1="0" y1="0" x2="${type==="elbow"||type==="angle"?"-30%":"0"}" y2="100%"><stop stop-color="${light}"/><stop offset=".5" stop-color="${body}"/><stop offset="1" stop-color="${shadow}"/></linearGradient></defs><path fill="url(#${paint})" d="${paths[type]}"/><path fill="${cap}" d="${rims[type]}"/><path fill="none" stroke="${line}" stroke-width="1.55" d="${paths[type]}"/></svg>`;
}


const paths={
house:"M2 21V8l10-5 10 5v13H2Zm4 0V11h12v10M6 14h12M6 17h12M10 8h4",
reset:"M3 4v6h6M3 10a9 9 0 1 1 2 8",
search:"M17 17l5 5M18 10.5A7.5 7.5 0 1 1 3 10.5a7.5 7.5 0 1 1 15 0",
box:"m3 7 9-5 9 5v10l-9 5-9-5ZM3 7l9 5 9-5M12 12v10M7.5 4.5l9 5",
clock:"M3 12a9 9 0 1 0 9-9 9 9 0 0 0-9 9M12 7v5l4 2",
sort:"M7 20V4L3 8m4-4 4 4m6-4v16l-4-4m4 4 4-4",
plus:"M12 4v16M4 12h16",minus:"M4 12h16",close:"M5 5l14 14M19 5 5 19",
more:"M12 5v.1m0 6.9v.1m0 6.9v.1",
elbow:"M2 4h5A13 13 0 0 1 20 17v5h-8v-5a5 5 0 0 0-5-5H2ZM5 4v8m7 7h8",
angle:"M2 5h6q5 0 8 4l6 6-6 6-6-6q-1-2-4-2H2ZM5 5v8m9 6 6-6",
tee:"M2 4h20v8h-6v9H8v-9H2ZM5 4v8m14-8v8M8 18h8",
socket:"M2 6h20v12H2ZM6 6v12M18 6v12",
reduce:"M2 4h5l9 4h6v8h-6l-9 4H2ZM6 4v16m11-12v8",valve:"M2 7l10 5 10-5v10l-10-5-10 5ZM12 12V4M7 4h10",pipe:"M2 8h20v8H2ZM4 8v8M20 8v8"
};

function heading(x){const p=/エルボ|えるぼ/.test(x.name+x.sheet)?(/45/.test(x.name)?'angle':'elbow'):/チーズ|ティー/.test(x.name+x.sheet)?'tee':/ソケット/.test(x.name+x.sheet)?'socket':/レジューサ|異径/.test(x.name+x.sheet)?'reduce':/バルブ|弁/.test(x.name+x.sheet)?'valve':/配管|直管|鋼管|パイプ/.test(x.name+x.sheet)?'pipe':'box';return materialIcon(p,x.name)+esc(x.name)+'<button type="button" class="sizePlus" data-sizefor="'+esc(x.id)+'">＋ サイズ追加</button>'}
 const v=$('voice'), heard=$('heard'),result=$('result'),listen=$('listen')
 let recognition=null,watchdog=0,priorSpeech='',listening=false
 function status(t){$('voiceStatus').textContent=t}
 function stopVoice(){
   clearTimeout(watchdog)
   const r=recognition;recognition=null;listening=false
   if(r){
     r.onresult=r.onstart=r.onaudiostart=r.onend=r.onerror=r.onnomatch=null
     try{r.abort()}catch{}
   }
   listen.disabled=false;listen.classList.remove('live')
   listen.innerHTML=mic+'もう一度話す'
   heard.disabled=false
 }
 function keyboard(reason,focus=false){
   stopVoice()
   if(!heard.value.trim()&&priorSpeech)heard.value=priorSpeech
   if(heard.value.trim())voiceChoices()
   status(reason+' 下の欄にキーボードのマイクか文字で入力できます。')
   if(focus)heard.focus()
 }
 function startVoice(){
   if(!v.open||recognition)return
   const Speech=window.SpeechRecognition||window.webkitSpeechRecognition
   priorSpeech=heard.value
   if(!Speech){keyboard('このブラウザでは自動で聞き取れません。',true);listen.hidden=true;return}
   listen.hidden=false
   let r,ending=false
   const current=()=>r===recognition&&v.open
   const after=(delay,fn)=>{clearTimeout(watchdog);watchdog=setTimeout(()=>{if(current())fn()},delay)}
   const done=()=>{
     if(!current())return
     if(!heard.value.trim()){keyboard('聞き取れませんでした。もう一度話せます。');return}
     stopVoice();status('品名・サイズ・個数を確認してください。');voiceChoices()
   }
   function finish(){
     if(!current()||ending)return
     ending=true;listen.disabled=true;listen.textContent='確認中…'
     listen.classList.remove('live')
     status('聞き取った内容を確認しています。')
     after(3500,done)
     try{r.stop()}catch{done()}
   }
   const live=()=>{
     if(!current()||ending||listening)return
     listening=true;status('聞き取り中です。話し終えたら「停止」を押します。')
     after(20000,finish)
   }
   try{
     r=recognition=new Speech()
     r.lang='ja-JP';r.interimResults=true;r.continuous=false
     r.onstart=live;r.onaudiostart=live
     r.onresult=e=>{
       if(!current()||!e.results?.length)return
       live()
       const parts=Array.from(e.results)
       const text=parts.map(p=>p[0]?.transcript||'').join('').trim()
       if(text)heard.value=text.slice(0,160)
       if(text&&parts.every(p=>p.isFinal!==false))done()
     }
     r.onerror=e=>{
       if(!current())return
       const reason={'not-allowed':'マイクの許可を確認してください。','service-not-allowed':'このブラウザでは音声認識が許可されていません。','audio-capture':'マイクが使えません。ほかのアプリで使用中か確認してください。','network':'音声認識に接続できません。通信を確認してください。','no-speech':'声が聞こえませんでした。もう一度話せます。','language-not-supported':'この端末では日本語の音声認識が使えません。'}
       if(ending&&heard.value.trim())done()
       else keyboard(reason[e.error]||'聞き取りが止まりました。もう一度話せます。')
     }
     r.onnomatch=r.onend=done
     heard.value='';heard.disabled=true;result.replaceChildren()
     listen.classList.add('live');listen.textContent='■ 停止'
     status('マイクを準備中です。許可を求められたら「許可」を押してください。')
     after(15000,()=>keyboard('マイクが起動しませんでした。許可設定を確認してください。'))
     listen.onclick=()=>{if(recognition){finish();cue('press')}else{cue('press');startVoice()}}
     r.start()
   }catch{keyboard('マイクを開始できませんでした。')}
 }
 function openVoice(){
   stopVoice();priorSpeech='';heard.value='';result.replaceChildren()
   open('voice')
   startVoice()
 }
 v.onclose=()=>{if(!v.open)stopVoice()}
 v.addEventListener('cancel',stopVoice)
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&recognition)keyboard('画面を離れたため聞き取りを止めました。')
 })
 window.addEventListener('pagehide',stopVoice)
 $('talk').onclick=()=>guard(openVoice)
 $('samples').onclick=e=>{const b=e.target.closest('button');if(b){stopVoice();status('入力例です。品名・サイズ・個数を確認してください。');heard.value=b.textContent;voiceChoices()}}
 heard.oninput=voiceChoices
 listen.onclick=()=>{cue('press');startVoice()}
 function canon(s){
  return norm(s).replace(/[、。!！?？,]/g,'').replace(/え[るー]ぼー?|エルボー|エルボウ/g,'エルボ')
    .replace(/そけっと/g,'ソケット').replace(/ちーず/g,'チーズ').replace(/エー|えー|エイ/g,'A')
    .replace(/([〇零一二三四五六七八九十百千]+)/g,word=>{
      let sum=0,n=0;for(const k of word){const u={千:1000,百:100,十:10}[k];if(u){sum+=(n||1)*u;n=0}else n=n*10+Math.max(0,'〇一二三四五六七八九'.indexOf(k))}return String(sum+n)
    }).replace(/(\d+)(?:円|Aー)/g,'$1A').replace(/(45)(?:度|ド)/g,'$1°');
}
function offer(label,fn,style='outline'){
  const b=document.createElement('button');b.type='button';b.className='wide '+style;
  b.textContent=label;b.onclick=()=>{stopVoice();v.close();fn()};result.append(b)
}
function tip(t){const p=document.createElement('p');p.textContent=t;result.append(p)}

 function voiceChoices(){
   const items=ctx.items().map(x=>({...x,size:spec(x.spec),cat:x.sheet,n:x.qty}))
   const desc=x=>ctx.label(x.sheet)+' ／ '+x.name+' '+x.spec
   result.replaceChildren();
  let s=canon(heard.value);if(!s)return;
  if(/方法|どうす|どうや|どこ|やり方|仕方|使い方|わから|分から|教え|できな|出来な|手順|消し方|足し方|入れ方|増やし方|減らし方|ヘルプ|戻し方|分かん|わかん/.test(s)){
    const text=heard.value.trim()
    offer('質問する',()=>openSupport(text),'primary');return;
  }
  const del=/削除|消し|消す|消せ|外し|外す|管理をやめ|登録解除/.test(s);
  const out=/持[ちっ]?出|持って[い行く]|出庫|減ら|使[っう]|マイナス|使用/.test(s);
  const add=/追加|入庫|補充|足す|足し|増や|登録|プラス|入れ|戻し|戻す/.test(s);
  if(/しない|ないで|しなく|やめて|キャンセル|取り消|以外|全部|全て|すべて|消さな|消さず/.test(s)||Number(del)+Number(out)+Number(add)>1){
    tip('1つずつ、品名と操作を指定してください。');return
  }
  const counts=[...s.matchAll(/(\d+)(?:個|こ|コ|本|つ|点|枚|台|ケ|ヶ)/g)];
  const sizes=[...s.matchAll(/(\d+)A(?:×(\d+)A)?/g)];
  if(sizes.length>1||counts.length>1){tip('1つずつ話してください。');return}
  let size=sizes[0]?.[0]||'',qty=counts[0]?.[1]||'';
  let words=s.replace(size,'').replace(counts[0]?.[0]||'','');
  const bare=words.match(/(?<!\d)(\d+)(?![\d°])/);
  if(!size&&bare){size=spec(bare[1]);words=words.replace(bare[0],'')}
  if(!qty&&size&&!del&&/\d+(?![\d°])/.test(words)){
    const number=words.match(/\d+(?![\d°])/)[0];qty=number;words=words.replace(number,'')
  }
  const name=words.replace(/新しく|新しい|新規|資材|サイズ|在庫|品名|規格|追加|補充|持ち出し|持ち出す|持ち出した|持ち出|持出|持っていく|持って行く|持ってく|出庫|削除|消して|消す|消したい|消し|外して|外す|登録|足して|足す|入庫|減らす|減らして|増やす|増やして|プラス|マイナス|探して|探す|検索|使った|使用|入れて|戻して|戻す|してください|したい|して|です|ください|お願い|する|した|たい|ださい|を|が|から|に|の|は|で/g,'');
  const plain=w=>canon(w).replace(/[()（）]/g,'');
  let matches=items.filter(x=>name&&(plain(x.name).includes(plain(name))||plain(x.cat)===plain(name)));
  if(!name&&size)matches=items.filter(x=>x.size===size);
  const exact=matches.filter(x=>plain(x.name)===plain(name));
  if(exact.length)matches=exact;
  if(!name&&!size){
    if(add)offer('＋ 新しい資材を足す',()=>draft());
    else if(del||out)tip('どの資材ですか？　例「エルボ 50A」');
    else tip('品名を入れてください');
    return;
  }

   if(out||del){
     if(del&&qty)return tip('数量を減らす場合は「持ち出し」と言ってください。削除は行全体が消えます。')
     if(size)matches=matches.filter(x=>x.size===size)
     if(!matches.length)return tip('該当する資材がありません。品名とサイズを確認してください。')
     tip(del?'削除する行を選ぶ':'持ち出す資材を選ぶ')
     for(const x of matches)offer(desc(x)+'　残り'+x.n+'個',()=>del?remove(x):adjust(x,-1,qty))
     return
   }
   if(add||qty){
     const groups=new Map(matches.map(x=>[JSON.stringify([x.sheet,x.name]),x]))
     for(const x of groups.values()){
       const group=matches.filter(z=>z.sheet===x.sheet&&z.name===x.name)
       const old=group.filter(z=>!size||z.size===size)
       for(const o of old)offer(desc(o)+'　補充 '+o.n+(qty?' → '+(o.n+Number(qty)):'')+'個',()=>adjust(o,1,qty),'primary')
       if(!size||!old.length)offer('＋ '+ctx.label(x.sheet)+' ／ '+x.name+'　'+size+' サイズ追加',()=>draft(x,size,qty))
     }
     if(name&&(!matches.length||/新規|新しく/.test(s)))offer('＋ '+name+' '+size+' を登録',()=>draft(null,size,qty,name),'primary')
     if(!result.children.length)tip('品名とサイズを教えてください。')
     return
   }
   for(const x of matches)if(!size||x.size===size)offer('在庫を見る　'+desc(x),()=>ctx.search(x))
   if(name)offer('＋ 新しく登録',()=>draft(null,size,qty,name))
 }

 // まずその場で答え、送信は内容の確認後だけ。
 style.textContent+=`
.sw{display:flex;align-items:center;gap:8px}
.sw .track{flex:none;position:relative;width:34px;height:20px;border-radius:10px;background:#ffffff55;transition:background-color .2s}
.sw .knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#fff;box-shadow:0 1px 2px #0003;transition:transform .25s var(--spring)}
.sw[aria-checked=true] .track{background:#1d5fa8}
.sw[aria-checked=true] .knob{transform:translateX(14px)}

 header .titleRow,header .metaRow{display:flex;gap:6px;align-items:center;justify-content:space-between}
 header .titleRow h1{display:flex;align-items:center;margin:0;gap:6px;flex:1;font-size:clamp(15px,4.4vw,18px);letter-spacing:.01em}
 header .titleRow h1 #sndOpen{margin-left:auto;width:38px;height:38px;flex-shrink:0}
 header .titleRow #infoOpen:not([hidden]){border:0;padding:0;color:#fff;background:none;display:grid;place-items:center;cursor:pointer;min-width:40px;min-height:40px}
 header .titleRow #infoOpen svg{width:37px;height:37px}
 header .metaRow .me{overflow-wrap:anywhere;font-size:13px}
 header .metaRow{min-height:0;margin:2px 0 0}
 header .tools input{min-width:0}
 #have:not([hidden]){min-height:38px;flex:none;border:1px solid #ffffff82;padding:4px 10px;font:inherit;font-weight:600;font-size:14px;border-radius:12px;cursor:pointer;color:#fff;background:transparent}
 #have[aria-checked=true]:not([hidden]){background:white;color:#175da7}
 header #infoOpen[hidden],header #have[hidden]{display:none!important}
 #infoMenu #homeGuide{margin:2px 0 10px}
 #infoMenu #supportOpen{margin:0 0 4px;min-height:48px}
 #infoMenu #homeDone{display:block;margin:8px auto 0;text-decoration:none}
 #infoMenu #homeDone[hidden]{display:none!important}
 #voice .speechPrivacy{font-size:12px;line-height:1.4;color:#51647c;margin:12px 0 0}

 #support .buttons button{font-size:15px;min-height:43px}
 #support textarea{width:100%;font:inherit;line-height:1.55;min-height:96px;color:#173450;border:1px solid #a7bdd2;border-radius:10px;padding:12px;resize:vertical}
 #suggestion,#reviewText{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;background:#edf5ff;padding:13px;border-radius:11px;margin:10px 0}
 #supportMessage{font-weight:700;color:#085d53}#support .issue{font-size:14px}
 #suggestion{font-size:15px}
 `
 popup('infoMenu','ご案内','<button id="supportOpen" class="wide" type="button">困った・改善を伝える</button>')
 $('infoOpen').onclick=()=>guard(()=>open('infoMenu'))
 popup('support','困った・改善を伝える',`
  <div class="place"></div>
  <div id="supportDraft">
   <div class="buttons"><button id="question" aria-pressed="true">使い方の質問</button><button id="suggest" aria-pressed="false">改善してほしい</button></div>
   <label for="questionBody" class="muted">困ったことを入力してください。キーボードのマイクも使えます。</label>
   <textarea id="questionBody" maxlength="600" placeholder="例　数を間違えた。元に戻すには？"></textarea>
   <div id="suggestion" hidden></div>
   <button class="wide" id="resolved" hidden>解決したので閉じる</button>
   <button class="wide primary" id="previewMessage" disabled>とわさんに送る内容を確認</button>
  </div>
  <div id="supportPreview" hidden>
    <p>自動通知の接続準備中です。送れない場合は、内容をコピーしてとわさんのLINE WORKS個人宛てに送ってください。</p>
    <button type="button" id="copyQuestion" class="wide">内容をコピー</button>
    <div id="reviewText"></div><div class="muted">現場のグループには送りません。パスワードや連絡先は書かないでください。</div>
    <div class="buttons"><button id="reviseMessage">書き直す</button><button class="primary" id="sendMessage">記録して送る</button></div>
  </div>
  <p id="supportMessage" role="status"></p><p class="issue" role="alert"></p>
  <button id="supportDone" class="wide primary" hidden>閉じる</button>`)
 const support=$('support'),question=$('questionBody')
 const answers=[
  [/ログイン|認証/,'ログイン中はそのまま在庫が開きます。初回や期限切れのときは本人確認が必要です。'],
  [/ホーム画面|ショートカット/,'右上のⓘにある「ホーム画面に追加」から追加できます。追加済みの場合は表示されません。'],
  [/間違|まちが|元に戻|取消|取り消|やり直|もどし/,'「最近の記録」で該当する増減の「戻す」を押し、内容を確認してもう一度押します。削除した行は新規登録してください。'],
  [/消した行|消した資材|消してしま|消えた|削除済/,'「最近の記録」で削除時の品名と残数を確認し、「新しい資材」から登録し直してください。'],
  [/注文|撮影|写真|一括|一気|読[みめ]取/ ,field?'「注文書を撮影」から写真を選びます。品名・サイズ・数量を確かめ、届いた行だけ選んで「入荷を確認」を押します。':'注文書の取り込みは現場版にあります。倉庫は在庫数を押して補充できます。'],
  [/マイク|音声|話す|聞き取/,'「音声入力」を押すと聞き取りが始まります。許可を求められたら許可して、品名・サイズ・個数・操作を話してください。反応しないときはキーボードのマイクを使えます。'],
  [/消す|削除|消したい|いらない/,'行ごと消す場合は右の「削除」を押し、残数を確認します。数だけ減らす場合は在庫の数字を押して「持ち出し」を選びます。'],
  [/サイズ|規格|口径/,'品名の右にある「サイズ追加」を押し、規格と数量を入力します。登録済みなら在庫数を押して補充します。'],
  [/現場.*(追加|切替|変え|切り替え|選ぶ|違う)/,'使いたい現場のLINEグループにある専用リンクから開いてください。新しい現場の登録は、とわさんに現場名をお知らせください。'],
  [/誰が|だれが|名前.*(登録|入力|変更|確認)|記録.*名前/,field?'現場の専用リンクから開くと、現場と名前は自動で入ります。変更した人は「最近の記録」で見られます。':'名前はLINE WORKSから自動で入ります。変更した人は「最近の記録」で見られます。'],
  [/ゼロ|0個|在庫なし|見つから|表示され/ ,'検索を消して「あるものだけ」をオフにすると、0個の資材も見られます。'],
  [/新規|登録|新しい|資材を足/,'在庫画面の「新しい資材」を押し、種類・品名・規格と初期数量を入力します。'],
  [/持ち出|減ら|足し|補充|まとめて|増や|数量|何個/,'在庫の数字を押し、「持ち出し」か「補充」を選んで数量を入力します。変更後の数を見てから確定します。'],
 ]
 let kind='質問',ticket='',savedText=''
 const alert=s=>support.querySelector('.issue').textContent=s
 function suggest(){
   const s=question.value.trim(),match=kind==='質問'&&s&&answers.find(a=>a[0].test(norm(s)))
   $('suggestion').textContent=match?.[1]||'下のボタンから、とわさんに相談する内容を確認できます。'
   $('suggestion').hidden=!s||kind!=='質問';$('resolved').hidden=!match
   $('previewMessage').disabled=!s
   $('question').setAttribute('aria-pressed',kind==='質問');$('suggest').setAttribute('aria-pressed',kind!=='質問')
   question.placeholder=kind==='質問'?'例　数を間違えた。元に戻すには？':'例　よく使う資材を上に固定したい'
 }
 const statusText=entry=>entry.status==='sent'?'記録済み・LINE WORKSに通知済み':entry.status==='check'?'記録済み・通知結果を確認中':'記録済み・通知待ち'
 function supportError(e){
   if(e.message==='unknown_action'||e.message==='support_setup')return alert('まだ送信されていません。「内容をコピー」を使ってください。')
   const errors={support_setup:'問い合わせ先を設定中です。まだ送れません。',support_input:'内容を確認してください。',support_busy:'少し待ってから、もう一度お試しください。'}
   alert(errors[e.message]||'通信を確認できませんでした。この画面で内容を変えずに再度送ると、同じ受付番号で確認できます。')
 }
 function draftMode(){ $('supportDraft').hidden=false;$('supportPreview').hidden=true;suggest();alert('') }
 $('question').onclick=()=>{if(kind!=='質問')cue('select');kind='質問';suggest()}
 $('suggest').onclick=()=>{if(kind!=='改善要望')cue('select');kind='改善要望';suggest()}
 question.oninput=suggest
 $('resolved').onclick=()=>support.close()
 $('supportDone').onclick=()=>support.close()
 $('supportOpen').onclick=()=>{$('infoMenu').close();openSupport('')}
 function openSupport(text){guard(()=>{
    kind='質問';ticket='';savedText='';question.value=text;$('supportMessage').textContent='';$('supportDone').hidden=true;draftMode();open('support')
 })}
 $('previewMessage').onclick=()=>{
   const text=question.value.trim();if(!text)return
   if(kind+'\n'+text!==savedText){ticket=crypto.randomUUID();savedText=kind+'\n'+text}
   $('supportDraft').hidden=true;$('supportPreview').hidden=false;cue('confirm')
   $('reviewText').textContent=ctx.place()+'　'+$('me').textContent.replace(/ さんとして記録します$/,'')+'\n'+savedText
 }
 $('reviseMessage').onclick=()=>{draftMode();cue('back')}
 $('copyQuestion').onclick=async()=>{
   const text=$('reviewText').textContent
   try{
     await navigator.clipboard.writeText(text)
     if(support.open&&text===$('reviewText').textContent){alert('コピーしました。LINE WORKSの個人トークに貼り付けてください。')}
   }catch{
     if(!support.open||text!==$('reviewText').textContent)return
     draftMode();question.focus();question.select();alert('選択した文章を長押ししてコピーしてください。')
   }
 }
 $('sendMessage').onclick=async()=>{
   if(!ticket||support.dataset.saving||$('supportPreview').hidden)return
   const finishSound=beginCue()
   support.dataset.saving='yes';alert('')
   const buttons=support.querySelectorAll('button');buttons.forEach(b=>b.disabled=true)
   try{
     const {entry}=await ctx.support({action:'feedback',ticket,kind,text:question.value.trim()})
     $('supportMessage').textContent=statusText(entry)+'　受付番号 '+entry.ticket.slice(0,8)
     $('supportPreview').hidden=true;$('supportDone').hidden=false;ticket='';savedText='';question.value='';$('reviewText').textContent=''
     finishSound('changed')
   }catch(e){finishSound('error');supportError(e)}
   finally{delete support.dataset.saving;buttons.forEach(b=>b.disabled=false)}
 }
 support.onclose=()=>{ticket='';savedText='';question.value='';$('reviewText').textContent='';$('supportMessage').textContent=''}
 if(field)window.mountReceipts({...ctx,norm,spec,place,guard})
 const home=window.mountHomeShortcut?.(ctx,popup)
 const sound=window.StockSnd?.mount(ctx,popup)
 const dialogs=[...document.querySelectorAll('dialog.stockDialog')]
 for(const d of dialogs){
   d.oncancel=e=>{if(saving||d.dataset.saving)e.preventDefault();else cue('back')}
   d.querySelectorAll('.close,.cancel').forEach(b=>b.onclick=()=>{if(!saving&&!d.dataset.saving){if(d===v)stopVoice();d.close();cue('back')}})
 }
 return {valid,heading,opened:()=>dialogs.some(d=>d.open),close:()=>{stopVoice();dialogs.forEach(d=>d.close())},
   access(ok,list){$('quick').hidden=!(ok&&list);$('infoOpen').hidden=!ok;$('have').hidden=!(ok&&list);home?.access(ok,list);sound?.(ok)}}
}
