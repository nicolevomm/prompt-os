import { useState, useEffect, useRef, useCallback } from "react";

const OUTPUT_TYPES = [
  { id: "pitch", label: "Pitch Deck",     key: "1" },
  { id: "email", label: "Investor Email", key: "2" },
  { id: "board", label: "Board Update",   key: "3" },
  { id: "brief", label: "Team Brief",     key: "4" },
  { id: "post",  label: "Announcement",   key: "5" },
];

const DEMO_DATA = `Company: Creem.io
Stage: Pre-Seed · B2B Payments
MRR: $142,000 (+20% QoQ)
ARR: $1,704,000
Users: 3,847 active
Churn: 2.4% (down from 3.1%)
NPS: 67 · CAC: $38 (−27%) · LTV:CAC: 32.6x
Gross Margin: 78% · Runway: 18mo · Team: 10
MRR trend: Oct $72k → Nov $89k → Dec $104k → Jan $118k → Feb $129k → Mar $142k
Wins: CAC −27%, LTV:CAC 32x, NPS +6
Watch: activation below 40%, enterprise untapped`;

const SYSTEM = {
  pitch: `Return ONLY raw JSON, no markdown: {"slides":[{"label":"Problem","headline":"string","bullets":["string","string"],"stat":null,"statLabel":null},{"label":"Solution","headline":"string","bullets":["string","string"],"stat":null,"statLabel":null},{"label":"Traction","headline":"string","bullets":null,"stat":"$142k","statLabel":"MRR · 20% QoQ"},{"label":"Market","headline":"string","bullets":["string","string"],"stat":null,"statLabel":null},{"label":"Ask","headline":"string","bullets":["string","string"],"stat":null,"statLabel":null}]}`,
  email: `Return ONLY raw JSON, no markdown: {"subject":"string","body":"200-300 word email with real line breaks"}`,
  board: `Return ONLY raw JSON, no markdown: {"story":"2-3 vivid sentences","trend":[{"month":"Oct","v":72},{"month":"Nov","v":89},{"month":"Dec","v":104},{"month":"Jan","v":118},{"month":"Feb","v":129},{"month":"Mar","v":142}],"metrics":[{"label":"MRR","value":"$142k","delta":"+20%","good":true},{"label":"Churn","value":"2.4%","delta":"−0.7%","good":true},{"label":"NPS","value":"67","delta":"+6","good":true},{"label":"LTV:CAC","value":"32x","delta":"+73%","good":true},{"label":"CAC","value":"$38","delta":"−27%","good":true},{"label":"Runway","value":"18mo","delta":"","good":true}]}`,
  brief: `Return ONLY raw JSON, no markdown: {"story":"2-3 energetic sentences","metrics":[{"label":"MRR","value":"$142k","delta":"+20%","good":true},{"label":"Churn","value":"2.4%","delta":"−0.7%","good":true},{"label":"NPS","value":"67","delta":"+6","good":true},{"label":"CAC","value":"$38","delta":"−27%","good":true}],"text":"full plain text brief"}`,
  post: `Return ONLY raw JSON, no markdown: {"story":"1 vivid sentence","posts":["option 1","option 2","option 3"]}`,
};

function useTypewriter(text, speed) {
  const [out, setOut] = useState("");
  useEffect(() => {
    setOut("");
    if (!text) return;
    let i = 0;
    const iv = setInterval(() => { i++; setOut(text.slice(0,i)); if(i>=text.length) clearInterval(iv); }, speed||16);
    return () => clearInterval(iv);
  }, [text, speed]);
  return out;
}

function useBlink() {
  const [on, setOn] = useState(true);
  useEffect(() => { const t = setInterval(()=>setOn(v=>!v),530); return()=>clearInterval(t); }, []);
  return on;
}

