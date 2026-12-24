// ホームから起動した時だけ、LINE WORKSのログインとは別に端末を確認する。
window.mountWarehouseDevice = function (config) {
  'use strict';
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const home = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: minimal-ui), (display-mode: window-controls-overlay)').matches;
  const works = 'https://woff.worksmobile.com/woff/' + encodeURIComponent(config.woffId);
  // iPhoneやAndroidがLINE WORKSのアプリに渡すのは line.worksmobile.com の方だけ。woff.worksmobile.com はブラウザに残る。
  const worksApp = 'https://line.worksmobile.com/woff/' + encodeURIComponent(config.woffId);
  // WOFFの追加クエリは ID の後に / が必要。
  const confirmUrl = works+'/?homePair=';
  const enc = s => new TextEncoder().encode(s);
  const b64 = bytes => btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll('/','_').replaceAll('+','-').replace(/=+$/,'');
  const random = n => b64(crypto.getRandomValues(new Uint8Array(n)));
  const digest = async s => b64(await crypto.subtle.digest('SHA-256',enc(s)));
  const importKey = s => crypto.subtle.importKey('raw',enc(s),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  const valid = s => typeof s==='string' && /^[\w-]{43}$/.test(s);
  const messages = {
    device_denied:'会社のLINE WORKSアカウントを確認できません。登録状況を管理者にご確認ください。',
    device_wrong:'番号が違います。自分の画面に出た4桁を入力してください。',
    device_fresh:'番号を取り直してください。「LINE WORKSを開く」からやり直せます。',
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
    panel('<h1>この端末に保存できません</h1><p>端末の空き容量やブラウザの設定をご確認ください。LINE WORKSからも在庫を開けます。</p><a class="odGo" id="odWorks">LINE WORKSで開く</a>');
    $('odWorks').href=worksApp;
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
  async function begin(saved,note='') {
    const until=Date.now()+15*60000;
    const pending=valid(saved?.proof)&&saved.until>Date.now()?saved:{proof:random(32),until};
    const mark=await digest('od2-link:'+pending.proof);
    await storage(pending);
    panel('<h1>初回の本人確認</h1><p>一度登録すると、次からはホーム画面から在庫を開けます。</p>'+
      '<section class="odStep"><b>1</b><div><strong>4桁の番号を確認</strong><a class="odGo" id="odWorks" rel="noreferrer">LINE WORKSを開く</a></div></section>'+
      '<section class="odStep"><b>2</b><div><label for="odCode">ここに戻って4桁を入力</label>'+
      '<input type="text" inputmode="numeric" maxlength="4" pattern="[0-9]{4}" placeholder="––––" id="odCode" autocomplete="off" autocapitalize="off">'+
      '<small>4桁を入れると在庫が開きます。</small></div></section>'+
      '<small>登録は1人1台、90日間有効です。新しく登録すると前の端末の登録は解除されます。</small><details><summary>LINE WORKSが開かないとき</summary><p>下のボタンで端末の確認用リンクをコピーします。LINE WORKSのグループからいつもの資材管理を開き、右上のⓘで「ホーム用の4桁を表示」を選んで貼り付けてください。</p>'+
      '<button type="button" id="odCopy">確認用リンクをコピー</button><input readonly id="odManual" aria-label="確認用リンク" hidden></details>');
    const href=confirmUrl+mark;
    $('odWorks').href=worksApp+'/?homePair='+mark;
    $('odWorks').onclick=()=>{ $('odNote').textContent='LINE WORKSで番号を見たら、ホームの青いアイコンから戻ります。' };
    $('odCopy').onclick=async()=>{
      try{await navigator.clipboard.writeText(href);$('odCopy').textContent='コピーしました'}
      catch{const t=$('odManual');t.hidden=false;t.value=href;t.focus();t.select();t.setSelectionRange(0,href.length)}
    };
    const code=$('odCode'),status=$('odNote');
    $('odCode').parentElement.append(status);
    status.textContent=note;
    code.oninput=async()=>{
      if(code.disabled)return;
      const v=code.value=code.value.normalize('NFKC').replace(/\D/g,'').slice(0,4);
      if(v.length!==4){status.textContent='';return}
      code.disabled=true;status.textContent='確認しています…';
      try{
        const raw=random(32),id=await digest('od2-id:'+raw),key=await importKey(raw);
        const j=await post({action:'deviceClaim',proof:pending.proof,key:raw,code:v});
        if(j.id!==id)throw Error('device_fresh');
        // 登録用の照合値を消し、書き出せない署名鍵だけを残す。
        try{
          await storage({key,id});
          const saved=await storage();
          if(saved?.id!==id||saved.key?.extractable!==false)throw Error('storage');
          location.replace('./');
        }catch{failStorage()}
      }catch(e){
        if(e.message==='device_fresh'){try{await begin(null,describe(e))}catch{failStorage()}return}
        code.disabled=false;code.value='';status.textContent=describe(e);code.focus();
      }
    };
  }
  function approve(mark) {
    if(!valid(mark)||!window.woff?.isInClient?.()){
      panel('<h1>ホームの青いアイコンに戻る</h1><p>「LINE WORKSが開かないとき」から確認用リンクをコピーし、LINE WORKS内の資材管理でⓘを開いてください。</p>');
      return;
    }
    panel('<h1>ホーム画面から使う</h1><p>自分のスマホで登録を始めたときだけ、番号を表示してください。</p>'+
      '<button class="odGo" id="odShow" type="button">4桁を表示</button><p class="odHint">届いたリンクからの登録や、他の人への番号の共有はしないでください。</p>');
    $('odShow').onclick=async()=>{
      const b=$('odShow');b.disabled=true;$('odNote').textContent='確認しています…';
      try{
        let n;
        do{n=crypto.getRandomValues(new Uint16Array(1))[0]}while(n>=60000);
        const code=String(n%10000).padStart(4,'0');
        const start=Date.now();
        const j=await post({action:'deviceApprove',mark,code,token:woff.getAccessToken()});
        const expiry=start+j.seconds*1000;
        panel('<h1>この番号を入力します</h1><output id="odDigits" aria-live="polite"></output><p>ホーム画面の青いアイコンを開き、この番号を入力してください。</p><small>5分間有効です。人には教えないでください。</small>');
        const out=$('odDigits');out.textContent=code;
        const check=()=>{
          if(Date.now()<expiry)return;
          out.textContent='期限切れ';out.classList.add('odExpired');
          $('odNote').textContent='ホームの青いアイコンからやり直してください。';
          document.removeEventListener('visibilitychange',check);
        };
        setTimeout(check,Math.max(0,expiry-Date.now()+100));
        document.addEventListener('visibilitychange',check);
      }catch(e){b.disabled=false;$('odNote').textContent=describe(e)}
    };
  }
  function addMenu() {
    const target=$('voiceNote');
    if(!target)return;
    if(!device && window.woff?.isInClient()){
      target.insertAdjacentHTML('beforebegin','<details id="odPaste"><summary>ホーム用の4桁を表示</summary><label for="odLink">自分でコピーした確認用リンク</label><input id="odLink" type="url" autocomplete="off" autocapitalize="off"><button id="odNext" type="button">次へ</button><p role="status"></p></details>');
      $('odNext').onclick=()=>{
        const url=$('odLink').value.trim(),mark=url.split('/?homePair=')[1];
        if(!valid(mark)||![works,worksApp].some(u=>url===u+'/?homePair='+mark)){
          $('odPaste').querySelector('p').textContent='ホーム画面の青いアイコンから、自分の確認用リンクをコピーしてください。';return;
        }
        approve(mark);
      };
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
    openMovie(n){
      if(!device)return false;
      location.assign(worksApp+'/?warehouseLesson='+n);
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
          await begin(saved);
        }catch{failStorage()}
        return 'handled';
      }
      const pairing=params.has('homePair');
      try{
        if(!window.woff)await new Promise((ok,fail)=>{
          const sdk=document.createElement('script');
          sdk.charset='utf-8';sdk.src=$('odSdk').dataset.src;
          sdk.onload=ok;sdk.onerror=()=>fail(Error('LINE WORKSに接続できません'));
          document.head.append(sdk);
        });
        await woff.init({woffId:config.woffId});
      }
      catch(e){if(!pairing)throw e;approve(null);return 'handled'}
      const p=new URLSearchParams(location.search);
      if(pairing||p.has('homePair')){
        approve(p.get('homePair')||params.get('homePair'));
        return 'handled';
      }
      return 'works';
    },
    episode(){return Number(params.get('warehouseLesson')||new URLSearchParams(location.search).get('warehouseLesson'))}
  };
};
