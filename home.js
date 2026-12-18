// 在庫や認証情報をキャッシュしない。ホーム画面からも毎回、通常の本人確認を通る。
;(()=>{
 let pending=null,changed=()=>{},installed=()=>{}
 window.addEventListener('beforeinstallprompt',event=>{
   event.preventDefault()
   pending=event
   changed()
 })
 window.addEventListener('appinstalled',()=>{pending=null;installed()})
 window.mountHomeShortcut=(ctx,popup)=>{
   const {$,field}=ctx
   const mode=matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)')
   const standalone=()=>mode.matches||navigator.standalone===true
   const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)
   const sdk=()=>field&&!ctx.works?window.liff:window.woff
   const embedded=()=>{try{return !!sdk()?.isInClient?.()}catch{return true}}
   const style=document.createElement('style')
   style.textContent=`
    #homeBar{background:#e8f3ff;color:#174e86;display:flex;align-items:center;margin:10px 12px 0;border:1px solid #c2daf3;border-radius:12px}
    #homeBar button{cursor:pointer;font:inherit;color:inherit;font-size:15px;font-weight:700;min-height:45px;border:none;background:none;display:flex;align-items:center;justify-content:center;gap:7px}
    #homeBar svg{width:20px;height:20px;flex-shrink:0}
    #addHome{flex:1;padding:7px 3px 7px 9px}
    #homeBar #homeLater{font-size:21px;min-width:44px;font-weight:400}
    #homeGuide{font-size:14px;width:100%;min-height:38px;margin:0 0 10px}
    #homeInfo ol{list-style:none;padding:0;margin:13px 0}
    #homeInfo li{display:flex;align-items:center;gap:10px;line-height:1.45;padding:12px 10px;background:#f0f6fc;margin-bottom:7px;border-radius:10px;font-weight:600}
    #homeInfo li span{width:25px;height:25px;line-height:25px;text-align:center;background:#1d5fa8;color:white;border-radius:50%;flex:none;font-size:14px}
    #homeInfo li svg{flex:none;width:25px;height:25px;color:#1d5fa8}
    #homeInfo p{font-size:14px;color:#405e7b;line-height:1.5;overflow-wrap:anywhere}
    #homeInfo button.wide{margin:8px 0 0}
   `
   document.head.append(style)
   const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round"><path d="'+path+'"/></svg>'
   const plus=icon('M4 4h16v16H4z M12 8v8 M8 12h8')
   const share=icon('M12 15V2 M8 6l4-4 4 4 M7 10H4v12h16V10h-3')
   const dots=icon('M12 5v.6 M12 12v.6 M12 19v.6')
   const tick=icon('M4 13l5 5 11-12')
   $('quick').insertAdjacentHTML('afterend','<div id="homeBar" hidden><button id="addHome" type="button">'+plus+'このアプリをホーム画面に追加</button><button type="button" id="homeLater" aria-label="今回は閉じる">×</button></div>')
   $('topics').insertAdjacentHTML('afterend','<button id="homeGuide" type="button" hidden>'+plus+'ホーム画面から開く方法</button>')
   popup('homeInfo','ホーム画面に追加',`
    <p id="homeTarget"></p>
    <ol id="homeSteps"></ol>
    <p id="homeHint" role="status"></p>
    <button id="homeExternal" class="wide primary" hidden>ブラウザで開く</button>
    <button id="homeInstall" class="wide primary" hidden>ホーム画面に追加</button>
    <button id="homeAlready" class="wide">すでに追加したので表示しない</button>`)
   const bar=$('homeBar'),guide=$('homeGuide'),dialog=$('homeInfo')
   let current='',key='',manifest='',checked=false,enabled=false,inventory=false,added=false,later=false,busy=false
   let generation=0
   const known=new Set()
   const has=()=>{try{return known.has(key)||localStorage.getItem(key)==='1'}catch{return known.has(key)}}
   const eligible=()=>enabled&&checked&&!added&&!standalone()&&!embedded()&&!!pending&&!busy
   function paint(){
     bar.hidden=!inventory||later||!eligible()
     guide.hidden=!enabled||!checked||added||standalone()
     $('homeInstall').hidden=!eligible()
     if(dialog.open&&guide.hidden)dialog.close()
   }
   installed=()=>{
     if(!key)return
     known.add(key)
     try{localStorage.setItem(key,'1')}catch{}
     pending=null;added=true;paint()
   }
   changed=paint
   function refresh(){
     if(!key||!enabled)return
     if(standalone()||has()){installed();return}
     if(typeof navigator.getInstalledRelatedApps!=='function'||embedded()){checked=true;paint();return}
     const seq=++generation
     checked=false;paint()
     const timer=setTimeout(()=>{if(seq===generation){checked=true;paint()}},1500)
     Promise.resolve().then(()=>navigator.getInstalledRelatedApps()).then(apps=>{
       if(seq!==generation)return
       if(apps.some(a=>a.platform==='webapp'&&(!a.url||new URL(a.url,location.href).href===manifest)))installed()
     }).catch(()=>{}).finally(()=>{clearTimeout(timer);if(seq===generation){checked=true;paint()}})
   }
   mode.addEventListener?.('change',refresh)
   window.addEventListener('pageshow',refresh)
   document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
   window.addEventListener('storage',e=>{if(e.key===key&&e.newValue==='1')installed()})
   $('homeLater').onclick=()=>{later=true;paint()}
   $('homeAlready').onclick=installed
   const showHelp=()=>{
     if(guide.hidden)return
     const inApp=embedded()
     const steps=[
       ...(inApp?[[null,apple?'下のボタンでSafariを開く':'下のボタンでブラウザを開く']]:[]),
       [apple?share:dots,apple?'Safariの「共有」を押す':'ブラウザのメニューを開く'],
       [plus,apple?'「ホーム画面に追加」を選ぶ':'「ホーム画面に追加」か「アプリをインストール」を選ぶ'],
       [tick,apple?'右上の「追加」を押す':'「追加」か「インストール」を押す']
     ]
     $('homeTarget').textContent=ctx.place()
     $('homeSteps').innerHTML=steps.map(([svg,text],i)=>'<li><span>'+(i+1)+'</span>'+(svg||'')+text+'</li>').join('')
     $('homeHint').textContent=inApp?'ブラウザでログインを求められることがあります。':apple?'「共有」が見えないときは「…」から開けます。':'端末によってメニューの名前が違います。'
     $('homeExternal').hidden=!inApp
     $('homeExternal').textContent=apple?'Safariで開く':'ブラウザで開く'
     if(!dialog.open)dialog.showModal()
     paint()
   }
   guide.onclick=showHelp
   $('homeExternal').onclick=async()=>{
     try{await sdk().openWindow({url:current,external:true})}
     catch{$('homeHint').textContent='画面上部のメニューからブラウザで開いてください。'}
   }
   async function promptInstall(){
     if(!eligible())return
     const ev=pending,target=current
     busy=true;pending=null;paint()
     try{
       const choice=await ev.prompt()||await ev.userChoice
       if(target===current&&choice?.outcome==='accepted')installed()
       else if(target===current)later=true
     }catch{if(target===current&&!added)showHelp()}
     finally{busy=false;paint()}
   }
   $('addHome').onclick=()=>{if(ctx.guard())promptInstall()}
   $('homeInstall').onclick=promptInstall
   return {access(ok,list){
     enabled=!!ok;inventory=!!(ok&&list)
     if(!ok){generation++;checked=false;paint();return}
     const base=field?new URL(ctx.works?'/works/':'/',location.origin):new URL('./',location.href)
     const site=field?ctx.homeSite():''
     if(site)base.searchParams.set('site',site)
     if(current!==base.href){
       if(current)pending=null
       current=base.href;key='materials.home.v1:'+base.pathname+base.search
       generation++;added=has();later=false;checked=false
       const link=document.querySelector('link[rel="manifest"]')||document.createElement('link')
       manifest=new URL('home.webmanifest'+base.search,base).href
       link.rel='manifest'
       if(link.href!==manifest)link.href=manifest
       if(!link.isConnected)document.head.append(link)
       refresh()
     }else if(!checked)refresh()
     paint()
   }}
 }
})()
