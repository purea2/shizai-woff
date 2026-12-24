// 小田原倉庫の在庫画面に縦動画を追加する。再生と在庫入力は完全に独立させる。
window.mountStockLessons=function mountStockLessons(ctx){
  const root=document.createElement('div');
  const base='https://gora-stock-693afd.delibage2.chatgpt.site/lessons/v1/';
  const topics=[
    ["取りに行く前に、在庫がわかる","90°と45°の選び方、1個ずつ・まとめて増減","0:36"],
    ["探さなくてOK！声で入力","2個と聞き取られたら、＋で3個に修正","0:33"],
    ["アプリを開かずLINEで完結","個数を忘れたら、本人が2分以内に回答","0:31"],
    ["注文書1枚でまとめて登録","まだ届いていない品はチェックしない","0:34"],
    ["間違えても大丈夫！簡単取り消し","「最近の記録」から戻して残数を確認","0:29"],
    ["ホーム画面からすぐ開く","iPhoneで青いアイコンを置いて、番号を入れる","0:58"]
  ];
  const play='<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="1.9"/><path d="M9 6.9 17 12l-8 5.1Z" fill="currentColor"/></svg>';
  const launch=document.createElement('button');
  launch.id='lessons';launch.hidden=true;launch.type='button';launch.setAttribute('aria-haspopup','dialog');
  launch.innerHTML=play+'使い方動画';document.querySelector('header .tools').append(launch);
  root.innerHTML=`<style>
    .tools #q{min-width:0}
    #lessons,#stockLessons button{appearance:none;cursor:pointer;font:inherit;-webkit-tap-highlight-color:transparent}
    #lessons{display:inline-flex;justify-content:center;align-items:center;gap:5px;min-height:42px;padding:0 11px;border:1px solid #cde9ff93;border-radius:10px;background:#ffffff17;color:white;white-space:nowrap;line-height:1.2;font-size:.88rem;font-weight:bold}
    #lessons[hidden],#stockLessons [hidden]{display:none!important}
    #lessons:active{background:#ffffff33}
    #stockLessons{padding:0;margin:auto;width:min(100%,500px);box-sizing:border-box;border-radius:18px;border:0;max-width:100%;max-height:96vh;max-height:96dvh;overscroll-behavior:contain;background:#f7f9fc;color:#142b46;font-family:inherit;box-shadow:0 22px 60px #021f4138}
    #stockLessons *{box-sizing:border-box}
    #stockLessons::backdrop{background:rgba(5,22,41,.73)}
    #stockLessons .ls-head{position:sticky;top:0;z-index:1;display:flex;align-items:center;gap:8px;background:white;padding:9px 10px 9px 16px;border-bottom:1px solid #dde7ef}
    #stockLessons h2{font-size:1.14rem;font-weight:750;margin:0;flex:1}
    #stockLessons .ls-btn{display:flex;justify-content:center;align-items:center;gap:5px;color:#195997;min-height:44px;min-width:44px;background:#e9f3ff;border:none;border-radius:11px;line-height:1.25;padding:0 11px;font-size:.94rem;font-weight:700}
    #stockLessons .ls-list{display:grid;gap:8px;padding:12px 12px 0}
    #stockLessons .ls-episode{display:flex;background:white;border:1px solid #d9e3ef;gap:13px;text-align:left;align-items:center;padding:9px;color:inherit;border-radius:14px;min-height:86px}
    #stockLessons .ls-episode img{display:block;width:76px;height:72px;object-fit:cover;border-radius:9px;background:#ddf0fa;flex:none}
    #stockLessons .ls-details{flex:1;min-width:0;line-height:1.45}
    #stockLessons .ls-details b{display:block;font-size:1rem;letter-spacing:-.035em}
    #stockLessons .ls-details small{display:block;font-size:.83rem;color:#46617c}
    #stockLessons .ls-number{display:flex;gap:10px;align-items:center;color:#165da4;font-weight:bold;font-size:.81rem}
    #stockLessons .ls-episode svg{flex:none;color:#1a5fa6;margin-right:3px;width:24px;height:24px}
    #stockLessons button:active{background:#e4f1ff}
    #stockLessons button:focus-visible,#lessons:focus-visible{outline:3px solid #eda814;outline-offset:-3px}
    #stockLessons .ls-hint{color:#48627a;font-size:.875rem;margin:13px 17px 17px;line-height:1.55}
    #stockLessons .ls-play{position:relative;display:grid;place-items:center;background:#081c2c;min-height:144px}
    #stockLessons video{display:block;width:100%;height:calc(96vh - 66px);height:calc(96dvh - 66px);max-height:900px;background:#081c2c;object-fit:contain}
    #stockLessons .ls-issue{color:#fff;text-align:center;padding:24px 20px}
    #stockLessons .ls-issue p{margin:0 0 16px}
    #stockLessons .ls-issue button{margin:auto}
    #stockLessons .ls-wait{color:white;text-align:center;min-height:235px;display:grid;align-content:center;gap:12px;padding:32px 20px;width:100%}
    #stockLessons .ls-wait progress{margin:auto;width:min(230px,92%);height:12px;accent-color:#51dfc3}
    #stockLessons[data-watch] h2{font-size:1rem;line-height:1.23}
    #stockLessons .ls-end{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;gap:12px;padding:24px 20px;background:#081c2ce6}
    #stockLessons .ls-end button{width:min(290px,100%);min-height:54px;font-size:1rem}
    #stockLessons .ls-end #lsAgain{background:#ffffff26;color:#fff}
    @media(max-width:360px){#lessons{font-size:.82rem;padding:0 7px;gap:4px}#stockLessons .ls-episode{gap:9px}#stockLessons .ls-list{padding:8px 8px 0}#stockLessons .ls-episode img{width:61px;height:64px}#stockLessons .ls-episode svg{width:21px;height:21px;margin:0}#stockLessons .ls-details b{font-size:.94rem}}
    @media(orientation:landscape) and (max-height:550px){#stockLessons{max-height:100dvh}#stockLessons video{height:calc(100dvh - 64px)}}
    html:has(#stockLessons[open]){overflow:hidden}
  </style>
  <dialog id="stockLessons" aria-labelledby="lessonHeading">
    <div class="ls-head"><button type="button" class="ls-btn" id="lsBack" hidden>一覧</button>
    <h2 id="lessonHeading" tabindex="-1">使い方動画</h2>
    <button id="lsClose" type="button" class="ls-btn">閉じる</button></div>
    <div id="lsMenu"><div class="ls-list"></div><p class="ls-hint">持ち出しは、タップ・音声のどちらか1回で。</p></div>
    <div id="lsStage" class="ls-play" hidden>
      <div class="ls-wait" id="lsWait" hidden><span role="status">動画を読み込んでいます</span><progress id="lsProgress" aria-label="読み込み状況"></progress></div>
      <div id="lsEnd" class="ls-end" hidden><button id="lsNext" type="button" class="ls-btn"></button><button id="lsAgain" type="button" class="ls-btn">もう一度見る</button></div>
      <div id="lsError" class="ls-issue" role="alert" hidden><p></p><button id="lsRetry" type="button" class="ls-btn">もう一度読み込む</button></div></div>
  </dialog>`;
  document.body.append(root);
  const get=id=>root.querySelector('#'+id),dialog=get('stockLessons'),heading=get('lessonHeading'),back=get('lsBack'),menu=get('lsMenu'),stage=get('lsStage'),issue=get('lsError'),shut=get('lsClose'),end=get('lsEnd');
  const list=menu.querySelector('.ls-list'),rows=[];
  const wait=get('lsWait'),progress=get('lsProgress');
  let last=0,video=null,returnY=0,controller=null,src='',timer;
  function populate(){
    if(rows.length)return;
    topics.forEach(([title,desc,duration],i)=>{
      const b=document.createElement('button');b.type='button';b.className='ls-episode';
      if(i===2)return;
      b.innerHTML='<img alt="" width="76" height="72" loading="lazy" src="'+(i===5?'lesson6.jpg?v=1':base+(i+1)+'.jpg?v=1222')+'"><span class="ls-details"><span class="ls-number">第'+(i+1)+'話 <span>'+duration+'</span></span><b>'+title+'</b><small>'+desc+'</small></span>'+play;
      if(ctx.paired?.())b.querySelector('small').textContent='LINE WORKSで再生';
      b.onclick=()=>{if(ctx.openMovie?.(i+1))return;returnY=dialog.scrollTop;watch(i)};list.append(b);rows[i]=b;
    });
  }
  function stop(){
    const v=video;video=null;
    clearTimeout(timer);controller?.abort();controller=null;wait.hidden=true;
    if(v){v.onerror=null;v.pause();v.removeAttribute('src');v.load();v.remove()}
    if(src){URL.revokeObjectURL(src);src=''}
    issue.hidden=end.hidden=true;
  }
  async function watch(i){
    if(![0,1,3,4,5].includes(i))return;
    stop();last=i;menu.hidden=true;back.hidden=false;shut.hidden=true;stage.hidden=false;dialog.setAttribute('data-watch','');
    heading.textContent=topics[i][0];dialog.scrollTop=0;wait.hidden=false;progress.removeAttribute('value');
    const v=video=document.createElement('video');
    v.controls=true;v.playsInline=true;v.preload='metadata';v.setAttribute('aria-label',topics[i][0]);
    v.setAttribute('webkit-playsinline','');v.disablePictureInPicture=true;
    const fail=e=>{
      if(video!==v||!dialog.open)return;
      clearTimeout(timer);v.hidden=true;wait.hidden=true;issue.hidden=false;
      issue.querySelector('p').textContent=e?.message==='not_signed_in'?'ログインを確認できません。LINE WORKSから開き直してください。':'動画を読み込めませんでした。通信状況を確認してください。';
      get('lsRetry').focus();
    };
    // 見終わったら在庫へ戻さず、次の話を選べるようにする。
    v.onended=()=>{
      if(video!==v)return;
      if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});
      if(v.webkitDisplayingFullscreen)v.webkitExitFullscreen?.();
      const n=nextOf(i);
      get('lsNext').hidden=n<0;if(n>=0)get('lsNext').textContent='次へ　第'+(n+1)+'話';
      end.hidden=false;get(n<0?'lsAgain':'lsNext').focus({preventScroll:true});
    };
    v.onplay=()=>{end.hidden=true};
    v.onerror=fail;v.hidden=true;stage.prepend(v);
    back.focus({preventScroll:true});
    const ctrl=controller=new AbortController();
    timer=setTimeout(()=>ctrl.abort(),60000);
    try{
      const res=await ctx.movie(i+1,ctrl.signal),total=Number(res.headers.get('content-length'));
      if(video!==v||ctrl.signal.aborted)throw Error('stopped');
      if(!res.ok||res.headers.get('content-type')!=='video/mp4'||total>10000000)throw Error('invalid');
      let blob;
      if(res.body?.getReader){
        const reader=res.body.getReader(),chunks=[];let count=0;
        if(total>0)progress.max=total;
        while(true){
          const {value,done}=await reader.read();
          if(video!==v||ctrl.signal.aborted){await reader.cancel();throw Error('stopped')}
          if(done)break;
          count+=value.byteLength;
          if(count>10000000){await reader.cancel();throw Error('invalid')}
          if(total>0)progress.value=count;
          chunks.push(value);
        }
        blob=new Blob(chunks,{type:'video/mp4'});
      }else blob=await res.blob();
      if(video!==v||ctrl.signal.aborted||!dialog.open||!blob.size||total&&blob.size!==total)throw Error('invalid');
      clearTimeout(timer);src=URL.createObjectURL(blob);v.src=src;v.hidden=false;wait.hidden=true;
      if(!document.hidden)v.play().catch(()=>{if(video===v&&!v.error)v.focus()});
    }catch(e){fail(e)}
  }
  const nextOf=i=>rows.findIndex((b,n)=>n>i&&b&&!b.hidden);
  function goBack(focus){
    stop();menu.hidden=false;stage.hidden=true;back.hidden=true;shut.hidden=false;dialog.removeAttribute('data-watch');
    heading.textContent='使い方動画';if(focus){dialog.scrollTop=returnY;rows[last]?.focus({preventScroll:true})}
  }
  function close(){
    goBack(false);if(dialog.open)dialog.close();
  }
  launch.onclick=()=>{
    if(!ctx.valid()){ctx.blocked();return}
    populate();
    dialog.showModal();dialog.scrollTop=0;heading.focus({preventScroll:true});ctx.cue('open');
  };
  get('lsClose').onclick=close;get('lsRetry').onclick=()=>watch(last);
  get('lsNext').onclick=()=>{const n=nextOf(last);if(n>=0)watch(n)};
  get('lsAgain').onclick=()=>{if(video){video.currentTime=0;video.play().catch(()=>{})}};
  back.onclick=()=>goBack(true);
  dialog.addEventListener('cancel',e=>{if(video){e.preventDefault();goBack(true)}});
  // スマホの「戻る」で動画ごと閉じた時は、在庫ではなく一覧に戻す。
  dialog.addEventListener('close',()=>{if(!dialog.open){if(video&&!launch.hidden){dialog.showModal();goBack(true);return}goBack(false);if(!launch.hidden)launch.focus({preventScroll:true})}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)video?.pause()});
  window.addEventListener('pagehide',()=>video?.pause());
  return {showEpisode(n){if([1,2,4,5,6].includes(n)&&ctx.valid()){launch.click();if(dialog.open)rows[n-1]?.click()}},opened:()=>dialog.open,access(ok){launch.hidden=!ok;if(launch.hidden)close()},close};
};
