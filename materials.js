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
 const mic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor" stroke-width="1"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>'
 $('chips').insertAdjacentHTML('beforebegin',`<div id="quick" hidden><button id="new">＋ 新しい資材</button><button id="talk">${mic}音声入力</button><button id="camera">注文書を撮影</button></div>`)
 const popup=(id,title,body)=>document.body.insertAdjacentHTML('beforeend',`<dialog id="${id}" class="stockDialog" aria-labelledby="${id}Title"><div class="top"><h3 id="${id}Title">${title}</h3><button class="close" type="button" aria-label="閉じる">×</button></div>${body}</dialog>`)
 popup('batch','まとめて増減',`<div class="place"></div><p id="current"></p><div class="buttons"><button id="out">− 持ち出し</button><button id="in">＋ 補充</button></div><label for="amount" id="unit"></label><input id="amount" inputmode="numeric" maxlength="4" placeholder="数量を入力"><div class="preview" id="after"></div><div class="issue" role="alert"></div><div class="buttons"><button class="cancel">キャンセル</button><button id="saveQty" class="primary">確定する</button></div>`)
 popup('voice','音声入力',"<div class=\"place\"></div>\n <div class=\"recovery\"><button id=\"deviceVoice\" type=\"button\" class=\"wide primary\" hidden>この端末のマイクで話す</button>\n <p id=\"voiceModel\" class=\"speechPrivacy\" hidden>初回のみ約55MBを取得します。音声はこの端末で処理し、次回からすぐに聞き取ります。</p></div>\n <div class=\"speechActions\">\n   <button type=\"button\" id=\"listen\">話す</button>\n   <button type=\"button\" id=\"speakByKey\">キーボードを使う</button>\n </div>\n <div id=\"voiceStatus\" role=\"status\"></div>\n <input id=\"heard\" type=\"text\" enterkeyhint=\"done\" lang=\"ja\" autocorrect=\"off\" autocomplete=\"off\" maxlength=\"160\" aria-label=\"聞き取り結果を修正\" placeholder=\"例　エルボ25Aを5個持ち出し\">\n <div id=\"result\" aria-live=\"polite\"></div>\n <button id=\"externalVoice\" type=\"button\" class=\"wide\" hidden>ブラウザで音声入力を開く ↗</button>\n <button id=\"resetVoice\" type=\"button\" class=\"wide\" hidden>標準の音声入力に戻す</button>\n <div id=\"otherWords\" hidden></div>\n <details id=\"samples\"><summary>話し方の例</summary>\n   <p>エルボ25Aを5個持ち出し<br>チーズ20Aを3個入荷<br>ソケット25Aは何個？</p>\n </details>\n <p class=\"speechPrivacy\">標準の音声入力では、端末やブラウザの音声認識サービスに声が送られる場合があります。聞き取りだけでは在庫は変わりません。</p>")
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
     const raw=String(amount.value).normalize('NFKC').trim(),delta=sign*Number(raw),after=x.qty+delta
     $('out').setAttribute('aria-pressed',sign<0);$('in').setAttribute('aria-pressed',sign>0)
     $('unit').textContent=(sign<0?'持ち出す':'補充する')+'数量（個）'
     const error=!/^[1-9]\d*$/.test(raw)||Math.abs(delta)>50?'1〜50個で入力してください':after<0?'在庫が足りません':after>9999?'在庫の上限は9999個です':''
     $('out').disabled=x.qty===0||saving;save.disabled=!!error||saving
     $('after').textContent=error||x.spec+'　'+x.qty+' → '+after+' 個'
     $('after').classList.toggle('bad',!!error&&!!raw)
     return delta
   }
   $('batchTitle').textContent=tidy(x.name)+'　'+tidy(x.spec)
   $('current').textContent=x.virtual?'未登録の定番品です。補充を確定すると登録されます。':'現在の在庫　'+x.qty+' 個'
   $('out').disabled=x.qty===0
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
     const known=x&&[...$('fSheet').options].some(o=>o.value===x.sheet);$('fSheet').value=known?x.sheet:ctx.newType();$('fSheet').dispatchEvent(new Event('change'))
     if(!known)$('fSheetNew').value=x?.sheet||name
     $('fName').value=x?x.name:name
   }
   $('fSpec').value=size;$('fQty').value=n||0
   for(const id of ['fSpec','fQty'])$(id).dispatchEvent(new Event('input'))
   if(x)setTimeout(()=>$('fSpec').focus(),80)
 }
 function remove(x){ctx.openForm(x);$('fDel').click();$('fDel').scrollIntoView({block:'nearest'})}
 $('main').addEventListener('click',e=>{
   const b=e.target.closest('[data-q],[data-sizefor],[data-bin]');if(!b)return
   const x=ctx.byId(b.dataset.q||b.dataset.sizefor||b.dataset.bin)
   if(x)guard(()=>b.dataset.q?adjust(x,x.qty? -1:1):b.dataset.bin?remove(x):draft(x))
 })
 $('new').onclick=()=>guard(()=>draft())
 const valid=(body,editing)=>{
   if([body.sheet,body.name,body.spec].some(s=>/^[=+@-]/.test(s.trim()))){$('fErr').textContent='種類・品名・規格の先頭の記号を確認してください。';return false}
   const issue=ctx.items().some(x=>x.id!==editing?.id&&norm(x.sheet)===norm(body.sheet)&&entry.nameKey(x.name)===entry.nameKey(body.name)&&entry.specKey(x.spec)===entry.specKey(body.spec))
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
 const v=$('voice'),heard=$('heard'),result=$('result'),listen=$('listen'),byKey=$('speakByKey'),other=$('otherWords'),external=$('externalVoice')
 const entry=window.StockEntry
 const sdk=()=>field&&!ctx.works?window.liff:window.woff
 const embedded=()=>{try{return !!sdk()?.isInClient?.()}catch{return false}}
 const Speech=()=>window.SpeechRecognition||window.webkitSpeechRecognition
 const siteForVoice=()=>field?ctx.homeSite():'warehouse'
 const voicePath='materials.voice.v1:'+location.pathname
 const destination=new URL(location.href)
 let requested=destination.searchParams.get('input')==='voice'
 let requestedSite=requested?(field?destination.searchParams.get('site'):'warehouse'):null
 try{
   if(requested&&requestedSite)sessionStorage.setItem(voicePath,JSON.stringify([requestedSite,Date.now()]))
   else{
     const [s,t]=JSON.parse(sessionStorage.getItem(voicePath)||'[]')
     if(s&&t<=Date.now()&&Date.now()-t<180000){requested=true;requestedSite=s}
   }
 }catch{}
 function resumeVoice(){
   if(!requested||!requestedSite||siteForVoice()!==requestedSite)return
   requested=false
   try{
     sessionStorage.removeItem(voicePath)
     const url=new URL(location.href)
     if(url.searchParams.get('input')==='voice'){url.searchParams.delete('input');history.replaceState(history.state,'',url)}
   }catch{}
   // 別ブラウザへの移動や再ログインを挟んだとき、利用者の操作なしで録音を始めない。
   setTimeout(()=>{if(!dialogs.some(d=>d.open)&&!$('quick').hidden&&siteForVoice()===requestedSite)guard(()=>openVoice(false))},60)
 }
 let recognition=null,watchdog=0,priorSpeech='',listening=false,speechVersion=0,redirecting=false
 const status=t=>$('voiceStatus').textContent=t
 function stopVoice(){
   speechVersion++;clearTimeout(watchdog);localMic?.cancel()
   const r=recognition;recognition=null;listening=false
   if(r){
     r.onresult=r.onstart=r.onaudiostart=r.onend=r.onerror=r.onnomatch=null
     try{r.abort()}catch{}
   }
   listen.disabled=false;listen.classList.remove('live')
   listen.innerHTML=mic+'もう一度話す'
   heard.readOnly=false;byKey.disabled=false
 }
 const showAlt=()=>external.hidden=!embedded()||typeof sdk()?.openWindow!=='function'
 function keyboard(reason,focus=false){
   stopVoice()
   const restore=!heard.value.trim()&&priorSpeech?priorSpeech:'';priorSpeech=''
   listen.hidden=!Speech()&&!localMic?.enabled();showSetup(true)
   byKey.textContent='キーボードを開く'
   showAlt()
   status(reason+' キーボードのマイクでも話せます。')
   if(focus){heard.focus();heard.setSelectionRange(heard.value.length,heard.value.length)}
   voiceChoices()
   if(restore&&!heard.value)alternatives([restore])
 }
 byKey.onclick=()=>{cue('press');keyboard('',true)}
 external.onclick=async()=>{
   if(redirecting||saving)return
   const base=field?new URL(ctx.works?'/works/':'/',location.origin):new URL('./',location.href)
   if(field)base.searchParams.set('site',ctx.homeSite())
   base.searchParams.set('input','voice')
   stopVoice();redirecting=true;external.disabled=true
   try{
     await sdk().openWindow({url:base.href,external:true})
     status('移動先で「話す」を押してください。初回はログインが必要な場合があります。')
   }catch{
     status('ブラウザを開けませんでした。入力欄を押してキーボードのマイクを使ってください。')
   }finally{redirecting=false;external.disabled=false}
 }
 function alternatives(texts){
   other.replaceChildren();other.hidden=true
   for(const text of [...new Set(texts)].slice(0,3)){
     if(!text||text===heard.value)continue
     if(!other.childElementCount){other.hidden=false;other.append('ほかの聞き取り候補')}
     const button=document.createElement('button');button.type='button';button.textContent=text
     button.onclick=()=>{heard.value=text;other.hidden=true;cue('select');voiceChoices()}
     other.append(button)
   }
 }
 const localMic=window.StockDeviceMic
 const setupMic=$('deviceVoice'),resetMic=$('resetVoice'),memo=$('voiceModel')
 function showSetup(value){
   const ready=localMic?.enabled()
   setupMic.hidden=!(value&&localMic?.capable()&&!ready)
   memo.hidden=setupMic.hidden
   resetMic.hidden=!ready||localMic?.active()
 }
 function startLocal(){
   if(!v.open||saving||!localMic?.capable())return
   stopVoice();priorSpeech=heard.value;alternatives([])
   const epoch=++speechVersion
   const ok=()=>v.open&&epoch===speechVersion
   setupMic.hidden=memo.hidden=resetMic.hidden=external.hidden=true
   listen.hidden=false;listen.classList.add('live');listen.textContent='■ 停止'
   byKey.textContent='キーボードを使う'
   listen.onclick=()=>{if(localMic.active()){localMic.finish();cue('press')}else startVoice()}
   result.replaceChildren();heard.readOnly=true;heard.value=''
   let busy=false,recording=false
   localMic.record({
     starting(){if(ok())status('マイクを準備中です。許可を求められたら「許可」を押してください。')},
     live(){recording=true;if(ok())status('端末で聞き取り中です。品名・サイズ・個数・操作を話してください。')},
     busy(message){if(ok()){busy=true;listen.disabled=true;listen.classList.remove('live');listen.textContent='確認中…';status(message)}},
     progress(mb){
       if(!ok())return
       status(mb?(busy?'録音済み。':recording?'聞き取り中。':'マイク準備中。')+'日本語の認識を準備中（'+mb+' MB）':busy?'文字にしています…':'この端末で聞き取り中です。')
     },
     failed(reason){if(ok())keyboard(reason,true)},
     done(text){
       if(!ok())return
       stopVoice();priorSpeech='';heard.value=text;showSetup(false)
       status('端末内で聞き取りました。タップして修正できます。');voiceChoices()
     }
   })
 }
 setupMic.onclick=()=>{cue('press');startLocal()}
 resetMic.onclick=()=>{localMic.reset();showSetup(false);cue('back');keyboard('端末内の認識を解除しました。',true)}
 function startVoice(){
   if(!v.open||recognition||saving||localMic?.active())return
   if(localMic?.enabled()){startLocal();return}
   showSetup(false)
   const Engine=Speech()
   priorSpeech=heard.value;alternatives([])
   if(!Engine){keyboard('標準の音声入力が使えません。',!localMic?.capable());return}
   listen.hidden=false;external.hidden=true
   byKey.textContent='キーボードを使う'
   let r,ending=false,alternates=[]
   const epoch=++speechVersion
   const current=()=>epoch===speechVersion&&r===recognition&&v.open
   const after=(delay,fn)=>{clearTimeout(watchdog);watchdog=setTimeout(()=>{if(current())fn()},delay)}
   const done=()=>{
     if(!current())return
     if(!heard.value.trim()){keyboard('声を聞き取れませんでした。「もう一度話す」でやり直せます。');return}
     stopVoice();priorSpeech='';status('聞き取り結果はタップして直せます。');voiceChoices();alternatives(alternates)
   }
   function finish(){
     if(!current()||ending)return
     ending=true;listen.disabled=true;listen.textContent='確認中…'
     listen.classList.remove('live');status('聞き取った内容を確認しています。')
     after(2400,done)
     try{r.stop()}catch{done()}
   }
   const live=()=>{
     if(!current()||ending||listening)return
     listening=true;status('聞き取り中です。品名、サイズ、個数、操作を話してください。')
     after(20000,finish)
   }
   try{
     r=recognition=new Engine()
     r.lang='ja-JP';r.interimResults=true;r.continuous=false;r.maxAlternatives=4
     r.onstart=live;r.onaudiostart=live
     r.onresult=e=>{
       if(!current()||!e.results?.length)return
       live()
       const parts=Array.from(e.results)
       const option=i=>parts.map(p=>(p[i]||p[0])?.transcript||'').join('').trim().slice(0,160)
       const text=option(0)
       if(text){heard.value=text;alternates=[1,2,3].map(option)}
       if(text&&parts.every(p=>p.isFinal!==false))done()
     }
     r.onerror=e=>{
       if(!current())return
       const reason={'not-allowed':'端末の設定でマイクの使用を許可してください。','service-not-allowed':'ここでは音声認識を使えません。','audio-capture':'ほかのアプリがマイクを使用していないか確認してください。','network':'音声認識に接続できませんでした。','no-speech':'声が聞こえませんでした。','language-not-supported':'日本語の認識に対応していません。'}
       if(ending&&heard.value.trim())done()
       else keyboard(reason[e.error]||'聞き取りが止まりました。')
     }
     r.onnomatch=r.onend=done
     heard.value='';heard.readOnly=true;result.replaceChildren()
     listen.classList.add('live');listen.textContent='■ 停止'
     status('マイクを準備中です。許可を求められたら「許可」を押してください。')
     after(11000,()=>keyboard('マイクが起動しませんでした。'))
     listen.onclick=()=>{if(recognition){finish();cue('press')}else{cue('press');startVoice()}}
     r.start()
   }catch{keyboard('マイクを開始できませんでした。',true)}
 }
 function openVoice(start=true){
   stopVoice();priorSpeech='';heard.value='';result.replaceChildren();alternatives([])
   listen.hidden=false;external.hidden=true;$('samples').open=false;byKey.textContent='キーボードを使う'
   listen.parentElement.before(setupMic.parentElement)
   open('voice');showSetup(false)
   if(start||!Speech()&&!localMic?.enabled())startVoice()
   else{listen.innerHTML=mic+'話す';status('「話す」を押して、品名・サイズ・個数・操作を話してください。')}
 }
 v.onclose=()=>{if(!v.open){stopVoice();heard.value='';priorSpeech='';result.replaceChildren();alternatives([])}}
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&(recognition||localMic?.active()))keyboard('画面を離れたため聞き取りを止めました。')
 })
 window.addEventListener('pagehide',stopVoice)
 $('talk').onclick=()=>guard(()=>openVoice())
 heard.oninput=()=>{if(!heard.value.trim())priorSpeech='';if(!recognition&&!localMic?.active()&&!saving){alternatives([]);voiceChoices()}}
 heard.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();heard.blur();voiceChoices()}}
 listen.onclick=()=>{cue('press');startVoice()}
 function offer(label,fn,style='outline'){
   const b=document.createElement('button');b.type='button';b.className='wide '+style
   b.textContent=label;b.onclick=()=>{if(!saving){stopVoice();v.close();fn()}};result.append(b)
 }
 function tip(t){if(t){const p=document.createElement('p');p.textContent=t;result.append(p)}}
 function confirmSpeech(x,d,edited=false){
   const button=document.createElement('button'),error=document.createElement('div')
   const delta=(d>0?'補充':'持ち出し')+' '+Math.abs(d)+'個'
   button.id='voiceOK';button.type='button'
   const title=document.createElement('strong'),change=document.createElement('span'),go=document.createElement('b')
   title.textContent=x.name+'　'+x.spec
   change.textContent=delta+'　'+x.qty+' → '+(x.qty+d)+'個'
   go.textContent='OK・確定する'
   error.className='issue';error.setAttribute('role','alert')
   button.append(title,change,go)
   const original=heard.value,expected=x.qty,site=siteForVoice()
   button.onclick=async()=>{
     if(saving||recognition||!v.open||button.disabled||!button.isConnected)return
     const current=ctx.byId(x.id)
     if(original!==heard.value||!current||current.qty!==expected||current.spec!==x.spec||current.name!==x.name||site!==siteForVoice()){
       voiceChoices();status('在庫が変わりました。もう一度確認してください。');return
     }
     saving=true;v.dataset.saving='1';error.textContent=''
     const controls=[...v.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
     controls.forEach(b=>b.disabled=true);go.textContent='記録中…'
     const finish=beginCue()
     try{await ctx.adjust(current,d);v.close();finish('saved')}
     catch(e){finish('error');error.textContent=ctx.errText(e)}
     finally{
       saving=false;delete v.dataset.saving
       controls.forEach(b=>b.disabled=false);go.textContent='OK・確定する'
     }
   }
   result.append(button,error)
   if(!edited){
     const edit=document.createElement('button')
     edit.type='button';edit.className='wide outline';edit.textContent='品名・サイズ・数を直す'
     edit.onclick=()=>{if(!saving&&v.open){cue('select');correctSpeech({qty:Math.abs(d),action:d>0?'in':'out'},x,true)}}
     result.append(edit)
   }
 }
 // 聞こえた項目は残す。推測した品名や曖昧な口径は、本人が選ぶまで採用しない。
 function correctSpeech(q,initial=null,force=false){
   const all=entry.catalog(ctx.items())
   const key=x=>JSON.stringify([x.sheet,x.name])
   const groups=new Map()
   for(const x of all){
     if(!groups.has(key(x)))groups.set(key(x),[])
     groups.get(key(x)).push(x)
   }
   const choices=[...groups.values()].map(g=>g[0])
   const family=x=>entry.nameKey(x).replace(/白$/,'')
   const likely=choices.filter(x=>q.name&&entry.equivalent(x.name,q.name))
   const near=choices.filter(x=>q.name&&family(x.name).length>=2&&family(q.name).includes(family(x.name)))
   const options=likely.length?likely:near.length?near:choices
   if(!choices.length||!force&&!likely.length&&!near.length&&!q.size)return false
   let source=initial?key(initial):likely.length===1?key(likely[0]):''
   let size=initial?.spec||(!q.unclearSize?q.size:'')||'',chosen=initial?.id||''
   let count=q.qty>0&&q.qty<=50?q.qty:0
   let dir=q.action==='in'?1:q.action==='out'?-1:0
   let view=force?'qty':''
   const button=(parent,label,fn,on)=>{
     const b=document.createElement('button')
     b.type='button';b.textContent=label
     if(typeof on==='boolean')b.setAttribute('aria-pressed',String(on))
     b.onclick=()=>{if(saving||!v.open||!b.isConnected)return;cue('select');fn()}
     parent.append(b)
     return b
   }
   function paint(){
     result.replaceChildren()
     let matches=groups.get(source)||[]
     matches.sort((a,b)=>entry.specKey(a.spec).localeCompare(entry.specKey(b.spec),'ja',{numeric:true}))
     const selected=matches.filter(x=>chosen?x.id===chosen:size&&entry.specKey(x.spec)===entry.specKey(size))
     const x=selected.length===1?selected[0]:null
     const heading=matches[0]?.name||'品名'
     const section=document.createElement('div');section.id='voiceEdit'
     result.append(section)
     const nav=document.createElement('div');nav.className='editFields';section.append(nav)
     const tab=view||(!source?'name':!x?'size':!count?'qty':!dir?'action':'')
     const field=(k,label)=>button(nav,label,()=>{view=k;paint()},tab===k)
     field('name',heading)
     field('size',x?x.spec||'規格なし':'サイズ')
     field('qty',count?count+'個':'個数')
     field('action',dir<0?'持ち出し':dir>0?'補充':'操作')
     const msg=t=>{const p=document.createElement('p');p.textContent=t;section.append(p)}
     const picks=document.createElement('div');picks.className='editChoices '+({name:'names',size:'sizes',qty:'amounts'}[tab]||'')
     const next=fn=>()=>{fn();view='';paint()}
     if(tab==='name'){
       msg('どの資材ですか？')
       const order=[...new Set([...options,...choices])]
       for(const i of order){
         const label=choices.some(a=>a!==i&&a.name===i.name)?ctx.label(i.sheet)+' ／ '+i.name:i.name
         button(picks,label,next(()=>{source=key(i);chosen=''}),source===key(i))
       }
     }else if(tab==='size'){
       if(!matches.length){view='name';return paint()}
       msg(q.unclearSize?'サイズが曖昧です。正しいサイズを選んでください。':'どのサイズですか？')
       if(!q.size&&count&&matches.some(x=>entry.specKey(x.spec)===count+'A')){
         button(picks,'「'+count+'個」は '+count+'A のこと',next(()=>{size=count+'A';chosen='';count=0}))
       }
       for(const i of matches){
         const b=button(picks,(i.spec||'規格なし')+' · '+i.qty+'個',next(()=>{size=i.spec;chosen=i.id}),x===i)
         b.setAttribute('aria-label',(i.spec||'規格なし')+'を選ぶ（残り'+i.qty+'個）')
       }
     }else if(tab==='qty'){
       msg('何個ですか？'+(x?'　残り '+x.qty+'個':''))
       for(const n of [1,2,3,4,5,10])button(picks,n+'個',next(()=>{count=n}),n===count)
       const input=document.createElement('input')
       input.type='text';input.inputMode='numeric';input.enterKeyHint='done'
       input.autocomplete='off';input.placeholder='1〜50';input.setAttribute('aria-label','別の個数を入力')
       picks.append(input)
       const set=button(picks,'この数で確認',next(()=>{count=Number(input.value.normalize('NFKC'))}))
       set.disabled=true
       input.oninput=()=>{set.disabled=!/^([1-9]|[1-4]\d|50)$/.test(input.value.normalize('NFKC'))}
       input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();set.click()}}
     }else if(tab==='action'){
       msg('持ち出しと補充のどちらですか？')
       button(picks,'持ち出し',next(()=>{dir=-1}),dir===-1)
       button(picks,'補充',next(()=>{dir=1}),dir===1)
     }else if(x){
       if(x.qty+dir*count<0)return msg('残り'+x.qty+'個です。上の個数かサイズを直してください。')
       if(x.qty+dir*count>9999)return msg('上限の9999個を超えます。個数を直してください。')
       if(x.virtual)msg('確定すると、この定番品を登録します。')
       heard.value=x.name+' '+x.spec+'を'+count+'個'+(dir<0?'持ち出し':'補充')
       status('選んだ内容に直しました。残りの数を確認してください。')
       alternatives([])
       confirmSpeech(x,dir*count,true)
     }
     if(picks.childElementCount)section.append(picks)
   }
   paint();return true
 }
 function voiceChoices(){
   result.replaceChildren()
   const text=heard.value.trim()
   const recovery=setupMic.parentElement
   if(text){if(recovery.previousElementSibling!==result)result.after(recovery)}
   else if(recovery.nextElementSibling!==listen.parentElement)listen.parentElement.before(recovery)
   if(!text||saving||recognition||localMic?.active())return
   const pool=ctx.items(),q=entry.understand(text,pool)
   const {action,rows,name,size,qty,exact,fixes}=q
   if(action==='support')return offer('質問する',()=>openSupport(text),'primary')
   if(action==='stop')return tip(q.message)
   if(action==='new')return offer('＋ 新しい資材を足す',()=>draft(),'primary')
   const desc=x=>(entry.equivalent(ctx.label(x.sheet),x.name)?'':ctx.label(x.sheet)+' ／ ')+x.name+' '+x.spec
   const summary=x=>desc(x)+'　現在 '+x.qty+'個'
   if(fixes.length)tip(fixes.join('、')+'として表示しました。')
   const sign=action==='in'?1:-1
   if(action==='remove'){
     if(!rows.length)return tip('該当する資材がありません。削除する品名とサイズを確認してください。')
     tip('削除する行を選んでください。')
     for(const x of rows)offer(summary(x),()=>remove(x))
     return
   }
   if(!q.query&&!q.newItem&&!(exact&&qty&&action!=='choose')){
     const sample=action==='in'&&!q.unclearSize&&name&&size&&qty&&qty<=50&&entry.catalog(pool).find(x=>x.virtual&&entry.equivalent(x.name,name)&&entry.specKey(x.spec)===entry.specKey(size))
     if(sample){
       tip('確定すると、この定番品を登録します。')
       return confirmSpeech(sample,qty)
     }
     if((action!=='find'||qty||fixes.length||q.unclearSize)&&!(action==='in'&&name&&!q.sameName.length&&!rows.length&&!q.unclearSize)&&correctSpeech(q))return
   }
   if(action==='find'){
     for(const x of rows)offer(desc(x)+'　残り '+x.qty+'個',()=>ctx.search(x))
     if(!rows.length){
       tip('登録済みの資材が見つかりません。聞き取り結果を確認してください。')
       if(name&&!fixes.length)offer('＋ '+name+' '+size+' を新しく登録',()=>draft(null,size,'',name))
     }
     return
   }
   if(!rows.length&&action!=='in'){
     tip('登録済みの資材が見つかりません。品名やサイズを直してください。')
     return
   }
   if(exact&&qty&&action!=='choose'){
     const x=rows[0],after=x.qty+sign*qty
     if(qty<=50&&after>=0&&after<=9999)return confirmSpeech(x,sign*qty)
     tip(after<0?x.name+' '+x.spec+' は残り'+x.qty+'個です。'+qty+'個の持ち出しはできません。':after>9999?'在庫が上限の9999個を超えます。':'1回に変更できるのは50個までです。')
     if(x.qty||sign>0)offer('数を直す',()=>adjust(x,sign,''))
     return
   }
   if(rows.length){
     tip(action==='choose'?'持ち出しと補充のどちらですか？':!size&&qty?qty+'個を'+(sign>0?'補充':'持ち出し')+'。どのサイズですか？':!qty?'資材を選び、個数を入れてください。':'資材を選んで数を確認してください。')
     for(const x of rows){
       const choice=dir=>{
         const delta=dir*(qty||0)
         const count=qty?'　'+qty+'個':''
         const after=qty?'　'+x.qty+' → '+(x.qty+delta)+'個':'　現在'+x.qty+'個'
         if(dir<0&&x.qty<Math.max(1,qty)){
           tip(x.name+' '+x.spec+'　残り'+x.qty+'個（不足）')
           if(x.qty)offer(desc(x)+'　持ち出す数を修正',()=>adjust(x,-1,''))
         }else offer(desc(x)+'　'+(dir<0?'持ち出し':'補充')+count+after,()=>adjust(x,dir,qty||''),exact?'primary':'outline')
       }
       if(action==='choose'){choice(-1);choice(1)}else choice(sign)
     }
   }
   if(action==='in'){
     const groups=new Map(q.sameName.map(x=>[JSON.stringify([x.sheet,x.name]),x]))
     for(const x of groups.values()){
       if(!size||!rows.some(z=>z.name===x.name&&z.sheet===x.sheet))offer('＋ '+ctx.label(x.sheet)+' ／ '+x.name+'　'+size+' サイズ追加',()=>draft(x,size,qty||''))
     }
     if(name&&(!rows.length&&!groups.size||q.newItem)){
       const sample=entry.catalog(pool).find(x=>x.virtual&&entry.equivalent(x.name,name)&&entry.specKey(x.spec)===entry.specKey(size))
       if(sample&&!q.unclearSize&&qty&&qty<=50)return confirmSpeech(sample,qty)
       offer('＋ '+name+' '+size+' を登録',()=>draft(null,size,qty||'',name),'primary')
     }
   }
 }
 // まずその場で答え、送信は内容の確認後だけ。
 style.textContent+=`

 header .titleRow,header .metaRow{display:flex;gap:6px;align-items:center;justify-content:space-between}
 header .titleRow h1{display:flex;align-items:center;margin:0;gap:6px;flex:1;font-size:clamp(15px,4.4vw,18px);letter-spacing:.01em}
 header .titleRow h1 #sndOpen{margin-left:auto;width:38px;height:38px;flex-shrink:0}
 header .titleRow #infoOpen:not([hidden]){border:0;padding:0;color:#fff;background:none;display:grid;place-items:center;cursor:pointer;min-width:40px;min-height:40px}
 header .titleRow #infoOpen svg{width:37px;height:37px}
 header .metaRow .me{overflow-wrap:anywhere;font-size:13px}
 header .metaRow{min-height:0;margin:2px 0 0}
 header .tools input{min-width:0}
 #have:not([hidden]){min-height:38px;flex:none;border:1px solid #ffffff82;padding:4px 10px;font:inherit;font-weight:600;font-size:14px;border-radius:12px;cursor:pointer;color:#fff;background:transparent}

 header .titleRow{gap:7px}
 header .titleRow h1{min-width:0;line-height:1.22;overflow-wrap:anywhere;flex-wrap:wrap;gap:0 .28em;font-size:clamp(15px,calc((100vw - 211px) / 10.8),18px)}
 header .titleRow h1>span{white-space:nowrap}
 header .titleRow #sndOpen:not([hidden]){margin:0;flex:none;width:40px;height:40px}
 header #have:not([hidden]){flex:none;display:flex;align-items:center;justify-content:center;gap:5px;min-height:40px;padding:5px 11px;border-radius:20px;border:1px solid #ffffffa8;font-size:15px;white-space:nowrap;font-weight:700}
 header #have[aria-pressed=true]:not([hidden]){background:#fff;color:#155494;border-color:#fff}
 #have .mark{box-sizing:border-box;border:1.5px solid currentColor;border-radius:4px;width:15px;height:15px;display:inline-grid;place-items:center;line-height:1}
 #have[aria-pressed=true] .mark{color:white;background:#185da8;border-color:#185da8}
 #have[aria-pressed=true] .mark:after{content:'';width:8px;height:4px;border-bottom:2px solid;border-left:2px solid;transform:translateY(-1px) rotate(-45deg)}
 #have:focus-visible,#sndOpen:focus-visible,#infoOpen:focus-visible{outline:3px solid #ffe69a;outline-offset:2px}
 #quick #talk{background:#006b5c;color:#fff;border-color:#006b5c;gap:7px}
 #quick #talk svg{width:23px;height:23px}
 #quick #camera{min-height:46px}
 #stockIntro{display:flex;gap:5px;align-items:center;margin:1px 13px 7px;color:#445f7c;font-size:13px;line-height:1.5}
 .tag .row .sampleSpec{color:#395a7b;font-weight:700;font-size:16px;overflow-wrap:anywhere}
 .tag .row .sampleTag{color:#546e87;font-size:12px;font-weight:600;justify-self:center}
 .tag .row .qty.z{color:#546f89}
 .tag .row .qty .n{font-variant-numeric:tabular-nums}
 .tag .row .qty:has(.n[data-wide]){font-size:17px}
 #voice .speechActions{display:flex;align-items:center;justify-content:center;gap:8px;margin:13px 0}
 #voice #listen,#voice #speakByKey{margin:0;min-width:0;min-height:48px;padding:10px 14px;border-radius:25px;font-size:15px;line-height:1.3}
 #voice #listen{flex:1.1}
 #voice #speakByKey{font-size:14px;flex:1}
 #voice #speakByKey:only-child,#voice #listen[hidden]+#speakByKey{font-size:16px;color:#fff;background:#076d5a;border-color:#076d5a}
 #voiceStatus{font-size:14px;line-height:1.55;text-align:left}
 #voice #heard:focus{outline:2px solid #2571bd;outline-offset:1px}
 #voice #result:empty{margin:0 0 10px}
 #voice #result p{margin:7px 0;color:#435c75;line-height:1.55}
 #voice #result button{overflow-wrap:anywhere;min-height:46px;line-height:1.5}
 #voice #voiceOK{background:#125ead;border:1px solid #125ead;color:white;border-radius:15px;padding:13px;display:grid;grid-template-columns:minmax(0,1fr);justify-items:start;gap:3px;text-align:left}
 #voice #voiceOK strong{font-size:19px;font-weight:750}
 #voice #voiceOK span{font-size:18px;font-weight:650;font-variant-numeric:tabular-nums}
 #voice #voiceOK b{font-size:16px;display:block;width:100%;margin-top:8px;text-align:center;background:#fff;color:#145ba6;border-radius:9px;padding:9px}
 #voice #result .issue:empty{display:none}
 #voice #otherWords{padding:10px 0;color:#536679;font-size:14px}
 #voice #otherWords button{width:100%;margin:5px 0 0}
 #samples summary{padding:12px 0;cursor:pointer;font-weight:650;color:#205c93;font-size:14px}
 #samples p{font-size:14px;line-height:1.7;margin:0}
 #voice #externalVoice{color:#135ba1}
 #confirm .cfl{max-height:40vh;max-height:40dvh;overflow:auto}
 .empty #seeAll{display:block;margin:14px auto 0;padding:12px 20px;font:inherit;font-weight:700;border:1px solid #b4cce5;color:#185ca4;background:white;border-radius:13px}
 @media(max-width:370px){
   header .titleRow{gap:4px}
   header .titleRow h1{font-size:15px}
   header #have:not([hidden]){padding:5px 8px;gap:4px;font-size:14px}
   header .titleRow #sndOpen:not([hidden]){width:38px;height:38px}
   header .titleRow #infoOpen:not([hidden]){min-width:38px}
   .tag .row .sampleSpec{font-size:14px}
   #voice #listen,#voice #speakByKey{padding:9px 6px;font-size:14px}
 }
 @media(prefers-reduced-motion:reduce){#listen.live{animation:none}.tag.enter{animation:none}}
 #voiceEdit{padding:10px 0 3px}
 #voiceEdit .editFields,#voiceEdit .editChoices{display:flex;align-items:stretch;flex-wrap:wrap;gap:6px}
 #voiceEdit .editFields{padding:7px;border-radius:14px;background:#e9f3ff}
 #voice #voiceEdit .editFields button,#voice #voiceEdit .editChoices button{width:auto;flex:1 1 auto;font-size:15px;line-height:1.3;white-space:nowrap;min-width:48px;max-width:100%;margin:0;padding:9px 10px;font-weight:650;overflow-wrap:anywhere;color:#164773;border:1px solid #b6d1eb;background:#fff;border-radius:10px}
 #voice #voiceEdit .editFields button:first-child{flex-basis:100%;white-space:normal}
 #voice #voiceEdit .editChoices button{white-space:normal}
 #voice #voiceEdit .editChoices{padding:0 1px 4px}
 #voice #voiceEdit .editChoices.names{max-height:32vh;max-height:32dvh;overflow:auto}
 #voice #voiceEdit .editChoices.sizes button{flex:1 1 30%;padding:7px 3px;font-size:14px}
 #voice #voiceEdit .editChoices.amounts button:not(:last-child){flex:1 1 26%}
 #voice #voiceEdit .editChoices.amounts input{flex:1 1 26%}
 #voice .place{line-break:strict;text-wrap:balance}
 #voice .top{margin:0 0 6px}
 #voice .speechPrivacy{font-size:13px}
 #voice .speechActions{margin:8px 0}
 #voice #result{margin:7px 0}
 #voice .recovery{margin:6px 0}
 #voice .recovery:has(button[hidden]){display:none}
 #voice #voiceOK{margin-top:6px}
 #voice #voiceStatus{margin:6px 0 10px}
 #voice #voiceStatus:empty{display:none}
 #voice .top .close{width:44px;height:44px}
 #voice #voiceEdit .editFields button{font-size:14px}
 #voice #voiceEdit .editChoices button{font-size:15px}
 #voice #voiceEdit .editChoices input{flex:1 1 42%;min-width:84px;width:0;min-height:46px;padding:8px;margin:0}
 #voice #voiceEdit .editFields button[aria-pressed="true"],#voice #voiceEdit .editChoices button[aria-pressed="true"]{background:#165b9d;color:white;border-color:#165b9d}
 #voice #voiceEdit .editChoices button:disabled{opacity:.45}
 #voice #voiceEdit button:focus-visible{outline:3px solid #efaa21;outline-offset:-3px}
 #voice #voiceEdit p{margin:12px 1px 8px;font-size:15px;color:#184571;font-weight:650}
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
  [/注文|撮影|写真|一括|一気|読[みめ]取/ ,'「注文書を撮影」から撮影するか写真を選び、品名・サイズ・数量を確認します。届いた分だけ選び、「入荷を確認」から「一括で反映」を押します。'],
  [/マイク|音声|話す|聞き取/,'「音声入力」を押すと聞き取りが始まります。許可を求められたら許可して、品名・サイズ・個数・操作を話してください。残りを見て「OK・確定する」を押します。反応しない場合は「この端末のマイクで話す」が出ていたら押してください。キーボードのマイクでも入力できます。'],
  [/消す|削除|消したい|いらない/,'行ごと消す場合は右の「削除」を押し、残数を確認します。数だけ減らす場合は在庫の数字を押して「持ち出し」を選びます。'],
  [/サイズ|規格|口径/,'品名の右にある「サイズ追加」を押し、規格と数量を入力します。登録済みなら在庫数を押して補充します。'],
  [/現場.*(追加|切替|変え|切り替え|選ぶ|違う)/,'使いたい現場のLINEグループにある専用リンクから開いてください。新しい現場の登録は、とわさんに現場名をお知らせください。'],
  [/誰が|だれが|名前.*(登録|入力|変更|確認)|記録.*名前/,field?'現場の専用リンクから開くと、現場と名前は自動で入ります。変更した人は「最近の記録」で見られます。':'名前はLINE WORKSから自動で入ります。変更した人は「最近の記録」で見られます。'],
  [/ゼロ|0個|在庫なし|見つから|表示され/ ,'右上の「全部」で0個の資材と未登録の定番品も表示できます。もう一度押すと在庫ありだけに戻ります。'],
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
 window.mountReceipts({...ctx,norm,spec,place,guard})
 const home=window.mountHomeShortcut?.(ctx,popup)
 const sound=window.StockSnd?.mount(ctx,popup)
 if($('sndOpen'))$('infoOpen').before($('sndOpen'))
 const dialogs=[...document.querySelectorAll('dialog.stockDialog')]
 for(const d of dialogs){
   d.oncancel=e=>{if(saving||d.dataset.saving)e.preventDefault();else cue('back')}
   d.querySelectorAll('.close,.cancel').forEach(b=>b.onclick=()=>{if(!saving&&!d.dataset.saving){if(d===v)stopVoice();d.close();cue('back')}})
 }
 return {valid,heading,opened:()=>dialogs.some(d=>d.open),close:()=>{stopVoice();dialogs.forEach(d=>d.close())},
   access(ok,list){$('quick').hidden=!(ok&&list);$('infoOpen').hidden=!ok;$('have').hidden=!(ok&&list);home?.access(ok,list);sound?.(ok);if(ok&&list)resumeVoice()}}
}
