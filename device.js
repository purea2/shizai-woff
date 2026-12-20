// 音声入力で日本語認識の標準機能が使えないときだけ、端末で処理する。
(function(){
const hashes={
  "config.json": "2b2e4e519084e0ea028b19b153f95202735a971870d6844aa26e559edd292e94",
  "generation_config.json": "68ac791fcb4999461a313472125042934656240ba1cba7d1c2627fcbb19ac24c",
  "preprocessor_config.json": "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d",
  "tokenizer.json": "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566",
  "tokenizer_config.json": "2a4c4281cf9f51ac6ccc406fdc711a087afe6530f671fa7b80953edc498275ce",
  "onnx/encoder_model_quantized.onnx": "fd9d995b9dcb0520f0dbf6cf68651af639fc385f594d9d876e69ca2802dc438e",
  "onnx/decoder_model_merged_quantized.onnx": "6c0c125986b007d2e3734bec84c18bda0152071b90b87fadac6d7764499927a0",
  "transformers.min.js": "bcf7cf304e51f470ed59409622b9d6ffbad80dfcf5baf6a40c919e4b9c4ff812",
  "ort-wasm-simd.wasm": "9bd07bababc65f53d061f457233eeae501be7ceb8a2adb9eef52d87fe776d865",
  "ort-wasm.wasm": "bbdcb6b3c7d294577d806077630460be4e13ca35a345acb5e81188e9649fa74a"
}
async function engineThread(codes){
 const url=URL.createObjectURL
 const lib='https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2/dist/'
 const model='https://huggingface.co/Xenova/whisper-tiny/resolve/5332fcc35e32a33b86612b9a57a89be7906102b1/'
 const load=self.fetch.bind(self),store='speech.ja.tiny.v1'
 let storeRef
 try{storeRef=await caches.open(store)}catch{}
 const report=(type,value)=>self.postMessage({type,value})
 let total=0
 async function safe(file){
   if(!Object.hasOwn(codes,file))throw Error('missing '+file)
   const src=(file.endsWith('.js')||file.endsWith('.wasm')?lib:model)+file
   let hit
   try{hit=await storeRef?.match(src)}catch{}
   const r=hit||await load(src,{credentials:'omit',referrerPolicy:'no-referrer',cache:'force-cache'})
   if(!r.ok)throw Error('download '+file)
   const bytes=await r.arrayBuffer()
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))).map(n=>n.toString(16).padStart(2,'0')).join('')
   if(digest!==codes[file]){try{await storeRef?.delete(src)}catch{}throw Error('mismatch '+file)}
   if(!hit)try{await storeRef?.put(src,new Response(bytes))}catch{}
   total+=bytes.byteLength
   report('progress',total)
   return bytes
 }
 const memory=new Map()
 self.fetch=async(input,options)=>{
   const name=typeof input==='string'?input:input.url
   if(name.startsWith('blob:'))return load(input,options)
   const key=name.split('/whisper-tiny/').at(-1)
   if(!Object.hasOwn(codes,key))return new Response(null,{status:404})
   if(!memory.has(key))memory.set(key,safe(key))
   const data=await memory.get(key)
   return new Response(data,{headers:{'content-length':String(data.byteLength),'content-type':key.endsWith('json')?'application/json':'application/octet-stream'}})
 }
 const object=(data,type)=>url.call(URL,new Blob([data],{type}))
 const simd=WebAssembly.validate(new Uint8Array([0,97,115,109,1,0,0,0,1,5,1,96,0,1,123,3,2,1,0,10,10,1,8,0,65,0,253,15,253,98,11]))
 const wasm=simd?'ort-wasm-simd.wasm':'ort-wasm.wasm'
 const [bundle,ort]=await Promise.all([safe('transformers.min.js'),safe(wasm)])
 const bundleURL=object(bundle,'text/javascript'),wasmURL=object(ort,'application/wasm')
 const {pipeline,env}=await import(bundleURL)
 env.allowRemoteModels=false
 env.allowLocalModels=true
 env.useBrowserCache=false;env.useFS=false;env.useFSCache=false
 env.localModelPath='/speech/'
 env.backends.onnx.wasm.numThreads=1
 env.backends.onnx.wasm.simd=simd
 env.backends.onnx.wasm.wasmPaths={[wasm]:wasmURL}
 const task=await pipeline('automatic-speech-recognition','whisper-tiny',{quantized:true})
 memory.clear()
 URL.revokeObjectURL(bundleURL);URL.revokeObjectURL(wasmURL)
 report('ready',true)
 self.onmessage=async e=>{
   try{
     const prompt='配管の資材。エルボ、チーズ、ソケット、ニップル、ユニオン、バルブ、レジューサー。サイズはＡ、数量は個。持ち出し、補充、入荷、出庫。'
     const ids=task.tokenizer.encode(prompt,null,{add_special_tokens:false})
     const head=[50361,...ids,50258,50266,50359,50363]
     const features=await task.processor(e.data.pcm)
     // 品名を認識した後だけ、口径・個数の単位と言い回しを軽く優先。特定の数字は補わない。
     const encode=s=>task.tokenizer.encode(s,null,{add_special_tokens:false})
     const terms='エルボ チーズ ソケット ニップル ユニオン キャップ プラグ ブッシング レジューサー 直管 バルブ'.split(' ')
     const units=['A','エー','個','本','こ']
     const actions=['持ち出し','持ってく','持っていく','補充','入荷','出庫','追加','在庫','何個']
     const codesFor=terms=>new Set(terms.flatMap(encode))
     const wordCodes=codesFor(actions),unitCodes=codesFor(units)
     const numbers=new Set(Array.from({length:100},(_,i)=>encode(String(i))).filter(x=>x.length===1).flat())
     const common=(ids,logits)=>{
       if(ids.length<=head.length)return
       const text=task.tokenizer.decode(ids.slice(head.length),{skip_special_tokens:true})
       if(!terms.some(w=>text.includes(w))||/[。？！!?]$/.test(text))return
       for(const c of wordCodes)logits.data[c]+=1.55
       if(/\d\s*$/.test(text))for(const c of unitCodes)logits.data[c]+=2.35
       if(/\d\s*(?:[AＡ]|個)?[、,\s]*[をのが]?[、,\s]*$/.test(text)&&!/(?:個|本|こ)/.test(text)){
         for(const c of numbers)logits.data[c]+=1.85
       }
     }
     const generated=await task.model.generate(features.input_features,{decoder_input_ids:head,forced_decoder_ids:null,max_new_tokens:55,num_beams:1,do_sample:false,no_repeat_ngram_size:4},[common])
     const tokens=generated[0]
     if(tokens.length<=head.length||tokens[0]!==head[0]){report('text','');return}
     report('text',task.tokenizer.decode(tokens.slice(head.length),{skip_special_tokens:true}))

   }catch(err){report('error',String(err?.message||err).slice(0,140))}
 }
}
function makeWorker(){
 const source='('+engineThread.toString()+')('+JSON.stringify(hashes)+').catch(e=>postMessage({type:"error",value:String(e.message).slice(0,160)}))'
 const sourceURL=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
 const w=new Worker(sourceURL,{type:'module'})
 URL.revokeObjectURL(sourceURL)
 return w
}
// 普段の音声入力には読み込まない。初回に選択したときだけ公開モデルを取得する。
// モデル以外のマイクデータ・文字列・在庫はこの機能からネットワークに送信しない。
const preference='stock.speech.ondevice.v1'
const Context=window.AudioContext||window.webkitAudioContext
const capable=()=>!!(window.isSecureContext&&navigator.mediaDevices?.getUserMedia&&Context&&window.Worker&&window.WebAssembly&&window.crypto?.subtle)
let local=false
try{local=localStorage.getItem(preference)==='1'}catch{}
function remember(on){
 local=on
 try{if(on)localStorage.setItem(preference,'1');else localStorage.removeItem(preference)}catch{}
}
let engine=null,active=null,idle=0
function unload(){
 clearTimeout(idle)
 if(!engine)return
 const w=engine;engine=null
 w.terminate()
}
function scheduleUnload(){
 clearTimeout(idle)
 idle=setTimeout(()=>{if(!active)unload()},45000)
}
function clean(record){
 clearTimeout(record.silence);clearTimeout(record.duration)
 record.source?.disconnect()
 if(record.proc){
   if(record.proc.port){record.proc.port.onmessage=null;record.proc.port.close()}
   else record.proc.onaudioprocess=null
   record.proc.disconnect()
 }
 record.stream?.getTracks().forEach(t=>t.stop())
 if(record.ctx&&record.ctx.state!=='closed')record.ctx.close().catch(()=>{})
 record.stream=record.ctx=record.source=record.proc=null
}
function cancel(){
 const r=active;active=null
 if(!r)return
 clearTimeout(r.timeout);clean(r);r.chunks.length=0
 if(r.running||!r.ready)unload()
 else if(engine){engine.onmessage=null;engine.onerror=null;scheduleUnload()}
}
function sample16(chunks,rate,length){
 const output=new Float32Array(Math.floor(length*16000/rate))
 let offset=0,block=0
 for(let i=0;i<output.length;i++){
   const first=Math.floor(i*rate/16000),end=Math.max(first+1,Math.min(length,Math.floor((i+1)*rate/16000)))
   let sum=0
   for(let j=first;j<end;j++){
     while(block<chunks.length-1&&j>=offset+chunks[block].length){offset+=chunks[block].length;block++}
     sum+=chunks[block][j-offset]||0
   }
   output[i]=sum/(end-first)
 }
 return output
}
const processorCode="class SampleReceiver extends AudioWorkletProcessor{process(inputs){const samples=inputs[0]?.[0];if(samples?.length)this.port.postMessage(samples);return true}};registerProcessor('stock-voice',SampleReceiver)"
// 音声の開始・終了に同じ余白を残し、停止を押すまでの無音や録音端末の音量差を抑える。
function speechSegment(pcm){
 const frame=160,energy=[]
 let peak=0
 for(let i=0;i<pcm.length;i+=frame){
   let sum=0
   for(let j=i;j<Math.min(pcm.length,i+frame);j++){
     peak=Math.max(peak,Math.abs(pcm[j]));sum+=pcm[j]*pcm[j]
   }
   energy.push(Math.sqrt(sum/frame))
 }
 const level=energy.slice().sort((a,b)=>a-b)
 const floor=level[Math.floor(level.length*.12)]||0
 const threshold=Math.max(.0025,Math.min(.024,floor*2.2))
 const start=energy.findIndex(m=>m>=threshold)
 if(start===-1||peak<.009)return null
 let end=energy.length-1
 while(end>start&&energy[end]<threshold)end--
 const head=frame*24,tail=frame*25
 const a=Math.max(0,start*frame-800),b=Math.min(pcm.length,(end+1)*frame+960)
 const clean=new Float32Array(b-a+head+tail)
 const gain=peak<.38?Math.min(4,.6/peak):1
 for(let i=a;i<b;i++)clean[head+i-a]=pcm[i]*gain
 return clean
}
async function record(callbacks){
 if(!capable()||active)return
 const r=active={chunks:[],length:0,loud:0,lastSound:0,ready:!!engine,running:false,closing:false,started:false}
 clearTimeout(idle)
 const valid=()=>active===r
 function fail(reason){
   if(!valid())return
   cancel()
   callbacks.failed(reason)
 }
 const run=()=>{
   if(!valid()||!r.ready||!r.closing||r.running)return
   r.running=true
   clearTimeout(r.timeout)
   r.timeout=setTimeout(()=>fail('端末内の処理に時間がかかっています。'),45000)
   callbacks.busy('この端末で文字にしています…')
   const pcm=speechSegment(sample16(r.chunks,r.rate,r.length))
   if(!pcm){fail('声を聞き取れませんでした。');return}
   r.chunks.length=0
   engine.postMessage({pcm},[pcm.buffer])
 }
 r.finish=()=>{
   if(!valid()||r.closing)return
   if(!r.started||!r.length){fail('聞き取りを止めました。');return}
   r.closing=true;clean(r)
   if(r.loud<.075||r.length/r.rate<.32){fail('声を聞き取れませんでした。');return}
   if(!r.ready)callbacks.busy('録音を止めました。端末内の認識を準備中…')
   run()
 }
 r.timeout=setTimeout(()=>fail('マイクの開始か認識の準備に時間がかかっています。'),90000)
 const process=chunk=>{
   if(!valid()||r.closing||!chunk.length)return
   r.chunks.push(chunk);r.length+=chunk.length
   let power=0
   for(const f of chunk)power+=f*f
   const secs=r.length/r.rate
   if(Math.sqrt(power/chunk.length)>.009&&secs>.12){r.loud+=chunk.length/r.rate;r.lastSound=secs}
   if(r.loud>.16&&secs>1.6&&secs-r.lastSound>1.55)r.finish()
 }
 try{
   let ctx
   try{ctx=new Context({sampleRate:16000})}catch{ctx=new Context()}
   r.ctx=ctx;r.rate=ctx.sampleRate
   const resume=ctx.resume().catch(()=>null)
   callbacks.starting()
   const stream=await navigator.mediaDevices.getUserMedia({video:false,audio:{channelCount:1,echoCancellation:true,noiseSuppression:true,autoGainControl:true}})
   if(!valid()){stream.getTracks().forEach(t=>t.stop());return}
   r.stream=stream;await resume
   if(!valid())return
   if(ctx.state==='suspended')await ctx.resume()
   if(!valid())return
   if(!engine)engine=makeWorker()
   engine.onerror=()=>fail('この端末では日本語の認識を起動できませんでした。')
   engine.onmessage=e=>{
     if(!valid())return
     const {type,value}=e.data
     if(type==='progress')callbacks.progress(Math.ceil(value/1000000))
     if(type==='ready'){r.ready=true;remember(true);callbacks.progress(0);run()}
     if(type==='text'){
       const text=String(value||'').trim().slice(0,160)
       r.running=false
       if(!text||/ご視聴ありがとう|チャンネル登録/.test(text)){fail('声を聞き取れませんでした。');return}
       cancel();callbacks.done(text)
     }
     if(type==='error')fail('端末内の認識を準備できませんでした。通信と空き容量を確認してください。')
   }
   r.source=ctx.createMediaStreamSource(stream)
   if(ctx.audioWorklet&&window.AudioWorkletNode){
     const code=URL.createObjectURL(new Blob([processorCode],{type:'text/javascript'}))
     try{
       await ctx.audioWorklet.addModule(code)
       if(!valid())return
       r.proc=new AudioWorkletNode(ctx,'stock-voice')
       r.proc.port.onmessage=e=>process(e.data)
     }catch{}finally{URL.revokeObjectURL(code)}
   }
   if(!valid())return
   if(!r.proc){
     r.proc=ctx.createScriptProcessor(2048,1,1)
     r.proc.onaudioprocess=e=>process(e.inputBuffer.getChannelData(0).slice())
   }
   r.source.connect(r.proc);r.proc.connect(ctx.destination)
   r.started=true
   r.duration=setTimeout(r.finish,16000)
   callbacks.live()
 }catch(e){
   fail(['NotAllowedError','SecurityError'].includes(e.name)?'端末のマイクが許可されていません。':'この画面ではマイクを使用できませんでした。')
 }
}
window.StockDeviceMic={capable,record,cancel,finish:()=>active?.finish(),enabled:()=>local&&capable(),active:()=>!!active,reset:()=>{cancel();unload();remember(false)}}
window.addEventListener('pagehide',()=>{cancel();unload()})
})()
