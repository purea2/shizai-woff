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
 $('chips').insertAdjacentHTML('beforebegin',`<div id="quick" hidden><button id="new">＋ 新しい資材</button><button id="talk">${mic}音声入力</button><button id="camera">注文書を撮影</button><button id="parts" type="button">資材を撮影</button></div>`)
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
 // タブは保存された資材の種類から作る。未登録の定番にも直接追加できる。
 const tabBar=document.createElement('div')
 tabBar.id='tabBar'
 const rail=$('chips')
 rail.before(tabBar)
 tabBar.append(rail)
 tabBar.insertAdjacentHTML('beforeend','<button id="sortBtn" type="button" aria-haspopup="dialog"><svg aria-hidden="true" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 17V3L1 7M5 3l4 4m6-4v14l-4-4m4 4 4-4"/></svg>タブ整理</button>')
 const tabKey=s=>norm(ctx.label(s))
 function tabDraft(sheet){
   if(ctx.view()!=='list'||$('quick').hidden)return
   guard(()=>{
     const create=!sheet
     if(!create&&sheet!==ctx.sheet())return
     draft()
     const select=$('fSheet')
     $('form').dataset.tabAction=create?'tab':'item'
     select.value=create?ctx.newType():sheet
     select.dispatchEvent(new Event('change'))
     $('formTitle').textContent=create?'新しいタブを追加':'「'+ctx.label(sheet)+'」に項目追加'
     $('fSheetNew').placeholder='例：銅管継手'
     $('fSheetNew').setAttribute('aria-label','新しいタブ名')
     $('fNote').textContent=create?'最初の資材と一緒にタブを作ります。今ある数は0個でも大丈夫です。':'このタブに資材を追加します。今ある数は0個でも大丈夫です。'
     $('fOk').textContent=create?'タブを作成':'追加する'
     $(create?'fSheetNew':'fName').focus()
   })
 }
 function drawTabs(sheets){
   const key=ctx.sheet(),old=rail.querySelector('[aria-pressed="true"]')?.dataset.s
   const keep=rail.scrollLeft, focused=rail.contains(document.activeElement)
   const add='<button type="button" class="tabAction" id="tabAdd">＋ タブ追加</button>'
   const chip=s=>'<button class="chip" type="button" data-s="'+esc(s)+'" aria-pressed="'+(key===s)+'">'+esc(s?ctx.label(s):'全種類')+'</button>'
   rail.innerHTML=chip('')+(key?'':add)+sheets.map(s=>chip(s)+(s===key?'<button type="button" class="tabAction" id="itemAdd" aria-label="'+esc(ctx.label(s))+'に項目追加">＋ 項目追加</button>':'')).join('')+(key?add:'')
   $('tabAdd').onclick=()=>tabDraft('')
   if(key)$('itemAdd').onclick=()=>tabDraft(key)
   const active=rail.querySelector('[aria-pressed="true"]')
   if(focused)active.focus({preventScroll:true})
   rail.scrollLeft=keep
   const reveal=()=>{
     if(!rail.contains(active))return
     if(!key){if(key!==old)rail.scrollLeft=0;return}
     const right=$('itemAdd').getBoundingClientRect().right-rail.getBoundingClientRect().left
     if(right>rail.clientWidth||active.offsetLeft<rail.scrollLeft)rail.scrollLeft=Math.max(0,active.offsetLeft-2)
   }
   if($('quick').hidden)requestAnimationFrame(reveal)
   else if(key!==old||key&&active.offsetLeft<keep)reveal()
 }
 function tabValidation(body,editing){
   if(editing)return ''
   const mode=$('form').dataset.tabAction
   if(mode==='item'&&body.sheet!==ctx.sheet())return 'タブを選び直してください。'
   if(mode==='tab'){
     const raw=tidy($('fSheetNew').value)
     if(!raw)return 'タブ名を入力してください。'
     if(!tabKey(raw)||tabKey(raw)==='全種類'||norm(raw)==='__NEW__')return '別のタブ名を入力してください。'
     if(ctx.items().some(x=>tabKey(x.sheet)===tabKey(raw)))return '同じタブがあります。既存のタブから項目を追加してください。'
   }
   if(!field&&(body.sheet.length>40||body.name.length>60||body.spec.length>60))return 'タブ名は40文字、品名と規格は60文字までです。'
   if(field&&[body.sheet,body.name,body.spec].some(x=>x.length>100))return '各項目は100文字までです。'
   return ''
 }
 style.textContent+=`
 #tabBar{display:flex;align-items:center;gap:6px;margin:8px 12px 3px}
 #quick[hidden]+#tabBar,body.choosing #tabBar,#tabBar:has(#chips:empty){display:none}
 #tabBar #chips{position:relative;flex:1;padding:2px 0;gap:5px;align-items:center;overscroll-behavior-inline:contain}
 #tabBar .chip,.tabAction,#sortBtn,#anotherTab,.tabModes button,.srow button{cursor:pointer;min-height:42px;touch-action:manipulation;font:inherit;font-size:14px}
 #tabBar .chip{max-width:95%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;padding:7px 12px}
 #tabBar .chip[data-s]:not([data-s=""])[aria-pressed=true]{max-width:calc(100% - 104px);border-radius:14px 0 0 14px;font-weight:700}
 .tabAction,#sortBtn,#anotherTab,.tabModes button,.srow button{flex:none;border:1px solid #bdd4e9;background:#fff;color:#125399;border-radius:10px;font-weight:700;padding:5px 10px}
 #itemAdd{margin-left:-5px;border-color:var(--blue);border-radius:0 14px 14px 0;background:#e9f3ff;color:#104f8e}
 #tabAdd{border-style:dashed;border-color:#80a8ce;background:#f4f9ff}
 #sortBtn{display:flex;align-items:center;gap:4px;background:transparent;border-color:transparent;padding:4px;box-shadow:-5px 0 7px -6px #5a7fa9;border-radius:0}
 #tabBar button:active,.srow button:active{background:#daecfd;color:#0e447a}
 #form[data-tab-action] #fSheet,#form[data-tab-action] label[for=fSheet]{display:none}
 #form .tabName{display:none}
 #form[data-tab-action=tab] .tabName{display:block}
 #formTitle{overflow-wrap:anywhere}
 .tabHead{display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:12px}
 .tabHead h3{margin:0}
 .tabModes{display:flex;border-radius:12px;padding:4px;background:#ebf1f8;gap:4px}
 .tabModes button{flex:1;border:none;background:transparent}
 .tabModes button[aria-pressed=true]{background:var(--blue);color:white}
 #sortPanel{overscroll-behavior:contain}
 #sortPanel .note{font-size:14px;line-height:1.55;margin:10px 0;overflow-wrap:anywhere}
 #sortPanel button:disabled{opacity:.4;cursor:default}
 #sortPanel .srow{gap:6px;height:55px;padding-right:5px;touch-action:pan-y;cursor:default}
 #sortPanel .srow .grip{display:grid;place-items:center;font-size:24px;width:40px;height:52px;padding:0;touch-action:none;cursor:grab}
 #sortPanel .srow .n{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:bold;font-size:15px}
 #sortPanel .srow button{min-width:42px;padding:0;line-height:1;font-size:21px}
 #sortPanel .srow .no{width:auto}
 #sortPanel .acts{position:sticky;bottom:0;background:white;padding:10px 0 3px;margin:0;z-index:4}
 #sortPanel .acts button{padding-inline:5px;font-size:15px}
 #sortPanel .acts #sOk{flex:1.6}
 #sortList{margin:10px 0}
 #mergeBox label,.mergeCaption{font-size:15px;font-weight:700;color:#143b61;margin:14px 0 6px}
 #tabSources label{display:flex;align-items:center;gap:10px;font-size:15px;border:1px solid #cfdfec;padding:12px 10px;border-radius:12px;margin:7px 0;cursor:pointer}
 #tabSources input{width:22px;height:22px;flex:none;accent-color:var(--blue);margin:0;padding:0}
 #tabSources label:has(:checked){background:#eaf5ff;border-color:var(--blue)}
 #tabSources span{flex:1;overflow-wrap:anywhere}
 #tabSources small{flex:none;color:#466281}
 #tabSummary:empty,#sErr:empty{display:none}
 .mergePath{background:#edf5ff;color:#1a568e;line-height:1.65;border-radius:14px;text-align:center;padding:14px 8px;overflow-wrap:anywhere}
 .mergePath strong{font-size:20px}
 .changeName{padding:8px 0;font-size:14px;border-bottom:1px solid var(--line);overflow-wrap:anywhere}
 #mergeReview summary{padding:14px 0;color:var(--blue);font-weight:700;cursor:pointer}
 @media(max-width:359px){#sortBtn svg{display:none}#sortPanel .srow{gap:4px;padding-left:5px}#tabBar{margin-inline:9px}}
`
 const valid=(body,editing)=>{
   const issueTab=tabValidation(body,editing);if(issueTab){$('fErr').textContent=issueTab;return false}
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

function itemIcon(x){const p=/エルボ|えるぼ/.test(x.name+x.sheet)?(/45/.test(x.name)?'angle':'elbow'):/チーズ|ティー/.test(x.name+x.sheet)?'tee':/ソケット/.test(x.name+x.sheet)?'socket':/レジューサ|異径/.test(x.name+x.sheet)?'reduce':/バルブ|弁/.test(x.name+x.sheet)?'valve':/配管|直管|鋼管|パイプ/.test(x.name+x.sheet)?'pipe':'box';return materialIcon(p,x.name)}
function heading(x){return itemIcon(x)+esc(x.name)+'<button type="button" class="sizePlus" data-sizefor="'+esc(x.id)+'">＋ サイズ追加</button>'}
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
   if(/許可|拒否/.test(reason))assist.open=true
   reviewLayout(false)
   const restore=!heard.value.trim()&&priorSpeech?priorSpeech:'';priorSpeech=''
   listen.hidden=(!Speech()&&!localMic?.enabled())||permission?.state==='denied';showSetup(true)
   byKey.textContent='キーボードを開く'
   showAlt()
   status(reason+' キーボードのマイクでも話せます。')
   if(focus){heard.focus();heard.setSelectionRange(heard.value.length,heard.value.length)}
   voiceChoices()
   if(restore&&!heard.value)alternatives([restore])
 }
 byKey.onclick=()=>{cue('press');if(v.classList.contains('hasReview')){v.classList.add('typingVoice');heard.after(result);heard.focus();heard.setSelectionRange(heard.value.length,heard.value.length);status('元の文を修正できます。入力すると、選んだ内容を置き換えます。');return}keyboard('',true)}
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
 // 許可はブラウザに任せる。保存するのは入力方法だけで、録音や許可の代用には使わない。
 const prefKey='stock.speech.keyboard.v1'
 let preferKeys=false,permission=null
 try{preferKeys=localStorage.getItem(prefKey)==='1'}catch{}
 const assist=document.createElement('details')
 assist.id='micHelp'
 assist.innerHTML='<summary>毎回マイクの許可が出るとき</summary><p></p><label><input type="checkbox">次回からキーボードで入力する</label><small>キーボードのマイクでも話せます。チェックを外すと元に戻ります。</small>'
 const pickKeys=assist.querySelector('input')
 external.after(assist)
 assist.ontoggle=()=>{if(v.open&&!v.classList.contains('partPhoto')&&!v.classList.contains('hasReview')){
   if(assist.open)showAlt()
   else if(recognition||localMic?.active())external.hidden=true
 }}
 function rememberKeys(on){
   preferKeys=pickKeys.checked=on
   try{if(on)localStorage.setItem(prefKey,'1');else localStorage.removeItem(prefKey)}
   catch{assist.querySelector('small').textContent='この画面を閉じるまで有効です。'}
 }
 pickKeys.checked=preferKeys
 pickKeys.onchange=()=>{
   rememberKeys(pickKeys.checked)
   if(preferKeys)keyboard('次回もキーボードを開きます。',true)
   else status('次回はマイクを使う設定に戻しました。')
 }
 function explainMic(){
   const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
   const tip=ios?'Safariでこのページを開き、ページメニュー → Webサイトの設定 → マイク → 許可。':'Chromeでは「サイトへのアクセス時は許可」を選びます。'
   const outside=embedded()&&typeof sdk()?.openWindow==='function'
   const app=field&&!ctx.works?'LINE':'LINE WORKS'
   assist.querySelector('p').textContent=(outside?app+'内で許可が残らない場合は、ブラウザを開いてください。':'')+tip+' 保存できない場合は、下の方法も使えます。'
 }
 // マイクを起動せず、ブラウザが現在の状態を提供する場合だけ参照。
 async function checkMic(){
   try{const current=await navigator.permissions?.query({name:'microphone'});if(current)permission=current}catch{}
 }
 checkMic()
 window.addEventListener('pageshow',checkMic)
 const micStatus=()=>permission?.state==='granted'?'マイクを準備中です。':'マイクを準備中です。許可を求められたら「許可」を押してください。'
 const localMic=window.StockDeviceMic
 const setupMic=$('deviceVoice'),resetMic=$('resetVoice'),memo=$('voiceModel')
 function showSetup(value){
   const ready=localMic?.enabled()
   setupMic.hidden=!(value&&localMic?.capable()&&!ready)||permission?.state==='denied'||preferKeys
   memo.hidden=setupMic.hidden
   resetMic.hidden=!ready||localMic?.active()
 }
 function startLocal(){
   if(!v.open||v.classList.contains('partPhoto')||saving||!localMic?.capable())return
   if(permission?.state==='denied'){assist.open=true;keyboard('マイクが拒否されています。サイトの設定を確認してください。',true);return}
   stopVoice();reviewLayout(false);priorSpeech=heard.value;alternatives([])
   const epoch=++speechVersion
   const ok=()=>v.open&&epoch===speechVersion
   setupMic.hidden=memo.hidden=resetMic.hidden=external.hidden=true
   listen.hidden=false;listen.classList.add('live');listen.textContent='■ 停止'
   byKey.textContent='キーボードを使う'
   listen.onclick=()=>{if(localMic.active()){localMic.finish();cue('press')}else startVoice()}
   result.replaceChildren();heard.readOnly=true;heard.value=''
   let busy=false,recording=false
   localMic.record({
     starting(){if(ok())status(micStatus())},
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
   if(!v.open||v.classList.contains('partPhoto')||recognition||saving||localMic?.active())return
   if(permission?.state==='denied'){assist.open=true;keyboard('マイクが拒否されています。サイトの設定を確認してください。',true);return}
   reviewLayout(false)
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
     status(micStatus())
     after(11000,()=>keyboard('マイクが起動しませんでした。'))
     listen.onclick=()=>{if(recognition){finish();cue('press')}else{cue('press');startVoice()}}
     r.start()
   }catch{keyboard('マイクを開始できませんでした。',true)}
 }
 function openVoice(start=true){
   clearPartPhoto();explainMic();assist.open=preferKeys
   stopVoice();priorSpeech='';heard.value='';result.replaceChildren();alternatives([])
   listen.hidden=false;external.hidden=true;$('samples').open=false;byKey.textContent='キーボードを使う'
   listen.parentElement.before(setupMic.parentElement)
   reviewLayout(false);open('voice');showSetup(false)
   if(start&&preferKeys)keyboard('キーボードで入力できます。',true)
   else if(start||!Speech()&&!localMic?.enabled())startVoice()
   else{listen.innerHTML=mic+'話す';status('「話す」を押して、品名・サイズ・個数・操作を話してください。')}
 }
 v.onclose=()=>{if(!v.open){stopVoice();heard.value='';priorSpeech='';result.replaceChildren();alternatives([])}}
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&(recognition||localMic?.active()))keyboard('画面を離れたため聞き取りを止めました。')
 })
 window.addEventListener('pagehide',stopVoice)
 $('talk').onclick=()=>guard(()=>openVoice())
 heard.oninput=()=>{if(!heard.value.trim())priorSpeech='';if(!recognition&&!localMic?.active()&&!saving){alternatives([]);voiceChoices()}}
 heard.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing&&!saving){e.preventDefault();heard.blur();if(v.classList.contains('hasReview'))reviewLayout(true);else voiceChoices()}}
 listen.onclick=()=>{cue('press');startVoice()}
 function offer(label,fn,style='outline'){
   const b=document.createElement('button');b.type='button';b.className='wide '+style
   b.textContent=label;b.onclick=()=>{if(v.open&&!b.hidden&&b.isConnected&&!saving&&!recognition&&!localMic?.active()){stopVoice();v.close();fn()}};result.append(b)
 }
 function tip(t){if(t){const p=document.createElement('p');p.textContent=t;result.append(p)}}
 // 聞き取り結果は編集用。更新を送る操作は独立した確定ボタンだけにする。
 function voiceCard(q){
   const catalog=entry.catalog(ctx.items())
   const idOf=x=>JSON.stringify([x.sheet,x.name])
   const grouped=new Map()
   const order=(a,b)=>entry.specKey(a.spec).localeCompare(entry.specKey(b.spec),'ja',{numeric:true})
   for(const x of catalog){
     const id=idOf(x)
     if(!grouped.has(id))grouped.set(id,[])
     grouped.get(id).push(x)
   }
   for(const rows of grouped.values())rows.sort(order)
   const first=[...grouped.values()].map(g=>g[0])
   const nameCount=new Map()
   for(const x of first)nameCount.set(x.name,1+(nameCount.get(x.name)||0))
   const label=x=>(nameCount.get(x.name)>1?ctx.label(x.sheet)+' ／ ':'')+x.name
   const matches=first.filter(x=>q.name&&entry.equivalent(x.name,q.name))
   const named=matches.filter(x=>entry.nameKey(q.name)===entry.nameKey(x.name))
   const unique=q.fromPhoto?first.find(x=>idOf(x)===q.partKey):named.length===1?named[0]:matches.length===1?matches[0]:null
   const known=unique&&!q.unclearSize&&q.size?grouped.get(idOf(unique)).filter(x=>entry.specKey(x.spec)===entry.specKey(q.size)):[]
   const selected=known.length===1?known[0]:null
   const initial={key:unique?idOf(unique):'',id:selected?.id||'',size:q.unclearSize?'':q.size||'',
     n:q.qty>0&&q.qty<=50?q.qty:0,dir:q.action==='in'?1:q.action==='out'?-1:0}
   let state={...initial}
   const here=siteForVoice(),original=heard.value
   let changed=false,tab='',sequence=0,dispose=false,lastChoice=null
   const editor=document.createElement('div')
   editor.id='voiceEdit'
   editor.innerHTML=
     '<div class="vTools"><p class="vHint">違うところをタップして直せます</p><button type="button" id="vReset" hidden>聞き取り時に戻す</button></div>'+
     '<div class="vPair">'+
       '<button id="vName" type="button" aria-controls="vOptions"><small>品名</small><strong></strong></button>'+
       '<button id="vSize" type="button" aria-controls="vOptions"><small>サイズ</small><strong></strong></button>'+
     '</div>'+
     '<div id="vOptions" hidden></div>'+
     '<div id="vMode" role="group" aria-label="操作"><button id="vOut" type="button">持ち出し</button><button id="vIn" type="button">補充</button></div>'+
     '<div id="vSteps" role="group" aria-label="個数">'+
       '<button type="button" id="vLess" aria-label="1個減らす">−</button>'+
       '<button id="vQty" type="button" aria-controls="vNumbers"></button>'+
       '<button type="button" id="vMore" aria-label="1個増やす">＋</button>'+
     '</div>'+
     '<div id="vNumbers" hidden></div>'+
     '<div id="vEffect" role="status"></div>'+
     '<div id="vSend"></div><div id="vError" class="issue" role="alert"></div>'
   result.replaceChildren(editor)
   v.classList.add('hasReview')
   const current=()=>editor.isConnected&&v.open&&!saving&&!dispose&&!recognition&&!localMic?.active()
   const group=()=>grouped.get(state.key)||[]
   const material=()=>group().find(x=>x.id===state.id)
   const missing=()=>!state.key?'name':!material()?'size':!state.n?'qty':''
   const ui={}
   for(const el of editor.querySelectorAll('[id]'))ui[el.id]=el
   const {vName,vSize,vQty,vLess,vMore,vOut,vIn,vOptions,vNumbers,vEffect,vSend,vError,vReset}=ui
   const trigger={name:vName,size:vSize,qty:vQty}
   if(!original.trim())vReset.textContent='最初から選び直す'
   const marks=(b,on)=>b.setAttribute('aria-pressed',String(on))
   function option(host,text,fn,pressed){
     const b=document.createElement('button');b.type='button';b.textContent=text
     if(pressed!==undefined)marks(b,pressed)
     b.onclick=e=>{
       if(!current()||!b.isConnected||b.disabled)return
       if(e.detail>0)lastChoice={at:performance.now(),x:e.clientX,y:e.clientY}
       cue('select');fn()
     }
     host.append(b);return b
   }
   const caption=(host,t)=>{
     const p=document.createElement('p');p.textContent=t;host.append(p)
   }
   function showTab(k){
     if(!current())return
     heard.blur()
     const key=k==='size'&&!state.key?'name':k
     tab=tab===key?'':key
     cue(tab?'open':'back');draw()
   }
   function select(k,fn){
     if(!current())return
     heard.blur()
     const backTo=trigger[k]
     const viaKeyboard=backTo&&document.activeElement?.closest('#vOptions,#vNumbers')
     fn();changed=true
     tab=missing()
     draw()
     if(viaKeyboard&&backTo)backTo.focus({preventScroll:true})
   }
   function listNames(){
     caption(vOptions,'品名を選んでください')
     const panel=document.createElement('div');panel.className='editChoices names';vOptions.append(panel)
     const close=s=>entry.nameKey(s).replace(/白$/,'')
     const near=first.filter(x=>close(x.name).length>1&&close(q.name).includes(close(x.name)))
     const exists=first.filter(x=>grouped.get(idOf(x)).some(y=>y.qty>0))
     const ordered=[...new Set([...matches,...near,...exists,...first])]
     for(const m of ordered){
       const key=idOf(m)
       option(panel,label(m),()=>select('name',()=>{
         state.key=key
         const same=group().filter(x=>state.size&&entry.specKey(x.spec)===entry.specKey(state.size))
         state.id=same.length===1?same[0].id:''
       }),key===state.key)
     }
   }
   function listSizes(){
     caption(vOptions,q.unclearSize&&!state.id?'サイズが曖昧です。正しいサイズを選んでください。':'サイズを選んでください')
     const panel=document.createElement('div');panel.className='editChoices sizes';vOptions.append(panel)
     if(!q.size&&state.n&&group().some(x=>entry.specKey(x.spec)===state.n+'A')){
       const old=state.n
       const alt=option(panel,'「'+old+'個」は '+old+'A のこと',()=>select('size',()=>{
         state.n=0;state.size=old+'A'
         const same=group().filter(x=>entry.specKey(x.spec)===state.size)
         state.id=same.length===1?same[0].id:''
       }))
       alt.className='asDiameter'
     }
     for(const x of group()){
       const b=option(panel,x.spec||'規格なし',()=>select('size',()=>{state.id=x.id;state.size=x.spec}),x.id===state.id)
       const small=document.createElement('small')
       small.textContent=x.virtual?'定番・0個':'残り'+x.qty+'個'
       b.append(small);b.setAttribute('aria-label',(x.spec||'規格なし')+'を選ぶ（残り'+x.qty+'個）')
     }
   }
   function listCounts(){
     caption(vNumbers,'何個ですか？')
     const panel=document.createElement('div');panel.className='editChoices amounts';vNumbers.append(panel)
     for(const n of [1,2,3,4,5,10,20,30,40,50]){
       option(panel,n+'個',()=>select('qty',()=>{state.n=n}),n===state.n)
     }
     const write=document.createElement('div');write.className='vNumberCustom';vNumbers.append(write)
     const input=document.createElement('input')
     input.type='text';input.inputMode='numeric';input.enterKeyHint='done';input.autocomplete='off'
     input.placeholder='1〜50';input.setAttribute('aria-label','別の個数を入力')
     write.append(input)
     const ok=option(write,'この数で確認',()=>select('qty',()=>{state.n=Number(input.value.normalize('NFKC'))}))
     ok.disabled=true
     input.oninput=()=>{ok.disabled=!/^(?:[1-9]|[1-4]\d|50)$/.test(input.value.normalize('NFKC'))}
     input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();ok.click()}}
   }
   function saveButton(x,d){
     const btn=document.createElement('button');btn.type='button'
     btn.id='voiceOK';btn.textContent='OK・確定する'
     btn.setAttribute('aria-describedby','vEffect')
     const snapshot={id:x.id,sheet:x.sheet,name:x.name,spec:x.spec,qty:x.qty}
     const round=sequence
     btn.onclick=async e=>{
       // 候補が閉じてボタンが指の下に移動した時、同じ場所への連打を保存にしない。
       if(e.detail>0&&lastChoice&&performance.now()-lastChoice.at<390&&Math.hypot(e.clientX-lastChoice.x,e.clientY-lastChoice.y)<32)return
       if(!current()||round!==sequence||btn.disabled||!btn.isConnected||tab||state.id!==snapshot.id||state.dir*state.n!==d)return
       const live=ctx.byId(snapshot.id)
       if(original!==heard.value||!live||Object.keys(snapshot).some(k=>live[k]!==snapshot[k])||here!==siteForVoice()){
         dispose=true;vSend.replaceChildren();vError.textContent='在庫が変わりました。閉じて、最新の数を確認してください。'
         cue('error');return
       }
       saving=true;v.dataset.saving='1';vError.textContent=''
       const controls=[...v.querySelectorAll('button:not(:disabled),input:not(:disabled)')]
       controls.forEach(b=>b.disabled=true);btn.textContent='記録中…'
       const finish=beginCue()
       try{await ctx.adjust(live,d);dispose=true;v.close();finish('saved')}
       catch(e){
         finish('error');vError.textContent=ctx.errText(e)
         if(['uncertain','changed','no_item','duplicate','already','conflict','unavailable','not_signed_in','not_member','reverted'].includes(e.message)){
           dispose=true;vSend.replaceChildren()
         }
       }finally{
         saving=false;delete v.dataset.saving
         controls.forEach(b=>b.disabled=false);btn.textContent='OK・確定する'
       }
     }
     vSend.append(btn)
   }
   function draw(){
     sequence++
     vSend.replaceChildren();vError.textContent='';vEffect.replaceChildren()
     const m=group()[0],x=material()
     for(const k of Object.keys(trigger))trigger[k].setAttribute('aria-expanded',String(tab===k))
     for(const [button,value] of [[vName,m?label(m):'選ぶ'],[vSize,x?x.spec||'規格なし':'選ぶ']]){
       button.querySelector('strong').textContent=value
     }
     vName.setAttribute('aria-label','品名を変更　'+(m?label(m):'未選択'))
     vSize.setAttribute('aria-label','サイズを変更　'+(x?x.spec||'規格なし':'未選択'))
     vQty.setAttribute('aria-label','個数を変更　'+(state.n?state.n+'個':'未選択'))
     vQty.classList.toggle('blank',!state.n);vQty.textContent=state.n?state.n+'個':'個数を選ぶ'
     vLess.disabled=state.n<=1;vMore.disabled=state.n>=50
     vLess.setAttribute('aria-disabled',String(vLess.disabled));vMore.setAttribute('aria-disabled',String(vMore.disabled))
     marks(vOut,state.dir===-1);marks(vIn,state.dir===1)
     vReset.hidden=!changed
     editor.querySelector('.vHint').style.visibility=changed?'hidden':'visible'
     for(const b of result.querySelectorAll(':scope > button'))b.hidden=changed||state.dir!==initial.dir
     if((changed||tab)&&v.classList.contains('typingVoice')&&document.activeElement!==heard)reviewLayout(true)
     vOptions.replaceChildren();vNumbers.replaceChildren()
     vOptions.hidden=tab!=='name'&&tab!=='size';vNumbers.hidden=tab!=='qty'
     if(tab==='name')listNames()
     if(tab==='size')listSizes()
     if(tab==='qty')listCounts()
     const d=state.dir*state.n
     const issue=!x?'':!state.dir?'持ち出しと補充のどちらですか？':!state.n?'個数を選んでください。':
       x.qty+d<0?'残り'+x.qty+'個です。'+state.n+'個の持ち出しはできません。':x.qty+d>9999?'在庫の上限は9999個です。':''
     vEffect.classList.toggle('vWarn',!!issue&&!!d)
     if(x&&issue&&d){
       const info=document.createElement('span'),gap=document.createElement('strong')
       info.textContent='残り'+x.qty+'個'
       gap.textContent=d<0?(-(x.qty+d))+'個不足':(x.qty+d-9999)+'個超過'
       vEffect.append(info,gap)
       if(!tab){
         const note=document.createElement('div');note.className='vBlocked'
         note.textContent=d<0?(x.qty?'持ち出せるのは'+x.qty+'個までです':'在庫がないため持ち出せません'):'在庫の上限は9999個です'
         vSend.append(note)
       }
     }else if(x&&!issue){
       const badge=document.createElement('span'),total=document.createElement('strong')
       badge.textContent=(d>0?'補充':'持ち出し')+' '+state.n+'個'
       total.textContent=x.qty+' → '+(x.qty+d)+'個'
       vEffect.append(badge,total)
       if(!tab)saveButton(x,d)
     }else if(issue)vEffect.textContent=issue
     else if(!tab)vEffect.textContent=state.key?'サイズを選んでください。':'品名を選んでください。'
     if(x?.virtual)caption(vEffect,'補充を確定すると、この定番品を登録します。')
   }
   for(const [k,b] of Object.entries(trigger))b.onclick=()=>showTab(k)
   for(const [b,d] of [[vOut,-1],[vIn,1]])b.onclick=()=>{
     if(!current())return
     heard.blur()
     if(state.dir!==d){state.dir=d;changed=true;cue('select')}
     tab=missing();draw()
   }
   for(const [b,step] of [[vLess,-1],[vMore,1]])b.onclick=()=>{
     if(!current()||b.disabled)return
     heard.blur()
     const n=state.n+step
     if(n<1||n>50)return
     state.n=n;changed=true;cue('count')
     tab=missing();draw()
   }
   vReset.onclick=()=>{
     if(!current())return
     state={...initial};changed=false;cue('back');tab=missing();draw()
   }
   if(q.fromPhoto){
     const sizeHint=q.tagSize&&group().some(x=>entry.specKey(x.spec)===q.tagSize)?'サイズ候補 '+q.tagSize+'。':''
     editor.querySelector('.vHint').textContent=sizeHint+'品名とサイズを確認し、個数と操作を選んでください。'
   }
   const fixes=(q.fixes||[]).filter(f=>!f.includes('未選択'))
   if(fixes.length)editor.querySelector('.vHint').textContent=fixes.join('、')+'として表示。違うところをタップできます。'
   tab=missing();draw()
 }
 function reviewLayout(active){
   v.classList.toggle('hasReview',active)
   const typing=active&&document.activeElement===heard
   v.classList.toggle('typingVoice',typing)
   if(active){
     if(!typing){
       if(result.nextElementSibling!==listen.parentElement)listen.parentElement.before(result)
       if(setupMic.parentElement.previousElementSibling!==listen.parentElement)listen.parentElement.after(setupMic.parentElement)
     }
     if(typing&&heard.nextElementSibling!==result)heard.after(result)
     byKey.textContent='文字で直す'
     if(!typing)v.scrollTop=0
   }else{
     if(heard.nextElementSibling!==result)heard.after(result)
     byKey.textContent='キーボードを使う'
   }
 }
 function beginEdits(q){
   reviewLayout(true);voiceCard(q)
 }
 function manualOption(q={},title='タップで入力する'){
   const b=document.createElement('button')
   b.type='button';b.id='vManual';b.className='wide outline';b.textContent=title
   b.onclick=()=>{
     if(!v.open||saving||recognition||localMic?.active()||!b.isConnected)return
     heard.blur();cue('select');beginEdits(q)
   }
   result.append(b)
 }
 function voiceChoices(){
   result.replaceChildren()
   const text=heard.value.trim()
   const recovery=setupMic.parentElement
   if(text){if(recovery.previousElementSibling!==result)result.after(recovery)}
   else if(recovery.nextElementSibling!==listen.parentElement)listen.parentElement.before(recovery)
   if(saving||recognition||localMic?.active())return
   if(!text){reviewLayout(false);manualOption();return}
   const pool=ctx.items(),q=entry.understand(text,pool)
   const {action,rows,name,size,qty}=q
   const desc=x=>(entry.equivalent(ctx.label(x.sheet),x.name)?'':ctx.label(x.sheet)+' ／ ')+x.name+' '+x.spec
   // 在庫照会・削除・相談から直接増減へ進めない。
   if(action==='support'||action==='stop'||action==='new'||action==='remove'||action==='find'&&(q.query||!qty&&!q.fixes?.length&&!q.unclearSize)){
     reviewLayout(false)
     if(action==='support')return offer('質問する',()=>openSupport(text),'primary')
     if(action==='stop'){tip(q.message);manualOption({},'タップで入力し直す');return}
     if(action==='new')return offer('＋ 新しい資材を足す',()=>draft(),'primary')
     if(action==='remove'){
       if(!rows.length){tip('該当する資材がありません。削除する品名とサイズを確認してください。');return}
       tip('削除する行を選んでください。')
       for(const x of rows)offer(desc(x)+'　現在 '+x.qty+'個',()=>remove(x))
       return
     }
     if(!q.query)manualOption(q,'品名・サイズ・個数をタップで選ぶ')
     for(const x of rows)offer(desc(x)+'　残り '+x.qty+'個',()=>ctx.search(x))
     if(!rows.length){
       tip('登録済みの資材が見つかりません。聞き取り結果を確認してください。')
       if(name&&!q.query)offer('＋ '+name+' '+size+' を新しく登録',()=>draft(null,size,'',name))
     }
     return
   }
   beginEdits(q)
   if(action==='in'&&name&&!q.unclearSize){
     const groups=new Map(q.sameName.map(x=>[JSON.stringify([x.sheet,x.name]),x]))
     const candidate=entry.catalog(pool).some(x=>entry.equivalent(x.name,name)&&entry.specKey(x.spec)===entry.specKey(size))
     if(!candidate&&size){
       for(const x of groups.values())offer('＋ '+x.name+' '+size+' をサイズ追加',()=>draft(x,size,qty||''))
     }
     if(!candidate&&!groups.size||q.newItem)offer('＋ '+name+' '+size+' を新しく登録',()=>draft(null,size,qty||'',name))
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
 #voice{overscroll-behavior:contain;scroll-padding:64px 0 22px}
 #voice .top{position:sticky;top:-16px;z-index:2;padding-block:4px;background:white;margin:0 0 5px}
 #voice .top .close{width:44px;height:44px}
 #voice .place{line-break:strict;text-wrap:balance}
 #voice .speechActions{margin:9px 0}
 #voice #voiceStatus{margin:6px 0 10px}
 #voice #voiceStatus:empty,#voice [hidden]{display:none!important}
 #voice #result{margin:8px 0}
 #voice .recovery{margin:6px 0}
 #voice.hasReview:not(.typingVoice) #heard,#voice.hasReview:not(.typingVoice) #voiceStatus{display:none}
 #voice.hasReview #listen,#voice.hasReview #speakByKey,#voice.hasReview #listen[hidden]+#speakByKey{background:#fff;color:#165880;border:1px solid #bdd3e9;border-radius:12px;padding:9px 3px;font-size:14px;min-height:45px}
 #voice.hasReview #listen svg{width:17px;height:17px}
 #voice #voiceEdit{padding:0;color:#102e4c;--ink:#124e88;--rim:#b4cde6;--blue:#155eab;--quiet:#51647f}
 #voice #voiceEdit button{width:auto;min-width:0;max-width:100%;margin:0;font-size:16px;line-height:1.3;padding:10px 8px;white-space:normal;overflow-wrap:anywhere;min-height:48px;border:1px solid var(--rim);border-radius:12px;font-weight:650;color:var(--ink);background:#fff;touch-action:manipulation}
 #voice #voiceEdit button:focus-visible{outline:3px solid #edab15;outline-offset:-3px}
 #voice #voiceEdit button:disabled{opacity:.5}
 #voice #voiceEdit button:active:not(:disabled){background:#e1f0ff;transform:scale(.98)}
 #voice #voiceEdit .vTools{display:grid;align-items:center;min-height:44px;margin-bottom:6px}
 #voice #voiceEdit .vTools>*{grid-area:1/1}
 #voice #voiceEdit .vHint{font-size:14px;line-height:1.5;color:var(--quiet);margin:0 0 9px}
 #voice #voiceEdit .vPair{display:grid;grid-template-columns:minmax(0,1.65fr) minmax(0,1fr);gap:8px}
 #voice #voiceEdit .vPair button{display:grid;align-content:center;justify-items:stretch;justify-content:stretch;gap:3px;padding:10px 23px 10px 12px;text-align:left;position:relative}
 #voice #voiceEdit .vPair button small{font-size:12px;font-weight:600;color:var(--quiet)}
 #voice #voiceEdit .vPair button strong{font-size:18px;font-weight:730;color:#123d69;line-height:1.4}
 #voice #voiceEdit button[aria-expanded=true]{background:#e8f3ff;border-color:var(--blue);box-shadow:inset 0 0 0 1px var(--blue)}
 #voice #voiceEdit button[aria-expanded]::after{content:'';width:7px;height:7px;border:solid currentColor;border-width:0 2px 2px 0;transform:rotate(45deg);position:absolute;right:12px;top:calc(50% - 6px)}
 #voice #voiceEdit button[aria-expanded=true]::after{transform:rotate(225deg);top:calc(50% - 2px)}
 #voice #voiceEdit #vMode,#voice #voiceEdit #vSteps{display:grid;gap:8px;margin-top:10px}
 #voice #voiceEdit #vMode{grid-template-columns:1fr 1fr}
 #voice #voiceEdit #vMode button{font-size:17px}
 #voice #voiceEdit button[aria-pressed=true]{background:var(--blue);border-color:var(--blue);color:white}
 #voice #voiceEdit #vIn[aria-pressed=true]{background:#006d59;border-color:#006d59}
 #voice #voiceEdit #vMode button[aria-pressed=true]::before{content:'';display:block;width:10px;height:5px;transform:translateY(-2px) rotate(-45deg);border:solid white;border-width:0 0 2px 2px;margin-right:2px}
 #voice #voiceEdit #vSteps{grid-template-columns:minmax(52px,1fr) minmax(114px,2.35fr) minmax(52px,1fr)}
 #voice #voiceEdit #vSteps button{font-weight:700;font-size:26px;line-height:1.15;min-height:57px;position:relative;font-variant-numeric:tabular-nums}
 #voice #voiceEdit #vSteps #vLess{background:#fff4f1;border-color:#f3c5b6;color:#a83422}
 #voice #voiceEdit #vSteps #vMore{background:#e6f7ef;border-color:#9cd2bb;color:#076443}
 #voice #voiceEdit #vSteps #vQty{font-size:23px;padding-inline:4px 21px}
 #voice #voiceEdit #vSteps #vQty.blank{font-size:15px}
 #voiceEdit #vOptions,#voiceEdit #vNumbers{padding:8px;margin-top:8px;border-radius:14px;background:#eff5fc}
 #voice #voiceEdit p{font-size:14px;margin:0 0 8px;text-align:left}
 #voice #voiceEdit .editChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 #voice #voiceEdit .editChoices.names{grid-template-columns:repeat(2,minmax(0,1fr));max-height:35vh;max-height:35dvh;overflow:auto;scroll-padding:5px}
 #voice #voiceEdit .editChoices.amounts{grid-template-columns:repeat(5,minmax(0,1fr))}
 #voice #voiceEdit .editChoices button{font-size:15px;padding:7px 3px}
 #voice #voiceEdit .editChoices.sizes button{display:flex;flex-direction:column;gap:1px}
 #voice #voiceEdit .editChoices.sizes button small{font-size:12px;font-weight:550}
 #voice #voiceEdit .asDiameter{grid-column:1/-1}
 #voice #voiceEdit .vNumberCustom{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr);gap:7px;margin-top:7px}
 #voice #voiceEdit .vNumberCustom input{width:100%;min-width:0;margin:0;text-align:center}
 #voice #voiceEdit #vEffect{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;border-radius:11px;gap:5px 12px;background:#ecf4ff;color:#123d69;line-height:1.45;padding:12px;margin:10px 0 0;font-size:15px;font-weight:650;overflow-wrap:anywhere}
 #voice #voiceEdit #vEffect:empty,#voiceEdit #vSend:empty{display:none}
 #voice #voiceEdit #vEffect p{margin:0;font-weight:500;font-size:13px;flex-basis:100%}
 #voice #voiceEdit #vEffect strong{font-size:20px;letter-spacing:.015em;font-variant-numeric:tabular-nums}
 #voice #voiceEdit #vEffect.vWarn{color:#952c1e;background:#fff2ed}
 #voice #voiceEdit #voiceOK{margin-top:12px;width:100%;min-height:54px;font-weight:750;font-size:18px;color:#fff;background:var(--blue);border-color:var(--blue)}
 #voice #voiceEdit .vTools .vHint{margin:0}
 #voice #voiceEdit .vBlocked{min-height:54px;margin-top:12px;display:grid;place-items:center;text-align:center;padding:6px;border-radius:12px;background:#f3f5f9;color:#7d3824;font-weight:650;font-size:15px;line-height:1.4}
 #voice #voiceEdit #voiceOK:active{background:#103f76}
 #voice #voiceEdit #vReset{border:0;min-height:44px;padding:6px;font-size:14px;justify-self:center;margin:0 auto;color:#285a91;text-decoration:underline;text-underline-offset:3px}
 #voice #voiceEdit #vError:not(:empty){padding:10px 0;line-height:1.55}
 #voice #voiceEdit #vError:empty{display:none}
 @media(max-width:360px){
   #voice #voiceEdit .vPair button{padding:9px 20px 9px 9px}
   #voice #voiceEdit .vPair button strong{font-size:16px}
   #voice #voiceEdit .editChoices button{font-size:14px}
   #voice #voiceEdit .editChoices.amounts button{font-size:14px;padding-inline:1px}
   #voice #voiceEdit #vEffect{padding:11px 9px}
   #voice #voiceEdit #vEffect strong{font-size:18px}
 }
 @media(max-height:560px){#voice .top{position:relative;top:0}}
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
    <p>「記録して送る」を押すと、受付結果が出ます。送信できない場合は「内容をコピー」で、とわさんのLINE WORKS個人トークに貼り付けてください。</p>
    <button type="button" id="copyQuestion" class="wide">内容をコピー</button>
    <div id="reviewText"></div><div class="muted">現場のグループには送りません。パスワードや連絡先は書かないでください。</div>
    <div class="buttons"><button id="reviseMessage">書き直す</button><button class="primary" id="sendMessage">記録して送る</button></div>
  </div>
  <p id="supportMessage" role="status"></p><p class="issue" role="alert"></p>
  <button id="supportDone" class="wide primary" hidden>閉じる</button>`)
 const support=$('support'),question=$('questionBody')
 const answers=[
  [/タブ|種類.*(追加|まとめ|移動|順|統合)/,'「タブ整理」→「タブ名を変更」で改名できます。「資材を整理」で資材を並べ替えたり、選んだ規格だけを別タブに移動したりできます。資材のタブを選び「＋ 項目追加」でその種類に登録できます。「＋ タブ追加」は最初の資材も一緒に登録します。「タブ整理」では矢印か≡で並べ替え、統合は残すタブとまとめるタブを選んで確認します。全員に反映されます。'],
  [/マイク.*(毎回|許可|承認)|毎回.*(マイク|音声)/,'「音声入力」の「毎回マイクの許可が出るとき」を開いてください。許可の期間はブラウザ側で決まります。毎回聞かれる場合、キーボードのマイクを使う設定も選べます。'],
  [/^(?!.*注文).*(現物|資材を撮影|継手.*撮|写真.*(品名|資材)|資材.*写真|ラベル|形から)/,'「資材を撮影」で、無地の背景に1つ置いて真上から撮ります。形の候補か、ラベルを読んで品名を選びます。サイズ・個数・持ち出しか補充かを確認して確定します。'],

  [/(?=.*(?:音声|聞き取|マイク|聞き間違))(?=.*(?:違|間違|まちが|直し|直す|修正|訂正|変え|もど|戻|やり直|ミス))/,'確定前なら、違う品名・サイズ・個数をタップして直せます。個数は＋と−でも変えられます。持ち出し・補充と残りを見て確定します。確定後なら「最近の記録」でその1件の「戻す」を2回押します。'],
  [/ログイン|認証/,'ログイン中はそのまま在庫が開きます。初回や期限切れのときは本人確認が必要です。'],
  [/ホーム画面|ショートカット/,'右上のⓘにある「ホーム画面に追加」から追加できます。追加済みの場合は表示されません。'],
  [/間違|まちが|元に戻|取消|取り消|やり直|もどし/,'「最近の記録」で該当する増減の「戻す」を押し、内容を確認してもう一度押します。削除した行は新規登録してください。'],
  [/消した行|消した資材|消してしま|消えた|削除済/,'「最近の記録」で削除時の品名と残数を確認し、「新しい資材」から登録し直してください。'],
  [/注文|撮影|写真|一括|一気|読[みめ]取/ ,'「注文書を撮影」から撮影するか写真を選び、品名・サイズ・数量を確認します。届いた分だけ選び、「入荷を確認」から「一括で反映」を押します。'],
  [/マイク|音声|話す|聞き取/,'「音声入力」を押すと聞き取りが始まります。許可を求められたら許可して、品名・サイズ・個数・操作を話してください。違う品名・サイズ・個数をタップすると選び直せます。個数は＋と−でも直せます。持ち出しと補充を切り替え、残りを確認して「OK・確定する」を押します。反応しない場合は「この端末のマイクで話す」が出ていたら押してください。キーボードのマイクでも入力できます。'],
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
 // 現物写真はこの画面を閉じるまでだけ保持し、在庫への確定は音声と同じ処理を通す。
 function mountParts(letters){
   const panel=document.createElement('div')
   panel.id='partArea'
   v.querySelector('.place').after(panel)
   const cameraIcon=$('camera').querySelector('svg').cloneNode(true)
   $('parts').prepend(cameraIcon)
   const resize=(image,limit)=>{
     const canvas=document.createElement('canvas')
     const ratio=Math.min(1,limit/Math.max(image.width,image.height))
     canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio))
     const g=canvas.getContext('2d',{willReadFrequently:true})
     g.fillStyle='#fff';g.fillRect(0,0,canvas.width,canvas.height)
     g.drawImage(image,0,0,canvas.width,canvas.height)
     return canvas
   }
   let run=0,photo=null,picks=[],hint='',tagSize='',message='',origin='',returning=false
   const active=()=>v.open&&v.classList.contains('partPhoto')&&!saving&&siteForVoice()===origin
   function clear(){
     run++;letters.cancel();photo=null;picks=[];tagSize='';message='';hint='';origin='';returning=false
     panel.replaceChildren();v.classList.remove('partPhoto')
     $('voiceTitle').textContent='音声入力'
   }
   function button(parent,id,title,fn,cls=''){
     const b=document.createElement('button');b.type='button';if(id)b.id=id
     b.className=cls;b.textContent=title;const token=run
     b.onclick=()=>{if(token===run&&b.isConnected&&active()&&!b.disabled){cue('select');fn()}}
     parent.append(b);return b
   }
   const note=(parent,t,cls='')=>{
     const p=document.createElement('p');p.className=cls;p.textContent=t;parent.append(p);return p
   }
   function picker(parent,shoot,title){
     const input=document.createElement('input')
     input.hidden=true;input.type='file';input.accept='image/*';input.id=shoot?'partLens':'partFile'
     if(shoot)input.setAttribute('capture','environment')
     const token=run
     input.onchange=()=>{const file=input.files?.[0];input.value='';if(token===run&&file&&active())read(file)}
     parent.append(input)
     const b=button(parent,shoot?'takePart':'pickPart',title,()=>input.click(),shoot?'primary':'')
     if(shoot)b.prepend(cameraIcon.cloneNode(true))
   }
   function preview(parent,small=false){
     if(!photo)return
     const c=resize(photo,small?156:600)
     c.className=small?'partThumb':'partPreview'
     c.setAttribute('role','img');c.setAttribute('aria-label','選んだ資材の写真');parent.append(c)
   }
   function edit(row){
     run++;letters.cancel()
     panel.replaceChildren()
     if(photo)preview(panel,true)
     const back=button(panel,'partReturn',photo?'写真と候補に戻る':'撮影に戻る',()=>{returning=true;display()})
     back.className='partBack'
     panel.className='partEditing'
     $('voiceTitle').textContent='資材の確認'
     heard.value='';reviewLayout(true)
     voiceCard({name:row?.name||'',partKey:row?JSON.stringify([row.sheet,row.name]):'',fromPhoto:true,tagSize})
     v.scrollTop=0
   }
   function choices(){
     const map=new Map()
     for(const x of entry.catalog(ctx.items())){
       if(!picks.some(k=>entry.equivalent(x.name,k)))continue
       map.set(JSON.stringify([x.sheet,x.name]),x)
     }
     const found=[...map.values()].sort((a,b)=>picks.findIndex(k=>entry.equivalent(k,a.name))-picks.findIndex(k=>entry.equivalent(k,b.name)))
     const status=note(panel,message||(!found.length?'品名を絞れません。撮り直すか、一覧から選んでください。':hint),'partMessage')
     status.setAttribute('role','status')
     if(found.length){
       const box=document.createElement('div');box.id='partChoices';panel.append(box)
       for(const x of found){
         const b=button(box,'','',()=>edit(x))
         b.insertAdjacentHTML('afterbegin',itemIcon(x))
         const name=document.createElement('span')
         name.textContent=x.name
         if(found.some(y=>y!==x&&y.name===x.name)){
           const sheet=document.createElement('small');sheet.textContent=ctx.label(x.sheet);name.append(sheet)
         }
         b.append(name)
       }
     }
     button(panel,'otherParts',found.length?'別の品名を選ぶ':'一覧から選ぶ',()=>edit(null),'wide')
   }
   function display(){
     result.replaceChildren();reviewLayout(false);panel.className='';panel.replaceChildren()
     $('voiceTitle').textContent='資材を撮影'
     if(photo){preview(panel);choices()}
     else{
       const stage=document.createElement('div');stage.className='partStage'
       stage.innerHTML='<div>'+materialIcon('elbow','白')+materialIcon('tee','白')+materialIcon('socket','白')+'</div><strong>平らな場所に、資材を1つ</strong><span>色の違う無地の背景で、真上から全体を撮影</span>'
       panel.append(stage)
       if(message)note(panel,message,'partMessage').setAttribute('role','alert')
     }
     const controls=document.createElement('div');controls.className='buttons partActions';panel.append(controls)
     picker(controls,true,photo?'撮り直す':'撮影する');picker(controls,false,'写真を選ぶ')
     if(photo)button(panel,'readTag','この写真のラベルを読む',readLabel,'wide')
     else{
       note(panel,'袋や箱は、品名とサイズが見えるように撮るとラベルも読めます。')
       button(panel,'otherParts','一覧から選ぶ',()=>edit(null),'wide')
     }
     note(panel,'写真は端末内で判定します。品名とサイズを確認し、個数を入れて確定してください。','partPrivacy')
     v.scrollTop=0
     if(returning){returning=false;$('otherParts').focus({preventScroll:true})}
   }
   function working(text){
     const token=++run
     panel.replaceChildren()
     if(photo)preview(panel)
     const line=note(panel,text,'partMessage');line.setAttribute('role','status')
     button(panel,'partCancel','判定を中止',()=>{run++;letters.cancel();display()},'wide')
     v.scrollTop=0
     return {ok:()=>active()&&token===run,line}
   }
   async function read(file){
     message=''
     if(!file.size||file.size>25000000||!(/^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.type)||!file.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name))){
       message='25MB以下の写真を選んでください。';cue('error');display();return
     }
     photo=null;picks=[];tagSize=''
     const job=working('形を確認しています…')
     let url
     try{
       const img=new Image();url=URL.createObjectURL(file);img.src=url;await img.decode()
       if(!job.ok())return
       photo=resize(img,1680)
       const c=resize(photo,232),pixels=c.getContext('2d').getImageData(0,0,c.width,c.height)
       const {names,reason}=window.StockPhoto.identify(pixels)
       picks=names;hint='形が近い資材です。どれですか？'
       message=({many:'品物が複数に見えます。1つずつ撮ってください。',small:'資材をもう少し大きく写してください。',contrast:'背景と区別できません。違う色の上で撮ってください。',edge:'資材の周りに少し余白を残してください。',unknown:'形を絞れません。ラベルを読むか、一覧から選んでください。'})[reason]||''
     }catch{if(!job.ok())return;message='写真を読み込めません。撮り直すか、JPEGかPNGで試してください。';cue('error')}
     finally{if(url)URL.revokeObjectURL(url)}
     if(job.ok())display()
   }
   async function readLabel(){
     const job=working('ラベルの文字を読み取っています…')
     try{
       const raw=await letters.read(photo)
       if(!job.ok())return
       const match=window.StockPhoto.tag(raw,entry.catalog(ctx.items()),entry)
       tagSize=match.size
       picks=match.names
       hint='ラベルからの候補です。'+(tagSize?'サイズ候補 '+tagSize+'。':'')+'品名を選んでください。'
       message=picks.length?'':'登録済みの品名を読み取れません。ラベルに近づいて撮り直すか、一覧から選んでください。'
     }catch{if(!job.ok())return;message='ラベルの読み取りに失敗しました。通信を確認するか、一覧から選んでください。';cue('error')}
     if(job.ok())display()
   }
   $('parts').onclick=()=>guard(()=>{
     stopVoice();clear();heard.value='';alternatives([]);origin=siteForVoice()
     v.classList.add('partPhoto');display();open('voice')
   })
   v.addEventListener('close',()=>{if(!v.open&&v.classList.contains('partPhoto'))clear()})
   return clear
 }
 const letters=window.mountReceipts({...ctx,norm,spec,place,guard})
 const clearPartPhoto=mountParts(letters)
 style.textContent+=`
 #quick{grid-template-columns:repeat(2,minmax(0,1fr))}
 #quick #camera,#quick #parts{grid-column:auto;color:#155994;padding:8px 3px}
 #quick #parts{background:#edf6ff;border-color:#a4c9ec}
 @media(max-width:360px){#quick button{padding-inline:2px;font-size:14px;gap:3px}#quick button svg{width:18px}}
 #micHelp{font-size:14px;line-height:1.55;color:#2e4c65;margin:6px 0}
 #micHelp summary{padding:9px 0;cursor:pointer;color:#155994;font-weight:700}
 #micHelp p{margin:2px 0 8px}#micHelp small{display:block}
 #micHelp label{display:flex;align-items:center;min-height:44px;gap:6px;font-weight:700}
 #micHelp input{width:20px;height:20px;flex-shrink:0}
 #voice.hasReview #micHelp,#partArea,#voice.partPhoto > :not(.top,.place,#partArea,#result),#voice.partPhoto #result:empty{display:none!important}
 #voice.partPhoto #partArea{display:block!important;font-size:15px;line-height:1.55}
 #partArea p{margin:10px 0;color:#445973}
 #partArea .partStage{display:grid;text-align:center;background:#eef5fc;border:1px dashed #9cb9d7;padding:16px 6px;gap:4px;border-radius:16px}
 #partArea .partStage strong{font-size:18px}
 #partArea .partStage span{font-size:13px}
 #partArea .partStage svg{height:54px;width:54px;margin:3px}
 #partArea .partActions{display:flex;gap:8px;margin:12px 0 8px}
 #partArea .partActions button{font-size:15px;padding-inline:4px;flex:1;min-height:48px}
 #partArea .partPrivacy{font-size:13px;margin-bottom:0}
 #partArea .partMessage{font-weight:700;color:#173d64;text-align:center}
 #partArea .partPreview{width:100%;height:min(22dvh,180px);display:block;background:#f2f5f8;object-fit:contain;border-radius:12px}
 #partChoices{display:grid;gap:6px;margin-bottom:8px}
 #partChoices button{justify-content:flex-start;padding:8px 12px;min-height:48px;background:#eff7ff;color:#104f88;text-align:left}
 #partChoices button:after{content:"›";font-size:22px;margin-left:auto}
 #partChoices span{overflow-wrap:anywhere}#partChoices small{display:block}
 #partChoices svg{width:31px;height:31px;flex-shrink:0}
 #voice.partPhoto #partArea.partEditing{display:flex!important;align-items:center;justify-content:center;gap:12px;margin-bottom:8px}
 .partThumb{width:58px;height:50px;object-fit:contain;border-radius:6px}
 #partArea .partBack{font-size:14px;min-height:44px;padding:6px 12px}
`
 const home=window.mountHomeShortcut?.(ctx,popup)
 const sound=window.StockSnd?.mount(ctx,popup)
 if($('sndOpen'))$('infoOpen').before($('sndOpen'))
 const dialogs=[...document.querySelectorAll('dialog.stockDialog')]
 for(const d of dialogs){
   d.oncancel=e=>{if(saving||d.dataset.saving)e.preventDefault();else cue('back')}
   d.querySelectorAll('.close,.cancel').forEach(b=>b.onclick=()=>{if(!saving&&!d.dataset.saving){if(d===v)stopVoice();d.close();cue('back')}})
 }
 return {valid,heading,guard,tabDraft,drawTabs,opened:()=>dialogs.some(d=>d.open),close:()=>{stopVoice();dialogs.forEach(d=>d.close())},
   access(ok,list){$('quick').hidden=!(ok&&list);$('infoOpen').hidden=!ok;$('have').hidden=!(ok&&list);home?.access(ok,list);sound?.(ok);if(ok&&list)resumeVoice()}}
}

// 既存の資材番号と数量を保ち、同名・同規格の場合だけ移動元の表示名を付ける。
function stockMergePlan(list,target,sources,label,entry,limit){
  const sheets=new Set(list.map(x=>x.sheet)),moving=new Set(sources)
  if(!target||!sheets.has(target)||moving.has(target)||!moving.size||moving.size!==sources.length||
      sources.some(s=>!sheets.has(s))||new Set(list.map(x=>x.id)).size!==list.length)throw Error('changed')
  const key=(name,spec)=>JSON.stringify([entry.nameKey(name).replace(/白$/,''),entry.specKey(spec)])
  const used=new Set(list.filter(x=>x.sheet===target).map(x=>key(x.name,x.spec)))
  const result=[]
  for(const x of list){
    if(!moving.has(x.sheet))continue
    if(!x.id||!x.name||[target,x.name,String(x.spec??'')].some(v=>/^[=+@-]/.test(String(v).trim())))throw Error('need_name')
    let name=x.name
    if(used.has(key(name,x.spec))){
      const source=label(x.sheet)
      for(let seq=1;;seq++){
        const suffix='（'+source+(seq>1?'・'+seq:'')+'）'
        name=x.name+suffix
        if(name.length>limit)throw Error('tab_long')
        if(!used.has(key(name,x.spec)))break
      }
    }
    if(name.length>limit||String(x.spec??'').length>limit)throw Error('too_long')
    used.add(key(name,x.spec))
    result.push({id:x.id,source:x.sheet,old:x.name,name,spec:x.spec,qty:x.qty})
  }
  if(!result.length)throw Error('changed')
  return {target,sources:[...sources],rows:result}
}

// 登録済みの行だけを並べる。新規採番・削除・数量変更は行わない。
function stockLayoutProof_(items,b){
  return JSON.stringify(items.filter(x=>x.sheet===b.from||x.sheet===b.to).map(x=>
    [x.id,x.sheet,x.name,String(x.spec==null?'':x.spec),x.qty,x.updatedAt||'']))
}
function stockLayout_(items,b,warehouse){
  function check(ok,code){if(!ok)throw Error(code||'changed')}
  const labels=s=>String(s).trim().replace(/^資材管理表\s*/,'').replace(/^[（(](.*)[）)]$/,'$1').normalize('NFKC').toUpperCase().replace(/\s+/g,'')
  const key=(n,s)=>JSON.stringify([String(n).normalize('NFKC').toUpperCase().replace(/\s+/g,''),String(s==null?'':s).normalize('NFKC').toUpperCase().replace(/\s+/g,'').replace(/^(\d+)$/,'$1A')])
  const {from,to,kind,ids,renamed}=b
  const source=items.filter(x=>x.sheet===from),byId=new Map(source.map(x=>[x.id,x]))
  const tabs=[...new Set(items.map(x=>x.sheet))]
  check(typeof from==='string'&&from&&source.length&&items.every(x=>x.id)&&new Set(items.map(x=>x.id)).size===items.length)
  check(['rename','rank','move'].includes(kind)&&Array.isArray(ids)&&ids.length&&new Set(ids).size===ids.length&&ids.every(id=>byId.has(id)))
  if(warehouse)check(b.proof===stockLayoutProof_(items,b))
  const selected=new Set(ids),nameMap=new Map()
  const dest=items.filter(x=>x.sheet===to)
  if(kind==='rank'){
    check(to===from&&ids.length===source.length)
  }else{
    check(typeof to==='string'&&to!==from&&to.length<=(warehouse?40:100)&&to.trim()===to&&
      !/^[=+@-]|[\x00-\x1f]/.test(to.normalize('NFKC'))&&labels(to)&&!['全種類','__NEW__'].includes(labels(to)),'need_name')
    if(kind==='rename')check(source.length===ids.length&&!dest.length)
    if(!dest.length){
      check(b.create===true)
      check(!tabs.some(s=>s!==from&&labels(s)===labels(to)),'duplicate')
      if(kind==='move')check(labels(from)!==labels(to),'duplicate')
    }else check(kind==='move'&&!b.create)
  }
  check(Array.isArray(renamed)&&(!renamed.length||kind==='move')&&renamed.length<=ids.length)
  for(const pair of renamed){
    check(Array.isArray(pair)&&pair.length===2)
    const [id,value]=pair
    check(selected.has(id)&&!nameMap.has(id))
    check(typeof value==='string'&&value.length<=(warehouse?60:100)&&
      value.startsWith(byId.get(id).name+'（')&&value.endsWith('）')&&!/^[=+@-]|[\x00-\x1f]/.test(value.normalize('NFKC')),'need_name')
    nameMap.set(id,value)
  }
  const changes=[],targets=ids.map(id=>byId.get(id))
  if(kind==='move'){
    const used=new Set(dest.map(x=>key(x.name,x.spec)))
    for(const x of targets){
      const name=nameMap.get(x.id)||x.name
      const k=key(name,x.spec)
      check(!used.has(k),'duplicate')
      used.add(k)
    }
  }
  const rows=[]
  for(const tab of tabs){
    if(tab===from&&kind==='rank'){rows.push(...targets);continue}
    rows.push(...items.filter(x=>x.sheet===tab&&!(kind==='move'&&selected.has(x.id))))
    if(kind==='move'&&tab===to)rows.push(...targets)
  }
  if(kind==='move'&&!dest.length)rows.push(...targets)
  check(rows.length===items.length&&new Set(rows.map(x=>x.id)).size===items.length)
  const result=rows.map((x,i)=>{
    const next=Object.assign({},x,{order:i+(warehouse?1:0)})
    if(kind!=='rank'&&selected.has(x.id)){
      next.sheet=to
      next.name=nameMap.get(x.id)||x.name
      changes.push([x.id,x.name,next.name])
    }
    return next
  })
  const op={rename:'タブ名変更',move:'資材移動',rank:'資材並べ替え'}[kind]
  const title=x=>x.name+(x.spec?' '+x.spec:'')
  function summary(list){return list.slice(0,3).map(title).join('、')+(list.length>3?' ほか'+(list.length-3)+'件':'')}
  const before=kind==='move'?from+'（'+summary(targets)+'）':from
  const after=kind==='rank'?summary(targets):to+'（'+targets.length+'件）'
  return {items:result,event:{op,before,after,changes,ids:ids.slice()}}
}
