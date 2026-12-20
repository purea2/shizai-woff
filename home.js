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
 const dots=icon('M12 4v1 M12 11.5v1 M12 19v1')
 const tick=icon('M4 13l5 5 11-12')
 const style=document.createElement('style')
 style.textContent=`
 #homeBar,#homeRetry{margin:10px 12px 0}
 #homeBar{border:1px solid #b9d6ee;border-radius:14px;background:#f1f8ff;padding:10px 12px;color:#153963}
 #homeBar[hidden],#homeGuide[hidden],#homeDone[hidden],#homeRetry[hidden],#homeInfo [hidden],#stockLessons #homeMovie[hidden]{display:none!important}
 #homeBar .homeIntro{display:flex;align-items:center;gap:10px;font-size:1rem;font-weight:700;line-height:1.35;margin-bottom:8px}
 #homeBar img,#homeMovie img,#homeGuide img,#homeRetry img{border-radius:22%;box-shadow:0 0 0 1px #19416a22;flex:none}
 #homeBar .homeActions{display:flex;align-items:stretch;gap:6px}
 #homeBar button,#homeRetry button,#homeGuide,#stockLessons #homeMovie{font:inherit;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:7px;min-height:44px;background:none;color:#215987;border:0;font-size:.94rem;font-weight:700;border-radius:10px}
 #homeBar #addHome{background:#175da7;color:white;padding:8px;flex:1}
 #homeBar #homeLater{font-size:.88rem;white-space:nowrap;padding:0 5px}
 #homeBar button:active,#homeRetry button:active,#homeGuide:active{opacity:.7}
 #homeGuide,#homeRetry button,#stockLessons #homeMovie{width:100%;border:1px solid #c4d9ed;background:#fff;margin:0 0 8px}
 #homeDone{font-size:.875rem;border:0;padding:6px 8px;min-height:40px;color:#36577a;text-decoration:underline;margin:-6px auto 6px;background:none}
 #stockLessons #homeMovie{width:calc(100% - 24px);margin:10px 12px 0}
 #homeInfo p{font-size:1rem;color:#375473;line-height:1.55}
 #homeInfo .wide{margin:8px 0 0}
 .homeWalk{list-style:none;padding:0;margin:12px 0}
 .homeWalk li{display:flex;align-items:center;gap:12px;line-height:1.4;padding:13px 12px;background:#f0f6fc;margin-bottom:9px;border-radius:12px;font-size:1rem;font-weight:700;color:#153963}
 .homeWalk li span{font-size:.9rem;border-radius:50%;height:26px;width:26px;text-align:center;line-height:26px;background:#1c5f9e;color:white;flex:none}
 .homeWalk li svg{width:24px;height:24px;color:#125da5;flex:none}
 @media(prefers-reduced-motion:no-preference){
 .homeWalk li{animation:homeFocus 5.4s ease-in-out 2}
 .homeWalk li:nth-child(2){animation-delay:1.8s}
 .homeWalk li:nth-child(3){animation-delay:3.6s}
 @keyframes homeFocus{0%,33%,100%{box-shadow:none}6%,25%{box-shadow:inset 0 0 0 2px #2273c4;background:#e1f0ff}}
 }
 @media(max-width:360px){#homeBar{padding:9px}#homeBar #addHome{font-size:.88rem;padding:5px}#homeBar #homeLater{padding:0 2px}.homeWalk li{gap:7px;padding:12px 8px}}
 `
 document.head.append(style)
 const steps=()=>'<ol class="homeWalk">'+[
   [apple?share:dots,apple?'「共有」をタップ':'右上のメニューを開く'],
   [plus,'ホーム画面に追加'],
   [tick,apple?'「追加」をタップ':'追加／インストール']
 ].map(([svg,t],i)=>'<li><span>'+(i+1)+'</span>'+svg+t+'</li>').join('')+'</ol><p>'+(apple?'共有が見えないときは「…」から。':'「アプリをインストール」と表示されることもあります。')+'</p>'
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
     document.getElementById('goStock').href=t.base.href
     changed=()=>{
       if(added){panel.innerHTML='<p>追加済みです。次からは青いCマークをタップ。</p>';return}
       if(pending){
         panel.innerHTML='<button type="button" class="primary">ホーム画面に追加</button>'
         panel.querySelector('button').onclick=()=>ask(installed,()=>{},()=>{})
       }else panel.innerHTML=steps()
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
   const logo=n=>'<img width="'+n+'" height="'+n+'" alt="" src="'+(field?'/':'./')+'app-192.png?c=1">'
   const label=logo(26)+'ホーム画面に追加'
   $('quick').insertAdjacentHTML('beforebegin','<section id="homeBar" aria-label="資材管理の起動" hidden><div class="homeIntro">'+logo(40)+'次からはCマークで起動</div><div class="homeActions"><button id="addHome" type="button">ホーム画面に追加</button><button id="homeLater" type="button">今はしない</button></div></section>')
   $('topics').insertAdjacentHTML('beforebegin','<button id="homeGuide" type="button" hidden>'+label+'</button><button id="homeDone" type="button" hidden>追加済みなので案内を消す</button>')
   $('main').insertAdjacentHTML('afterend','<div id="homeRetry" hidden><button type="button">'+label+'</button></div>')
   popup('homeInfo','ホーム画面に追加',`
    <div id="homeSteps"></div>
    <p id="homeHint" role="status"></p>
    <button id="homeInstall" type="button" class="wide primary" hidden>ホーム画面に追加</button>
    <button id="homeAlready" type="button" class="wide">追加済みなので案内を消す</button>`)
   const bar=$('homeBar'),guide=$('homeGuide'),dialog=$('homeInfo'),retry=$('homeRetry')
   let t,checked=false,enabled=false,inventory=false,added=false,later=false,generation=0
   const eligible=()=>enabled&&checked&&!added&&!standalone()
   const direct=()=>!embedded()&&!!pending&&!busy
   function paint(){
     const offer=eligible()
     if($('lsMenu')&&!$('homeMovie')){
       $('lsMenu').insertAdjacentHTML('afterbegin','<button type="button" id="homeMovie" hidden>'+label+'</button>')
       $('homeMovie').onclick=start
     }
     bar.hidden=!offer||!inventory||later||(!mobile&&!embedded()&&!pending)
     retry.hidden=!offer||!inventory||!later||read(t.key+':later')==='opened'
     guide.hidden=!offer
     $('homeDone').hidden=!offer
     if($('homeMovie'))$('homeMovie').hidden=!offer
     $('homeInstall').hidden=!offer||!direct()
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
     ctx.toast?.('あとから右上の ⓘ で追加できます')
   }
   $('homeAlready').onclick=$('homeDone').onclick=installed
   function showHelp(failed=false){
     if(!eligible())return
     $('homeSteps').innerHTML=steps()
     $('homeHint').textContent=failed?'上のメニューから外部ブラウザで開いてください。':''
     if(!dialog.open)dialog.showModal()
     paint()
   }
   async function start(){
     if(!eligible()||busy||!ctx.guard())return
     const item=t
     if(direct()){
       await ask(()=>mark(item),()=>{if(item===t)dismiss()},()=>{if(item===t&&!added)showHelp()})
     }else if(embedded()){
       busy=true
       try{
         await sdk().openWindow({url:item.url,external:true})
         if(item===t)dismiss('opened')
       }catch{if(item===t)showHelp(true)}
       finally{busy=false;paint()}
     }else showHelp()
   }
   $('addHome').onclick=guide.onclick=retry.querySelector('button').onclick=$('homeInstall').onclick=start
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
