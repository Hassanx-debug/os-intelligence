import {useEffect,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {invoke} from '@tauri-apps/api/core'
import {open} from '@tauri-apps/plugin-dialog'
import './style.css'

const styles=['Short','Detailed','Exam-style','Step-by-step','Roman Urdu','Code','Viva']
type Msg={role:string,text:string,meta:string}

function App(){
  const [msgs,setMsgs]=useState<Msg[]>([])
  const [docs,setDocs]=useState<string[]>([])
  const [q,setQ]=useState(''),[style,setStyle]=useState('Detailed')
  const [busy,setBusy]=useState(false),[note,setNote]=useState('')
  const [cfg,setCfg]=useState(()=>({mode:'offline',local:'llama3.2:3b',url:'https://api.openai.com/v1',model:'',...JSON.parse(localStorage.getItem('cfg')||'{}')}))
  const [key,setKey]=useState('')
  useEffect(()=>localStorage.setItem('cfg',JSON.stringify(cfg)),[cfg])
  const load=()=>{invoke<Msg[]>('history').then(setMsgs);invoke<string[]>('documents').then(setDocs)}
  useEffect(load,[])
  const run=async(f:()=>Promise<unknown>)=>{setBusy(true);setNote('');try{await f()}catch(e){setNote(String(e))}load();setBusy(false)}
  const add=async()=>{const p=await open({multiple:true,filters:[{name:'Course files',extensions:['pdf','txt','md','c','cpp','py','sh','ps1']}]});if(p)run(async()=>{for(const path of p)await invoke('import',{path})})}
  const ask=(text:string)=>{if(!text.trim()||busy)return;setQ('');setMsgs(m=>[...m,{role:'user',text,meta:''}]);run(()=>invoke('ask',{question:text,style,cfg}))}
  const field=(k:'local'|'url'|'model',label:string)=><label>{label}<input value={cfg[k]} onChange={e=>setCfg({...cfg,[k]:e.target.value})}/></label>
  return <div className="app">
    <aside>
      <h1>OS Intelligence</h1>
      <label>Mode<select value={cfg.mode} onChange={e=>setCfg({...cfg,mode:e.target.value})}><option value="offline">Offline only</option><option value="online">Online only</option><option value="hybrid">Hybrid</option></select></label>
      {field('local','Ollama model')}
      {cfg.mode!=='offline'&&<>{field('url','API base URL')}{field('model','Online model')}
        <label>API key<input type="password" value={key} onChange={e=>setKey(e.target.value)}/></label>
        <button onClick={()=>run(async()=>{await invoke('set_key',{key});setKey('');setNote('Key saved')})}>Save key</button></>}
      <button onClick={add} disabled={busy}>Add course files</button>
      <ul>{docs.map(d=><li key={d}>{d}<button title="Remove" onClick={()=>run(()=>invoke('remove',{name:d}))}>×</button></li>)}</ul>
    </aside>
    <main>
      <section>
        {!msgs.length&&<p className="empty">Add your lecture PDFs, then ask a question. You can also ask without any files.</p>}
        {msgs.map((m,i)=><article key={i} className={m.role}><pre>{m.text}</pre>{m.meta&&<footer>{m.meta} <button onClick={()=>navigator.clipboard.writeText(m.text)}>Copy</button></footer>}</article>)}
        {busy&&<p>Working…</p>}{note&&<p role="alert">{note}</p>}
      </section>
      <nav>{styles.map(s=><button key={s} aria-pressed={s===style} onClick={()=>setStyle(s)}>{s}</button>)}
        <button onClick={()=>ask(`Quiz me: 5 exam questions on ${q||'the course'}, answers at the end.`)}>Make quiz</button></nav>
      <div className="row"><textarea value={q} placeholder="Ask about scheduling, deadlocks, paging…" onChange={e=>setQ(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();ask(q)}}}/><button onClick={()=>ask(q)} disabled={busy}>Ask</button></div>
    </main>
  </div>
}
createRoot(document.getElementById('root')!).render(<App/>)
