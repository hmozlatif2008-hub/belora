import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, Bot, Sparkles, Trash2, X } from 'lucide-react';

const API = 'http://localhost:4000/api';
const STORAGE_KEY = 'belora_copilot_conversation';
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const money = amount => `${Number(amount).toLocaleString()} MAD`;

function getConversationId() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && UUID.test(saved)) return saved;
    const id = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY,id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

async function request(path,options={}) {
  const response = await fetch(`${API}${path}`,{
    ...options,
    headers:{'Content-Type':'application/json',...options.headers}
  });
  if (response.status === 204) return null;
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Something went wrong.');
  return data;
}

export default function BookingCopilot() {
  const [open,setOpen] = useState(false);
  const [conversationId,setConversationId] = useState(getConversationId);
  const [messages,setMessages] = useState([]);
  const [input,setInput] = useState('');
  const [busy,setBusy] = useState(false);
  const [loadingHistory,setLoadingHistory] = useState(false);
  const [status,setStatus] = useState(null);
  const [notice,setNotice] = useState('');
  const listRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    let current = true;
    setLoadingHistory(true);
    Promise.all([
      request('/copilot/status'),
      request(`/copilot/conversations/${conversationId}`)
    ]).then(([catalogue,history]) => {
      if (!current) return;
      setStatus(catalogue);
      setMessages(history.messages.map(message=>({role:message.role,text:message.content})));
      setNotice('');
    }).catch(error => {
      if (current) setNotice(error.message || 'Connect to BELORA to continue.');
    }).finally(() => {
      if (current) setLoadingHistory(false);
    });
    return () => { current = false; };
  },[open,conversationId]);

  useEffect(() => {
    if (open && listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight;
  },[messages,open,busy]);

  async function ask(value) {
    const text = value.trim();
    if (!text || busy) return;
    setInput('');
    setNotice('');
    setMessages(current=>[...current,{role:'user',text}]);
    setBusy(true);
    try {
      const result = await request('/copilot',{method:'POST',body:JSON.stringify({conversationId,message:text})});
      if (result.conversationId !== conversationId) {
        setConversationId(result.conversationId);
        localStorage.setItem(STORAGE_KEY,result.conversationId);
      }
      setStatus(current=>({...current,...result.counts,aiConfigured:result.aiConfigured,aiAvailable:result.aiAvailable,aiState:result.aiState}));
      setMessages(current=>[...current,{role:'assistant',text:result.message,mode:result.mode,
        recommendations:result.recommendations||[],pageLinks:result.pageLinks||[]}]);
    } catch (error) {
      setNotice(error.message || 'I couldn’t reach the booking guide. Please try again.');
      setMessages(current=>[...current,{role:'assistant',text:'I couldn’t reach the BELORA guide just now. Your message is saved when the server is available; please try again in a moment.',recommendations:[]}]);
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  }

  async function startNewConversation() {
    if (busy) return;
    setBusy(true);
    try {
      await request(`/copilot/conversations/${conversationId}`,{method:'DELETE'});
    } catch {
      // Keep the current chat id when the server is offline; the next open can restore it.
      setNotice('Could not clear the saved chat while BELORA is offline.');
      setBusy(false);
      return;
    }
    const nextId = crypto.randomUUID();
    localStorage.setItem(STORAGE_KEY,nextId);
    setConversationId(nextId);
    setMessages([]);
    setNotice('');
    setBusy(false);
    inputRef.current?.focus();
  }

  const countSummary = status
    ? `${status.cities} cities · ${Number(status.services).toLocaleString()} services · ${status.salons} salons`
    : 'Your guide to beauty in Morocco';
  const aiConfigured = Boolean(status?.aiConfigured ?? status?.aiAvailable);
  const aiState = status?.aiState || (aiConfigured ? 'configured' : status ? 'not_configured' : 'unknown');

  return <div className="copilot-root">
    <button className={`copilot-launch ${open?'is-open':''}`} onClick={()=>setOpen(!open)} aria-expanded={open} aria-controls="belora-copilot-panel">
      <span className="copilot-launch-icon">{open?<X size={18}/>:<Sparkles size={18}/>}</span>
      <span>{open?'Close':'BELORA Copilot'}</span>
    </button>
    {open&&<section className="copilot-panel" id="belora-copilot-panel" aria-label="BELORA booking copilot">
      <div className="copilot-head">
        <span className="copilot-avatar"><Bot size={18}/></span>
        <div className="copilot-head-copy"><b>Your BELORA guide</b><small>{aiState==='ready'?'AI assistant · live salon catalogue':aiState==='unavailable'?'AI offline · live catalogue':aiConfigured?'AI key configured · live catalogue':status?'Live guide · AI key needed':countSummary}</small></div>
        <button className="copilot-toolbar-button" onClick={startNewConversation} aria-label="Clear this conversation" title="Clear this conversation" disabled={busy}><Trash2 size={15}/></button>
        <button className="icon-button" onClick={()=>setOpen(false)} aria-label="Close copilot"><X size={18}/></button>
      </div>
      <div className="copilot-messages" ref={listRef} aria-live="polite" aria-relevant="additions text">
        <div className="copilot-message assistant-message copilot-welcome">
          <b>Marhaba, I’m here to help.</b>
          <p>{aiConfigured
            ? 'Ask me about BELORA or any other topic. I can reply in Darija, Arabic, French, or English.'
            : 'I can search BELORA salons and services. General questions need the AI connection; when it is connected, you can ask me about any topic in Darija, Arabic, French, or English.'}</p>
          <small>{countSummary}</small>
        </div>
        {messages.map((message,index)=><div key={`${index}-${message.role}`} className={`copilot-message ${message.role==='user'?'user-message':'assistant-message'}`}>
          <span>{message.text}</span>
          {message.mode&&<small className="copilot-mode">{message.mode==='ai'?'AI · BELORA data connected':message.mode==='unavailable'?'AI unavailable · live catalogue search':'Live catalogue · AI key needed'}</small>}
          {message.recommendations?.map(result=><Link className="copilot-result" key={`${result.id}-${result.service_id}`} to={`/salons/${result.id}?book=1&service=${result.service_id}`} onClick={()=>setOpen(false)}>
            <img src={result.image} alt="" loading="lazy"/>
            <span><b>{result.name}</b><small>{result.service_name} · {result.city}</small><strong>{money(result.price)} · {result.duration} min</strong></span>
            <ArrowUpRight size={15}/>
          </Link>)}
          {message.pageLinks?.length>0&&<div className="copilot-page-links">{message.pageLinks.map(page=><Link key={`${page.route}-${page.title}`} to={page.route} onClick={()=>setOpen(false)}>{page.title}<ArrowUpRight size={12}/></Link>)}</div>}
        </div>)}
        {(busy||loadingHistory)&&<div className="copilot-message assistant-message copilot-thinking" role="status">{loadingHistory?'Opening your saved conversation…':'Finding the right BELORA details…'}</div>}
        {messages.length===0&&!busy&&<div className="copilot-suggestions copilot-empty-suggestions">
          <button onClick={()=>ask('Find me a facial in Agadir')}>Facial in Agadir</button>
          <button onClick={()=>ask('How does booking work?')}>How booking works</button>
          <button onClick={()=>ask('What can I do on the Lookbook page?')}>Explore the site</button>
        </div>}
      </div>
      {aiState==='not_configured'&&<div className="copilot-connection-note" role="status"><b>General AI chat is not connected.</b> Add a new <code>GEMINI_API_KEY</code> to the project’s <code>.env</code> file, then restart the backend. BELORA salon and service search still works.</div>}
      {aiState==='unavailable'&&<div className="copilot-connection-note" role="status"><b>The AI service could not answer.</b> BELORA catalogue search still works. Check the Gemini key and usage limit in the project’s <code>.env</code> file, then restart the backend.</div>}
      {notice&&<p className="copilot-notice" role="status">{notice}</p>}
      <form className="copilot-compose" onSubmit={event=>{event.preventDefault();ask(input)}}>
        <input ref={inputRef} value={input} onChange={event=>setInput(event.target.value)} placeholder={aiConfigured?'Ask me anything…':'Ask about BELORA salons and services…'} maxLength="1200" aria-label="Message BELORA Copilot"/>
        <button className="button button-dark" disabled={!input.trim()||busy||loadingHistory} aria-label="Send message"><ArrowRight size={17}/></button>
      </form>
      <small className="copilot-footnote">Chats are saved in BELORA’s local database. Never send passwords or card details.</small>
    </section>}
  </div>;
}
