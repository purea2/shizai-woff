// ホームから起動した時だけ、LINE WORKSのログインとは別に端末を確認する。
window.mountWarehouseDevice = function (config) {
  'use strict';
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const home = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)').matches;
  const enc = s => new TextEncoder().encode(s);
  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
  const random = n => b64(crypto.getRandomValues(new Uint8Array(n)));
  const digest = async s => b64(await crypto.subtle.digest('SHA-256',enc(s)));
  const importKey = s => crypto.subtle.importKey('raw',enc(s),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const valid = s => typeof s==='string' && /^[\w-]{43}$/.test(s);
  const messages = {
    device_denied:'会社のLINE WORKSアカウントを確認できません。登録状況を管理者にご確認ください。',
    device_wrong:'番号が違います。',
    device_fresh:'番号が切れています。LINE WORKSで出し直してください。',
    device_wait:'10秒待ってから、もう一度お試しください。',
    device_time:'端末の日時を自動設定にして、もう一度お試しください。',
    device_replay:'この操作は送信済みです。最近の記録をご確認ください。',
    device_unavailable:'端末の確認ができません。時間をおいてお試しください。続く場合は管理者にご連絡ください。',
    unknown_action:'まだホームからの利用を開始できません。LINE WORKSから在庫を開いてください。',
    busy:'処理中です。少し待ってから、もう一度お試しください。'
  };
  const describe = e => messages[e.message] || '接続できません。電波を確認して、もう一度お試しください。';
  let device=null, database=null, ending=false;
  async function storage(value) {
    const writing=arguments.length>0;
    if(!database)database=await new Promise((resolve,reject)=>{
      const r=indexedDB.open('odawara-warehouse-v2',1);
      r.onupgradeneeded=()=>r.result.createObjectStore('auth');
      r.onerror=r.onblocked=()=>reject(Error('storage'));
      r.onsuccess=()=>resolve(r.result);
    });
    return new Promise((resolve,reject)=>{
      const tx=database.transaction('auth',writing?'readwrite':'readonly');
      const s=tx.objectStore('auth');
      const request=writing?(value?s.put(value,'current'):s.delete('current')):s.get('current');
      tx.oncomplete=()=>resolve(request.result);
      tx.onabort=tx.onerror=()=>reject(Error('storage'));
    });
  }
  async function envelope(body,token) {
    if(!device){
      if(home || ending)throw Error('device_expired');
      return Object.assign({token},body);
    }
    if(ending)throw Error('device_expired');
    const {key,id}=device;
    const payload=JSON.stringify({scope:'odawara-stock-v2',id,nonce:random(16),at:Date.now(),body});
    const mac=b64(await crypto.subtle.sign('HMAC',key,enc(payload)));
    return {action:'deviceCall',id,payload,mac};
  }
  async function post(data) {
    const c=new AbortController(),timer=setTimeout(()=>c.abort(),30000);
    try{
      const res=await fetch(config.gasUrl,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},
        credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',body:JSON.stringify(data),signal:c.signal});
      const j=await res.json();
      if(!res.ok||!j.ok)throw Error(j.error||'network');
      return j;
    }finally{clearTimeout(timer)}
  }
  function panel(html) {
    document.querySelectorAll('dialog[open]').forEach(d=>d.close());
    document.body.classList.add('odPairing');
    const main=$('main');
    main.setAttribute('aria-busy','false');
    main.innerHTML='<section id="odPair"><header><img src="./app-192.png?c=1" alt="" width="46" height="46">小田原営業所倉庫</header>'+
      html+'<p role="status" id="odNote"></p></section>';
    window.scrollTo(0,0);
  }
  function failStorage() {
    panel('<h1>この端末に保存できません</h1><p>端末の空き容量やブラウザの設定をご確認ください。LINE WORKSからも在庫を開けます。</p>');
  }
  async function clearDevice() {
    if(ending)return;
    ending=true;
    device=null;
    panel('<h1>端末の登録を確認しています</h1>');
    try{await storage(null);location.replace('./')}catch{failStorage()}
  }
  async function rejectSession(error) {
    if(device && ['device_expired','device_denied'].includes(error))await clearDevice();
  }
  const info='<svg aria-hidden="true" viewBox="0 0 36 36" width="22" height="22" fill="none"><circle cx="18" cy="18" r="16" stroke="currentColor" stroke-width="2.6"/><path d="M18 16v10" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/><circle cx="18" cy="10.4" r="2.2" fill="currentColor"/></svg>';
  async function begin() {
    await storage(null);
    panel('<h1>最初の1回だけ番号を入れる</h1>'+
      '<section class="odStep"><b>1</b><div><strong>LINE WORKSで番号を出す</strong></div>'+
      '<ol class="odPath"><li>いつもの在庫</li><li aria-label="右上の案内マーク">'+info+'</li><li>ホーム用の番号</li></ol></section>'+
      '<section class="odStep"><b>2</b><div><label for="odCode">ここに入れる</label>'+
      '<input type="text" inputmode="numeric" maxlength="7" placeholder="––––––" id="odCode" autocomplete="off" autocapitalize="off"></div></section>'+
      '<small>1人1台、90日間。別の端末で登録すると、前の端末は外れます。</small>');
    const code=$('odCode'),status=$('odNote');
    code.parentElement.append(status);
    code.oninput=async()=>{
      if(code.disabled)return;
      const v=code.value=code.value.normalize('NFKC').replace(/\D/g,'').slice(0,6);
      if(v.length!==6){if(v)status.textContent='';return}
      code.disabled=true;status.textContent='確認しています…';
      try{
        const raw=random(32),id=await digest('od2-id:'+raw),key=await importKey(raw);
        const j=await post({action:'deviceEnter',key:raw,code:v});
        if(j.id!==id)throw Error('device_fresh');
        // 書き出せない署名鍵だけを端末に残す。
        try{
          await storage({key,id});
          const saved=await storage();
          if(saved?.id!==id||saved.key?.extractable!==false)throw Error('storage');
          location.replace('./');
        }catch{failStorage()}
      }catch(e){code.disabled=false;code.value='';status.textContent=describe(e);code.focus()}
    };
  }
  async function issue(button) {
    const label=button.textContent;
    button.disabled=true;button.textContent='番号を出しています…';
    try{
      const start=Date.now(),j=await post({action:'deviceIssue',token:woff.getAccessToken()});
      const expiry=start+j.seconds*1000;
      panel('<h1>青いアイコンに入れる番号</h1><output id="odDigits" aria-live="polite"></output><small>5分で切れます。人には教えないでください。</small><button type="button" id="odBack">在庫に戻る</button>');
      $('odBack').onclick=()=>location.reload();
      const out=$('odDigits');out.textContent=j.code.slice(0,3)+' '+j.code.slice(3);
      const check=()=>{
        if(Date.now()<expiry)return;
        out.textContent='期限切れ';out.classList.add('odExpired');
        document.removeEventListener('visibilitychange',check);
      };
      setTimeout(check,Math.max(0,expiry-Date.now()+100));
      document.addEventListener('visibilitychange',check);
    }catch(e){button.disabled=false;button.textContent=label;alert(describe(e))}
  }
  function addMenu() {
    const target=$('voiceNote');
    if(!target)return;
    if(!device && window.woff?.isInClient()){
      target.insertAdjacentHTML('beforebegin','<button type="button" id="odIssue">ホーム用の番号</button>');
      $('odIssue').onclick=()=>issue($('odIssue'));
    }
    target.insertAdjacentHTML('beforebegin','<button type="button" id="odForget">ホーム画面の登録を解除</button>');
    $('odForget').onclick=async()=>{
      if(!confirm('登録を解除すると、次にホーム画面から開くときに本人確認が必要です。解除しますか？'))return;
      const b=$('odForget');b.disabled=true;
      try{
        if(device){
          await post(await envelope({action:'deviceForget'}));
          await clearDevice();
        }else{
          await post({action:'deviceRevoke',token:woff.getAccessToken()});
          b.textContent='登録を解除しました';
        }
      }catch(e){await rejectSession(e.message);b.disabled=false;if(!ending)alert(describe(e))}
    };
  }
  return {
    envelope,rejectSession,messages,addMenu,
    get active(){return !!device},
    openMovie(){
      if(!device)return false;
      alert('動画は、LINE WORKSで開いた在庫の右上の案内から見られます。');
      return true;
    },
    async start(){
      // 認証用のURLを処理する前にホーム起動を分ける。SDKのログインに流さない。
      if(home){
        try{
          const saved=await storage();
          if(valid(saved?.id)&&saved.key?.extractable===false){
            await crypto.subtle.sign('HMAC',saved.key,enc('od2-storage-check'));
            device=saved;return 'device';
          }
          await begin();
        }catch{failStorage()}
        return 'handled';
      }
      if(!window.woff)await new Promise((ok,fail)=>{
        const sdk=document.createElement('script');
        sdk.charset='utf-8';sdk.src=$('odSdk').dataset.src;
        sdk.onload=ok;sdk.onerror=()=>fail(Error('LINE WORKSに接続できません'));
        document.head.append(sdk);
      });
      await woff.init({woffId:config.woffId});
      return 'works';
    },
    episode(){return Number(params.get('warehouseLesson')||new URLSearchParams(location.search).get('warehouseLesson'))}
  };
};
