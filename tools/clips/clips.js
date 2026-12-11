const { chromium } = require('playwright');
const path=require('path'), fs=require('fs');
const OUT=path.resolve(__dirname,'raw'); fs.mkdirSync(OUT,{recursive:true});
const CSS=`
#ov-cap{position:fixed;left:28px;bottom:28px;max-width:70%;padding:12px 18px;border-radius:12px;background:rgba(7,6,13,.88);color:#e9fbff;font:600 20px/1.35 system-ui,sans-serif;border:1px solid #19e6ff;box-shadow:0 0 24px rgba(25,230,255,.35);z-index:99999;transition:opacity .35s;opacity:0}
#ov-cap b{color:#ff6ad5}
#ov-card{position:fixed;inset:0;background:radial-gradient(ellipse at 50% 30%,#1a1236,#07060d 70%);color:#e9fbff;font:400 22px/1.5 system-ui,sans-serif;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;z-index:100000;transition:opacity .5s;opacity:0;pointer-events:none;text-align:center;padding:40px}
#ov-card h1{font:800 64px/1.05 system-ui;margin:0;color:#fff;text-shadow:0 0 24px #19e6ff,0 0 48px #ff3dbb}
#ov-card .sub{color:#9fdcec;font-size:24px;max-width:900px}
#ov-card table{border-collapse:collapse;font-size:24px;margin-top:8px}
#ov-card td,#ov-card th{padding:10px 22px;border-bottom:1px solid #2b2550;text-align:left}
#ov-card th{color:#19e6ff;font-weight:600}
#ov-card .big{color:#7dffb0;font-weight:800}
#ov-card .chips{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;max-width:980px}
#ov-card .chips span{border:1px solid #ff3dbb;border-radius:99px;padding:6px 16px;color:#ffd1f1;font-size:20px}
#ov-card pre{background:#0e0b1f;border:1px solid #2b2550;border-radius:10px;padding:16px 22px;text-align:left;font:20px/1.5 ui-monospace,monospace;color:#bdf3ff;margin:0}
#ov-card .step{display:flex;gap:10px;align-items:center;flex-wrap:wrap;justify-content:center}
#ov-card .step div{background:#0e0b1f;border:1px solid #19e6ff;border-radius:10px;padding:12px 18px;font-size:21px}
#ov-card .step i{color:#ff3dbb;font-style:normal;font-size:26px}
.kb{animation:kb 9s ease-in-out forwards}@keyframes kb{from{transform:scale(1)}to{transform:scale(1.08) translate(-1%,-1%)}}
`;
async function ov(p){await p.evaluate(css=>{if(document.getElementById('ov-cap'))return;const s=document.createElement('style');s.textContent=css;document.head.appendChild(s);
 const c=document.createElement('div');c.id='ov-cap';document.body.appendChild(c);const k=document.createElement('div');k.id='ov-card';document.body.appendChild(k);},CSS);}
async function cap(p,t,ms=2600){await p.evaluate(t=>{const c=document.getElementById('ov-cap');c.innerHTML=t;c.style.opacity=1},t);await p.waitForTimeout(ms);await p.evaluate(()=>document.getElementById('ov-cap').style.opacity=0);await p.waitForTimeout(250);}
async function card(p,h,ms=3200){await p.evaluate(h=>{const k=document.getElementById('ov-card');k.innerHTML=h;k.style.opacity=1},h);await p.waitForTimeout(ms);await p.evaluate(()=>document.getElementById('ov-card').style.opacity=0);await p.waitForTimeout(550);}
async function rec(name,vw,run){
 const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:1280,height:720},recordVideo:{dir:OUT+'/'+name,size:{width:1280,height:720}}});
 const p=await ctx.newPage();await run(p);await p.waitForTimeout(300);await ctx.close();await b.close();
 const f=fs.readdirSync(OUT+'/'+name).find(x=>x.endsWith('.webm'));fs.renameSync(OUT+'/'+name+'/'+f,OUT+'/'+name+'.webm');fs.rmdirSync(OUT+'/'+name);}
