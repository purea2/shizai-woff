// 共通の規格と定番候補。仮の行は確定前の画面にだけ存在する。
(function(global){
 'use strict'
 const norm=s=>String(s??'').normalize('NFKC').trim().toUpperCase().replace(/\s+/g,'')
 const sizeKey=s=>norm(s).replace(/[＊*X]/g,'×').replace(/^0+(\d)/,'$1').replace(/^(\d+)$/,'$1A')
 const sizes=[15,20,25,32,40,50,65,80,100]
 const usual=[
   ['エルボ（白）',sizes],['チーズ（白）',sizes],['ソケット（白）',sizes],
   ['45°エルボ（白）',sizes],['ニップル（白）',sizes],['ユニオン（白）',sizes],
   ['キャップ（白）',sizes],['プラグ（白）',sizes],
   ['レジューサー（白）',['20×15','25×15','25×20','32×25','40×25','40×32','50×25','50×40','65×50','80×65','100×80']],
   ['ブッシング（白）',['20×15','25×15','25×20','32×25','40×25','40×32','50×25','50×40']],
   ['直管（白）',sizes],['ボールバルブ',[15,20,25,32,40,50]]
 ]
 const materials=s=>norm(s).replace(/[\u3041-\u3096]/g,c=>String.fromCharCode(c.charCodeAt(0)+96))
   .replace(/[()「」【】]/g,'').replace(/エルボ[ーウ]|エルヴォ|アルボー?|エルポ|エルホ|エル某|ELBOW/g,'エルボ')
   .replace(/チイズ|チィズ|チーズー|ティーズ?|TEE(?![A-Z])/g,'チーズ')
   .replace(/ソケットー|SOCKET/g,'ソケット').replace(/レデューサー?|レジューサー?/g,'レジューサー')
   .replace(/ブッシング|ブッシン/g,'ブッシング').replace(/ホワイト|シロ(?=エルボ|チーズ|ソケット)/g,'白').replace(/(エルボ|チーズ|ソケット)シロ$/,'$1白')
   .replace(/(45|90)(?:度|ド)/g,'$1°').replace(/90°?エルボ|エルボ90°/g,'エルボ')
   .replace(/エルボ45°|45°?エルボ/g,'45°エルボ')
 const nameKey=s=>materials(s).replace(/^白(.+)$/,'$1白')
 const family=s=>nameKey(s).replace(/白$/,'')
 const equivalent=(a,b)=>nameKey(a)===nameKey(b)||family(a)===family(b)
 const specKey=s=>sizeKey(s).replace(/^(\d+)A?×(\d+)A?$/,'$1×$2')
 function catalog(items){
   const extra=[]
   for(const [name,specs] of usual){
     const values=items.filter(x=>equivalent(x.name,name))
     const names=new Map(values.map(x=>[JSON.stringify([x.sheet,x.name]),x]))
     // 複数の材質や登録先があり、追加先を一意に決められない場合は既存の行を優先。
     if(names.size>1)continue
     const base=values[0],key=base?.sheet||items.find(x=>norm(x.sheet)===norm(name))?.sheet||name
     const have=new Set(values.map(x=>specKey(x.spec)))
     for(const n of specs){
       const spec=typeof n==='number'?n+'A':n
       if(have.has(specKey(spec)))continue
       const id='~stock:'+name+':'+spec
       if(!items.some(x=>x.id===id))extra.push({id,sheet:key,name:base?.name||name,spec,qty:0,virtual:true})
     }
   }
   return items.concat(extra)
 }
 function search(x,input){
   const raw=norm(input)
   if(!raw)return true
   const plain=materials(raw)
   const req=plain.match(/^(.*?)(\d+A?×\d+A?|\d+A|\d{2,})$/)
   const actual=specKey(x.spec)
   if(req&&/^(?:\d+A|\d+×\d+)$/.test(actual)){
     const num=specKey(req[2])
     if(num===actual&&(!req[1]||equivalent(x.name,req[1])))return true
     // 25Aを探している時に125Aを混ぜない。異径の部品は片側のサイズでも探せる。
     if(/^\d+A$/.test(num)&&!actual.split('×').some(size=>specKey(size)===num))return false
     if(num.includes('×')&&num!==actual)return false
     if(req[1]&&usual.some(([name])=>equivalent(name,req[1]))&&!equivalent(x.name,req[1]))return false
   }
   const haystack=materials(x.name)+norm(x.spec)
   if(haystack.includes(materials(raw))||haystack.replace(/白/g,'').includes(materials(raw)))return true
   const terms=String(input).normalize('NFKC').trim().split(/\s+/)
   return terms.every(s=>{
     const p=materials(s)
     if(haystack.includes(p)||nameKey(x.name).includes(nameKey(s)))return true
     const m=p.match(/^(.+?)(\d+(?:A|×\d+A?)?)$/)
     return !!m&&equivalent(x.name,m[1])&&specKey(x.spec)===specKey(m[2])
   })
 }
 const chinese=word=>{
   let sum=0,n=0
   for(const k of word){
     const unit={千:1000,百:100,十:10}[k]
     if(unit){sum+=(n||1)*unit;n=0}
     else n=n*10+Math.max(0,'〇一二三四五六七八九'.indexOf(k))
   }
   return String(sum+n)
 }
 function understand(input,items){
   let s0=String(input??'').normalize('NFKC').toUpperCase().trim()
   const unclearDecimal=/\d+[.]0\s*を\s*(?:[1-9]\d?|[一二三四五六七八九十]+)\s*(?:個|本)/.test(s0)
   if(unclearDecimal)s0=s0.replace(/(\d+)[.]0\s*を/,'$1Aを')
   const error=message=>({action:'stop',message,rows:[]})
   if(!s0)return error('')
   if(/方法|どうす|どうや|どこ|やり方|仕方|使い方|わから|分から|教え|できな|出来な|手順|消し方|足し方|入れ方|増やし方|減らし方|ヘルプ|戻し方|分かん|わかん/.test(s0)&&!/何個|いくつ|残り/.test(s0))return {action:'support',rows:[]}
   if(/しない|ないで|しなく|やめ|キャンセル|取り消|取消|以外|全部|全て|すべて|消さな|消さず|しません|要らない|いらない|持っていか|持って行か|持ってか|使わな|なし|いけな|持ち出さ|戻さな|足さな|減らさな|なかった|予定|明日|じゃなく|ではなく|違う|まちが|間違/.test(s0))
     return error('在庫は変えていません。変更する場合は、1件ずつ話してください。')
   if(/[0-9一二三四五六七八九十百千]\s*[.・点]\s*\d|[−ー-]\s*\d+(?:個|こ|本)|[-−+]\s*\d|\d[,，]\d{3}(?=個|本)|半分/.test(s0.replace(/(エルボ|チ[イー]ズ|レジューサ)ー/g,'$1')))
     return error('数量は1〜50個の整数で話してください。')
   const fixes=[]
   let s=s0.replace(/^(?:えーと?|えっと|あのー?|そのー?|うーん|あっ|はい)[、。,\s]+/,'').replace(/[〇零一二三四五六七八九十百千]+/g,chinese)
     .replace(/ひとつ|一つ/g,'1つ').replace(/ふたつ/g,'2つ').replace(/みっつ/g,'3つ')
     .replace(/よっつ/g,'4つ').replace(/いつつ/g,'5つ').replace(/むっつ/g,'6つ')
     .replace(/(\d)\s+(?=\d)/g,'$1、').replace(/\s+/g,'')
     .replace(/(\d)(?:エー|えー|エイ|えい|エィ|Aー|エ[イー]型)/g,'$1A')
     .replace(/(\d)円/g,(_,n)=>{fixes.push('「円」をサイズのA');return n+'A'})
     .replace(/[×*X](?=\d)/g,'×').replace(/(45|90)(?:度|ド)/g,'$1°')
     .replace(/^(?:LB|エルビー)(?=[の白\d]|エー)/g,w=>{fixes.push('「'+w+'」をエルボ');return 'エルボ'})
     .replace(/(シロ|しろ)(?=エルボ|チーズ|ソケット)/g,'白').replace(/(エルボ|チーズ|ソケット)(?:シロ|しろ)/g,'$1白')
     .replace(/英語で(?=\d)|英語の(?=\d)/g,()=>{fixes.push('「英語」をエルボ');return 'エルボ'})
     .replace(/文字出し|餅出し|待ち出し|持ち出汁|もち出し|モチダシ|もちだし|持ちだし|持出し/g,w=>{if(/文字|餅|待ち/.test(w))fixes.push('「'+w+'」を持ち出し');return '持ち出し'})
     .replace(/エルボ[ーウ]|えるぼー?|アルボー?|エルヴォ|エルポ|エルホ|ELBOW/g,'エルボ')
     .replace(/(45|90)(?=エルボ)/g,'$1°')
     .replace(/ちーず|チイズ|ティーズ?|TEE(?![A-Z])/g,'チーズ').replace(/そけっと|SOCKET/g,'ソケット')
     .replace(/(\d)(?:カケル|かける|掛ける)(?=\d)/g,'$1×')
     .replace(/ご[こコ個]|ゴコ/g,'5個').replace(/さん[こコ個]|サンコ/g,'3個')
     .replace(/(\d)(?:カ所|個口|ヶ|ケ|コ|こ|個|点|本|枚|台|つ)/g,'$1個')
   const del=/削除|消し|消す|消せ|外し|外す|登録解除/
   const out=/持ち出(?:し(?:ました|たい|ます|た|て)?|す|せる)?|持出|持って(?:行った|いった|行きました|いきました|いきます|きます|いく|行く|くれる|った|くよ|く|きた|行きます)|出庫|減ら(?:して|し|す)?|使(?:った|います|う|って)|マイナス|使用|出した|出します|出す|出して|持参|もちだす|もっていく|もってく|もっていきます|もっていった|持ち帰り|取り出(?:し|す)/
   const add=/追加|入庫|入荷|納品|補充|足(?:して|します|す|し)|増や(?:す|して|した|し)?|登録|プラス|入れ(?:た|て|ます|る)?|戻(?:し|す|して)|届(?:きました|いた)|返却/
   const ask=/在庫数|何個|何本|いくつ|残り|ありますか|ある[?？]|検索|調べ|探し|見せ/
   const flags=[del,out,add].map(r=>r.test(s))
   if(flags.filter(Boolean).length>1||/(?:個|A)(?:と|また|それと|そして)/.test(s))return error('2件以上はまとめず、1件ずつ話してください。')
   let action=ask.test(s)||/[?？]/.test(s)?'find':flags[0]?'remove':flags[1]?'out':flags[2]?'in':'find'
   if(/(?:出|入|使|取|消|減|足|増|持|戻).{0,10}(?:ない|ません|なかっ|駄目|ダメ|なく)/.test(s))return error('在庫は変えていません。変更する場合は、1件ずつ話してください。')
   // 口径を表す「25」と個数を表す「5個」を分離してから照合する。
   const measures=[...s.matchAll(/\d+A?×\d+A?|\d+A/g)],counts=[...s.matchAll(/(\d+)個/g)]
   let size=measures[0]?.[0]||'',num=counts[0]?.[1]||''
   if(measures.length>1)return error('複数のサイズが聞こえました。1件ずつ話してください。')
   if(counts.length>1){
     const [a,b]=counts,join=s.slice(a.index+a[0].length,b.index)
     if(counts.length!==2||size||!/^[を、。,の]*$/.test(join)||!sizes.concat([125,150,200]).includes(+a[1])||!['in','out'].includes(action))
       return error('個数が2つ以上あります。1件ずつ「25Aを5個」のように話してください。')
     size=a[1]+'A';num=b[1];fixes.push('最初の「'+a[0]+'」を'+size)
   }
   let words=s.replace(/\d+A?×\d+A?|\d+A|\d+個/g,' ')
   const bare=[...words.matchAll(/\d+(?![\d°])/g)].map(m=>m[0])
   if(!size&&bare.length)size=bare.shift()+'A'
   if(!num&&size&&bare.length)num=bare.shift()
   if(bare.length)return error('数字が多いため、サイズと個数を1つずつ話してください。')
   if(num&&(!/^[1-9]\d*$/.test(num)||Number(num)>9999))return error('個数を確認してください。')
   if(num&&action==='remove')return error('個数を減らす場合は「持ち出し」と言ってください。削除は資材の行ごと消えます。')
   if(num&&action==='find'&&!ask.test(s)&&!/[?？]/.test(s))action='choose'
   let name=words.replace(/\sも(?=持ち|持っ|使|入荷|足|補充|出庫)/g,' ').replace(/\d+(?![\d°])/g,'').replace(del,'').replace(out,'').replace(add,'').replace(ask,'')
     .replace(/新しく|新しい|新規|登録解除|資材|サイズ|在庫|品名|規格|口径|数量|何個|何本|残り|いくつ|いま|今|見たい|見せて|教えて|探して|あと|ありますか|あります|ある|お願い(?:します)?|ください|したい|して|しまし(?:た|て)|します|する|しました|した|ですか|です|たい|下さい|ださい|ください|だよ|まで|だけ|から|持って|下さい|おねがい|頼む|よろし[くい]|[、。!?.,「」\sをがにのはでよぞねだっかて]/g,'')
   if(name==='白')name=''
   if(!size&&!name&&!((action==='in'||action==='out'||action==='choose')&&num))return {action:action==='in'?'new':'stop',message:'品名とサイズを話してください。',rows:[]}
   const nk=nameKey(name),skey=specKey(size)
   const sameName=items.filter(x=>name&&equivalent(name,x.name))
   let possible=items.filter(x=>!name||equivalent(name,x.name)||nameKey(x.sheet)===nk)
   if(nk.endsWith('白')&&possible.some(x=>nameKey(x.name)===nk))possible=possible.filter(x=>nameKey(x.name)===nk)
   const precise=possible.filter(x=>!size||specKey(x.spec)===skey)
   let rows=precise
   if(name&&!rows.length&&!sameName.length){
     // 近い名前は規格・材質違いの恐れがあるため、選ぶまで確定を出さない。
     const nearby=items.filter(x=>(!size||specKey(x.spec)===skey)&&family(name).length>=2&&
       (nameKey(x.name).includes(nk)||family(name).includes(family(x.name))&&family(x.name).length>=2))
     if(nearby.length){rows=nearby;fixes.push('近い品名を候補')}
   }
   const inferred=fixes.some(f=>f==='近い品名を候補')
   if(!rows.length&&size&&sameName.length&&action!=='in'&&action!=='remove'){
     rows=sameName;fixes.push('登録済みの別サイズを候補')
   }
   if(!rows.length&&!name&&size)rows=items.filter(x=>specKey(x.spec)===skey)
   rows=[...rows].sort((a,b)=>Number(a.qty<=0)-Number(b.qty<=0)||a.spec.localeCompare(b.spec,'ja',{numeric:true}))
   const unclearSize=unclearDecimal||/に(?:1[05]|十|十五)(?:A|個|を|[、,。])/.test(s)
   if(unclearSize)fixes.push('曖昧なサイズを未選択')
   const exact=!unclearSize&&!!name&&!!size&&precise.length===1&&!inferred&&equivalent(precise[0].name,name)
   return {action,name,size,qty:num?+num:0,rows,possible,sameName,exact,fixes,unclearSize,query:ask.test(s)||/[?？]/.test(s),newItem:/新規|新しく/.test(s)}
 }
 const result={norm,sizeKey,nameKey,specKey,equivalent,catalog,search,understand,usual}
 if(typeof module!=='undefined'&&module.exports)module.exports=result
 else global.StockEntry=result
})(globalThis)
