// ホーム画面用のリンクは公開用の現場コードだけで組み立てる。
;(()=>{
 const installPage=document.currentScript?.dataset.shortcut
 const mode=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)')
 const standalone=()=>mode.matches||navigator.standalone===true
 const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
 const mobile=apple||/Android|Mobile/.test(navigator.userAgent)
 const remembered=new Map()
 const read=k=>{try{return localStorage.getItem(k)||remembered.get(k)}catch{return remembered.get(k)}}
 const write=(k,v)=>{remembered.set(k,v);try{localStorage.setItem(k,v)}catch{}}
 let pending=null,changed=()=>{},installed=()=>{},busy=false
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();pending=e;changed()})
 window.addEventListener('appinstalled',()=>{pending=null;installed()})
 const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
 const plus=icon('M4 4h16v16H4z M12 8v8 M8 12h8')
 const share=icon('M12 15V2 M8 6l4-4 4 4 M7 10H4v12h16V10h-3')
 const dots=(vertical)=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor">'+[5,12,19].map(n=>'<circle r="2.1" cx="'+(vertical?12:n)+'" cy="'+(vertical?n:12)+'"/>').join('')+'</svg>'
 const arrow=icon('M12 4v15 M6 13l6 6 6-6')
 const style=document.createElement('style')
 style.textContent=`
 #homeBar,#homeRetry{margin:10px 12px 0}
 #homeBar{border:1px solid #b9d6ee;border-radius:14px;background:#f1f8ff;padding:10px 12px;color:#153963}
 #homeBar[hidden],#homeGuide[hidden],#homeRetry[hidden],#homeInfo [hidden],#stockLessons #homeMovie[hidden]{display:none!important}
 #homeBar .homeActions{display:flex;align-items:stretch;gap:6px}
 #homeBar button,#homeRetry button,#homeGuide,#stockLessons #homeMovie{font:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;background:none;color:#215987;border:0;font-size:.94rem;font-weight:700;border-radius:10px}
 #homeBar #addHome{background:#175da7;color:white;padding:8px;flex:1}
 #homeBar #homeLater{font-size:.88rem;white-space:nowrap;padding:0 5px}
 #homeBar button:active,#homeRetry button:active,#homeGuide:active{opacity:.7}
 #homeGuide,#homeRetry button,#stockLessons #homeMovie{width:100%;border:1px solid #c4d9ed;background:#fff;margin:0 0 8px}
 #supportDraft #homeGuide{margin:14px 0 4px}
 #stockLessons #homeMovie{width:calc(100% - 24px);margin:10px 12px 0}
 #homeInfo p{font-size:1rem;color:#375473;line-height:1.55}
 #homeInfo .wide{margin:8px 0 0}
 @media(max-width:360px){#homeBar{padding:9px}#homeBar #addHome{font-size:.88rem;padding:5px}#homeBar #homeLater{padding:0 2px}}
 `
 document.head.append(style)
 const guideStyle=document.createElement('style')
 guideStyle.textContent=`
 .homeGo{display:grid;gap:9px;margin:0;padding:0;list-style:none;color:#133757}
 .homeGo li{display:grid;grid-template-columns:30px 92px minmax(0,1fr);align-items:center;gap:11px;min-height:74px;padding:9px 11px;border:1px solid #dbe6f0;border-radius:17px;background:#fff}
 .homeGo em{display:grid;place-items:center;width:28px;height:28px;border-radius:50%;background:#125daa;color:#fff;font-size:15px;font-style:normal;font-weight:800}
 .homeGo .pic{display:grid;place-items:center;height:54px;border-radius:11px;background:#e9eef3;color:#1c2b39}
 .homeGo .pic span{display:grid;place-items:center;min-width:36px;min-height:32px;padding:2px 5px;outline:3px solid #ee5a24;outline-offset:3px;border-radius:9px}
 .homeGo .pic .blue{padding:3px 11px;background:#0a7aff;color:#fff;font-size:14px;font-weight:700}
 .homeGo .pic svg{width:25px;height:25px}
 .homeGo strong{display:block;font-size:17px;line-height:1.3}
 .homeGo small{display:block;margin-top:2px;font-size:13px;font-weight:600;line-height:1.4;color:#4c6c86}
 .homeGo small.safe{font-weight:700;color:#007464}
 .homeHelp{margin:10px 0 0;font-size:15px;line-height:1.6;color:#36556f}
 .homeHelp summary{display:flex;align-items:center;justify-content:center;min-height:46px;color:#4c6c86;cursor:pointer;list-style:none}
 .homeHelp summary::-webkit-details-marker{display:none}
 .homeHelp summary::after{content:'';width:7px;height:7px;margin:-4px 0 0 9px;border:solid;border-width:0 2px 2px 0;transform:rotate(45deg)}
 .homeHelp p{margin:0 0 12px}
 .homeCopy{display:flex;align-items:center;justify-content:center;width:100%;min-height:56px;margin:0;padding:8px;border:0;border-radius:16px;background:#125daa;color:#fff;font:inherit;font-size:17px;font-weight:800;cursor:pointer}
 .homeAddress{box-sizing:border-box;width:100%;margin-top:9px;padding:9px;border:1px solid #a5bbd4;border-radius:9px;font-size:16px}
 .homeStatus{margin-top:9px;line-height:1.55;text-align:center;font-weight:700;color:#007464}
 .homeTitle{margin:0 0 6px;font-size:21px;font-weight:800;line-height:1.4;text-align:center;color:#133757}
 .homeSub{margin:0 0 16px;font-size:15px;line-height:1.55;text-align:center;color:#4c6c86}
 #homeInfo{padding:14px 18px calc(18px + env(safe-area-inset-bottom));border-radius:26px 26px 0 0;color:#133757}
 #homeInfo .top{position:sticky;top:-14px;z-index:2;height:0;margin:0;justify-content:flex-end}
 #homeInfo .top h3{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
 #homeInfo .top .close{width:44px;height:44px;flex:none;margin:36px -8px 0 0;background:none;color:#3d5a74}
 #homeSteps{padding-top:46px}
 .homeWhy{display:grid;gap:10px;margin:0 0 18px}
 .homeWhy>div{display:grid;grid-template-columns:50px minmax(0,1fr);align-items:center;gap:10px;padding:13px 12px;border-radius:18px;background:#f1f5f9}
 .homeWhy b{font-size:14px;color:#4c6c86}
 .homeWhy .path{display:flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:#4a667f}
 .homeWhy .path span{padding:7px 8px;border:1px solid #d6e1eb;border-radius:10px;background:#fff;white-space:nowrap}
 .homeWhy .new{background:#e4f0ff}.homeWhy .new b{color:#125daa}
 .homeWhy .new .path{font-size:17px;font-weight:800;color:#125daa}
 .homeWhy img{width:56px;height:56px;border-radius:14px;box-shadow:0 3px 9px #1b3c5a33}
 #homeInfo #homeInstall{display:flex;flex-direction:column;align-items:center;justify-content:center;width:100%;min-height:62px;margin:0;border:0;border-radius:17px;background:#125daa;color:#fff;font-size:19px;font-weight:800;line-height:1.3}
 #homeInfo #homeInstall small{font-size:14px;font-weight:600}
 #homeInfo #homeAlready{width:100%;min-height:46px;margin:8px 0 0;border:0;background:none;color:#185b9a;font-size:16px;font-weight:700}
 .homeHere{display:flex;align-items:center;gap:6px;padding:14px 22px 0 0;justify-content:flex-end;color:#c9430f;font-size:17px;font-weight:800}
 .homeHere.center{justify-content:center;padding-right:0}
 .homeHere svg{width:28px;height:28px}
 .homeHere.up svg{transform:rotate(180deg)}
 @media(max-width:350px){.homeWhy .path span{padding:6px 5px;font-size:12px}.homeGo li{grid-template-columns:28px 72px minmax(0,1fr);gap:8px}}
 @media(prefers-reduced-motion:no-preference){.homeHere{animation:homeBob 1.1s ease-in-out infinite}@keyframes homeBob{50%{transform:translateY(5px)}}}
 `
 guideStyle.textContent+=`
 .odSafari{margin:0 0 10px;background:white;border-radius:18px;border:1px solid #dbe6f0;padding:13px 12px;color:#133757}
 .odSafari strong{display:flex;align-items:center;gap:9px;font-size:17px;line-height:1.35}
 .odSafari strong b{background:#125daa;display:grid;place-items:center;color:white;border-radius:50%;width:28px;height:28px;font-size:15px;flex:none}
 .odSafari .odBar{display:flex;align-items:center;gap:6px;margin:11px 0 9px;color:#334960}
 .odSafari .odBar>span,.odSafari .odBar>i{display:flex;align-items:center;justify-content:center;background:#e8edf2;height:41px;border-radius:26px}
 .odSafari .odBar>i{flex:0 0 41px}
 .odSafari .odBar>span{flex:1;min-width:0;justify-content:space-between;padding:0 9px;gap:4px;font:600 13px system-ui}
 .odSafari .odBar svg{width:21px;height:21px;flex:none}
 .odSafari .odBar em{display:grid;place-items:center;border:3px solid #e1511e;border-radius:50%;width:37px;height:37px;flex:none;margin-left:-7px;background:white;color:#0e3456}
 .odSafari .odBar small{font:inherit;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}
 .odSafari p,.odAfter{margin:0;font-size:14px;line-height:1.5;color:#405e76}
 .odAfter{font-weight:650;text-align:center;margin:13px 0 0}
 .homeGo.odCompact li{min-height:60px;grid-template-columns:28px 60px minmax(0,1fr);gap:10px;padding:8px 12px}
 .homeGo.odCompact .pic{height:42px;background:none}
 .homeGo.odCompact .pic span{outline:0;padding:0}
 .homeGo.odCompact .pic .blue{padding:2px 9px}
 .homeGo.odCompact .odOn{display:block;border-radius:20px;background:#118552;padding:3px;width:42px;height:25px}
 .homeGo.odCompact .odOn:after{content:"";display:block;margin-left:auto;width:19px;height:19px;border-radius:50%;background:white}
 `
 document.head.append(guideStyle)
 // 今のブラウザに合う手順だけを出す。見分けられない時の逃げ道は「うまくいかない時」に畳む。
 const ua=navigator.userAgent,tablet=/iPad/.test(ua)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1
 function browserKind(){
   if(!apple)return /Android/i.test(ua)?(/SamsungBrowser/i.test(ua)?'samsung':'android'):'pc'
   if(navigator.brave||/Brave/i.test(ua))return 'brave'
   if(/CriOS/i.test(ua))return 'chrome'
   if(/FxiOS|EdgiOS|OPiOS|OPT\/|DuckDuckGo|GSA\//i.test(ua))return 'other'
   // 同じOSでもレイアウトが違う。画面の端に矢印を固定しない。
   return Number(ua.match(/Version\/(\d+)/)?.[1]||26)>=26?'safari':'safariOld'
 }
 function walkthrough(panel,t,failed=false,page=false){
   const kind=browserKind()
   const row=(list,offset=0)=>'<ol class="homeGo">'+list.map(([pic,label,hint,safe],i)=>'<li><em>'+(i+1+offset)+'</em><span class="pic" aria-hidden="true"><span'+(pic==='追加'?' class="blue"':'')+'>'+pic+'</span></span><div><strong>'+label+'</strong>'+(hint?'<small'+(safe?' class="safe"':'')+'>'+hint+'</small>':'')+'</div></li>').join('')+'</ol>'
   const here=(way='')=>page?'<div class="homeHere '+way+'">まずここ '+arrow+'</div>':''
   const help=(text,app)=>'<details class="homeHelp"><summary>うまくいかない時</summary><p>'+text+'</p>'+(app?copy(app):'')+'</details>'
   const copy=app=>'<button class="homeCopy" type="button" data-app="'+app+'">'+app+'用のリンクをコピー</button><input readonly class="homeAddress" aria-label="リンク" hidden><div class="homeStatus" role="status"></div>'
   const move=(title,app)=>'<p class="homeTitle">'+title+'</p><p class="homeSub">リンクをコピーして、'+app+'の上の欄に貼り付けると続けられます。</p>'+copy(app)
   const shared=hint=>[share,'共有'+(hint?'<small>'+hint+'</small>':''),'だれにも送られません',true]
   const put=[plus,'ホーム画面に追加','なければ「その他」の中'],end=['追加','追加']
   const appleHelp='「ホーム画面に追加」が無い時は、一番下の「アクションを編集」を押し、「ホーム画面に追加」の＋を押します。'
   if(failed)panel.innerHTML=move('ブラウザを開けませんでした',apple?'Safari':'Chrome')
   else if(kind==='brave'||kind==='other')panel.innerHTML=move('Safariで開いてください','Safari')
   else if(kind==='safari'||kind==='safariOld'){
     const lines=icon('M4 6h16M4 12h13M4 18h9')
     const back=icon('M15 5l-7 7 7 7'),reload=icon('M18 7a8 8 0 1 0 1.6 9 M18 2v6h-6')
     const tabs=icon('M8 8h12v12H8zM4 15V4h11')
     const menu='<div class="odSafari"><strong><b>1</b>アドレス欄の左の三本線</strong>'+
       '<div class="odBar" aria-hidden="true"><i>'+back+'</i><span><em>'+lines+'</em><small>purea2.github.io</small>'+reload+'</span><i>'+tabs+'</i></div>'+
       '<p>「…」ならそこをタップ。<br>共有ボタンが見えていれば②へ。</p></div>'
     const showMenu=kind==='safari'&&!tablet
     const list=[shared(),[plus,'ホーム画面に追加','共有メニューを下にスクロール']]
     if(kind==='safari')list.push(['<i class="odOn"></i>','ウェブアプリとして開く','表示されたらオンにする'])
     list.push(end)
     panel.innerHTML=(showMenu?menu:'')+row(list,showMenu?1:0).replace('class="homeGo"','class="homeGo odCompact"')+
       '<p class="odAfter">追加したら、ホームの青いアイコンを開いて<br>初回だけ4桁を入力します。</p>'+help(appleHelp,'')
   }
   else if(kind==='chrome')panel.innerHTML=row([shared('アドレス欄の右はし'),put,end])+help(appleHelp,'Safari')
   else panel.innerHTML=(kind==='android'?here('up'):'')+row([[dots(true),kind==='android'?'右上の「︙」':'メニューを開く',kind==='android'?'':'「︙」や「≡」'],[plus,'ホーム画面に追加','「アプリをインストール」のことも'],['追加','追加','「インストール」のことも']])+help('項目が無い時は、Chromeで開いてください。','Chrome')
   for(const b of panel.querySelectorAll('.homeCopy'))b.onclick=async()=>{
     const input=panel.querySelector('.homeAddress'),note=panel.querySelector('.homeStatus')
     // 共有するのは登録用の固定URLのみ。現在のURLにある認証用の値を含めない。
     try{
       await navigator.clipboard.writeText(t.url)
       input.hidden=true;note.textContent='コピーしました。'+b.dataset.app+'を開いて貼り付けてください。'
     }catch{
       input.value=t.url;input.hidden=false;input.focus();input.select();input.setSelectionRange(0,input.value.length)
       note.textContent='上のリンクを長押ししてコピーしてください。'
     }
   }
 }

 function target(field,works,site){
   const base=field?new URL(works?'/works/':'/',location.origin):new URL('./',location.href)
   if(field&&site)base.searchParams.set('site',site)
   const key='materials.home.v1:'+base.pathname+base.search
   const manifest=new URL('home.webmanifest'+base.search,base).href
   const link=document.querySelector('link[rel="manifest"]')||document.createElement('link')
   link.rel='manifest'
   if(link.href!==manifest)link.href=manifest
   if(!link.isConnected)document.head.append(link)
   return {key,manifest,base,url:new URL('install.html'+base.search,base).href}
 }
 async function ask(done,cancel,fail){
   if(!pending||busy)return
   const ev=pending
   pending=null;busy=true
   try{
     const choice=await ev.prompt()||await ev.userChoice
     if(choice?.outcome==='accepted')done()
     else cancel()
   }catch{fail()}finally{busy=false;changed()}
 }
 async function detect(t){
   if(!navigator.getInstalledRelatedApps)return false
   try{
     const apps=await Promise.race([navigator.getInstalledRelatedApps(),new Promise(resolve=>setTimeout(()=>resolve([]),900))])
     return apps.some(a=>a.platform==='webapp'&&(a.url?new URL(a.url,t.base).href===t.manifest:a.id&&new URL(a.id,t.base).href===t.base.href))
   }catch{return false}
 }
 if(installPage){
   const field=installPage==='field',sites=new URLSearchParams(location.search).getAll('site')
   const site=sites.length===1&&/^[a-z0-9][a-z0-9_-]{0,47}$/.test(sites[0])?sites[0]:''
   if(field&&!site){location.replace('./');return}
   const t=target(field,location.pathname.startsWith('/works/'),site)
   // Safariのブックマークも説明画面ではなく在庫の入口を指すようにする。
   history.replaceState(null,'',t.base.href)
   if(standalone()){write(t.key,'1');location.replace(t.base.href);return}
   let added=read(t.key)==='1'
   installed=()=>{write(t.key,'1');added=true;changed()}
   document.addEventListener('DOMContentLoaded',()=>{
     const panel=document.getElementById('shortcutPanel')
     const go=document.getElementById('goStock'),title=document.getElementById('shortcutTitle')
     go.href=t.base.href
     // 押し間違いで「置いた」になった時も、手順へ戻れるようにする。
     const again=document.getElementById('homeAgain')
     again.onclick=()=>{added=false;changed()}
     changed=()=>{
       go.hidden=!added
       if(added){title.textContent='ホーム画面に置けました';panel.innerHTML='<p class="homeSub">ホームの青いアイコンを開き、初回だけLINE WORKSで4桁を確認します。</p>';again.hidden=false;return}
       again.hidden=true
       if(pending){
         title.textContent='押すと置けます'
         panel.innerHTML='<button type="button" class="homeCopy">アイコンを置く</button>'
         panel.querySelector('button').onclick=()=>ask(installed,()=>{},()=>{})
       }else{title.textContent=/brave|other/.test(browserKind())?'ホーム画面に置く':'ホーム画面に追加';walkthrough(panel,t,false,true)}
     }
     changed()
     detect(t).then(ok=>{if(ok)installed()})
   })
   return
 }
 window.mountHomeShortcut=(ctx,popup)=>{
   const {$,field}=ctx
   const sdk=()=>field&&!ctx.works?window.liff:window.woff
   const embedded=()=>{try{return !!sdk()?.isInClient?.()}catch{return true}}
   const label='ホーム画面に置く'
   $('quick').insertAdjacentHTML('beforebegin','<section id="homeBar" aria-label="資材管理の起動" hidden><div class="homeActions"><button id="addHome" type="button">ホーム画面に追加</button><button id="homeLater" type="button">今はしない</button></div></section>')
   $('supportOpen').insertAdjacentHTML('beforebegin','<button id="homeGuide" type="button" hidden>'+label+'</button>')
   $('main').insertAdjacentHTML('afterend','<div id="homeRetry" hidden><button type="button">'+label+'</button></div>')
   popup('homeInfo',label,`
    <div id="homeSteps"></div>
    <button id="homeInstall" type="button" hidden>アイコンを置く<small></small></button>
    <button id="homeAlready" type="button">もう置いてある</button>`)
   const bar=$('homeBar'),guide=$('homeGuide'),dialog=$('homeInfo'),retry=$('homeRetry')
   let stuck=false,t,checked=false,enabled=false,inventory=false,added=false,later=false,generation=0
   const eligible=()=>enabled&&checked&&!added&&!standalone()
   const direct=()=>!embedded()&&!!pending&&!busy
   function paint(){
     const offer=eligible()
     bar.hidden=!offer||!inventory||later||(!mobile&&!embedded()&&!pending)
     retry.hidden=!offer||!inventory||!later||read(t.key+':later')==='opened'
     guide.hidden=!offer
     $('homeInstall').hidden=!offer||!direct()&&!embedded()||stuck
     if(dialog.open&&!offer)dialog.close()
   }
   function mark(item){
     if(!item)return
     write(item.key,'1')
     if(t!==item)return
     pending=null;added=true;paint()
   }
   installed=()=>mark(t)
   changed=paint
   function refresh(){
     if(!enabled||!t)return
     if(standalone()||read(t.key)==='1'){installed();return}
     later=!!read(t.key+':later')
     if(embedded()||!navigator.getInstalledRelatedApps){checked=true;paint();return}
     const seq=++generation
     detect(t).then(ok=>{
       if(seq!==generation)return
       checked=true
       if(ok)installed()
       else paint()
     })
   }
   mode.addEventListener?.('change',refresh)
   window.addEventListener('pageshow',refresh)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
   window.addEventListener('storage',e=>{if(t&&(e.key===t.key||e.key===t.key+':later'))refresh()})
   function dismiss(reason='1'){
     if(!t)return
     write(t.key+':later',reason);later=true;paint()
   }
   $('homeLater').onclick=()=>{
     dismiss()
     ctx.toast?.('あとから右上のⓘで追加できます')
   }
   $('homeAlready').onclick=()=>{installed();if($('infoMenu').open)$('infoMenu').close();ctx.toast?.('わかりました')}
   // 先に「何が楽になるか」を見せてから、ブラウザを開く。
   function showHelp(failed=false){
     if(!eligible())return
     stuck=failed
     const steps=$('homeSteps'),way=embedded()?(field&&!ctx.works?['LINE','トーク','リンク']:['LINE WORKS','掲示板','リンク']):null
     if(failed||!way&&!direct())walkthrough(steps,t,failed)
     else steps.innerHTML='<div class="homeWhy">'+(way?'<div><b>いま</b><span class="path">'+way.map(w=>'<span>'+w+'</span>').join('›')+'</span></div>':'')+'<div class="new"><b>置くと</b><span class="path"><img alt="" src="app-192.png">登録後は1回で開く</span></div></div>'
     $('homeInstall').querySelector('small').textContent=direct()?'':(apple?'Safari':'ブラウザ')+'で追加後、初回だけ4桁を確認'
     if(!dialog.open)dialog.showModal()
     paint()
   }
   async function start(){
     if(!eligible()||busy)return
     const item=t
     if(direct()){
       await ask(()=>mark(item),()=>{if(item===t){dismiss();if(dialog.open)dialog.close()}},()=>{if(item===t&&!added)showHelp()})
     }else if(embedded()){
       busy=true
       try{
         await sdk().openWindow({url:item.url,external:true})
         if(item===t){dismiss('opened');dialog.close();if($('infoMenu').open)$('infoMenu').close()}
       }catch{if(item===t)showHelp(true)}
       finally{busy=false;paint()}
     }else showHelp()
   }
   $('addHome').onclick=guide.onclick=retry.querySelector('button').onclick=()=>{if(eligible()&&!busy&&ctx.guard())showHelp()}
   $('homeInstall').onclick=start
   return {access(ok,list){
     enabled=!!ok;inventory=!!(ok&&list)
     if(!ok){generation++;checked=false;paint();return}
     const site=field?ctx.homeSite():''
     if(field&&!/^[a-z0-9][a-z0-9_-]{0,47}$/.test(site||'')){enabled=false;paint();return}
     if(!t||t.base.searchParams.get('site')!==(site||null)){
       if(t)pending=null
       t=target(field,ctx.works,site)
       generation++;added=read(t.key)==='1';later=false;checked=false
       refresh()
     }else if(!checked)refresh()
     paint()
   }}
 }
})()