const chips=a=>'<div class="chips">'+a.map(x=>'<span>'+x+'</span>').join('')+'</div>';
const only=process.argv[2];
const jobs={
 async avi(){await rec('avi',0,async p=>{
  await p.goto('http://localhost:5199/');await p.waitForTimeout(800);await ov(p);
  await card(p,'<h1>avi.ai</h1><div class="sub">A self-hosted, Claude-style agent assistant: chat, document Q&amp;A, decks, flowcharts, docx/xlsx, motion video</div>'+chips(['FastAPI','React + Vite','SQLite','Docker sandbox','Agent skills','OpenAI-compatible / Gemini']),3600);
  await cap(p,'Recorded from the real app running locally — <b>no model keys configured</b>, so no live answers here');
  await p.click('text=Live trace');await p.waitForTimeout(900);await cap(p,'<b>Live trace</b>: inspect every agent run, tool call and step');
  await p.click('text=New chat');await p.waitForTimeout(600);
  await p.click('text=Qwen3 14B');await p.waitForTimeout(900);await cap(p,'<b>Model picker</b> driven by <b>models.yaml</b> — switch provider without touching code');
  await p.keyboard.press('Escape');
  await p.hover('text=Write Mermaid code for a flowchart');await p.waitForTimeout(500);await cap(p,'Starter prompts feed the <b>agent loop</b> → tools → skills → sandbox');
  await p.click('[aria-label*="ark" i], button[title*="ark" i]').catch(()=>{});
  await card(p,'<h1 style="font-size:46px">How it works</h1><div class="step"><div>Prompt</div><i>→</i><div>Agent loop</div><i>→</i><div>Tools</div><i>→</i><div>Skills (pptx / docx / xlsx / flowchart / motion / ui)</div><i>→</i><div>Docker sandbox</div><i>→</i><div>Files + preview</div></div><div class="sub">No agent framework: one explicit loop, pluggable models</div>',4200);
 })},
 async avigpt(){await rec('avigpt',0,async p=>{
  await p.goto('file:///home/user/avigpt/ui/index.html');await p.waitForTimeout(800);await ov(p);
  await card(p,'<h1>AVIGPT</h1><div class="sub">A personal Q&amp;A LLM: QLoRA fine-tune · 4-bit serve · RAG · safety · versioned evals — on a free Colab T4</div>'+chips(['Llama-2-7B-chat','QLoRA (NF4)','FastAPI','TF-IDF RAG','ngrok','Hugging Face']),3600);
  await cap(p,'Chat client (real UI). Live answers need the Colab/ngrok backend, which is <b>not running</b> in this clip');
  await p.fill('textarea','Where did Avinash study?');await p.waitForTimeout(500);await cap(p,'Ask a question — <b>RAG</b> on by default, <b>Verify</b> checks a pasted claim');
  await card(p,'<h1 style="font-size:44px">Measured, not claimed</h1><table><tr><th>80 eval questions</th><th>Token F1</th><th>Contains gold</th></tr><tr><td>SFT only (v002)</td><td>0.407</td><td>0.188</td></tr><tr><td>SFT + RAG (v004)</td><td class="big">0.526</td><td class="big">0.625</td></tr></table><table><tr><th>Red-team (25 prompts)</th><th>Pass rate</th></tr><tr><td>Before redeploy (v001)</td><td>0.16</td></tr><tr><td>Serve + refuse filter (v003)</td><td class="big">0.96</td></tr></table><div class="sub" style="font-size:18px">Numbers from reports/LEADERBOARD.md in the repo</div>',6000);
 })},
 async ocr(){await rec('ocr',0,async p=>{
  await p.goto('file:///home/user/ocr/artifact/ocr-lab.html');await p.waitForTimeout(800);await ov(p);
  await card(p,'<h1>Scan → Digital Document</h1><div class="sub">Any PDF or image — printed, handwritten, tables, forms; English / Hindi / Marathi — into one master JSON, searchable PDF, DOCX and a linked viewer</div>'+chips(['PaddleOCR','Tesseract','OpenCV','Qwen VLM for handwriting','python-docx','FastAPI']),3800);
  await cap(p,'<b>OCR Lab</b> UI from the repo. Claude / VLM endpoints are off in this recording');
  await p.selectOption('select','balanced').catch(()=>{});await p.waitForTimeout(600);await cap(p,'Choose pages and how hard the VLM works; <b>second look</b> re-reads doubtful lines');
  await card(p,'<h1 style="font-size:42px">9-stage pipeline</h1><div class="step"><div>Ingest</div><i>→</i><div>Clean-up</div><i>→</i><div>Printed OCR</div><i>→</i><div>Cross-check</div><i>→</i><div>Tables</div></div><div class="step"><div>Handwriting → VLM</div><i>→</i><div>Layout</div><i>→</i><div>Master JSON</div><i>→</i><div>PDF · DOCX · Viewer</div></div><div class="sub">Every line has an id + polygon: click text → box on the scan, click box → text</div>',5200);
 })},
 async outfit(){await rec('outfit',0,async p=>{
  await p.setContent('<body style="margin:0;background:#07060d;overflow:hidden"><img id=i src="data:image/jpeg;base64,'+fs.readFileSync(__dirname+'/outfit_ui.jpg').toString('base64')+'" class="kb" style="width:100%;height:100%;object-fit:contain"></body>');await p.waitForTimeout(500);await ov(p);
  await card(p,'<h1>OutfitBuddy</h1><div class="sub">A live video + voice fashion assistant on Gemini 2.0 Flash</div>'+chips(['Next.js 15','React 19','TypeScript','Tailwind + shadcn/ui','WebSocket','Web Audio + AudioWorklet']),3400);
  await cap(p,'Real screenshot of the running app: camera feed, <b>Style Chat</b> transcript, speaking indicator',3200);
  await p.evaluate(d=>{const i=document.getElementById('i');i.src=d;i.className='';i.style.background='#f6f7fa'},'data:image/jpeg;base64,'+fs.readFileSync(__dirname+'/outfit_diagram.jpg').toString('base64'));await p.waitForTimeout(500);
  await cap(p,'Architecture: camera frames (base64) + PCM audio chunks → <b>Gemini WebSocket</b> → audio replies + transcription',4200);
 })},
 async spect(){await rec('spect',0,async p=>{
  await p.setContent('<body style="margin:0;background:#07060d"></body>');await ov(p);
  await card(p,'<h1>Spect</h1><div class="sub">Speculative / assisted decoding benchmarks with honest metrics</div>'+chips(['PyTorch','Transformers','bitsandbytes 4-bit','Qwen2.5','Colab T4']),3200);
  await card(p,'<h1 style="font-size:42px">Draft proposes, target verifies</h1><div class="step"><div>Qwen2.5-0.5B (draft)</div><i>→ K tokens →</i><div>Qwen2.5-3B 4-bit (target)</div><i>→</i><div>accepted tokens</div></div><div class="sub">Baseline greedy vs Hugging Face assisted generation on a fixed prompt suite</div>',4200);
  await card(p,'<pre>$ python -m spect --config configs/week1_qwen.yaml --device cuda\n\n→ results/week1_qwen.json\n   tokens/sec · wall time · speedup · per-category breakdown</pre><div class="sub">Success bar: ≥ 1.3× aggregate tok/s — or document why not</div>',4200);
  await card(p,'<h1 style="font-size:40px">Status: Week 1 scaffold</h1><div class="sub">Runnable benchmark + fixed prompts are in the repo.<br>The T4 run has <b>not</b> been published yet — no speedup number is claimed here.</div>',4200);
 })}
};
(async()=>{for(const k of Object.keys(jobs)) if(!only||only===k){console.log(k);await jobs[k]();}})();
