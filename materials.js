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
 #quick #talk{background:#dcf7ef;color:#005c50;border-color:#8ad4c5}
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
 .stockDialog .wide,#result button{width:100%;margin:9px 0}
 .stockDialog .close{border:none;min-width:40px;font-size:21px}
 .stockDialog .muted,.stockDialog .place{font-size:13px;color:#485c76;margin:6px 0 13px;overflow-wrap:anywhere}
 .stockDialog input:not([type=checkbox]){width:100%;border:1px solid #b6cae2;border-radius:10px;padding:11px;font-size:16px;background:white;color:#132b44;min-width:0}
 .quickSet{flex-wrap:wrap;display:flex;gap:6px;margin:8px 0 12px}
 .quickSet button{flex:auto;min-height:37px;font-size:14px;padding:6px 10px}
 .stockDialog .preview{padding:14px;background:#edf5ff;border-radius:11px;margin:12px 0;font-size:19px;font-weight:bold}
 .stockDialog .bad,.stockDialog .issue{color:#ac2419}.stockDialog button:disabled{opacity:.48;cursor:default}
 .stockDialog .place{text-align:center}
 #result{margin:16px 0}#result p{font-size:14px}
 #form .quickSet{margin:5px 0 8px}
 #form .quickSet button{font-size:13px;min-height:34px;flex:1 0 18%;padding:4px}
 @media(max-width:360px){.tag .row{grid-template-columns:minmax(0,1fr) 36px 49px 36px 35px;gap:3px;padding-inline:5px}.tag .row .qty{font-size:17px}.tag h2{font-size:14px}.tag .sizePlus{font-size:12px}header h1{font-size:16px}#quick button{font-size:14px;padding:7px 4px}.stockDialog{padding-inline:11px}}
 `
 document.head.append(style)
 const mic='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="8" y="2" width="8" height="13" rx="4" fill="currentColor" stroke-width="1"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4M9 22h6"/></svg>'
 $('chips').insertAdjacentHTML('beforebegin',`<div id="quick" hidden><button id="new">＋ 新しい資材</button><button id="talk">${mic}音声入力</button><button id="camera" aria-label="注文書を撮影">注文書</button><button id="openSearch" type="button" aria-label="資材を検索"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>検索</button></div>`)
 const speechNotice='声は、端末やブラウザの音声認識サービスに送られる場合があります。'
 const popup=(id,title,body)=>document.body.insertAdjacentHTML('beforeend',`<dialog id="${id}" class="stockDialog" aria-labelledby="${id}Title"><div class="top"><h3 id="${id}Title">${title}</h3><button class="close" type="button" aria-label="閉じる">×</button></div>${body}</dialog>`)
 popup('batch','まとめて増減',`<div class="place"></div><p id="current"></p><div class="buttons"><button id="out">− 持ち出し</button><button id="in">＋ 補充</button></div><label for="amount" id="unit"></label><input id="amount" inputmode="numeric" maxlength="4" placeholder="数量を入力"><div class="preview" id="after"></div><div class="issue" role="alert"></div><div class="buttons"><button class="cancel">キャンセル</button><button id="saveQty" class="primary">確定する</button></div>`)
 popup('voice','音声入力',`${field?'<div class="place"></div>':''}<button type="button" id="listen"></button>
  <p id="voiceStatus" role="status"></p>
  <p id="voiceEg">「エルボ25Aを5個 持ち出し」</p>
  <p id="voiceWhy" role="alert"></p>
  <input id="heard" type="text" enterkeyhint="done" lang="ja" autocorrect="off" autocomplete="off" maxlength="160" aria-label="品名・サイズ・個数を文字で入力" placeholder="エルボ25A 5個 持ち出し">
  <button type="button" id="typedNext">次へ</button>
  <div id="result"></div>
  <div id="otherWords" hidden></div>
  <div id="voiceHelp"></div>
  <div class="speechActions"><button type="button" id="speakAgain"></button><button type="button" id="speakByKey">文字で入力</button></div>
  <details id="voiceMore"><summary>ほかの方法</summary><div>
   <button id="deviceVoice" type="button" hidden>この端末のマイクで話す<small>初回だけ約55MBを取得します</small></button>
   <button id="externalVoice" type="button" hidden>ブラウザで開いて話す</button>
   <p id="micTip"></p>
   <label><input type="checkbox" id="preferKeys">次からは文字で入力する</label>
   <button id="resetVoice" type="button" hidden>標準の音声入力に戻す</button>
  </div></details>
  <p id="voiceNotice" hidden>${speechNotice}</p>`)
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
   const countUnit=window.StockEntry.directory.unit(x)
   const check=()=>{
     const raw=String(amount.value).normalize('NFKC').trim(),delta=sign*Number(raw),after=x.qty+delta
     $('out').setAttribute('aria-pressed',sign<0);$('in').setAttribute('aria-pressed',sign>0)
     $('unit').textContent=(sign<0?'持ち出す':'補充する')+'数量（'+countUnit+'）'
     const error=!/^[1-9]\d*$/.test(raw)||Math.abs(delta)>50?'1〜50個で入力してください':after<0?'在庫が足りません':after>9999?'在庫の上限は9999個です':''
     $('out').disabled=x.qty===0||saving;save.disabled=!!error||saving
     $('after').textContent=error||x.spec+'　'+x.qty+' → '+after+' '+countUnit
     $('after').classList.toggle('bad',!!error&&!!raw)
     return delta
   }
   $('batchTitle').textContent=tidy(x.name)+'　'+tidy(x.spec)
   $('current').textContent=x.virtual?'未登録の定番品です。補充を確定すると登録されます。':'現在の在庫　'+x.qty+' '+window.StockEntry.directory.unit(x)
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
   if(x&&b.isConnected)guard(()=>b.dataset.q?adjust(x,x.qty? -1:1):b.dataset.bin?remove(x):draft(x))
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
  const rims={elbow:'M2 4h3v8H2zM12 19h8v3h-8z',angle:'M2 5h3v8H2zM14 19l6-6 2 2-6 6Z',tee:'M2 4h3v8H2zM19 4h3v8h-3zM8 18h8v3H8z',socket:'M2 6h4v12H2zM18 6h4v12h-4z',reduce:'M2 4h4v16H2zM17 8h5v8h-5z',nipple:'M9 5h6v14H9z',flange:'M12 8.500a3.500 3.500 0 1 0 0 7a3.500 3.500 0 1 0 0-7Z',plug:'M4 10h16v3H4z',pipe:'M2 8h2v8H2zM20 8h2v8h-2z',valve:'M2 7l10 5-10 5Z',box:'M3 7l9-5 9 5-9 5Z'};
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
nipple:"M2 8h7V5h6v3h7v8h-7v3H9v-3H2ZM5 8v8m14-8v8",
flange:"M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20ZM12 5v.1M12 18.900v.1M5 12h.1M18.900 12h.1",
plug:"M9 3h6v7h5v11H4V10h5ZM4 14h16M4 17.500h16",
reduce:"M2 4h5l9 4h6v8h-6l-9 4H2ZM6 4v16m11-12v8",valve:"M2 7l10 5 10-5v10l-10-5-10 5ZM12 12V4M7 4h10",pipe:"M2 8h20v8H2ZM4 8v8M20 8v8"
};

function itemIcon(x){const p=/エルボ|えるぼ/.test(x.name+x.sheet)?(/45/.test(x.name)?'angle':'elbow'):/チーズ|ティー/.test(x.name+x.sheet)?'tee':/ソケット/.test(x.name+x.sheet)?'socket':/レジューサ|異径/.test(x.name+x.sheet)?'reduce':/フランジ/.test(x.name)?'flange':/ニップル/.test(x.name)?'nipple':/プラグ|キャップ|ブッシング/.test(x.name)?'plug':/バルブ|弁/.test(x.name+x.sheet)?'valve':/配管|直管|鋼管|パイプ/.test(x.name+x.sheet)?'pipe':'box';return materialIcon(p,x.name)}
function heading(x){return itemIcon(x)+esc(x.name)+(x.tree?.includes('90°')&&!x.name.includes('90°')?' 90°':'')}
 const v=$('voice'),heard=$('heard'),result=$('result'),listen=$('listen'),byKey=$('speakByKey'),again=$('speakAgain'),other=$('otherWords'),external=$('externalVoice')
 const more=$('voiceMore'),help=$('voiceHelp')
 listen.innerHTML='<i></i><i></i>'+mic
 // ready 押すのを待つ / listen 聞き取り / busy 文字にする / fail 失敗 / type 文字で入力 / answer 増減以外の返事 / review 確認
 const mode=m=>{v.dataset.mode=m;v.scrollTop=0}
 const reviewing=()=>v.dataset.mode==='review'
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
 const status=(t,why='')=>{$('voiceStatus').textContent=t;$('voiceWhy').textContent=why}
 function stopVoice(){
   speechVersion++;clearTimeout(watchdog);localMic?.cancel()
   const r=recognition;recognition=null;listening=false
   if(r){
     r.onresult=r.onstart=r.onaudiostart=r.onend=r.onerror=r.onnomatch=null
     try{r.abort()}catch{}
   }
   listen.disabled=false;listen.classList.remove('live');listen.setAttribute('aria-label','もう一度話す')
   heard.readOnly=false
 }
 const denied=()=>permission?.state==='denied'
 const canSpeak=()=>!denied()&&!!(Speech()||localMic?.enabled())
 const canOpen=()=>embedded()&&typeof sdk()?.openWindow==='function'
 // 話せない理由と、次に押す物だけを出す。ほかの方法は「マイクが使えない時」に畳む。
 function fail(title,why='',retry=true){
   stopVoice();result.replaceChildren()
   const speak=retry&&canSpeak()
   const restore=!heard.value.trim()&&priorSpeech?priorSpeech:'';priorSpeech=''
   setupMic.hidden=!localMic?.capable()||localMic.enabled()||denied()
   external.hidden=!canOpen()
   resetMic.hidden=!localMic?.enabled()
   again.textContent='もう一度話す';again.hidden=!speak
   help.append(...(speak?[]:!setupMic.hidden?[setupMic]:!external.hidden?[external]:[]))
   if(speak||help.firstChild!==setupMic)more.lastElementChild.prepend(setupMic)
   if(help.firstChild!==external)$('micTip').before(external)
   explainMic();more.open=false
   status(title,why);mode('fail')
   alternatives(restore?[restore]:[])
 }
 function typing(focus=true){
   stopVoice();result.replaceChildren();alternatives([])
   again.textContent='声で入力';again.hidden=!canSpeak()
   status('');mode('type')
   if(focus){heard.focus();heard.setSelectionRange(heard.value.length,heard.value.length)}
 }
 byKey.onclick=()=>{if(saving)return;cue('press');typing()}
 again.onclick=()=>{if(saving)return;cue('press');startVoice()}
 external.onclick=async()=>{
   if(redirecting||saving)return
   const base=field?new URL(ctx.works?'/works/':'/',location.origin):new URL('./',location.href)
   if(field)base.searchParams.set('site',ctx.homeSite())
   base.searchParams.set('input','voice')
   stopVoice();redirecting=true;external.disabled=true
   try{
     await sdk().openWindow({url:base.href,external:true})
     status('開いた画面で続けてください','初回はログインが必要な場合があります。')
   }catch{
     fail('ブラウザを開けませんでした','',false)
   }finally{redirecting=false;external.disabled=false}
 }
 function alternatives(texts){
   other.replaceChildren();other.hidden=true
   for(const text of [...new Set(texts)].slice(0,3)){
     if(!text||text===heard.value)continue
     if(!other.childElementCount){other.hidden=false;other.append('こちらですか？')}
     const button=document.createElement('button');button.type='button';button.textContent=text
     button.onclick=()=>{heard.value=text;other.hidden=true;cue('select');voiceChoices()}
     other.append(button)
   }
 }
 // 許可はブラウザに任せる。保存するのは入力方法だけで、録音や許可の代用には使わない。
 const prefKey='stock.speech.keyboard.v1'
 let preferKeys=false,permission=null
 try{preferKeys=localStorage.getItem(prefKey)==='1'}catch{}
 const pickKeys=$('preferKeys')
 function rememberKeys(on){
   preferKeys=pickKeys.checked=on;v.classList.toggle('keys',on)
   try{if(on)localStorage.setItem(prefKey,'1');else localStorage.removeItem(prefKey)}catch{}
 }
 pickKeys.checked=preferKeys;v.classList.toggle('keys',preferKeys)
 pickKeys.onchange=()=>rememberKeys(pickKeys.checked)
 const micSetting=()=>/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
   ?'Safariのページメニュー → Webサイトの設定 → マイク →「許可」':'ブラウザのサイトの設定 → マイク →「許可」'
 function explainMic(){
   $('micTip').textContent='毎回「許可」が出る時は、'+micSetting()+'にします。'
 }
 // マイクを起動せず、ブラウザが現在の状態を提供する場合だけ参照。
 async function checkMic(){
   try{const current=await navigator.permissions?.query({name:'microphone'});if(current)permission=current}catch{}
 }
 checkMic()
 window.addEventListener('pageshow',checkMic)
 const micStatus=()=>permission?.state==='prompt'?'「許可」を押してください':'準備中…'
 const localMic=window.StockDeviceMic
 const setupMic=$('deviceVoice'),resetMic=$('resetVoice')
 function refused(){fail('マイクが使えません',micSetting()+'にしてください。',false)}
 function waiting(){
   result.replaceChildren();alternatives([])
   v.classList.remove('hasWords');heard.readOnly=true;heard.value=''
   listen.setAttribute('aria-label','聞き取りを終える')
   status(micStatus());mode('listen')
 }
 function startLocal(){
   if(!v.open||saving||!localMic?.capable())return
   if(denied()){refused();return}
   stopVoice();priorSpeech=heard.value
   const epoch=++speechVersion
   const ok=()=>v.open&&epoch===speechVersion
   waiting()
   listen.onclick=()=>{if(localMic.active()){localMic.finish();cue('press')}else startVoice()}
   let busy=false,recording=false
   localMic.record({
     starting(){if(ok())status(micStatus())},
     live(){recording=true;if(ok()){listen.classList.add('live');status('話してください')}},
     busy(){if(ok()){busy=true;listen.disabled=true;listen.classList.remove('live');status('確認中…');mode('busy')}},
     progress(mb){
       if(!ok())return
       $('voiceWhy').textContent=mb?'日本語の聞き取りを準備中　'+mb+'MB':''
     },
     failed(reason){if(ok())fail('聞き取れませんでした',reason)},
     done(text){
       if(!ok())return
       stopVoice();priorSpeech='';heard.value=text;voiceChoices()
     }
   })
 }
 setupMic.onclick=()=>{cue('press');startLocal()}
 resetMic.onclick=()=>{localMic.reset();cue('back');fail('標準の音声入力に戻しました')}
 function startVoice(){
   if(!v.open||recognition||saving||localMic?.active())return
   if(denied()){refused();return}
   if(localMic?.enabled()){startLocal();return}
   const Engine=Speech()
   if(!Engine){fail('ここでは標準の音声入力が使えません','',false);return}
   priorSpeech=heard.value
   let r,ending=false,alternates=[]
   const epoch=++speechVersion
   const current=()=>epoch===speechVersion&&r===recognition&&v.open
   const after=(delay,fn)=>{clearTimeout(watchdog);watchdog=setTimeout(()=>{if(current())fn()},delay)}
   const done=()=>{
     if(!current())return
     if(!heard.value.trim()){fail('聞き取れませんでした');return}
     stopVoice();priorSpeech='';voiceChoices()
     // 品名かサイズが決まらない時だけ、ほかの聞き取り候補を見せる。
     if(!reviewing()||v.dataset.need)alternatives(alternates)
   }
   function finish(){
     if(!current()||ending)return
     ending=true;listen.disabled=true
     listen.classList.remove('live');if(!heard.value.trim())status('確認中…');mode('busy')
     after(2400,done)
     try{r.stop()}catch{done()}
   }
   const live=()=>{
     if(!current()||ending||listening)return
     listening=true;listen.classList.add('live');status('話してください')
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
       if(text){heard.value=text;v.classList.add('hasWords');status(text);alternates=[1,2,3].map(option)}
       if(text&&parts.every(p=>p.isFinal!==false))done()
     }
     r.onerror=e=>{
       if(!current())return
       if(ending&&heard.value.trim()){done();return}
       if(e.error==='not-allowed'){refused();return}
       const reason={'service-not-allowed':'ここでは標準の音声入力が使えません','audio-capture':'ほかのアプリがマイクを使っていないか確かめてください。','network':'電波の良い所でもう一度お試しください。','language-not-supported':'日本語の聞き取りに対応していません。'}[e.error]||''
       if(e.error==='service-not-allowed')fail(reason,'',false)
       else fail('聞き取れませんでした',reason,e.error!=='language-not-supported')
     }
     r.onnomatch=r.onend=done
     waiting()
     after(11000,()=>fail('マイクが動きませんでした'))
     listen.onclick=()=>{if(recognition){finish();cue('press')}else{cue('press');startVoice()}}
     r.start()
   }catch{fail('マイクが動きませんでした')}
 }
 const noticeKey='stock.speech.notice.v1'
 function openVoice(start=true){
   stopVoice();priorSpeech='';heard.value='';result.replaceChildren();alternatives([]);help.replaceChildren()
   more.lastElementChild.prepend(setupMic);$('micTip').before(external);v.classList.remove('hasWords')
   let seen=false
   try{seen=localStorage.getItem(noticeKey)==='1';localStorage.setItem(noticeKey,'1')}catch{}
   $('voiceNotice').hidden=seen||preferKeys||!canSpeak()
   open('voice')
   if(start&&preferKeys)typing()
   else if(start||!canSpeak())startVoice()
   else{status('押して話してください');listen.setAttribute('aria-label','話す');mode('ready')}
 }
 v.onclose=()=>{if(!v.open){stopVoice();heard.value='';priorSpeech='';result.replaceChildren();alternatives([])}}
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden&&(recognition||localMic?.active()))fail('聞き取りを止めました')
 })
 window.addEventListener('pagehide',stopVoice)
 $('talk').onclick=()=>guard(()=>openVoice())
 heard.oninput=()=>{if(!heard.value.trim())priorSpeech=''}
 heard.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('typedNext').click()}}
 $('typedNext').onclick=()=>{if(saving||v.dataset.mode!=='type')return;heard.blur();cue('press');voiceChoices()}
 listen.onclick=()=>{cue('press');startVoice()}
 function offer(label,fn,style='outline'){
   const b=document.createElement('button');b.type='button';b.className='wide '+style
   b.textContent=label;b.onclick=()=>{if(v.open&&!b.hidden&&b.isConnected&&!saving&&!recognition&&!localMic?.active()){stopVoice();v.close();fn()}};result.append(b)
 }
 function tip(t){if(t){const p=document.createElement('p');p.textContent=t;result.append(p)}}
 // 聞き取り結果は編集用。更新を送る操作は独立した確定ボタンだけにする。
 function voiceCard(q){
   const catalog=entry.directory.browse(ctx.items())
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
   // もともと「組」や「巻」で数える物だけは、その数を使う。
   const pack=/^([1-9]\d*)(\D+)$/.exec(q.packed||''),own=pack&&selected?.unit===pack[2]?+pack[1]:0
   const initial={key:unique?idOf(unique):'',id:selected?.id||'',size:q.unclearSize?'':q.size||'',
     n:q.qty>0&&q.qty<=50?q.qty:own<=50?own:0,dir:q.action==='in'?1:q.action==='out'?-1:0}
   let state={...initial}
   const here=siteForVoice(),original=heard.value
   let allNames=false,changed=false,tab='',sequence=0,dispose=false,lastChoice=null
   const verb=()=>state.dir<0?'持ち出す':'補充する'
   const editor=document.createElement('div')
   editor.id='voiceEdit'
   editor.innerHTML=
     '<button id="vWhat" type="button" aria-controls="vOptions"><span class="vIcon"></span><strong></strong>'+
       '<svg class="pen" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M4 20l1-4L16 5l3 3L8 19z"/></svg></button>'+
     '<p class="vHint" hidden></p>'+
     '<div id="vOptions" hidden></div>'+
     '<div id="vSteps" role="group" aria-label="個数">'+
       '<button type="button" id="vLess" aria-label="1個減らす">−</button>'+
       '<button id="vQty" type="button" aria-controls="vNumbers"></button>'+
       '<button type="button" id="vMore" aria-label="1個増やす">＋</button>'+
     '</div>'+
     '<div id="vNumbers" hidden></div>'+
     '<div id="vMode" role="group" aria-label="操作"><button id="vOut" type="button">持ち出し</button><button id="vIn" type="button">補充</button></div>'+
     '<div id="vEffect" role="status"></div>'+
     '<div id="vSend"></div><div id="vError" class="issue" role="alert"></div>'
   result.replaceChildren(editor)
   const current=()=>editor.isConnected&&v.open&&!saving&&!dispose&&!recognition&&!localMic?.active()
   const group=()=>grouped.get(state.key)||[]
   const material=()=>group().find(x=>x.id===state.id)
   const missing=()=>!state.key?'name':!material()?'size':!state.n?'qty':''
   const ui={}
   for(const el of editor.querySelectorAll('[id]'))ui[el.id]=el
   const {vWhat,vQty,vLess,vMore,vOut,vIn,vOptions,vNumbers,vEffect,vSend,vError,vMode}=ui
   const trigger={name:vWhat,size:vWhat,qty:vQty}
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
   // 決まらなかった時だけ、聞こえた言葉を見せる。
   function said(){const p=document.createElement('p');p.className='vSaid';p.textContent='「'+original.trim()+'」';vOptions.append(p)}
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
     caption(vOptions,'どれですか？')
     if(original.trim())said()
     const panel=document.createElement('div');panel.className='editChoices names';vOptions.append(panel)
     const close=s=>entry.nameKey(s).replace(/白$/,'')
     const relevant=first.filter(x=>q.references?.has(idOf(x)))
     const near=first.filter(x=>close(x.name).length>1&&close(q.name).includes(close(x.name)))
     const exists=first.filter(x=>grouped.get(idOf(x)).some(y=>y.qty>0))
     const likely=[...new Set([...matches,...relevant,...near,...exists])]
     const ordered=allNames||!likely.length?[...new Set([...likely,...first])]:likely
     if(ordered.length<first.length)option(vOptions,'ほかの品名も見る',()=>{allNames=true;draw()}).className='vOther'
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
     caption(vOptions,label(group()[0])+'のサイズは？')
     if(!state.id&&original.trim())said()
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
       small.textContent='残り'+x.qty+x.unit
       b.append(small);b.setAttribute('aria-label',(x.spec||'規格なし')+'を選ぶ（残り'+x.qty+(x.unit||'個')+'）')
     }
     option(vOptions,'品名を変える',()=>{tab='name';draw()}).className='vOther'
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
     btn.id='voiceOK';btn.className=d<0?'':'in'
     const unit=x.unit||'個'
     btn.innerHTML=esc(state.n+unit+' '+verb())+'<small>'+'残り '+esc(x.qty+' → '+(x.qty+d)+unit)+'</small>'
     const face=btn.innerHTML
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
         controls.forEach(b=>b.disabled=false);btn.innerHTML=face
       }
     }
     vSend.append(btn)
   }
   function draw(){
     sequence++
     vSend.replaceChildren();vError.textContent='';vEffect.replaceChildren()
     const m=group()[0],x=material(),u=x?.unit||m?.unit||'個'
     v.dataset.need=!state.key||!x?'1':'';editor.dataset.tab=tab
     editor.querySelector('.vIcon').innerHTML=m?itemIcon(m):''
     vWhat.setAttribute('aria-expanded',String(tab==='name'||tab==='size'));vQty.setAttribute('aria-expanded',String(tab==='qty'))
     const title=m?label(m)+(x?' '+(x.spec||'規格なし'):''):'品名を選ぶ'
     vWhat.querySelector('strong').textContent=title;vWhat.setAttribute('aria-label','品名とサイズを変更　'+title)
     vQty.setAttribute('aria-label','個数を変更　'+(state.n?state.n+u:'未選択'))
     vQty.classList.toggle('blank',!state.n);vQty.innerHTML=state.n?state.n+'<small>'+esc(u)+'</small>':'何個？'
     vLess.disabled=state.n<=1;vMore.disabled=state.n>=50
     marks(vOut,state.dir===-1);marks(vIn,state.dir===1)
     for(const b of result.querySelectorAll(':scope > button'))b.hidden=changed||state.dir!==initial.dir
     // 品名かサイズが違う時だけ、話し直せるようにする。
     again.hidden=!canSpeak()||tab!=='name'&&tab!=='size'
     vOptions.replaceChildren();vNumbers.replaceChildren()
     vOptions.hidden=tab!=='name'&&tab!=='size';vNumbers.hidden=tab!=='qty'
     if(q.packed)hint(tab==='qty'&&!state.n?'「'+q.packed+'」は何個ですか？':'')
     if(tab==='name')listNames()
     if(tab==='size')listSizes()
     if(tab==='qty')listCounts()
     if(tab)return
     const d=state.dir*state.n
     vMode.classList.toggle('ask',!!x&&!state.dir)
     const issue=!state.key?'品名を選んでください':!x?'サイズを選んでください':!state.dir?'持ち出しですか？ 補充ですか？':!state.n?'何個ですか？':
       x.qty+d<0?(x.qty?'残り'+x.qty+u+'です':'在庫がありません'):x.qty+d>9999?'入れられるのは9999個までです':''
     if(!issue)saveButton(x,d)
     else if(d&&x){const b=document.createElement('div');b.className='vBlocked';b.textContent=issue;vSend.append(b)}
     else vEffect.textContent=issue
   }
   vWhat.onclick=()=>showTab('size');vQty.onclick=()=>showTab('qty')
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
   function hint(t){const h=editor.querySelector('.vHint');h.textContent=t;h.hidden=!t}
   if(q.fromPhoto){
     const sizeHint=q.tagSize&&group().some(x=>entry.specKey(x.spec)===q.tagSize)?'サイズ候補 '+q.tagSize+'。':''
     hint(sizeHint+'品名とサイズを確かめてください')
   }
   const fixes=(q.fixes||[]).filter(f=>!f.includes('未選択'))
   if(!q.packed&&fixes.length)hint(fixes.join('、')+'として表示しています')
   tab=missing();draw()
 }
 function beginEdits(q){
   again.textContent='話し直す'
   status('');mode('review');voiceCard(q)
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
   result.replaceChildren();alternatives([])
   const text=heard.value.trim()
   if(saving||recognition||localMic?.active())return
   if(!text){beginEdits({});return}
   const pool=ctx.items(),q=entry.understand(text,pool)
   entry.directory.voice(q,text,pool)
   const {action,rows,name,size,qty}=q
   const desc=x=>(entry.equivalent(ctx.label(x.sheet),x.name)?'':ctx.label(x.sheet)+' ／ ')+x.name+' '+x.spec
   // 在庫照会・削除・相談から直接増減へ進めない。
   if(action==='support'||action==='stop'||action==='new'||action==='remove'||action==='find'&&(q.query||!qty&&!q.fixes?.length&&!q.unclearSize)){
     again.textContent='話し直す';again.hidden=!canSpeak()
     status('「'+text+'」');mode('answer')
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
       tip('見つかりませんでした')
       if(name&&size&&!q.query)offer('＋ '+name+' '+size+' を新しく登録',()=>draft(null,size,'',name))
     }
     return
   }
   beginEdits(q)
   if(action==='in'&&name&&!q.unclearSize){
     const groups=new Map(q.sameName.map(x=>[JSON.stringify([x.sheet,x.name]),x]))
     const candidate=entry.directory.browse(pool).some(x=>entry.equivalent(x.name,name)&&entry.specKey(x.spec)===entry.specKey(size))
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
 #confirm .cfl{max-height:40vh;max-height:40dvh;overflow:auto}
 .empty #seeAll{display:block;margin:14px auto 0;padding:12px 20px;font:inherit;font-weight:700;border:1px solid #b4cce5;color:#185ca4;background:white;border-radius:13px}
 @media(max-width:370px){
   header .titleRow{gap:4px}
   header .titleRow h1{font-size:15px}
   header #have:not([hidden]){padding:5px 8px;gap:4px;font-size:14px}
   header .titleRow #sndOpen:not([hidden]){width:38px;height:38px}
   header .titleRow #infoOpen:not([hidden]){min-width:38px}
   .tag .row .sampleSpec{font-size:14px}
 }
 @media(prefers-reduced-motion:reduce){#voice #listen i{animation:none}.tag.enter{animation:none}}
 #voice{overscroll-behavior:contain;padding:14px 18px calc(18px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0}
 #voice .top{position:sticky;top:-14px;z-index:2;margin:0;height:0;justify-content:flex-end}
 #voice .top h3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 #voice .top .close{width:44px;height:44px;flex:none;margin:36px -8px 0 0;background:none;color:#3d5a74}
 #voice [hidden],#voice p:empty{display:none!important}
 #voice .place{margin:7px 46px 0;font-size:14px;color:#4c6c86}#voice .place+#listen{margin-top:22px}
 /* 今の1つに要る物だけを出す */
 #voice:not([data-mode=ready],[data-mode=listen],[data-mode=busy],[data-mode=fail]) #listen,
 #voice:not([data-mode=listen]) #voiceEg,#voice.hasWords #voiceEg,
 #voice:not([data-mode=type]) :is(#heard,#typedNext),
 #voice:not([data-mode=fail],.keys[data-mode=type]) :is(#voiceMore,#voiceHelp),
 #voice:is([data-mode=type],[data-mode=review],[data-mode=answer]) #voiceNotice,
 #voice:is([data-mode=listen],[data-mode=busy],[data-mode=ready]) #speakAgain,
 #voice:not([data-mode=ready],[data-mode=listen],[data-mode=fail]) #speakByKey{display:none}
 #voice #listen{position:relative;display:grid;place-items:center;width:112px;height:112px;min-height:0;padding:0;margin:38px auto 24px;border:0;border-radius:50%;background:#007464;color:#fff}
 #voice #listen svg{position:relative;width:52px;height:52px}
 #voice #listen i{position:absolute;inset:0;border-radius:50%;background:#007464;opacity:0}
 #voice #listen.live i{animation:micWave 1.8s ease-out infinite}
 #voice #listen.live i+i{animation-delay:.9s}
 @keyframes micWave{0%{opacity:.3}to{transform:scale(1.65);opacity:0}}
 #voice:is([data-mode=fail],[data-mode=busy]) #listen{background:#dfe7ee;color:#5b7489;opacity:1}
 #voice #voiceStatus{margin:0 0 4px;font-size:23px;font-weight:800;line-height:1.4;color:#133757;text-align:center;overflow-wrap:anywhere;text-wrap:balance}
 #voice[data-mode=answer] #voiceStatus{font-size:19px;padding:8px 44px}
 #voice :is(#voiceEg,#voiceWhy){margin:4px 0 0;font-size:15px;line-height:1.55;color:#4c6c86;text-align:center;text-wrap:balance}
 #voice #voiceNotice{margin:14px 0 0;font-size:12px;line-height:1.5;color:#51647c;text-align:center;text-wrap:balance}
 #voice #heard:focus-visible{outline:3px solid #7db4ee;outline-offset:2px}
 #voice #heard{display:block;height:58px;margin:50px 0 12px;padding:0 15px;border:2px solid #9fc1e2;border-radius:15px;font-size:18px}
 #voice :is(#typedNext,#deviceVoice,#externalVoice,#voiceOK,.vBlocked){display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;width:100%;min-height:62px;margin:0;border:0;border-radius:17px;background:#125daa;color:#fff;font-size:19px;font-weight:800;line-height:1.3;overflow-wrap:anywhere}
 #voice :is(#deviceVoice,#voiceOK) small{font-size:14px;font-weight:600;font-variant-numeric:tabular-nums}
 #voice .speechActions{display:flex;justify-content:center;gap:6px;margin:12px 0 0}
 #voice .speechActions button{flex:1;min-height:46px;border:0;background:none;color:#185b9a;font-size:16px;font-weight:700}
 #voice[data-mode=fail] .speechActions{flex-direction:column;margin-top:20px}
 #voice[data-mode=fail] #voiceHelp:empty+.speechActions #speakAgain[hidden]+#speakByKey{flex:none;width:100%;min-height:62px;border-radius:17px;background:#125daa;color:#fff;font-size:19px;font-weight:800}
 #voice[data-mode=fail] #speakAgain{flex:none;width:100%;min-height:62px;border-radius:17px;background:#007464;color:#fff;font-size:19px;font-weight:800}
 #voice #voiceHelp{margin-top:18px}#voice #voiceHelp:empty{display:none}
 #voice #voiceMore{margin-top:6px;font-size:15px;color:#36556f}
 #voice #voiceMore summary{display:flex;align-items:center;justify-content:center;min-height:44px;color:#4c6c86;cursor:pointer;list-style:none}
 #voice #voiceMore summary::-webkit-details-marker{display:none}
 #voice #voiceMore summary::after{content:'';width:7px;height:7px;margin:-4px 0 0 9px;border:solid;border-width:0 2px 2px 0;transform:rotate(45deg)}
 #voice #voiceMore[open] summary::after{margin-top:5px;transform:rotate(225deg)}
 #voice #voiceMore>div{display:grid;gap:9px;padding:4px 0}
 #voice #voiceMore button{width:100%;min-height:52px;margin:0;border:0;border-radius:14px;background:#eef5ff;color:#125592;font-size:16px;font-weight:700}
 #voice #voiceMore p{margin:0;line-height:1.6}
 #voice #voiceMore label{display:flex;align-items:center;gap:9px;min-height:44px}
 #voice #voiceMore input{width:22px;height:22px;flex:none;margin:0;accent-color:#125daa}
 #voice #otherWords{margin-top:14px;font-size:14px;color:#4c6c86}
 #voice #otherWords button{width:100%;margin:7px 0 0;min-height:48px;overflow-wrap:anywhere}
 #voice #result{margin:0}
 #voice #result p{margin:7px 0;color:#435c75;line-height:1.55;text-align:center}
 #voice #result>button{width:100%;min-height:50px;margin:9px 0 0;border-radius:14px;overflow-wrap:anywhere;line-height:1.5}
 #voice #voiceEdit{color:#133757}
 #voice #voiceEdit button{touch-action:manipulation;overflow-wrap:anywhere}
 #voice #voiceEdit button:focus-visible{outline:3px solid #7db4ee;outline-offset:2px}
 #voice #voiceEdit button:disabled{opacity:.35}
 #voice #vWhat{display:flex;align-items:center;justify-content:flex-start;gap:12px;width:calc(100% - 44px);min-height:56px;margin:0 0 12px;padding:2px 0;border:0;background:none;color:#133757;text-align:left}
 #voice .vIcon:empty{display:none}#voice .vIcon svg{display:block;width:46px;height:46px}
 #voice #vWhat strong{font-size:25px;font-weight:800;line-height:1.25}
 #voice #vWhat .pen{flex:none;width:19px;height:19px;color:#6b8aa5}
 #voice #voiceEdit:is([data-tab=name],[data-tab=size]) #vWhat{display:none}
 #voice #voiceEdit .vHint{margin:-2px 0 10px;font-size:14px;text-align:left}
 #voice #vSteps{display:grid;grid-template-columns:72px minmax(0,1fr) 72px;gap:10px;align-items:center;margin:0 0 14px}
 #voice #vSteps button{min-height:66px;margin:0;padding:0;border:0;border-radius:18px;background:#eff3f7;color:#2a4a65;font-size:32px;font-weight:700;line-height:1}
 #voice #vSteps #vMore{background:#e4f0ff;color:#075cae}
 #voice #vSteps #vQty{display:flex;align-items:baseline;justify-content:center;gap:3px;padding-top:12px;background:none;color:#133757;font-size:42px;font-weight:800;font-variant-numeric:tabular-nums}
 #voice #vSteps #vQty small{font-size:18px}#voice #vSteps #vQty.blank{padding-top:20px;color:#125daa;font-size:24px}
 #voice #vMode{display:grid;grid-template-columns:1fr 1fr;padding:4px;margin:0 0 14px;border-radius:15px;background:#edf2f7}
 #voice #vMode button{min-height:50px;margin:0;border:0;border-radius:12px;background:none;color:#486580;font-size:17px;font-weight:750}
 #voice #vMode button[aria-pressed=true]{background:#fff;color:#125daa;box-shadow:0 1px 5px #18395a2e}
 #voice #vMode #vIn[aria-pressed=true]{color:#007464}
 #voice #vMode.ask{box-shadow:0 0 0 2px #125daa}#voice #vMode.ask button{color:#125daa}
 #voice #voiceOK.in{background:#007464}
 #voice #voiceEdit .vBlocked{background:#e4ebf2;color:#55708a}
 #voice #vEffect{text-align:center;font-weight:700;font-size:16px;color:#125daa}#voice #vEffect:empty{display:none}
 #voice #vError:not(:empty){padding:12px 0 0;line-height:1.55}
 #voice :is(#vOptions,#vNumbers){margin-bottom:12px}
 #voice #voiceEdit:is([data-tab=name],[data-tab=size]) :is(#vSteps,#vMode),#voice #voiceEdit[data-tab=qty] #vMode{display:none}
 #voice #vOptions>p:first-child{padding:8px 46px 0 0}
 #voice #voiceEdit #vOptions .vSaid{margin:-4px 0 12px;font-size:15px;font-weight:600;color:#4c6c86}
 #voice #vOptions{display:flex;flex-direction:column}
 #voice .vOther{order:9;width:100%;min-height:48px;margin:8px 0 0;border:0;background:none;color:#185b9a;font-size:16px;font-weight:700}
 #voice #voiceEdit :is(#vOptions,#vNumbers)>p{margin:0 0 9px;font-size:19px;font-weight:800;color:#133757;text-align:left}
 #voice .editChoices{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
 #voice .editChoices.names{grid-template-columns:repeat(2,minmax(0,1fr));max-height:46vh;max-height:46dvh;overflow:auto;overscroll-behavior:contain;padding:2px}
 #voice .editChoices button{width:auto;min-height:54px;margin:0;padding:6px 4px;border:1px solid #cddcea;border-radius:14px;background:#fff;color:#133757;font-size:16px;font-weight:700;line-height:1.35}
 #voice .editChoices.sizes button{flex-direction:column;gap:0;font-size:17px}
 #voice .editChoices small{font-size:12px;font-weight:600;color:#4c6c86}
 #voice .editChoices button[aria-pressed=true]{background:#155eaa;border-color:#155eaa;color:#fff}#voice .editChoices button[aria-pressed=true] small{color:#fff}
 #voice .editChoices .asDiameter{grid-column:1/-1}
 #voice .editChoices.amounts{grid-template-columns:repeat(4,minmax(0,1fr))}
 #voice .vNumberCustom{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:8px;margin-top:8px}
 #voice .vNumberCustom input{height:54px;margin:0;text-align:center;border-radius:14px}
 #voice .vNumberCustom button{min-height:54px;margin:0;border:0;border-radius:14px;background:#125daa;color:#fff;font-size:16px}
 @media(max-width:360px){#voice{padding-inline:13px}#voice #vWhat strong{font-size:21px}#voice .editChoices button{font-size:15px}}
 header #infoOpen[hidden],header #have[hidden]{display:none!important}
 #infoMenu #homeGuide{margin:2px 0 10px}
 #infoMenu #supportOpen{margin:0 0 4px;min-height:48px}
 #infoMenu #homeDone{display:block;margin:8px auto 0;text-decoration:none}
 #infoMenu #homeDone[hidden]{display:none!important}
 #infoMenu #voiceNote{font-size:13px;line-height:1.5;color:#51647c;margin:16px 0 0;text-align:center}

 #support .buttons button{font-size:15px;min-height:43px}
 #support textarea{width:100%;font:inherit;line-height:1.55;min-height:96px;color:#173450;border:1px solid #a7bdd2;border-radius:10px;padding:12px;resize:vertical}
 #suggestion,#reviewText{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.55;background:#edf5ff;padding:13px;border-radius:11px;margin:10px 0}
 #supportMessage{font-weight:700;color:#085d53}#support .issue{font-size:14px}
 #suggestion{font-size:15px}
 `
 popup('infoMenu','ご案内','<button id="supportOpen" class="wide" type="button">困った・改善を伝える</button><p id="voiceNote">音声入力の'+speechNotice+'</p>')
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
  [/タブ|種類.*(追加|まとめ|移動|順|統合)/,'右上のⓘから「分類の管理」で登録済みの分類を選び、名前の変更・移動・統合ができます。よく使った分類は翌日から左に並びます。'],
  [/マイク.*(毎回|許可|承認)|毎回.*(マイク|音声)/,'許可の期間はブラウザ側で決まります。毎回聞かれる場合は「音声入力」の「文字で入力」を押し、キーボードのマイクで話すこともできます。'],
  [/^(?!.*注文).*(現物|資材を撮影|継手.*撮|写真.*(品名|資材)|資材.*写真|ラベル|形から)/,'撮影は注文書に対応しています。現物は「検索」から品名・型式・規格で探せます。'],

  [/(?=.*(?:音声|聞き取|マイク|聞き間違))(?=.*(?:違|間違|まちが|直し|直す|修正|訂正|変え|もど|戻|やり直|ミス))/,'確定前なら、違う品名・サイズ・個数をタップして直せます。個数は＋と−でも変えられます。持ち出し・補充と残りを見て確定します。確定後なら「最近の記録」でその1件の「戻す」を2回押します。'],
  [/ログイン|認証/,'ログイン中はそのまま在庫が開きます。初回や期限切れのときは本人確認が必要です。'],
  [/ホーム画面|ショートカット/,'右上のⓘにある「ホーム画面に置く」から置けます。置いた後は表示されません。'],
  [/間違|まちが|元に戻|取消|取り消|やり直|もどし/,'「最近の記録」で該当する増減の「戻す」を押し、内容を確認してもう一度押します。削除した行は新規登録してください。'],
  [/消した行|消した資材|消してしま|消えた|削除済/,'「最近の記録」で削除時の品名と残数を確認し、右上のⓘの「＋ 新しい資材・分類を登録」から登録し直してください。'],
  [/注文|撮影|写真|一括|一気|読[みめ]取/ ,'下の「注文書」から撮影するか写真を選び、届いた物をタップします。数が違う時は、数を押すと直せます。最後に「入荷する」を押します。'],
  [/マイク|音声|話す|聞き取/,'「音声入力」を押すと聞き取りが始まります。許可を求められたら許可して、品名・サイズ・個数・操作を話してください。違う所をタップすると選び直せます。残りを確かめて、下の「持ち出す」か「補充する」を押します。反応しない場合は「この端末のマイクで話す」が出ていたら押してください。キーボードのマイクでも入力できます。'],
  [/消す|削除|消したい|いらない/,'規格名を押し「品名・規格の編集と削除」を開きます。持ち出すときは−を押します。'],
  [/サイズ|規格|口径/,'規格名を押して「サイズ追加」を選びます。'],
  [/現場.*(追加|切替|変え|切り替え|選ぶ|違う)/,'使いたい現場のLINEグループにある専用リンクから開いてください。新しい現場の登録は、とわさんに現場名をお知らせください。'],
  [/誰が|だれが|名前.*(登録|入力|変更|確認)|記録.*名前/,field?'現場の専用リンクから開くと、現場と名前は自動で入ります。変更した人は「最近の記録」で見られます。':'名前はLINE WORKSから自動で入ります。変更した人は「最近の記録」で見られます。'],
  [/ゼロ|0個|在庫なし|見つから|表示され/ ,'在庫が0の規格は各分類の下にあります。「検索」で品番も探せます。'],
  [/新規|登録|新しい|資材を足/,'「検索」で見つからない場合は、検索結果の下から登録できます。'],
  [/持ち出|減ら|足し|補充|まとめて|増や|数量|何個/,'＋と−は押すとそのまま保存されます。数字を押すとまとめて増減できます。間違えたら「最近の記録」で戻せます。'],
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
 return {valid,heading,icon:itemIcon,guard,tabDraft,adjustRow:x=>adjust(x,x.qty?-1:1),draftRow:x=>draft(x),opened:()=>dialogs.some(d=>d.open),close:()=>{stopVoice();dialogs.forEach(d=>d.close())},
   access(ok,list){$('quick').hidden=!(ok&&list);$('infoOpen').hidden=!ok;home?.access(ok,list);sound?.(ok);if(ok&&list)resumeVoice()}}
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