function exportDeck(slides, prompt) {
  const sHTML = slides.map((s,i)=>`<div class="slide" style="display:${i===0?"flex":"none"}"><div class="inner"><div class="lbl">${s.label}</div>${s.stat?`<div class="stat">${s.stat}</div>${s.statLabel?`<div class="sub">${s.statLabel}</div>`:""}`:""}<div class="hl">${s.headline}</div>${s.bullets?`<ul>${s.bullets.map(b=>`<li>${b}</li>`).join("")}</ul>`:""}</div><div class="num">${String(i+1).padStart(2,"0")} / ${String(slides.length).padStart(2,"0")}</div></div>`).join("");
  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>${prompt||"Pitch"}</title><style>@import url('https://fonts.googleapis.com/css2?family=EB+Garamond:wght@400;700&display=swap');*{box-sizing:border-box;margin:0;padding:0}html,body{width:100%;height:100%;background:#000;color:#fff;font-family:'EB Garamond',Georgia,serif;overflow:hidden}.slide{width:100vw;height:100vh;flex-direction:column;justify-content:center;padding:10vh 12vw;position:relative}.inner{max-width:720px}.lbl{font-size:10px;color:#333;text-transform:uppercase;letter-spacing:.22em;font-family:monospace;margin-bottom:24px}.hl{font-size:clamp(28px,4.5vw,56px);font-weight:700;line-height:1.15;letter-spacing:-.02em;margin-bottom:28px}.stat{font-size:clamp(56px,10vw,108px);font-weight:700;line-height:1;letter-spacing:-.04em}.sub{font-size:12px;color:#333;font-family:monospace;margin-top:8px;margin-bottom:24px;letter-spacing:.06em}ul{list-style:none;display:flex;flex-direction:column;gap:14px}li{display:flex;gap:18px;font-size:17px;color:#777;line-height:1.6}li::before{content:"";width:1px;background:#1a1a1a;flex-shrink:0;margin-top:4px}.num{position:absolute;bottom:36px;right:56px;font-size:10px;color:#1a1a1a;font-family:monospace;letter-spacing:.1em}</style></head><body>${sHTML}<script>let c=0;const s=document.querySelectorAll('.slide');function go(n){s[c].style.display='none';c=Math.max(0,Math.min(s.length-1,n));s[c].style.display='flex';}document.addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowDown')go(c+1);if(e.key==='ArrowLeft'||e.key==='ArrowUp')go(c-1);});<\/script></body></html>`;
  const a = document.createElement("a"); a.href=URL.createObjectURL(new Blob([html],{type:"text/html"})); a.download="deck.html"; document.body.appendChild(a); a.click(); setTimeout(()=>document.body.removeChild(a),100);
}

function DrawingSquare() {
  return (
    <div style={{position:"absolute",top:"50%",left:"50%",transform:"translate(-50%,-50%)"}}>
      <svg width="80" height="80" viewBox="0 0 80 80" style={{overflow:"visible"}}>
        <rect x="1" y="1" width="78" height="78" fill="none" stroke="#fff" strokeWidth="1" strokeDasharray="312" style={{animation:"drawSq 2s ease-in-out infinite"}}/>
        <rect x="1" y="1" width="78" height="78" fill="none" stroke="#fff" strokeWidth="1" opacity="0.05"/>
      </svg>
    </div>
  );
}

function AnimatedLine({ data }) {
  const [progress, setProgress] = useState(0);
  useEffect(()=>{ let p=0; const iv=setInterval(()=>{p+=0.025;setProgress(Math.min(p,1));if(p>=1)clearInterval(iv);},16); return()=>clearInterval(iv); },[]);
  if(!data||data.length<2) return null;
  const W=500,H=130,pad=20,max=Math.max(...data.map(d=>d.v));
  const pts=data.map((d,i)=>({x:pad+(i/(data.length-1))*(W-pad*2),y:H-pad-(d.v/max)*(H-pad*2),v:d.v,m:d.month}));
  const vis=pts.slice(0,Math.max(2,Math.ceil(progress*(pts.length-1))+1));
  const d=vis.map((p,i)=>(i===0?"M":"L")+p.x.toFixed(1)+","+p.y.toFixed(1)).join(" ");
  return (
    <svg width={W} height={H} style={{overflow:"visible"}}>
      {[.25,.5,.75,1].map(f=><line key={f} x1={pad} x2={W-pad} y1={H-pad-(f*(H-pad*2))} y2={H-pad-(f*(H-pad*2))} stroke="#0d0d0d" strokeWidth="1"/>)}
      {vis.length>1&&<path d={d+" L"+vis[vis.length-1].x+","+(H-pad)+" L"+pad+","+(H-pad)+" Z"} fill="url(#g)" opacity="0.4"/>}
      {vis.length>1&&<path d={d} fill="none" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>}
      {pts.map((p,i)=>progress>(i/(pts.length-1))&&(<g key={i}><circle cx={p.x} cy={p.y} r="3" fill="#fff"/><text x={p.x} y={H-4} textAnchor="middle" fill="#222" fontSize="9" fontFamily="monospace">{p.m}</text></g>))}
      {progress>=0.95&&<text x={pts[pts.length-1].x+10} y={pts[pts.length-1].y+4} fill="#fff" fontSize="11" fontFamily="monospace" fontWeight="bold">${pts[pts.length-1].v}k</text>}
      <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fff" stopOpacity="0.2"/><stop offset="100%" stopColor="#fff" stopOpacity="0"/></linearGradient></defs>
    </svg>
  );
}

function MetricCard({label,value,delta,good,delay}) {
  const [vis,setVis]=useState(false);
  useEffect(()=>{const t=setTimeout(()=>setVis(true),delay);return()=>clearTimeout(t);},[delay]);
  return (
    <div style={{opacity:vis?1:0,transform:vis?"translateY(0)":"translateY(8px)",transition:"all 0.5s ease",borderLeft:"1px solid #1a1a1a",paddingLeft:"16px"}}>
      <div style={{fontSize:"9px",color:"#252525",textTransform:"uppercase",letterSpacing:"0.16em",fontFamily:"monospace",marginBottom:"6px"}}>{label}</div>
      <div style={{fontSize:"clamp(18px,2.4vw,26px)",fontWeight:"700",color:"#fff",fontFamily:"'EB Garamond',Georgia,serif",lineHeight:1,letterSpacing:"-0.02em"}}>{value}</div>
      {delta&&<div style={{fontSize:"10px",color:good?"#3a5a3a":"#5a3a3a",fontFamily:"monospace",marginTop:"4px"}}>{delta}</div>}
    </div>
  );
}

function PitchDeckView({slides,prompt,onBack,onRemix}) {
  const [idx,setIdx]=useState(0);
  const s=slides[idx];
  const hl=useTypewriter(s.headline,22);
  useEffect(()=>{
    const fn=(e)=>{
      const tag=e.target.tagName; if(tag==="TEXTAREA"||tag==="INPUT") return;
      if(e.key==="ArrowRight"||e.key==="ArrowDown"){e.preventDefault();setIdx(i=>Math.min(slides.length-1,i+1));}
      if(e.key==="ArrowLeft"||e.key==="ArrowUp"){e.preventDefault();setIdx(i=>Math.max(0,i-1));}
      if(e.key==="Backspace") onBack();
      if(e.key==="e"||e.key==="E") exportDeck(slides,prompt);
      if(e.key==="Tab"){e.preventDefault();onRemix();}
    };
    window.addEventListener("keydown",fn); return()=>window.removeEventListener("keydown",fn);
  },[slides,idx,prompt,onBack,onRemix]);
  return (
    <div style={{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",display:"flex",flexDirection:"column",padding:"60px 10vw",background:"#000",color:"#fff",fontFamily:"'EB Garamond',Georgia,serif"}}>
      <div style={{display:"flex",gap:"7px",marginBottom:"60px"}}>
        {slides.map((_,i)=><div key={i} onClick={()=>setIdx(i)} style={{width:i===idx?"26px":"7px",height:"7px",borderRadius:"4px",background:i===idx?"#fff":"#151515",cursor:"pointer",transition:"all 0.4s cubic-bezier(.4,0,.2,1)"}}/>)}
      </div>
      <div style={{flex:1,display:"flex",flexDirection:"column",justifyContent:"center",maxWidth:"680px"}}>
        <div style={{fontSize:"10px",color:"#2a2a2a",textTransform:"uppercase",letterSpacing:"0.22em",fontFamily:"monospace",marginBottom:"28px"}}>{s.label}</div>
        {s.stat&&<div style={{marginBottom:"24px"}}><div style={{fontSize:"clamp(52px,9vw,100px)",fontWeight:"700",lineHeight:1,letterSpacing:"-0.04em"}}>{s.stat}</div>{s.statLabel&&<div style={{fontSize:"12px",color:"#2a2a2a",marginTop:"10px",fontFamily:"monospace",letterSpacing:"0.06em"}}>{s.statLabel}</div>}</div>}
        <div style={{fontSize:"clamp(28px,4vw,52px)",fontWeight:"700",lineHeight:1.15,marginBottom:"36px",minHeight:"2.2em",letterSpacing:"-0.015em"}}>
          {hl}<span style={{opacity:0.12,animation:"blink 1s step-end infinite"}}>|</span>
        </div>
        {s.bullets&&<div style={{display:"flex",flexDirection:"column",gap:"16px"}}>{s.bullets.map((b,i)=><div key={i} style={{display:"flex",gap:"20px",fontSize:"17px",color:"#555",lineHeight:1.65,opacity:0,animation:"fadeUp 0.5s ease forwards",animationDelay:(0.1+i*0.08)+"s"}}><div style={{width:"1px",background:"#151515",flexShrink:0,marginTop:"4px"}}/><span>{b}</span></div>)}</div>}
      </div>
      <div style={{display:"flex",justifyContent:"space-between",fontSize:"10px",color:"#1a1a1a",fontFamily:"monospace",letterSpacing:"0.08em"}}>
        <span>← →  ·  E export  ·  ⇥ remix  ·  ⌫ back</span>
        <span>{String(idx+1).padStart(2,"0")} / {String(slides.length).padStart(2,"0")}</span>
      </div>
    </div>
  );
}

function EmailView({data,onBack,onRemix}) {
  const body=useTypewriter(data.body,8);
  const [copied,setCopied]=useState(false);
  useEffect(()=>{
    const fn=(e)=>{
      const tag=e.target.tagName; if(tag==="TEXTAREA"||tag==="INPUT") return;
      if(e.key==="Backspace") onBack();
      if((e.key==="e"||e.key==="E")&&!e.metaKey&&!e.ctrlKey){navigator.clipboard.writeText("Subject: "+data.subject+"\n\n"+data.body);setCopied(true);setTimeout(()=>setCopied(false),2000);}
      if(e.key==="Tab"){e.preventDefault();onRemix();}
    };
    window.addEventListener("keydown",fn); return()=>window.removeEventListener("keydown",fn);
  },[data,onBack,onRemix]);
  return (
    <div style={{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",display:"flex",flexDirection:"column",padding:"60px 10vw",background:"#000",color:"#fff",fontFamily:"'EB Garamond',Georgia,serif"}}>
      <div style={{flex:1,display:"flex",flexDirection:"column",maxWidth:"620px",gap:"24px",overflow:"auto"}}>
        <div style={{borderBottom:"1px solid #0a0a0a",paddingBottom:"20px"}}>
          <div style={{fontSize:"10px",color:"#1e1e1e",fontFamily:"monospace",textTransform:"uppercase",letterSpacing:"0.12em",marginBottom:"8px"}}>Subject</div>
          <div style={{fontSize:"22px",fontWeight:"600",letterSpacing:"-0.01em"}}>{data.subject}</div>
        </div>
        <div style={{flex:1,overflow:"auto",fontSize:"16px",color:"#666",lineHeight:"1.85",whiteSpace:"pre-wrap"}}>{body}<span style={{opacity:0.15,animation:"blink 1s step-end infinite"}}>|</span></div>
      </div>
      <div style={{marginTop:"24px",fontSize:"10px",color:copied?"#4a7a4a":"#1a1a1a",fontFamily:"monospace",letterSpacing:"0.08em",transition:"color 0.2s"}}>
        {copied?"✓ copied":"E copy  ·  ⇥ remix  ·  ⌫ back"}
      </div>
    </div>
  );
}

function VisualView({result,onBack,onRemix}) {
  const story=result?.story||"";
  const storyOut=useTypewriter(story,22);
  const trend=result?.trend||[];
  const metrics=result?.metrics||[];
  const posts=result?.posts||[];
  useEffect(()=>{
    const fn=(e)=>{
      const tag=e.target.tagName; if(tag==="TEXTAREA"||tag==="INPUT") return;
      if(e.key==="Backspace") onBack();
      if((e.key==="e"||e.key==="E")&&!e.metaKey&&!e.ctrlKey){const txt=result?.text||posts.join("\n\n---\n\n")||story;navigator.clipboard.writeText(txt);}
      if(e.key==="Tab"){e.preventDefault();onRemix();}
    };
    window.addEventListener("keydown",fn); return()=>window.removeEventListener("keydown",fn);
  },[result,onBack,onRemix,posts,story]);
  return (
    <div style={{position:"fixed",top:0,left:0,width:"100vw",height:"100vh",display:"flex",flexDirection:"column",padding:"60px 8vw",background:"#000",color:"#fff",fontFamily:"'EB Garamond',Georgia,serif",overflow:"hidden"}}>
      <div style={{fontSize:"clamp(17px,2vw,23px)",color:"#777",lineHeight:1.7,maxWidth:"680px",marginBottom:"52px",fontStyle:"italic",letterSpacing:"-0.005em",minHeight:"3em"}}>
        {storyOut}<span style={{opacity:0.18,animation:"blink 1s step-end infinite"}}>|</span>
      </div>
      {trend.length>0&&<div style={{marginBottom:"44px"}}><div style={{fontSize:"9px",color:"#1e1e1e",textTransform:"uppercase",letterSpacing:"0.18em",fontFamily:"monospace",marginBottom:"14px"}}>MRR · 6 months</div><AnimatedLine data={trend}/></div>}
      {metrics.length>0&&<div style={{display:"grid",gridTemplateColumns:`repeat(${Math.min(metrics.length,6)},1fr)`,gap:"24px",maxWidth:"880px",marginBottom:"auto"}}>{metrics.map((m,i)=><MetricCard key={i} label={m.label} value={m.value} delta={m.delta} good={m.good!==false} delay={500+i*80}/>)}</div>}
      {posts.length>0&&<div style={{display:"flex",flexDirection:"column",gap:"20px",maxWidth:"640px",marginBottom:"auto"}}>{posts.map((p,i)=><div key={i} style={{borderLeft:"1px solid #1a1a1a",paddingLeft:"20px",opacity:0,animation:"fadeUp 0.5s ease forwards",animationDelay:(0.5+i*0.15)+"s"}}><div style={{fontSize:"9px",color:"#222",fontFamily:"monospace",textTransform:"uppercase",letterSpacing:"0.16em",marginBottom:"10px"}}>Option {i+1}</div><div style={{fontSize:"16px",color:"#777",lineHeight:1.7,whiteSpace:"pre-wrap"}}>{p}</div></div>)}</div>}
      <div style={{paddingTop:"24px",fontSize:"10px",color:"#1a1a1a",fontFamily:"monospace",letterSpacing:"0.08em"}}>E copy  ·  ⇥ remix  ·  ⌫ back</div>
    </div>
  );
}

export default function App() {
  const [step,     setStep]     = useState("data");
  const [data,     setData]     = useState("");
  const [typed,    setTyped]    = useState("");
  const [outType,  setOutType]  = useState("pitch");
  const [result,   setResult]   = useState(null);
  const [resType,  setResType]  = useState(null);
  const [showMenu, setShowMenu] = useState(false);
  const [fadeOut,  setFadeOut]  = useState(false);
  const [fetching, setFetching] = useState(false);
  const [fetchMsg, setFetchMsg] = useState("");
  const [srcLabel, setSrcLabel] = useState("");

  const dataRef        = useRef("");
  const typedRef       = useRef("");
  const outTypeRef     = useRef("pitch");
  const pendingTypeRef = useRef(null);
  const inputRef       = useRef(null);
  const cursorOn       = useBlink();

  useEffect(()=>{ dataRef.current=data; },[data]);
  useEffect(()=>{ typedRef.current=typed; },[typed]);
  useEffect(()=>{ outTypeRef.current=outType; },[outType]);

  useEffect(()=>{
    if(step!=="reveal"&&step!=="thinking"&&!fetching){
      const t=setTimeout(()=>{ if(inputRef.current) inputRef.current.focus(); },120);
      return()=>clearTimeout(t);
    }
  },[step,fetching]);

  useEffect(()=>{
    if(!showMenu&&pendingTypeRef.current){
      const t=pendingTypeRef.current; pendingTypeRef.current=null; doGenerate(t);
    }
  },[showMenu]);

  const isUrl = (s) => /^https?:\/\//.test(s.trim());

  const fetchNotion = async (url) => {
    setFetching(true);
    setFetchMsg("reading page…");
    try {
      const cleanUrl = url.trim();
      // Try jina first, fall back to allorigins
      let text = "";
      try {
        const jinaRes = await fetch("https://r.jina.ai/" + cleanUrl, { headers: { "Accept": "text/plain", "X-No-Cache": "true" } });
        if (jinaRes.ok) text = await jinaRes.text();
      } catch(e) {}

      if (!text || text.length < 50) {
        const proxyRes = await fetch("https://api.allorigins.win/get?url=" + encodeURIComponent(cleanUrl));
        const proxyJson = await proxyRes.json();
        const html = proxyJson.contents || "";
        const tmp = document.createElement("div");
        tmp.innerHTML = html;
        tmp.querySelectorAll("script,style,nav,header,footer").forEach(el => el.remove());
        text = (tmp.innerText || tmp.textContent || "").replace(/  +/g, " ").trim();
      }

      const cleaned = text.slice(0, 4000).trim();
      if (cleaned.length < 50) throw new Error("too short");

      const titleLine = cleaned.match(/Title:\s*(.+)/);
      const slug = cleanUrl.split("/").pop().split("?")[0].replace(/-[a-f0-9]{32}$/, "").replace(/-/g, " ");
      const title = (titleLine ? titleLine[1].trim() : slug).slice(0, 40);

      setData(cleaned); dataRef.current = cleaned;
      setSrcLabel(title || "page");
      setFetching(false); setFetchMsg("");
      setFadeOut(true);
      setTimeout(() => { 
        setFadeOut(false); 
        setStep("prompt");
        setTimeout(() => { if(inputRef.current) { inputRef.current.focus(); inputRef.current.click(); } }, 200);
      }, 300);
    } catch(e) {
      setFetching(false);
      setFetchMsg("couldn't read — paste content directly");
      setTimeout(() => setFetchMsg(""), 3000);
    }
  };

  const confirmData = () => {
    if(!dataRef.current.trim()) { setData(DEMO_DATA); dataRef.current=DEMO_DATA; }
    setFadeOut(true);
    setTimeout(()=>{ setFadeOut(false); setStep("prompt"); },300);
  };

  const doGenerate = useCallback(async(typeOverride)=>{
    const text=typedRef.current.trim();
    if(!text) return;
    const activeType=typeOverride||outTypeRef.current;
    setStep("thinking"); setShowMenu(false);
    try {
      const res=await fetch("/api/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":import.meta.env.VITE_ANTHROPIC_KEY,"anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({
          model:"claude-sonnet-4-20250514",max_tokens:1500,
          system:SYSTEM[activeType],
          messages:[{role:"user",content:"Company data:\n\n"+(dataRef.current.trim()||DEMO_DATA)+"\n\nInstruction: "+text}],
        }),
      });
      const json=await res.json();
      console.log("API:",JSON.stringify(json).slice(0,300)); const raw=(json.content&&json.content[0]&&json.content[0].text)||"{}"; console.log("RAW:",raw,json);
      const clean=raw.replace(/```json|```/g,"").trim();
      let parsed; try{parsed=JSON.parse(clean);}catch(e){parsed={story:clean};}
      setResult(parsed); setResType(activeType); setStep("reveal");
    } catch(e){ console.error(e); setStep("prompt"); }
  },[]);

  const goBack  = ()=>{ setResult(null); setResType(null); setStep("prompt"); };
  const doRemix = ()=>{ setResult(null); setResType(null); setTyped(""); typedRef.current=""; setStep("prompt"); };
  const doReset = ()=>{ setData(""); dataRef.current=""; setSrcLabel(""); setTyped(""); typedRef.current=""; setResult(null); setResType(null); setStep("data"); };

  if(step==="reveal"&&result){
    if(resType==="pitch"&&result.slides) return <PitchDeckView slides={result.slides} prompt={typed} onBack={goBack} onRemix={doRemix}/>;
    if(resType==="email"&&result.subject) return <EmailView data={result} onBack={goBack} onRemix={doRemix}/>;
    return <VisualView result={result} onBack={goBack} onRemix={doRemix}/>;
  }

  const currentType=OUTPUT_TYPES.find(t=>t.id===outType);
  const isData=step==="data";
  const isPrompt=step==="prompt";
  const isThinking=step==="thinking";

  const handleDataKey=(e)=>{
    if(e.key==="Enter"){
      if(isUrl(dataRef.current)){ e.preventDefault(); fetchNotion(dataRef.current); return; }
      if(e.metaKey||e.ctrlKey||e.shiftKey){ e.preventDefault(); confirmData(); }
    }
  };

  const handlePromptKey=(e)=>{
    if(showMenu){
      if(e.key==="Escape"){e.preventDefault();setShowMenu(false);return;}
      const found=OUTPUT_TYPES.find(t=>t.key===e.key);
      if(found){e.preventDefault();outTypeRef.current=found.id;pendingTypeRef.current=found.id;setOutType(found.id);setShowMenu(false);return;}
      return;
    }
    if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();doGenerate();return;}
    if(e.key==="/"){e.preventDefault();setShowMenu(m=>!m);return;}
    if(e.key==="Backspace"&&!typed){e.preventDefault();doReset();}
  };

  return (
    <div
      onClick={e=>{ if(!e.defaultPrevented){setShowMenu(false);inputRef.current&&inputRef.current.focus();}}}
      style={{width:"100vw",height:"100vh",background:"#000",position:"fixed",top:0,left:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",overflow:"hidden"}}
    >
      <link href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,400;0,500;0,700;1,400&display=swap" rel="stylesheet"/>

      {(isThinking||fetching)&&<DrawingSquare/>}

      {fetching&&(
        <div style={{position:"absolute",top:"calc(50% + 60px)",fontSize:"11px",color:"#333",fontFamily:"monospace",letterSpacing:"0.08em"}}>
          {fetchMsg}
        </div>
      )}

      {!isThinking&&!fetching&&(
        <div style={{width:"100%",maxWidth:"720px",padding:"0 48px",opacity:fadeOut?0:1,transition:"opacity 0.3s ease"}}>

          {isData&&(
            <div style={{position:"relative"}}>
              {!data&&(
                <div style={{position:"absolute",top:"50%",left:0,transform:"translateY(-50%)",display:"flex",alignItems:"center",gap:"12px",pointerEvents:"none"}}>
                  <div style={{width:"1.5px",height:"clamp(28px,3.6vw,44px)",background:"#fff",opacity:cursorOn?1:0,transition:"opacity 0.06s",borderRadius:"1px"}}/>
                  <span style={{fontSize:"clamp(24px,3.4vw,44px)",color:"#111",fontFamily:"'EB Garamond',Georgia,serif",fontStyle:"italic",fontWeight:"500",letterSpacing:"-0.01em"}}>paste data or any URL</span>
                </div>
              )}
              <textarea ref={inputRef} value={data}
                onChange={e=>{setData(e.target.value);dataRef.current=e.target.value;setFetchMsg("");}}
                onKeyDown={handleDataKey}
                style={{width:"100%",minHeight:"1.5em",maxHeight:"60vh",background:"transparent",border:"none",outline:"none",resize:"none",fontSize:"clamp(13px,1.1vw,15px)",color:"#555",fontFamily:"monospace",lineHeight:1.8,caretColor:data?"#555":"transparent",padding:0,display:"block",overflow:"auto"}}
              />
            </div>
          )}

          {isPrompt&&(
            <div style={{position:"relative"}}>
              {srcLabel&&(
                <div style={{fontSize:"10px",color:"#252525",fontFamily:"monospace",letterSpacing:"0.08em",marginBottom:"16px",display:"flex",alignItems:"center",gap:"8px"}}>
                  <div style={{width:"4px",height:"4px",borderRadius:"50%",background:"#2a4a2a"}}/>
                  {srcLabel}
                </div>
              )}
              {!typed&&(
                <div style={{position:"absolute",left:0,top:srcLabel?"auto":"50%",transform:srcLabel?"none":"translateY(-50%)",width:"1.5px",height:"clamp(28px,3.6vw,44px)",background:"#fff",opacity:cursorOn?1:0,transition:"opacity 0.06s",borderRadius:"1px",pointerEvents:"none"}}/>
              )}
              <textarea ref={inputRef} value={typed}
                onChange={e=>{setTyped(e.target.value);typedRef.current=e.target.value;}}
                onKeyDown={handlePromptKey}
                rows={1}
                style={{width:"100%",background:"transparent",border:"none",outline:"none",resize:"none",fontSize:"clamp(24px,3.4vw,44px)",color:"#fff",fontFamily:"'EB Garamond',Georgia,serif",fontWeight:"500",lineHeight:1.3,caretColor:typed?"#fff":"transparent",overflow:"hidden",cursor:"text",minHeight:"1.5em",letterSpacing:"-0.01em"}}
              />
            </div>
          )}
        </div>
      )}

      {showMenu&&(
        <div onClick={e=>{e.preventDefault();e.stopPropagation();}}
          style={{position:"absolute",top:"50%",left:"calc(50% - 360px + 48px)",transform:"translateY(48px)",background:"#050505",border:"1px solid #111",borderRadius:"12px",padding:"6px",minWidth:"220px",zIndex:50,boxShadow:"0 40px 80px rgba(0,0,0,0.98)"}}>
          {OUTPUT_TYPES.map(t=>(
            <button key={t.id}
              onMouseDown={e=>{
                e.preventDefault();e.stopPropagation();
                outTypeRef.current=t.id;pendingTypeRef.current=t.id;setOutType(t.id);setShowMenu(false);
              }}
              onMouseEnter={e=>{if(outType!==t.id)e.currentTarget.style.background="#0a0a0a";}}
              onMouseLeave={e=>{if(outType!==t.id)e.currentTarget.style.background="transparent";}}
              style={{display:"flex",alignItems:"center",justifyContent:"space-between",width:"100%",background:outType===t.id?"#0f0f0f":"transparent",border:"none",borderRadius:"7px",padding:"11px 14px",color:outType===t.id?"#fff":"#444",cursor:"pointer",fontSize:"13px",fontFamily:"monospace",letterSpacing:"0.03em",textAlign:"left",transition:"background 0.1s"}}>
              <span>{t.label}</span>
              <span style={{color:"#222",fontSize:"11px"}}>{t.key}</span>
            </button>
          ))}
        </div>
      )}

      {fetchMsg&&!fetching&&(
        <div style={{position:"fixed",bottom:"60px",fontSize:"11px",color:"#5a3a3a",fontFamily:"monospace",letterSpacing:"0.06em"}}>{fetchMsg}</div>
      )}

      {isData&&!fetching&&(
        <div style={{position:"fixed",bottom:"28px",fontSize:"10px",color:"#111",fontFamily:"monospace",letterSpacing:"0.08em",userSelect:"none"}}>
          url → ↵  &nbsp;·&nbsp;  text → ⌘↵  &nbsp;·&nbsp;  empty → demo data
        </div>
      )}
      {isPrompt&&!showMenu&&(
        <div style={{position:"fixed",bottom:"28px",fontSize:"10px",color:"#111",fontFamily:"monospace",letterSpacing:"0.08em",userSelect:"none"}}>
          ↵ generate &nbsp;·&nbsp; / type &nbsp;·&nbsp; {currentType&&currentType.label} &nbsp;·&nbsp; ⌫ change data
        </div>
      )}

      <style>{`
        @keyframes drawSq{0%{stroke-dashoffset:312;opacity:1}70%{stroke-dashoffset:0;opacity:1}88%{stroke-dashoffset:0;opacity:0.06}100%{stroke-dashoffset:312;opacity:0}}
        @keyframes blink{0%,100%{opacity:0.12}50%{opacity:0}}
        @keyframes fadeUp{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}
        *{box-sizing:border-box} textarea{scrollbar-width:none} textarea::-webkit-scrollbar{display:none} ::selection{background:#ffffff12}
      `}</style>
    </div>
  );
}
console.log('KEY:', import.meta.env.VITE_ANTHROPIC_KEY)
