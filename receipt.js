// 写真と認識途中の文字はブラウザだけに保持。確定した明細と画像のハッシュだけを送る。
window.mountReceipts=function(ctx){
 const cue=name=>ctx.cue?.(name)
 const {$,esc,norm,spec}=ctx,style=document.createElement('style')
 const svg=(p,w=2)=>'<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>'
 const camera=svg('<path d="M3 7h4.500l2-3h5l2 3H21v13H3z"/><circle cx="12" cy="13" r="4"/>')
 const album=svg('<rect x="3" y="4" width="18" height="16" rx="2.500"/><circle cx="8.500" cy="9.500" r="1.700"/><path d="m4 18 5.500-5.500 3.500 3.500 3-3 4.500 4.500"/>')
 const check=svg('<path d="M5 12.500l4.500 4.500L19 7.500"/>',3.2)
 style.textContent=`
 #camera{grid-column:1/-1;min-height:43px;color:#14528e;border:1px solid #a9c6e4;background:#fff}
 #photo{width:min(590px,100%);padding:14px 18px calc(18px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;overscroll-behavior:contain;color:#133757}
 #photo .top{position:sticky;top:-14px;z-index:3;height:0;margin:0;justify-content:flex-end}
 #photo .top h3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 #photo .top .close{width:44px;height:44px;flex:none;margin:36px -8px 0 0;background:none;color:#3d5a74}
 #photo [hidden],#photo p:empty,#photo .issue:empty{display:none!important}
 #photo button{touch-action:manipulation;overflow-wrap:anywhere}
 #photo button:focus-visible,#photo input:focus-visible,#photo textarea:focus-visible{outline:3px solid #7db4ee;outline-offset:2px}
 #orderPlace{margin:7px 46px 0;font-size:14px;font-weight:700;color:#4c6c86;text-align:center}
 /* start 撮る / read 読み取り中 / fail 読めない / type 文字で入力 / pick 届いた物を選ぶ / name 品名を選ぶ */
 #photo>section{display:none}
 #photo[data-mode=start] #orderShot,#photo[data-mode=fail] #orderShot,#photo[data-mode=read] #orderRead,#photo[data-mode=fail] #orderRead,
 #photo[data-mode=type] #orderType,#photo[data-mode=pick] #orderPick,#photo[data-mode=name] #orderName{display:block}
 #photo .orderTwo{display:grid;grid-template-columns:1.35fr 1fr;gap:11px;margin:46px 0 4px}
 #photo .orderTwo button{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:10px;min-height:148px;margin:0;border:0;border-radius:22px;background:#eef5ff;color:#125592;font:inherit;font-size:18px;font-weight:800}
 #photo .orderTwo #shoot{background:#125daa;color:#fff}
 #photo .orderTwo svg{width:46px;height:46px}
 #photo[data-mode=fail] .orderTwo{margin-top:20px}#photo[data-mode=fail] .orderTwo button{min-height:96px}#photo[data-mode=fail] .orderTwo svg{width:32px;height:32px}
 #photo .orderLink{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;margin:6px 0 0;border:0;background:none;color:#185b9a;font:inherit;font-size:16px;font-weight:700}
 #photo[data-mode=start] #orderByKey{display:none}
 #photo .orderPaper{position:relative;width:fit-content;max-width:min(230px,62%);margin:34px auto 18px;overflow:hidden;border-radius:6px;box-shadow:0 7px 20px #1b3c5a33}
 #photo .orderPaper img{display:block;max-width:100%;max-height:230px}
 #photo .orderPaper i{position:absolute;left:0;right:0;top:-44px;height:44px;border-bottom:2px solid #2a86e0;background:linear-gradient(#2a86e000,#2a86e055);animation:orderScan 1.5s linear infinite}
 #photo[data-mode=fail] .orderPaper i{display:none}
 @keyframes orderScan{to{top:100%}}
 #photo #scanStatus{margin:0;font-size:23px;font-weight:800;line-height:1.4;text-align:center;font-variant-numeric:tabular-nums}
 #photo #orderRead:not(:has(img[src])){padding-top:50px}
 #photo #scanWhy{margin:4px 0 0;font-size:15px;line-height:1.55;color:#4c6c86;text-align:center;text-wrap:balance}
 #photo .orderHead{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:54px;padding-right:46px;margin-bottom:6px}
 #photo .orderHead b{font-size:21px;font-weight:800}
 #photo .orderHead button{min-height:44px;margin:0;padding:0 8px;border:0;background:none;color:#185b9a;font:inherit;font-weight:750}
 #photo .got{border:1.500px solid #d8e3ed;border-radius:16px;margin-bottom:8px;background:#fff}
 #photo .gotLine{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:8px;padding-right:9px}
 #photo .got .hit{display:grid;grid-template-columns:32px minmax(0,1fr);align-items:center;gap:11px;min-height:66px;margin:0;padding:7px 0 7px 12px;border:0;background:none;color:inherit;font:inherit;text-align:left}
 #photo .got .c{display:grid;place-items:center;width:32px;height:32px;border:2px solid #a9bccd;border-radius:50%;color:transparent}
 #photo .got .c svg{width:19px;height:19px}
 #photo .got strong{display:block;font-size:18px;font-weight:750;line-height:1.3}
 #photo .got small{display:block;font-size:13px;font-weight:600;line-height:1.45;color:#4c6c86;font-variant-numeric:tabular-nums}
 #photo .got small.warn{color:#a04f00}
 #photo .got.on{background:#e2f4f0;border-color:#63b8a6}
 #photo .got.on .c{background:#007464;border-color:#007464;color:#fff}
 #photo .got .n{min-width:70px;min-height:46px;margin:0;padding:0 8px;border:0;border-radius:12px;background:#eff4f9;color:inherit;font:inherit;font-size:19px;font-weight:800}
 #photo .got.on .n{background:#fff}
 #photo .got .n.ask{background:#fff1dc;color:#a04f00;font-size:16px}
 #photo .got .adj{padding:4px 10px 10px}
 #photo .gotStep{display:grid;grid-template-columns:58px minmax(0,1fr) 58px;gap:8px}
 #photo .gotStep button{min-height:54px;margin:0;border:0;border-radius:14px;background:#eff3f7;color:#2a4a65;font-size:26px;font-weight:700;line-height:1}
 #photo .gotStep button+input+button{background:#e4f0ff;color:#075cae}
 #photo .gotStep input{height:54px;margin:0;padding:0;border:1px solid #cddcea;border-radius:14px;background:#fff;font:inherit;font-size:24px;font-weight:800;text-align:center}
 #photo .gotMore{display:flex;justify-content:space-between;align-items:center;gap:8px}
 #photo .gotMore button{min-height:44px;margin:4px 0 0;padding:0 8px;border:0;background:none;color:#185b9a;font:inherit;font-weight:700}
 #photo .orderTools{display:flex;gap:6px}
 #photo #dupBox{margin:12px 0 0;padding:11px 13px;border-radius:14px;background:#fff1dc;color:#7c3f00;font-weight:700;line-height:1.5}
 #photo .orderGo{display:flex;align-items:center;justify-content:center;width:100%;min-height:62px;margin:12px 0 0;border:0;border-radius:17px;background:#125daa;color:#fff;font:inherit;font-size:19px;font-weight:800;line-height:1.35}
 #photo #applyOrder{position:sticky;bottom:0;background:#007464;box-shadow:0 0 0 8px #fff}
 #photo .orderGo:disabled,#photo #applyOrder:disabled{background:#e4ebf2;color:#55708a;opacity:1}
 #photo[data-saving] #applyOrder:disabled{background:#007464;color:#fff}
 #photo #orderAll{white-space:nowrap}
 @media(max-width:359px){#photo .orderHead b{font-size:18px}}
 #photo[data-locked] :is(#applyOrder,.orderTools,#orderAll){display:none}
 #photo[data-locked] #scanRows{pointer-events:none;opacity:.6}
 #photo .issue{margin:12px 0 0;font-size:15px;line-height:1.65}
 #photo #orderPaste{display:block;width:100%;height:132px;margin:50px 0 0;padding:12px 15px;border:2px solid #9fc1e2;border-radius:15px;font-size:18px;line-height:1.6;resize:none}
 #photo #orderName .orderHead{margin-bottom:0}
 #photo #nameRaw{margin:0 0 10px;font-size:15px;color:#4c6c86}
 #photo #nameSearch{width:100%;height:54px;margin:0 0 10px;padding:0 15px;border:2px solid #9fc1e2;border-radius:15px;font-size:18px}
 #photo #nameHits button{display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;min-height:54px;margin:0 0 7px;padding:6px 14px;border:1px solid #cddcea;border-radius:14px;background:#fff;color:#133757;font:inherit;font-size:17px;font-weight:700;text-align:left}
 #photo #nameHits small{flex:none;font-size:13px;color:#4c6c86}
 #photo #nameHits p{margin:14px 0;text-align:center;color:#4c6c86}
 #photo #nameNew{display:grid;grid-template-columns:1.6fr 1fr;gap:8px}
 #photo #nameNew input{height:54px;margin:0;border-radius:14px;font-size:17px}
 #photo #nameNew button{grid-column:1/-1;margin:0}
 @media(max-width:360px){#photo{padding-inline:13px}#photo .got strong{font-size:16px}}
 @media(prefers-reduced-motion:reduce){#photo .orderPaper i{animation:none;top:0}}
 `
 document.head.append(style)
 document.body.insertAdjacentHTML('beforeend',`<dialog class="stockDialog" id="photo" aria-labelledby="photoTitle">
 <div class="top"><h3 id="photoTitle">注文書から入荷</h3><button class="close" type="button" aria-label="注文書を閉じる" id="photoClose">×</button></div>
 <div id="orderPlace"></div>
 <section id="orderRead"><div class="orderPaper"><img id="imagePreview" alt="選んだ注文書"><i></i></div>
  <p id="scanStatus" role="status"></p><p id="scanWhy"></p></section>
 <section id="orderShot"><div class="orderTwo"><button type="button" id="shoot">${camera}<span>撮る</span></button><button type="button" id="upload">${album}<span>写真から</span></button></div>
  <button type="button" class="orderLink" id="orderByKey">文字で入力</button></section>
 <input type="file" accept="image/*" capture="environment" id="shootFile" hidden><input type="file" accept="image/*" id="uploadFile" hidden>
 <section id="orderType"><textarea id="orderPaste" maxlength="6000" aria-label="届いた物を文字で入力。1行に1品" placeholder="エルボ25A 10個&#10;チーズ20A 5個"></textarea>
  <button type="button" class="orderGo" id="readPaste">次へ</button><button type="button" class="orderLink" id="typeBack">もどる</button></section>
 <section id="orderPick"><div class="orderHead"><b>届いた物をタップ</b><button type="button" id="orderAll">全部</button></div>
  <div id="scanRows"></div>
  <div class="orderTools"><button type="button" class="orderLink" id="orderPhoto">写真を見る</button><button type="button" class="orderLink" id="scanMore">＋ 足す</button></div>
  <img id="orderBig" alt="選んだ注文書" hidden>
  <div id="dupBox" role="alert" hidden>この写真は、前に入荷しています。</div>
  <button type="button" class="orderGo" id="applyOrder"></button></section>
 <section id="orderName"><div class="orderHead"><b>どれですか？</b></div><p id="nameRaw"></p>
  <input type="search" id="nameSearch" aria-label="資材を探す" placeholder="エルボ25" autocomplete="off" enterkeyhint="search">
  <div id="nameHits"></div>
  <div id="nameNew" hidden><input id="newName" aria-label="品名" placeholder="品名" maxlength="55"><input id="newSize" aria-label="サイズ" placeholder="サイズ" maxlength="35"><button type="button" class="orderGo" id="newOK">この名前で足す</button></div>
  <button type="button" class="orderLink" id="nameOther">見つからない</button><button type="button" class="orderLink" id="nameBack">もどる</button></section>
 <div class="issue" role="alert"></div></dialog>`)
 const photo=$('photo'),sheet=$('scanRows'),scanStatus=$('scanStatus'),scanWhy=$('scanWhy'),err=photo.querySelector('.issue')
 const fileURL=$('imagePreview'),apply=$('applyOrder')
 $('orderBig').style.cssText='width:100%;border-radius:10px;margin:4px 0 0'
 const mode=m=>{photo.dataset.mode=m;photo.scrollTop=0}
 $('camera').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg>')
 const book=window.StockEntry.directory
 function fillOrder(row){
   const raw=String(row.raw||'').normalize('NFKC').replace(/[_＿]+/g,' ').trim()
   const counts=[...raw.matchAll(/(\d+)\s*(ケース|セット|パック|個|本|枚|台|巻|組|ケ|こ|コ|ヶ|点|箱|袋|束)/g)]
   const qty=counts.length===1?counts[0]:!counts.length&&raw.match(/\s+(\d+)\s*$/)
   const text=qty?raw.replace(qty[0],'').trim():raw
   if(!text||counts.length>1)return {...row,n:''}
   const subject=text.replace(/(45|90)\s*["“”″゜º](?=\s|\d|$)/g,'$1°')
   const hits=book.resolve(subject,ctx.items())
   // 箱や巻の数は、中に何個あるか分からない。勝手に個数にせず、本人に入れてもらう。
   const odd=!!qty?.[2]&&!/^[個ケこコヶ]$/.test(qty[2])
   const n=row.n||(qty?.[2]||(!row.unsure&&!/[¥￥円.,]|単価|価格|金額/.test(raw))?qty?.[1]:'')||''
   if(hits.length!==1){
     if(/(?:J|ジェイ|ジェー)[ー‐‑−-]?ハウジング/i.test(subject.replace(/\s/g,'')))return {...row,name:'',size:'',n:odd?'':n}
     if(hits.length>1&&row.name&&!ctx.items().some(x=>window.StockEntry.equivalent(row.name,x.name)&&window.StockEntry.specKey(row.size)===window.StockEntry.specKey(x.spec)))return {...row,name:'',n:odd?'':n}
     return {...row,n:odd?'':n}
   }
   const x=hits[0]
   const unit=qty?.[2]?.replace(/[ケこコヶ]/g,'個')
   return {...row,name:x.name,size:x.spec,n:unit&&unit!==x.unit?'':n}
 }
 const rowsMax=80
 // 打った言葉から品名とサイズを読む。音声入力と同じ読み方にそろえる。
 const guess=raw=>{const q=window.StockEntry.understand(raw,ctx.items());book.voice(q,raw,ctx.items());return {name:q.name||'',size:q.unclearSize?'':q.size||'',n:q.qty||''}}
 // 補った品名は sure を付けない。倉庫にある物と個数まで決まった時だけ、選んだ状態で始める。
 const pack=/\d+\s*(?:ケース|セット|パック|本|枚|台|巻|組|点|箱|袋|束)/
 const fillTyped=raw=>{
   const r=fillOrder({raw});if(r.name)return {...r,sure:true}
   const odd=pack.test(raw.normalize('NFKC')),g=guess(odd?raw.normalize('NFKC').replace(pack,' '):raw)
   // 「エルボ 20」の20は、サイズと個数の両方には使わない。
   const once=(raw.normalize('NFKC').match(/\d+/g)||[]).length===1&&!!g.size
   // 倉庫にも資料にも無い品名は、勝手に決めずに本人に選んでもらう。
   if(place(g).fresh)g.name=g.size=''
   return {...r,name:g.name,size:g.size,n:odd?'':g.n||(once?'':r.n),sure:false}
 }
 // 明細1件。on は「届いた」と本人が選んだ物だけ。最初は何も選ばない。
 let rows=[],opened=null,naming=null,repeat=false
 const unitOf=x=>book.unit(x)
 const count=r=>/^[1-9]\d{0,3}$/.test(String(r.n).normalize('NFKC').trim())?Number(String(r.n).normalize('NFKC')):0
 // 品名とサイズから、増やす先を1つに決める。
 function place(r){
   const entry=window.StockEntry
   const name=String(r.name||'').replace(/[\s　]+/g,' ').trim(),master=book.lookup({name,spec:spec(r.size||'')}),size=master?.spec||spec(r.size||'')
   if(!name||!size||size==='0A')return {missing:true}
   if([name,size].some(s=>/^[=+@-]/.test(s)))return {missing:true}
   let matches=ctx.items().filter(x=>entry.equivalent(x.name,name))
   const exact=matches.filter(x=>entry.nameKey(x.name)===entry.nameKey(name))
   if(exact.length)matches=exact
   if(new Set(matches.map(x=>x.sheet)).size>1)return {fail:'同じ名前が2つあります。在庫の画面で増やしてください'}
   const oldRows=matches.filter(x=>entry.specKey(x.spec)===entry.specKey(size))
   if(oldRows.length>1)return {fail:'同じサイズが2つあります。在庫の画面で増やしてください'}
   const old=oldRows[0]
   const savedName=old?.name||matches[0]?.name||master?.name||name
   const cat=old?.sheet||matches[0]?.sheet||master?.sheet||name
   if(!ctx.field&&cat.length>40)return {fail:'名前は40文字までです'}
   const key=old?'registered:'+old.id:JSON.stringify([entry.nameKey(savedName).replace(/白$/,''),entry.specKey(size)])
   const item=old||{name:savedName,spec:size,sheet:cat}
   return {old,name:savedName,cat,size:old?.spec||size,prior:old?.qty||0,key,unit:unitOf(item),fresh:!old&&!master}
 }
 function planOrder(){
   const plan=new Map()
   let errors=0
   for(const r of rows){
     if(!r.on)continue
     const at=place(r),n=count(r)
     if(at.missing||at.fail||!n){errors++;continue}
     if(!plan.has(at.key))plan.set(at.key,{old:at.old,name:at.name,cat:at.cat,size:at.size,prior:at.prior,delta:0})
     const target=plan.get(at.key);target.delta+=n
     if(target.prior+target.delta>9999)errors++
   }
   const list=[...plan.values()]
   return Object.assign(list,{errors,totals:plan})
 }
 // 画面の表示だけを今の内容に合わせる。入力中の欄は作り直さない。
 function paint(){
   // 使えない明細を先に外してから数える。残すと、ほかの明細まで入荷できなくなる。
   for(const r of rows)if(r.on){const at=place(r);if(at.missing||at.fail||!count(r))r.on=false}
   const plan=planOrder(),locked=!!photo.dataset.locked
   for(const r of rows){
     const at=place(r),n=count(r),{el}=r
     const ready=!at.missing&&!at.fail
     const total=r.on?plan.totals.get(at.key):null
     const over=total&&total.prior+total.delta>9999
     el.root.classList.toggle('on',!!r.on)
     el.hit.setAttribute('aria-checked',String(!!r.on))
     el.title.textContent=ready?at.name+' '+at.size:at.fail?r.name+' '+r.size:r.raw||[r.name,r.size].filter(Boolean).join(' ')||'品名を選ぶ'
     el.note.className=at.fail||at.missing||over||at.fresh?'warn':''
     el.note.textContent=at.fail||(at.missing?'タップして品名を選ぶ':over?'9999個を超えます':(at.fresh?'はじめての品名　':'')+(locked?'':total?at.prior+' → '+(total.prior+total.delta)+at.unit:!n&&r.raw?'「'+r.raw+'」':''))
     el.n.textContent=n?n+(at.unit||'個'):'何個？'
     el.n.classList.toggle('ask',!n);el.n.setAttribute('aria-label',el.title.textContent+'の数　'+(n?n:'未入力'))
     el.n.setAttribute('aria-expanded',String(opened===r));el.n.hidden=!ready
     el.adj.hidden=opened!==r||!ready
     el.less.disabled=n<=1;el.more.disabled=n>=9999
     if(document.activeElement!==el.input)el.input.value=n||''
   }
   const able=rows.filter(r=>{const at=place(r);return !at.missing&&!at.fail&&count(r)}),on=rows.filter(r=>r.on)
   $('orderAll').hidden=!able.length
   $('orderAll').textContent=able.length&&able.every(r=>r.on)?'全部はずす':'全部'
   $('orderPhoto').hidden=!fileURL.getAttribute('src')
   $('scanMore').disabled=rows.length>=rowsMax
   $('dupBox').hidden=!repeat
   $('dupBox').textContent=(photoKey?'この写真':'同じ内容')+'は、前に入荷しています。'
   if(!photo.dataset.saving){
     apply.disabled=!plan.length||!!plan.errors||plan.length>rowsMax
     apply.textContent=!on.length?'まだ選んでいません':(repeat?'もう一度 ':'')+plan.length+'品を入荷する'
     confirmedKey=JSON.stringify(plan)
   }
   return plan
 }
 function addLine({name='',size='',n='',raw=''}={}){
   const r={name,size,n,raw:raw.replace(/　+/g,' ').trim(),on:false}
   const root=document.createElement('div');root.className='got'
   root.innerHTML='<div class="gotLine"><button type="button" class="hit" role="checkbox"><span class="c">'+check+'</span><span><strong></strong><small></small></span></button><button type="button" class="n"></button></div>'+
     '<div class="adj" hidden><div class="gotStep"><button type="button" aria-label="1つ減らす">−</button><input inputmode="numeric" maxlength="4" enterkeyhint="done" aria-label="届いた数" placeholder="何個"><button type="button" aria-label="1つ増やす">＋</button></div><div class="gotMore"><button type="button">品名を直す</button><button type="button">消す</button></div></div>'
   const [hit,n1,less,more,fix,drop]=root.querySelectorAll('button'),input=root.querySelector('input')
   r.el={root,hit,n:n1,less,more,input,adj:root.querySelector('.adj'),title:root.querySelector('strong'),note:root.querySelector('small')}
   const free=()=>!photo.dataset.saving&&!photo.dataset.locked
   const change=()=>{err.textContent='';repeat=false;paint()}
   const show=on=>{opened=on?r:null;paint();if(on)root.scrollIntoView({block:'nearest'})}
   hit.onclick=()=>{
     if(!free())return
     const at=place(r)
     if(at.missing)return pickName(r)
     if(at.fail)return pickName(r)
     if(!count(r)){cue('open');return show(opened!==r)}
     r.on=!r.on;cue('select');change()
   }
   n1.onclick=()=>{if(free()){cue(opened===r?'back':'open');show(opened!==r)}}
   const set=v=>{r.n=v;r.on=count(r)>0;change()}
   less.onclick=()=>{if(free()){cue('count');set(Math.max(1,count(r)-1))}}
   more.onclick=()=>{if(free()){cue('count');set(Math.min(9999,count(r)+1))}}
   input.oninput=()=>{if(free())set(input.value)}
   input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();input.blur();show(false)}}
   input.onblur=()=>paint()
   fix.onclick=()=>{if(free())pickName(r)}
   drop.onclick=()=>{if(!free())return;rows=rows.filter(x=>x!==r);root.remove();opened=null;cue('back');rows.length?change():mode('start')}
   rows.push(r);sheet.append(root)
   return r
 }
 // 品名を選び直す。キーボードは欄を押した時だけ出す。
 function pickName(r){
   naming=r;opened=null
   $('nameRaw').textContent=r.raw?'「'+r.raw+'」':''
   $('nameSearch').value='';$('nameNew').hidden=true;$('nameOther').hidden=false
   const g=r.name&&r.size||!r.raw?r:guess(r.raw)
   const typed=r.raw.normalize('NFKC').replace(/\s*\d+\s*(?:個|本|枚|台|点|ケ|コ|箱|巻|組|袋|束|セット|ケース)?\s*$/,'').replace(/\s*\d+\s*(?:A|mm|×).*$/i,'').trim()
   $('newName').value=r.name||typed||g.name;$('newSize').value=r.size||g.size
   nameHits();mode('name');cue('open')
 }
 function nameHits(){
   const q=$('nameSearch').value.trim(),out=$('nameHits'),r=naming
   if(!r)return
   const stock=(a,b)=>Number(!!a.virtual)-Number(!!b.virtual)||Number(!a.qty)-Number(!b.qty)
   const pool=book.browse(ctx.items())
   let hits=[]
   if(q)hits=pool.filter(x=>book.search(x,q))
   else for(const w of [[r.name,r.size].filter(Boolean).join(' '),r.raw.replace(/\s*\d+\s*(?:個|本|枚|台|点|ケ|コ)?\s*$/,''),r.name,r.size]){
     if(w&&!hits.length)hits=pool.filter(x=>book.search(x,w))
   }
   if(!q&&!hits.length)hits=pool.filter(x=>x.qty>0)
   hits.sort(stock);out.replaceChildren()
   for(const x of hits.slice(0,16)){
     const b=document.createElement('button');b.type='button'
     b.append(x.name+' '+x.spec);const s=document.createElement('small');s.textContent='残り'+(x.qty||0)+unitOf(x);b.append(s)
     b.onclick=()=>named(x.name,x.spec)
     out.append(b)
   }
   if(!hits.length||hits.length>16){const p=document.createElement('p');p.textContent=hits.length?'サイズも入れると絞り込めます':'見つかりません';out.append(p)}
 }
 function named(name,size){
   const r=naming;if(!r)return
   r.name=name;r.size=size;naming=null
   r.on=count(r)>0;opened=r.on?null:r
   cue('select');mode('pick');paint();r.el.root.scrollIntoView({block:'nearest'})
 }
 $('nameSearch').oninput=nameHits
 $('nameSearch').onkeydown=e=>{if(e.key==='Enter')e.target.blur()}
 $('nameOther').onclick=()=>{$('nameNew').hidden=false;$('nameOther').hidden=true;cue('open');$('nameNew').scrollIntoView({block:'nearest'})}
 $('newOK').onclick=()=>{
   const name=$('newName').value.trim(),size=$('newSize').value.trim()
   if(place({name,size}).missing){cue('error');(name?$('newSize'):$('newName')).focus();return}
   named(name,size)
 }
 $('nameBack').onclick=()=>{naming=null;cue('back');mode('pick');paint()}
 let typeFrom='start'
 function typing(){typeFrom=photo.dataset.mode;$('orderPaste').value='';cue('open');mode('type');$('orderPaste').focus()}
 $('orderByKey').onclick=$('scanMore').onclick=()=>{if(!photo.dataset.saving&&!photo.dataset.locked)typing()}
 $('typeBack').onclick=()=>{cue('back');mode(typeFrom)}
 $('readPaste').onclick=()=>{
   if(photo.dataset.saving||photo.dataset.mode!=='type')return
   const lines=$('orderPaste').value.split(/\r?\n/).map(x=>x.trim()).filter(x=>x&&!/^(注文書|品名.*数量|合計|小計|消費税)/.test(x))
   err.textContent=''
   if(!lines.length){$('orderPaste').focus();return}
   if(rows.length+lines.length>rowsMax){cue('error');err.textContent='一度に入れられるのは'+rowsMax+'品までです。';return}
   $('orderPaste').blur()
   // 本人が打った物は、そのまま選んだ状態にする。決まらない物だけ選び直してもらう。
   for(const raw of lines){const row=fillTyped(raw),r=addLine(row),at=place(r);r.on=!at.missing&&!at.fail&&count(r)>0&&(row.sure||!!at.old)}
   repeat=false;cue('select');mode('pick');paint()
 }
 $('orderAll').onclick=()=>{
   if(photo.dataset.saving||photo.dataset.locked)return
   const able=rows.filter(r=>{const at=place(r);return !at.missing&&!at.fail&&count(r)}),on=!able.every(r=>r.on)
   for(const r of able)r.on=on
   err.textContent='';repeat=false;opened=on?rows.find(r=>{const at=place(r);return !at.missing&&!at.fail&&!count(r)})||null:null
   cue('select');paint()
 }
 $('orderPhoto').onclick=()=>{
   const big=$('orderBig');big.hidden=!big.hidden
   if(!big.hidden){big.src=fileURL.src;big.scrollIntoView({block:'nearest'})}
   $('orderPhoto').textContent=big.hidden?'写真を見る':'写真をとじる';cue(big.hidden?'back':'open')
 }

 let ticket=0,confirmedKey='',photoKey='',worker,controller
 function readRows(words){
   const lines=[]
   for(const w of words.filter(w=>w.w&&w.h&&w.t?.trim()&&!/^[|｜]+$/.test(w.t)).sort((a,b)=>a.y+a.h/2-b.y-b.h/2)){
     const cy=w.y+w.h/2
     let line=lines.find(l=>Math.abs(l.y-cy)<Math.max(l.h,w.h)*.53)
     if(!line){line={y:cy,h:w.h,ws:[]};lines.push(line)}
     line.h=Math.max(w.h,line.h);line.ws.push(w)
   }
   let quantityColumn=null,sizeColumn=null,priceColumn=null
   const rows=[]
   const align=(col,heading,h)=>heading&&Math.abs((col.x+col.end-heading.x-heading.end)/2)<h*1.7
   for(const line of lines){
     const cols=[]
     for(const w of line.ws.sort((a,b)=>a.x-b.x)){
       const last=cols.at(-1)
       if(last&&w.x-last.end<line.h*.78){last.t+=w.t;last.end=Math.max(last.end,w.x+w.w)}
       else cols.push({t:w.t,x:w.x,end:w.x+w.w})
     }
     for(const c of cols)c.t=c.t.normalize('NFKC').replace(/[\s|｜]+/g,'')
     const strings=cols.map(c=>c.t),raw=strings.join('　')
     if(/注文書|納品書|見積書|小計|合計|送料|消費税|発注書|振込先|TEL|FAX|御中|担当者|伝票番号|注文番号|納品日|支払|値引|内税|税抜合計|備考|発行日|発注日/i.test(raw))continue
     const heading=cols.find(c=>/数量|入荷数|納品数|注文数|個数|発注数/.test(c.t))
     if(heading||/品名|品目|単価|金額|価格|商品名/.test(raw)){
       quantityColumn=heading||null
       sizeColumn=cols.find(c=>/規格|サイズ|口径/.test(c.t))||null
       priceColumn=cols.find(c=>/単価|金額|価格|税込/.test(c.t))||null
       continue
     }
     const shape=raw.replace(/[×xX*＊]/g,'×').replace(/([0-9])[oO〇](?=[Aa])/g,'$10')
     const m=shape.match(/(?:^|[^\d.,])(\d{1,4}\s*(?:[Aa]?\s*×\s*\d{1,4}[Aa]?|[Aa]|[mM]{2}))(?![.])/)
     const measure=m?{0:m[1],index:m.index+m[0].length-m[1].length}:null
     const numeric=cols.filter(c=>/^\d{1,4}$/.test(c.t))
     const sizeHits=numeric.filter(c=>align(c,sizeColumn,line.h)&&!align(c,quantityColumn,line.h))
     const specCol=!measure&&sizeHits.length===1?sizeHits[0]:null
     const size=measure?spec(measure[0]):specCol?spec(specCol.t):''
     const explicit=[...shape.matchAll(/(?:^|[^\d.,])(\d{1,4})\s*(?:個|本|枚|台|点|ケ|ヶ|コ)(?=\s|$)/g)]
     if(!size&&!explicit.length&&!(quantityColumn&&strings.length>=2))continue
     const point=measure?measure.index:specCol?strings.slice(0,cols.indexOf(specCol)).join('　').length:0
     let name=(point?raw.slice(0,point):strings[0]||'').trim().replace(/^(?:NO\.?)?\d+[.、]?\s+/i,'').replace(/\s+/g,'')
       .replace(/(?:エ|工)(?:ル|[ノ丿]レ)(?:ポボ|ホ|ポ|ボ)ー?/g,'エルボ')
       .replace(/チ[一－ー]ズ/g,'チーズ').replace(/ソケツト/g,'ソケット').replace(/\(白\)/g,'（白）')
     if(!point&&/^\d+[Aa]?$/.test(name))name=''
     if(!size)name=name.replace(/\d+(?:個|本|枚|台|点|ケ|コ)$/,'')
     if(!name&&!size||/^[=+@-]/.test(name))continue
     const pack=/箱|ケース|セット|組|袋|パック|梱包/.test(raw)
     let n=explicit.length===1&&!pack?explicit[0][1]:''
     if(!n&&!pack&&!explicit.length&&quantityColumn){
       const hits=numeric.filter(c=>c!==specCol&&align(c,quantityColumn,line.h)&&
         !align(c,priceColumn,line.h)&&!align(c,sizeColumn,line.h)&&c.x>cols[0].x)
       if(hits.length===1)n=hits[0].t
     }
     if(!n&&measure&&!pack&&!explicit.length&&!priceColumn&&!quantityColumn&&
        !/単価|金額|円|¥|￥|,|[.]\d/.test(raw)&&numeric.length===1){
       const tail=shape.slice(measure.index+measure[0].length).trim()
       if(tail===numeric[0].t&&tail.length<=3)n=tail
     }
     if(!/^[1-9]\d{0,3}$/.test(n))n=''
     if(!size&&(!name||!n))continue
     rows.push({name,size,n,raw,unsure:true})
   }
   return rows
 }
 async function digest(data){
   const bytes=await crypto.subtle.digest('SHA-256',data)
   return [...new Uint8Array(bytes)].map(n=>n.toString(16).padStart(2,'0')).join('')
 }
 // 固定された公開ライブラリだけを取得。写真や現場のURLを配布元に送らない。
 const assets=[
   ['tesseract.js@6.0.1/dist/tesseract.min.js','10fff78484067759c43028a02a72d76d0b90eb17302bb23b58a9ec5410bc928b'],
   ['tesseract.js@6.0.1/dist/worker.min.js','38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842'],
   ['tesseract.js-core@6.1.2/tesseract-core-lstm.wasm.js','775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687'],
   ['@tesseract.js-data/jpn@1.0.0/4.0.0_best_int/jpn.traineddata.gz','2b63ebfbf1484de4a08ce53b29ef98a1c17658a93cbd38acb665d7d316d0be88']
 ]
 async function ocr(image,id,label=false){
   const blobs=[]
   const blob=data=>{const u=URL.createObjectURL(new Blob([data],{type:'text/javascript'}));blobs.push(u);return u}
   let w
   try{
     const [client,script,core,data]=await Promise.all(assets.map(async([file,checksum])=>{
       const r=await fetch('https://cdn.jsdelivr.net/npm/'+file,{cache:'force-cache',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal})
       if(!r.ok)throw Error('library')
       const bytes=await r.arrayBuffer();if(await digest(bytes)!==checksum)throw Error('integrity');return bytes
     }))
     if(id!==ticket)return []
     if(!window.Tesseract)await new Promise((resolve,reject)=>{
       const s=document.createElement('script');s.src=blob(client);s.onload=resolve;s.onerror=reject;document.head.append(s)
     })
     if(id!==ticket)return []
     const language=blob(data)
     const init="const read=self.fetch.bind(self);self.fetch=(url)=>String(url).endsWith('/jpn.traineddata.gz')?read("+JSON.stringify(language)+"):Promise.reject(Error('offline'));\n"
     const offline=blob(new Blob([init,script]))
     w=await Tesseract.createWorker('jpn',1,{workerPath:offline,workerBlobURL:false,corePath:blob(core)+'#core.js',langPath:'https://offline.invalid',cacheMethod:'none',logger:m=>{
       if(id===ticket&&!label&&m.status==='recognizing text')scanStatus.textContent='読み取り中 '+Math.round(100*m.progress)+'%'
     }})
     if(id!==ticket)return []
     worker=w;await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'})
     if(label)return (await w.recognize(image)).data.text||''
     const recognize=async()=>{
       const result=await w.recognize(image,{}, {tsv:true,text:true})
       return readRows(result.data.tsv.trim().split(/\r?\n/).map(line=>line.split('\t')).filter(r=>r[0]==='5'&&r[11]?.trim()).map(r=>({x:+r[6],y:+r[7],w:+r[8],h:+r[9],t:r[11]})))
     }
     const first=await recognize()
     if(id!==ticket||first.length&&first.every(x=>x.name&&x.size&&x.n))return first
     // 大きな列の間隔や罫線で欠けた場合だけ、散在する文字としてもう一度読む。
     scanStatus.textContent='もう一度確認中'
     try{
       await w.setParameters({tessedit_pageseg_mode:'11'})
       const second=await recognize()
       if(!first.length)return second
       if(first.length!==second.length)return first
       return first.map((row,index)=>{
         const alt=second[index]
         if(!row.name||!row.size||norm(row.name)!==norm(alt.name)||spec(row.size)!==spec(alt.size))return row
         if(row.n&&alt.n&&row.n!==alt.n)return {...row,n:''}
         return row.n?row:alt
       })
     }catch{return first}
   }finally{if(w)await w.terminate();if(worker===w)worker=null;blobs.forEach(s=>URL.revokeObjectURL(s))}
 }
 function reset(){
   ticket++;controller?.abort();controller=null;delete photo.dataset.locked;if(worker){worker.terminate();worker=null}
   confirmedKey='';photoKey='';rows=[];opened=naming=null;repeat=false
   sheet.replaceChildren();fileURL.removeAttribute('src');$('orderBig').removeAttribute('src');$('orderBig').hidden=true;$('orderPhoto').textContent='写真を見る'
   $('orderPaste').value='';err.textContent=scanStatus.textContent=scanWhy.textContent=''
   $('shoot').querySelector('span').textContent='撮る'
   mode('start');paint()
 }
 function failed(title,why){
   cue('error');scanStatus.textContent=title;scanWhy.textContent=why
   $('shoot').querySelector('span').textContent='撮り直す';mode('fail')
 }
 async function scan(file){
   if(!file||photo.dataset.saving||!photo.open||photo.dataset.locked||rows.length)return
   reset();const id=ticket;controller=new AbortController()
   mode('read');scanStatus.textContent='準備中'
   let url,timer
   try{
     if(!file.size||file.size>25000000||!(/^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.type)||!file.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)))throw Error('format')
     const hash=await digest(await file.arrayBuffer());if(ticket!==id)return
     const image=new Image();url=URL.createObjectURL(file);image.src=url
     try{await image.decode()}catch{throw Error('format')}
     if(ticket!==id)return
     photoKey=hash
     const scale=Math.min(1,2100/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
     canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale)
     const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height)
     fileURL.src=canvas.toDataURL('image/jpeg',.9)
     const words=await Promise.race([ocr(canvas,id),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),85000)})])
     if(ticket!==id)return
     const found=words.map(fillOrder)
     if(!found.length)throw Error('empty')
     for(const row of found.slice(0,rowsMax))addLine(row)
     mode('pick');paint();cue('open')
     if(found.length>rowsMax)err.textContent='一度に入れられるのは'+rowsMax+'品までです。残りの'+(found.length-rowsMax)+'品は、もう一度撮ってください。'
   }catch(e){
     if(ticket!==id)return
     controller?.abort();if(e.message==='timeout'){if(worker)worker.terminate();worker=null}
     if(e.message==='format')failed('この写真は使えません','25MB以下の写真を選んでください。')
     else if(['library','integrity','timeout'].includes(e.message)||e.name==='TypeError')failed('読み取りの準備ができません','電波の良い所でもう一度お試しください。')
     else failed('読み取れませんでした','明るい所で、真上から撮ってください。')
   }finally{
     clearTimeout(timer);if(url)URL.revokeObjectURL(url)
     if(ticket===id)ticket++
   }
 }
 const moved='在庫の数が変わりました。確かめて、もう一度押してください。'
 async function acceptOrder(){
   if(photo.dataset.saving||photo.dataset.locked||!photo.open||photo.dataset.mode!=='pick'||apply.disabled)return
   const seen=confirmedKey,changes=paint()
   if(apply.disabled||!changes.length)return
   // 押す直前に見えていた数と違う時は、保存せずに見直してもらう。
   if(seen!==JSON.stringify(changes)){cue('error');err.textContent=moved;return}
   const finishSound=ctx.beginCue?.()??(()=>{})
   const sent=changes.map(x=>({name:x.name,spec:x.size,sheet:x.cat,qty:x.delta,id:x.old?.id??null}))
   const again=repeat
   let hold=false
   photo.dataset.saving='yes';err.textContent='';opened=null;paint()
   apply.disabled=$('photoClose').disabled=true;apply.textContent='入荷中…'
   try{
     const fingerprint=photoKey||await digest(new TextEncoder().encode(JSON.stringify(sent.map(x=>[x.name,x.spec,x.qty]))))
     const done=await ctx.receive({photo:fingerprint,rows:sent,repeat:again})
     photo.close();finishSound(sent.length>1?'received':'saved');ctx.toast(sent.length+'品を入荷しました',done?.undo)
   }catch(e){
     finishSound('error')
     if(e.message==='uncertain'){
       photo.dataset.locked='yes';err.textContent=ctx.errText(e)
     }else if(e.message==='changed'){
       // 倉庫では、1つも保存する前に分かる。最新の数に描き直して、続きから押してもらう。
       hold=true;err.textContent=moved
     }else if(e.message==='unavailable'){
       hold=true;err.textContent='通信が切れました。入荷できたか分かりません。もう一度押すと、同じ注文書かどうかを確かめます。'
     }else if(e.message==='duplicate_photo')hold=repeat=true
     else{
       const message=e.message==='ambiguous'?'同じ名前が2つあります。在庫の画面で増やしてください。':ctx.errText(e)
       err.textContent=message
       if(['already','not_member','not_signed_in'].includes(e.message)){photo.close();ctx.toast(message,null,true)}
     }
   }finally{
     delete photo.dataset.saving;$('photoClose').disabled=false
     if(photo.open){
       paint()
       // 知らせが出た直後に、同じ場所への連打で入荷させない。
       if(hold){apply.disabled=true;setTimeout(()=>{if(photo.open&&!photo.dataset.saving)paint()},900)}
       ;(repeat?$('dupBox'):err).scrollIntoView({block:'nearest'})
     }
   }
 }
 $('camera').onclick=()=>ctx.guard(()=>{reset();$('orderPlace').textContent=ctx.field?ctx.place():'';$('orderPlace').hidden=!ctx.field;photo.showModal();cue('open')})
 photo.addEventListener('close',()=>{if(!photo.open)reset()})
 // 品名選びや文字入力の途中の×・戻るは、注文書ごと閉じずに1つ前へ戻る。
 const stepBack=e=>{
   const b={name:'nameBack',type:'typeBack'}[photo.dataset.mode]
   if(!b||photo.dataset.saving)return
   e.preventDefault();e.stopImmediatePropagation();$(b).click()
 }
 $('photoClose').addEventListener('click',stepBack,true)
 photo.addEventListener('cancel',e=>{if(e.target===photo)stepBack(e)})
 for(const id of ['shoot','upload']){
   $(id).onclick=()=>$(id+'File').click()
   $(id+'File').onchange=e=>{const f=e.target.files[0];e.target.value='';scan(f)}
 }
 apply.onclick=acceptOrder
}
