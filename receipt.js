// 横から見た継手の輪郭を端末内で比較する。向きと大きさは自由。口径や個数は推定しない。
(function(root){
'use strict'
function cutout({width:w,height:h,data:a}){
 if(Math.min(w,h)<44||w*h>320*320)return {issue:'small'}
 // 四隅の代表色を補間して、緩やかな明暗差がある背景も除く。
 const at=(i,c)=>a[i*4+c]*a[i*4+3]/255+255-a[i*4+3]
 const median=t=>t.sort((a,b)=>a-b)[t.length>>1]
 const sample=(right,bottom)=>{
   const colors=[[],[],[]]
   for(let y=1;y<=7;y++)for(let x=1;x<=7;x++){
     const i=(bottom?h-1-y:y)*w+(right?w-1-x:x)
     colors.forEach((r,c)=>r.push(at(i,c)))
   }
   return colors.map(median)
 }
 const [tl,tr,bl,br]=[sample(0,0),sample(1,0),sample(0,1),sample(1,1)]
 const diff=new Uint8Array(w*h),edge=[],hist=Array(256).fill(0)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   const i=y*w+x,u=x/w,v=y/h
   let d=0
   for(let c=0;c<3;c++){
     const bg=(1-v)*(tl[c]*(1-u)+tr[c]*u)+v*(bl[c]*(1-u)+br[c]*u)
     d+=(bg-at(i,c))**2
   }
   const value=Math.min(255,Math.round(Math.sqrt(d/3)))
   diff[i]=value;hist[value]++
   if(x<3||y<3||x>=w-3||y>=h-3)edge.push(value)
 }
 let high=255,n=0
 while(high>0&&(n+=hist[high])<w*h*.04)high--
 const noise=median(edge)
 if(high<17&&hist.slice(40).reduce((a,b)=>a+b,0)>w*h*.003)return {issue:'small'}
 if(high<17||noise>high*.57)return {issue:'contrast'}
 const threshold=Math.max(13,noise*2.1,Math.min(32,high*.18))
 const mask=new Uint8Array(w*h)
 for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=y*w+x
   let count=0
   for(let j=-w;j<=w;j+=w)for(let k=-1;k<=1;k++)if(diff[i+j+k]>threshold)count++
   if(count>=5)mask[i]=1
 }
 const queue=new Int32Array(w*h)
 function grow(start,from,to,visit){
   let end=1;queue[0]=start;mask[start]=to
   for(let k=0;k<end;k++){
     const i=queue[k],x=i%w;visit(i)
     for(const step of [-1,1,-w,w]){
       if((!x&&step===-1)||(x===w-1&&step===1))continue
       const j=i+step
       if(mask[j]===from){mask[j]=to;queue[end++]=j}
     }
   }
   return end
 }
 let major=[],second=0
 for(let i=0;i<w*h;i++)if(mask[i]===1){
   const group=[]
   grow(i,1,2,j=>group.push(j))
   if(group.length>major.length){second=major.length;major=group}
   else second=Math.max(second,group.length)
 }
 if(major.length<w*h*.029)return {issue:'small'}
 if(second>major.length*.28)return {issue:'many'}
 mask.fill(0)
 let touching=0
 for(const i of major){
   const x=i%w
   if(x<2||x>=w-2||i<2*w||i>=w*(h-2))touching++
   mask[i]=1
 }
 if(touching>(w+h)*.31)return {issue:'edge'}
 grow(0,0,3,()=>{})
 const points=[]
 for(let i=0;i<w*h;i++)if(mask[i]!==3)points.push([i%w,Math.floor(i/w)])
 if(points.length>w*h*.79)return {issue:'edge'}
 return {points}
}
// 中心から輪郭までの距離を角度別に集計し、回転と左右の反転を許して比較。
const bins=72
function profile(points){
 let x=0,y=0
 for(const [a,b] of points){x+=a;y+=b}
 x/=points.length;y/=points.length
 const r=new Float32Array(bins)
 for(const [a,b] of points){
   const dx=a-x,dy=b-y,k=Math.floor((Math.atan2(dy,dx)/Math.PI+1)*bins/2)%bins
   r[k]=Math.max(r[k],Math.hypot(dx,dy))
 }
 const t=r.map((v,k)=>(v*2+r[(k+bins-1)%bins]+r[(k+1)%bins])/4)
 const scale=Math.sqrt(points.length/Math.PI)
 return t.map(x=>x/scale)
}
let patterns
function templates(){
 const all=[]
 function add(name,test,stretch=1){
   const points=[]
   for(let i=-66;i<=66;i++)for(let j=-66;j<=66;j++)
     if(test(i,j))points.push([i,j*stretch])
   all.push([name,profile(points)])
 }
 for(const k of [16,21,26,30]){
   const ring=x=>x>36&&x<50?4:0
   for(const ratio of [1,.82]){
     add('チーズ',(x,y)=>Math.abs(x)<50&&Math.abs(y)<k||y>0&&y<k+14&&Math.abs(x)<k,ratio)
     add('チーズ',(x,y)=>Math.abs(x)<50&&Math.abs(y)<k+ring(Math.abs(x))||y>0&&y<50&&Math.abs(x)<k+ring(y),ratio)
     add('エルボ',(x,y)=>{
       x+=10;y+=10
       if(x>=0&&y>=0)return Math.abs(Math.hypot(x,y)-30)<k
       return x<0&&x>=-32&&Math.abs(y-30)<k+(x<-18?4:0)||y<0&&y>=-32&&Math.abs(x-30)<k+(y<-18?4:0)
     },ratio)
     add('エルボ',(x,y)=>x>=-43&&x<=20&&Math.abs(y-18)<k||y>=-43&&y<=18&&Math.abs(x-18)<k||Math.hypot(x-18,y-18)<k,ratio)
     add('45°エルボ',(x,y)=>x<0?x>=-49&&Math.abs(y+9)<k+ring(-x):Math.abs(y+9-x*.414)<k*1.08&&x*.924+(y+9)*.383<48,ratio)
     add('45°エルボ',(x,y)=>Math.abs(y+11-Math.abs(x)*.414)<k*1.08&&Math.abs(x)*.924+(y+11)*.383<48,ratio)
   }
   add('レジューサー',(x,y)=>Math.abs(x)<45&&Math.abs(y)<k*(x<-13?1.42:x>12?.8:1.1-.025*x)+ring(Math.abs(x)))
   add('ニップル',(x,y)=>Math.abs(x)<48&&Math.abs(y)<k+(Math.abs(x)<12?7:0))
   add('ボールバルブ',(x,y)=>Math.abs(x)<43&&Math.abs(y-16)<k*.77||Math.abs(x)<k&&Math.abs(y-16)<k||Math.abs(x)<10&&y>-31&&y<14||x>-13&&x<63&&Math.abs(y+31)<6)
 }
 for(const k of [5,9,12,16,21,26,32,37,42,47]){
   const name=k<15?'直管':'ソケット'
   add(name,(x,y)=>Math.abs(x)<48&&Math.abs(y)<k)
   add(name,(x,y)=>Math.abs(x)<48&&Math.abs(y)<k+(Math.abs(x)>34?4:0))
   add(name,(x,y)=>((Math.max(0,Math.abs(x)-41)/7)**2+(y/k)**2)<1)
 }
 return all
}
function identify(pixels){
 const cut=cutout(pixels)
 if(!cut.points)return {reason:cut.issue,names:[]}
 const shape=profile(cut.points),scores=new Map()
 if(!patterns)patterns=templates()
 for(const [name,pattern] of patterns){
   let best=scores.get(name)??Infinity
   for(let k=0;k<bins;k++)for(const dir of [-1,1]){
     let sum=0
     for(let i=0;i<bins&&sum<best;i++)sum+=(shape[i]-pattern[(k+bins+dir*i)%bins])**2
     if(sum<best)best=sum
   }
   scores.set(name,best)
 }
 const list=[...scores].sort((a,b)=>a[1]-b[1])
 if(list[0][1]/bins>.048)return {reason:'unknown',names:[]}
 const names=list.filter(x=>x[1]<=list[0][1]*1.6+.42).map(x=>x[0])
 if(names[0]==='ソケット'){
   names.splice(1,0,'ニップル',scores.get('レジューサー')<scores.get('ニップル')?'ブッシング':'ユニオン')
 }
 if(names[0]==='ニップル')names.splice(1,0,'ソケット')
 else if(names.includes('ニップル')&&!names.includes('ソケット'))names.push('ソケット')
 if(names[0]==='レジューサー')names.splice(1,0,'ブッシング')
 return {names:[...new Set(names)].slice(0,3)}
}
function tag(text,catalog,entry){
 const raw=String(text||'').normalize('NFKC').toUpperCase().replace(/[【】()「」]/g,'')
 // 文字認識で小さな濁点が落ちた場合も、候補までに留める。
 const word=entry.nameKey(raw).replace(/チース(?![ァ-ヶ])/g,'チーズ').replace(/エルホ/g,'エルボ').replace(/ニッフル/g,'ニップル')
 const names=new Set()
 for(const {name} of catalog){
   const key=entry.nameKey(name).replace(/白$/,'')
   if(key.length<2||!word.includes(key))continue
   if((key==='エルボ'&&word.includes('45°エルボ'))||word.includes('異径'+key))continue
   names.add(key)
 }
 const sizes=new Set([...raw.matchAll(/(?:^|[^\d.])(\d{1,3}\s*A?\s*[×*X]\s*\d{1,3}\s*A?|\d{1,3}\s*A)(?![A-Z\d])/g)].map(m=>entry.specKey(m[1])))
 return {names:[...names],size:sizes.size===1?[...sizes][0]:''}
}
const api={identify,tag}
if(typeof module!=='undefined'&&module.exports)module.exports=api
else root.StockPhoto=api
})(typeof window==='undefined'?null:window);
// 写真と認識途中の文字はブラウザだけに保持。確定した明細と画像のハッシュだけを送る。
window.mountReceipts=function(ctx){
 const cue=name=>ctx.cue?.(name)
 const {$,esc,norm,spec}=ctx,style=document.createElement('style')
 style.textContent="\n#photo{width:min(590px,100%)}#camera{grid-column:1/-1;min-height:43px;color:#14528e;border:1px solid #a9c6e4;background:#fff}\n#orderPlace{font-size:14px;font-weight:bold;color:var(--blue)}\n#orderExample{color:var(--blue);font-size:14px}\n#imagePreview{display:block;max-width:100%;max-height:175px;margin:auto;cursor:zoom-in}\n#imagePreview.big{max-height:none;cursor:zoom-out}\n#scanStatus{color:var(--sub);font-size:14px;margin:9px 0}\n.tick{display:flex;align-items:center;margin:0 0 6px;font-size:13px;gap:6px;cursor:pointer}\n.tick input{width:21px;height:21px;flex:none;margin:0;accent-color:#087866}\n.tick span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:normal}\n.scanLine{padding:10px 8px;background:#fff7eb;border:1px solid #f3d29f;border-radius:12px;margin:7px 0}\n.scanLine.pickedRow{background:#eef9f5;border-color:#c1e3d5}\n.inputs{display:grid;grid-template-columns:1.7fr 1fr .75fr;gap:5px}\n.inputs input{padding:0 6px;height:40px}\n.rowInfo{color:var(--red,#b02b19);font-size:12px}\n#reviewOrder{margin-top:10px;position:sticky;bottom:0}\n.receiptRow{display:flex;align-items:center;justify-content:space-between;gap:6px;border-bottom:1px solid var(--line);padding:12px 0;font-size:15px;overflow-wrap:anywhere}\n.receiptRow b{flex:none;color:#076945}.receiptRow small{color:var(--blue)}\n#summaryRows{margin-top:10px}\n\n";style.textContent+="#photo .inputs{grid-template-columns:minmax(0,1.75fr) minmax(60px,1fr) minmax(54px,.8fr)}#photo .inputs input{height:44px;padding:7px 5px;font-size:16px}#photo .tick{min-height:36px}#photo .inputs input:placeholder-shown{outline:1px solid #c36418;background:#fffaf0}#photo .rowInfo:not(:empty){margin-top:6px;font-size:13px}#photo .receiptRow b{font-size:16px}#photo #applyOrder,#photo #reviewOrder{min-height:48px}#photo .receiptRow small{display:block;color:#135da9}#photo .issue:not(:empty){margin-top:14px;line-height:1.65;font-size:15px}#photo[data-locked] #orderBack,#photo[data-locked] #applyOrder{display:none}#photo .checkNote{font-size:13px;line-height:1.6;color:#425c77;margin:12px 0;}#photo #applyOrder{overflow-wrap:anywhere}#photo .receiptRow{flex-wrap:wrap}#photo .receiptRow span{min-width:0;flex:1 0 110px}#photo .receiptRow b{white-space:nowrap;}";document.head.append(style);document.body.insertAdjacentHTML("beforeend","<dialog class=\"stockDialog\" id=\"photo\" aria-labelledby=\"photoTitle\">\n<div class=\"top\"><h3 id=\"photoTitle\">注文書から入荷</h3><button class=\"close\" aria-label=\"注文書を閉じる\" id=\"photoClose\">✕</button></div>\n<div id=\"orderPlace\"></div>\n<div id=\"orderDraft\">\n<div class=\"buttons\"><button class=\"primary\" id=\"shoot\">撮影する</button><button class=\"outline\" id=\"upload\">写真を選ぶ</button></div>\n<input type=\"file\" accept=\"image/*\" capture=\"environment\" id=\"shootFile\" hidden><input type=\"file\" accept=\"image/*\" id=\"uploadFile\" hidden>\n\n<img id=\"imagePreview\" alt=\"選択した注文書\" hidden>\n<p id=\"scanStatus\" aria-live=\"polite\"></p>\n<label id=\"dupBox\" class=\"tick bad\" hidden><input type=\"checkbox\" id=\"duplicate\">同じ写真または明細を反映済みです。別の入荷として再度使う</label>\n<div id=\"scanRows\"></div>\n<button class=\"outline wide\" id=\"scanMore\">＋ 明細を1行足す</button>\n<button class=\"primary wide\" id=\"reviewOrder\" disabled>入荷を確認</button></div>\n<div id=\"orderFinal\" hidden><div id=\"summaryRows\"></div><div class=\"buttons\"><button class=\"outline\" id=\"orderBack\">修正する</button><button class=\"primary\" id=\"applyOrder\">一括で反映</button></div></div>\n<div class=\"issue\" role=\"alert\"></div></dialog>\n");
 const photo=$('photo'),sheet=$('scanRows'),scanStatus=$('scanStatus'),err=photo.querySelector('.issue')
 const fileURL=$('imagePreview')
 const note=document.createElement('p');note.className='checkNote';note.textContent=ctx.field?'写真と照らし合わせて、届いた分だけを反映してください。':'届いた分だけを確認してください。倉庫には1品ずつ順に保存します。画面を閉じずにお待ちください。';$('summaryRows').after(note)
 $('camera').insertAdjacentHTML('afterbegin','<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 6h5l2-3h4l2 3h5v14H3z"/><circle cx="12" cy="13" r="4"/></svg>')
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
function addLine({name='',size='',n='',raw='',unsure=true}={}){
 const d=document.createElement('div');d.className='scanLine';
 d.innerHTML=`<label class="tick"><input class="picked" type="checkbox" ${unsure?'':'checked'}>届いた分<span class="muted">${esc(raw)}</span></label>
 <div class="inputs"><input aria-label="資材名" placeholder="資材名" maxlength="55" value="${esc(name)}"><input aria-label="規格" maxlength="35" placeholder="サイズ" value="${esc(size)}"><input aria-label="届いた数" inputmode="numeric" placeholder="数量" value="${esc(n)}"></div><div class="rowInfo"></div>`;
 sheet.append(d)
}
function planOrder(){
  const plan=new Map(),entry=window.StockEntry
  let count=0,errors=0
  for(const line of sheet.children){
    const picked=line.querySelector('.picked').checked
    const info=line.querySelector('.rowInfo');info.textContent='';line.classList.toggle('pickedRow',picked)
    if(!picked)continue
    let [name,size,n]=[...line.querySelectorAll('.inputs input')].map(e=>e.value.trim())
    name=name.replace(/[\s　]+/g,' ');size=spec(size);n=n.normalize('NFKC')
    const fail=t=>{info.textContent=t;errors++}
    if(!name||!size||!(/^[1-9]\d{0,3}$/.test(n))||size==='0A'||[name,size].some(s=>/^[=+@-]/.test(s))){
      fail('品名・サイズ・1〜9999の数量を確認');continue
    }
    let matches=ctx.items().filter(x=>entry.equivalent(x.name,name))
    const exact=matches.filter(x=>entry.nameKey(x.name)===entry.nameKey(name))
    if(exact.length)matches=exact
    if(new Set(matches.map(x=>x.sheet)).size>1){fail('同名の資材があります。一覧で個別に確認してください');continue}
    const oldRows=matches.filter(x=>entry.specKey(x.spec)===entry.specKey(size))
    if(oldRows.length>1){fail('同じ規格の資材が複数あります。個別に確認してください');continue}
    const old=oldRows[0]
    const savedName=old?.name||matches[0]?.name||name
    const group=old?.sheet||matches[0]?.sheet||name
    const key=old?'registered:'+old.id:JSON.stringify([entry.nameKey(savedName).replace(/白$/,''),entry.specKey(size)])
    if(!ctx.field&&group.length>40){fail('種類の名前は40文字までです');continue}
    if(!plan.has(key))plan.set(key,{old,name:savedName,cat:group,size:old?.spec||size,prior:old?.qty||0,delta:0})
    const target=plan.get(key);target.delta+=Number(n)
    if(target.prior+target.delta>9999)fail('合計が9999を超えています')
    count++
  }
  $('reviewOrder').disabled=!count||!!errors||!$('duplicate').checked&&!$('dupBox').hidden||$('scanMore').disabled
  $('reviewOrder').textContent=count+'行の入荷を確認'
  return [...plan.values()]
}
function review(){
  const changes=planOrder();if($('reviewOrder').disabled)return;
  $('summaryRows').innerHTML=changes.map(x=>`<div class="receiptRow"><span>${esc(x.name)}　${esc(x.size)}${x.old?'':' <small>新規</small>'}</span><b>${x.prior} → ${x.prior+x.delta} 個</b></div>`).join('');
  $('orderFinal').hidden=false;$('orderDraft').hidden=true;
  confirmedKey=JSON.stringify(changes);cue('confirm');
  photo.scrollTop=0;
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
       if(id===ticket&&!label&&m.status==='recognizing text')scanStatus.textContent='明細を読み取り中　'+Math.round(100*m.progress)+'%'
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
     scanStatus.textContent='読みづらい箇所を再確認中…'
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
   confirmedKey='';photoKey='';sheet.replaceChildren();fileURL.removeAttribute('src');fileURL.hidden=true;fileURL.classList.remove('big')
   $('orderDraft').hidden=false;$('orderFinal').hidden=true;$('dupBox').hidden=true;$('duplicate').checked=false
   $('summaryRows').replaceChildren();err.textContent='';scanStatus.textContent='明細全体を真上から撮影してください。写真は端末内で読み取ります。'
   $('scanMore').disabled=false;planOrder()
 }
 async function scan(file){
   if(!file||photo.dataset.saving||!photo.open||photo.dataset.locked)return
   if(sheet.children.length&&!confirm('入力中の明細を消して、別の写真を読み取りますか？'))return
   reset();const id=ticket;controller=new AbortController()
   $('scanMore').disabled=true;scanStatus.textContent='日本語の読み取りを準備中…'
   let url,timer
   try{
     if(!file.size||file.size>25000000||!(/^image\/(jpe?g|png|webp|heic|heif)$/i.test(file.type)||!file.type&&/\.(jpe?g|png|webp|heic|heif)$/i.test(file.name)))throw Error('format')
     const hash=await digest(await file.arrayBuffer());if(ticket!==id)return
     photoKey=hash
     const image=new Image();url=URL.createObjectURL(file);image.src=url;await image.decode();if(ticket!==id)return
     const scale=Math.min(1,2100/Math.max(image.width,image.height)),canvas=document.createElement('canvas')
     canvas.width=Math.round(image.width*scale);canvas.height=Math.round(image.height*scale)
     const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);g.drawImage(image,0,0,canvas.width,canvas.height)
     fileURL.src=canvas.toDataURL('image/jpeg',.9);fileURL.hidden=false
     const words=await Promise.race([ocr(canvas,id),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),85000)})])
     if(ticket!==id)return
     const rows=words
     if(!rows.length)throw Error('empty')
     for(const row of rows)addLine({...row,unsure:true})
     const empty=rows.filter(r=>!r.name||!r.size||!r.n).length
     scanStatus.textContent=rows.length+'行を読み取りました。'+(empty?empty+'行に空欄があります。':'')+'品名・サイズ・数量を確認し、届いた分だけ選んでください。'
   }catch(e){
     if(ticket!==id)return
     controller?.abort();if(e.message==='timeout'){if(worker)worker.terminate();worker=null}
     cue('error')
     scanStatus.textContent=e.message==='format'?'25MB以下の写真を選んでください。':['library','integrity','timeout'].includes(e.message)||e.name==='TypeError'?'読み取り機能の準備ができませんでした。通信を確認して撮り直すか、明細を入力してください。':'読み取れませんでした。明るい場所で真上から撮り直すか、明細を入力してください。'
     if(photoKey)addLine()
   }finally{
     clearTimeout(timer);if(url)URL.revokeObjectURL(url)
     if(ticket===id){$('scanMore').disabled=false;planOrder();ticket++}
   }
 }
 function back(){if(photo.dataset.locked)return;$('orderFinal').hidden=true;$('orderDraft').hidden=false;planOrder();photo.scrollTop=0}
 async function acceptOrder(){
   if(photo.dataset.saving||photo.dataset.locked||!photo.open||$('orderFinal').hidden)return
   const changes=planOrder()
   if($('reviewOrder').disabled||!changes.length||confirmedKey!==JSON.stringify(changes)){back();return}
   if(changes.length>80){cue('error');err.textContent='一度に反映できるのは80品目までです。';return}
   const finishSound=ctx.beginCue?.()??(()=>{})
   const rows=changes.map(x=>({name:x.name,spec:x.size,qty:x.delta,id:x.old?.id??null}))
   const buttons=[$('applyOrder'),$('orderBack'),$('photoClose')]
   buttons.forEach(b=>b.disabled=true);photo.dataset.saving='yes';err.textContent=''
   try{
     const fingerprint=photoKey||await digest(new TextEncoder().encode(JSON.stringify(rows.map(x=>[x.name,x.spec,x.qty]))))
     await ctx.receive({photo:fingerprint,rows,repeat:!$('dupBox').hidden&&$('duplicate').checked})
     photo.close();finishSound(rows.length>1?'received':'saved');ctx.toast(rows.length+'品目の入荷を記録しました')
   }catch(e){
     finishSound('error')
     if(e.message==='uncertain'||e.message==='changed'&&!ctx.field){
        photo.dataset.locked='yes';err.textContent=ctx.errText(e);err.scrollIntoView({block:'nearest'})
      }else if(e.message==='duplicate_photo'){
       $('dupBox').hidden=false;$('duplicate').checked=false;back();$('dupBox').scrollIntoView({block:'center'})
     }else{
       const message=e.message==='ambiguous'?'同名の資材があります。個別に確認してください。':ctx.errText(e)
       err.textContent=message
       if(['already','changed','unavailable','not_member','not_signed_in'].includes(e.message)){photo.close();ctx.toast(message,null,true)}
     }
   }finally{buttons.forEach(b=>b.disabled=false);delete photo.dataset.saving}
 }
 $('camera').onclick=()=>ctx.guard(()=>{reset();$('orderPlace').textContent=ctx.place();photo.showModal();cue('open')})
 photo.addEventListener('close',reset)
 for(const id of ['shoot','upload']){
   $(id).onclick=()=>$(id+'File').click()
   $(id+'File').onchange=e=>{const f=e.target.files[0];e.target.value='';scan(f)}
 }
 $('scanMore').onclick=()=>{addLine();cue('select');const last=sheet.lastElementChild;last.querySelector('.picked').checked=true;last.querySelector('.inputs input').focus();planOrder()}
 fileURL.onclick=()=>fileURL.classList.toggle('big')
 sheet.oninput=()=>{err.textContent='';planOrder()}
 sheet.onchange=$('duplicate').onchange=e=>{planOrder();if(e.target.type==='checkbox')cue('select')}
 $('reviewOrder').onclick=()=>{err.textContent='';review()};$('orderBack').onclick=()=>{back();cue('back')};$('applyOrder').onclick=acceptOrder
 let readingLabel=false
 function cancelLabel(){
   if(!readingLabel)return
   readingLabel=false;ticket++;controller?.abort();controller=null
   worker?.terminate();worker=null
 }
 return {cancel:cancelLabel,async read(image){
   if(photo.open)throw Error('busy')
   cancelLabel();readingLabel=true
   controller=new AbortController()
   const id=++ticket
   let timer
   try{return await Promise.race([ocr(image,id,true),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('timeout')),60000)})])}
   finally{clearTimeout(timer);if(id===ticket)cancelLabel()}
 }}
}
