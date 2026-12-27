import {useState} from "react";
import {SCHEMES,evaluate,profile} from "./engine.js";

const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const panel="rounded-xl border border-slate-200 bg-white p-5";
const field="mt-1 w-full rounded-lg border border-slate-300 bg-white p-2.5 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100";
const primary="rounded-lg bg-indigo-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800";
const DOCS={farming:["Aadhaar","Land records","Bank account"],household:["Aadhaar","Ration card","Bank account"],health:["Aadhaar","Bank account","Mobile number"],savings:["Girl’s birth certificate","Guardian’s Aadhaar","Address proof"],scholarship:["Aadhaar","Income certificate","Previous marksheet","Admission proof","Bank account"],pension:["Aadhaar","Savings account","Mobile number"],insurance:["Aadhaar","Bank account","Signed auto-debit form"]};
const BENEFIT={kisan:"₹6,000 a year",pmfby:"Crop loss insurance",kcc:"Farm credit from banks",pmuy:"LPG connection",pmmvy:"Maternity cash benefit",ssy:"Savings for a girl child",vay:"Health cover up to ₹5 lakh a year",obc:"Study fees and allowance",sc:"Study fees and allowance",csss:"₹12,000 a year at graduation level",apy:"₹1,000–5,000 monthly after 60",pmsby:"Up to ₹2 lakh cover, ₹20 a year",pmjjby:"₹2 lakh life cover, ₹436 a year"};
const NOTE={csss:"Also needs: above 80th percentile in class 12 and no other scholarship.",apy:"Income tax payers cannot newly join."};
const EMPTY={age:"",cat:"",income:"",student:false,farmer:false,woman:false,pregnant:false,daughter:false,disabled:false,worker:false,vendor:false,artisan:false,business:false,nohouse:false};

function Card({s,saved,toggle}){
  const [tone,label]=s.no.length?["bg-slate-100 text-slate-600","Not eligible"]:s.check.length?["bg-amber-50 text-amber-800","Needs details"]:["bg-green-50 text-green-800","Likely eligible"];
  const why=s.no.length?s.no.join(", "):s.check.length?"Confirm "+s.check.join(", "):"Matches the main rules";
  return <article className={panel}>
    <div className="flex items-center justify-between text-xs">
      <span className={"rounded-full px-2.5 py-1 font-semibold "+tone}>{label}</span>
      <button onClick={()=>toggle(s.id)} aria-pressed={saved} className="font-semibold text-indigo-700">{saved?"★ Saved":"☆ Save"}</button></div>
    <h3 className="mt-3 font-semibold">{s.name}</h3>
    <p className="text-sm font-medium text-indigo-700">{s.benefit||BENEFIT[s.id]}</p>
    <p className="mt-1 text-sm text-slate-500">{why}</p>
    {!s.no.length&&NOTE[s.id]&&<p className="mt-1 text-xs text-amber-700">{NOTE[s.id]}</p>}
    <details className="mt-3 border-t border-slate-100 pt-3 text-sm">
      <summary className="cursor-pointer font-medium">Details and documents</summary>
      <p className="mt-2 text-slate-600">{s.text}</p>
      <p className="mt-2 font-medium">Usually needed</p>
      {(DOCS[s.type]||["Aadhaar","Bank account","Mobile number"]).map(d=><label key={d} className="flex gap-2 text-slate-600"><input type="checkbox"/>{d}</label>)}
      <a href={s.url} target="_blank" rel="noopener" className="mt-2 inline-block font-semibold text-indigo-700">Open source page ↗</a>
    </details>
  </article>;
}

function Login({done,theme}){
  const [u,setU]=useState(""),[p,setP]=useState(""),[err,setErr]=useState("");
  async function submit(e){
    e.preventDefault();
    const n=u.trim();
    if(!n||p.length<6)return setErr("Enter a username and 6+ character password.");
    const d=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(n+":"+p));
    const h=Array.from(new Uint8Array(d)).join("-"), old=read("acct:"+n);
    if(old&&old!==h)return setErr("Wrong password.");
    write("acct:"+n,h); done(n);
  }
  return <div className="grid min-h-screen md:grid-cols-2">
    <section className="flex flex-col justify-center bg-gradient-to-br from-indigo-950 to-indigo-700 p-8 text-white md:p-14">
      <h1 className="text-4xl font-bold">Yojana Finder</h1>
      <p className="mt-3 text-lg text-indigo-100">Find scholarships, pension and insurance schemes that may fit you, in Hindi or English.</p>
      <ul className="mt-6 space-y-2 text-indigo-100"><li>✓ See why you qualify or don’t</li><li>✓ Get a document checklist</li><li>✓ Save schemes for later</li></ul>
    </section>
    <div className="grid place-items-center gap-4 p-6">{theme}
    <form onSubmit={submit} className={panel+" w-full max-w-sm space-y-3"}>
      <h2 className="text-2xl font-bold">Sign in or create account</h2>
      <input className={field} placeholder="Username" aria-label="Username" value={u} onChange={e=>setU(e.target.value)}/>
      <input className={field} type="password" placeholder="Password" aria-label="Password" value={p} onChange={e=>setP(e.target.value)}/>
      <p role="alert" className="text-sm text-rose-600">{err}</p>
      <button className={primary+" w-full"}>Sign in / Create account</button>
      <p className="text-xs text-slate-500">Demo account stored only in this browser. Don’t reuse a real password.</p>
    </form></div></div>;
}

export default function App(){
  const [user,setUser]=useState(()=>read("session")),[saved,setSaved]=useState(()=>read("saved:"+read("session"))||[]);
  const [dark,setDark]=useState(()=>read("dark")??matchMedia("(prefers-color-scheme: dark)").matches);
  const [f,setF]=useState(EMPTY),[text,setText]=useState(""),[tab,setTab]=useState("all");
  const set=(k,v)=>setF({...f,[k]:v});
  const num=v=>v===""?null:Number(v);
  const r=evaluate({...f,age:num(f.age),income:num(f.income),cat:f.cat||null});
  const started=Object.values(f).some(Boolean);
  const all=started?r.matches:[];
  const lists={all:["Relevant",all],ok:["Likely eligible",all.filter(s=>!s.check.length)],more:["Needs details",all.filter(s=>s.check.length)],saved:["Saved",SCHEMES.filter(s=>saved.includes(s.id)).map(s=>r.matches.find(m=>m.id===s.id)||{...s,no:[],check:["your details"]})]};
  const [type,setType]=useState("");
  const shown=lists[tab][1].filter(s=>!type||s.type===type);
  const fill=e=>{e.preventDefault();const p=profile(text);setF({...p,age:p.age??"",income:p.income??"",cat:p.cat??""});setTab("all")};
  const toggle=id=>{const next=saved.includes(id)?saved.filter(x=>x!==id):[...saved,id];setSaved(next);if(user)write("saved:"+user,next)};
  const signIn=n=>{write("session",n);setUser(n);setSaved(read("saved:"+n)||[])};
  const signOut=()=>{write("session",null);setUser(null)};
  const theme=<button onClick={()=>{write("dark",!dark);setDark(!dark)}} className="rounded-lg border border-slate-300 px-3 py-2 text-sm">{dark?"☀️ Light":"🌙 Dark"}</button>;
  const wrap=(dark?"dark ":"")+"min-h-screen bg-slate-50 text-slate-900";
  if(!user)return <div className={wrap}><Login done={signIn} theme={theme}/></div>;
  return <div className={wrap}>
    <nav className="sticky top-0 z-10 border-b border-slate-200 bg-white"><div className="mx-auto flex max-w-5xl items-center justify-between gap-3 p-4">
      <a href="#top" className="text-lg font-bold text-indigo-800">🪔 Yojana Finder</a>
      <div className="hidden gap-6 text-sm font-medium md:flex"><a href="#finder">Finder</a><a href="#how">How it works</a><a href="#faq">FAQ</a></div>
      <div className="flex items-center gap-3 text-sm">{theme}<span className="hidden sm:inline">Hi, {user}</span><button className={primary} onClick={signOut}>Sign out</button></div>
    </div></nav>
    <header id="top" className="bg-gradient-to-br from-indigo-950 to-indigo-700 text-white"><div className="mx-auto max-w-5xl px-4 py-14">
      <p className="text-sm font-semibold text-amber-300">हिन्दी और English में खोजें</p>
      <h1 className="mt-2 max-w-2xl text-3xl font-bold tracking-tight sm:text-5xl">Don’t miss a scheme you may qualify for</h1>
      <p className="mt-3 max-w-xl text-indigo-100">Write one sentence or fill in the form. See what may fit, why, and which papers to keep ready.</p>
      <form onSubmit={fill} className="mt-6 flex max-w-2xl flex-col gap-2 sm:flex-row">
        <input className={field+" !mt-0 !text-slate-900 !bg-white"} aria-label="Describe yourself" value={text} onChange={e=>setText(e.target.value)} placeholder="I am a 19 year old OBC student, income 2 lakh"/>
        <button className={primary+" whitespace-nowrap"}>Fill my details</button></form>
      <div className="mt-8 flex flex-wrap gap-8">{[[String(SCHEMES.length),"central schemes"],["10","types of support"],["2","languages"]].map(([n,l])=><div key={l}><b className="block text-3xl">{n}</b><span className="text-sm text-indigo-200">{l}</span></div>)}</div>
    </div></header>
    <main id="finder" className="mx-auto grid scroll-mt-20 max-w-5xl items-start gap-6 px-4 py-8 md:grid-cols-[260px_1fr]">
      <aside className={panel+" space-y-4 text-sm font-medium"}>
        <div className="flex justify-between"><h2 className="font-semibold">Your details</h2><button className="text-indigo-700" onClick={()=>{setF(EMPTY);setText("")}}>Reset</button></div>
        <label className="block">Age<input type="number" min="0" className={field} value={f.age} onChange={e=>set("age",e.target.value)}/></label>
        <label className="block">Family income (₹ lakh a year)<input type="number" min="0" step="0.1" className={field} value={f.income} onChange={e=>set("income",e.target.value)}/></label>
        <label className="block">Category<select className={field} value={f.cat} onChange={e=>set("cat",e.target.value)}><option value="">Select</option><option value="general">General</option><option value="obc">OBC</option><option value="sc">SC</option><option value="st">ST</option></select></label>
        {[["student","I am a student"],["farmer","I am a farmer"],["woman","I am a woman"],["pregnant","Pregnant or new mother"],["daughter","I have a daughter under 10"],["disabled","I have a disability"],["worker","Unorganised worker"],["vendor","Street vendor"],["artisan","Artisan or craftsperson"],["business","I run or plan a business"],["nohouse","No pucca house"]].map(([k,l])=><label key={k} className="flex gap-2"><input type="checkbox" checked={f[k]} onChange={e=>set(k,e.target.checked)}/>{l}</label>)}
      </aside>
      <section>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          {Object.entries(lists).map(([k,[l,list]])=><button key={k} onClick={()=>setTab(k)} className={"rounded-lg px-3 py-1.5 text-sm font-medium "+(tab===k?"bg-indigo-700 text-white":"border border-slate-200 bg-white")}>{l} · {list.length}</button>)}
          <select aria-label="Scheme type" className="ml-auto rounded-lg border border-slate-200 bg-white p-1.5 text-sm" value={type} onChange={e=>setType(e.target.value)}><option value="">All types</option><option value="scholarship">Scholarship</option><option value="pension">Pension</option><option value="insurance">Insurance</option><option value="farming">Farming</option><option value="household">Household</option><option value="health">Health</option><option value="savings">Savings</option><option value="loan">Loan</option><option value="work">Work</option><option value="housing">Housing</option></select></div>
        <div aria-live="polite" className="grid items-start gap-4 lg:grid-cols-2">{shown.map(s=><Card key={s.id} s={s} saved={saved.includes(s.id)} toggle={toggle}/>)}</div>
        {!shown.length&&<p className={panel+" text-center text-slate-500"}>{started||tab==="saved"?"Nothing in this view yet.":"Enter your details to see the schemes that fit you."}</p>}
      </section>
    </main>
    <div className="mx-auto max-w-5xl space-y-12 px-4 py-10">
      <section className="grid gap-4 md:grid-cols-3">{[["🎓","Scholarships","Help with study costs for SC, OBC and merit students after class 10 or 12."],["🌅","Pension","Atal Pension Yojana builds a monthly pension that starts at age 60."],["🛡️","Insurance","Low yearly premium cover for accidents and for loss of life."],["🌾","Farmers","Income support, crop insurance and farm credit."],["👩","Women and families","Cooking gas, maternity benefit and savings for a daughter."],["❤️","Senior health","Health cover for everyone aged 70 and above."]].map(([i,t,d])=><div key={t} className={panel}><span className="text-3xl">{i}</span><h3 className="mt-2 font-semibold">{t}</h3><p className="mt-1 text-sm text-slate-600">{d}</p></div>)}</section>
      <section id="how" className="scroll-mt-20"><h2 className="text-2xl font-bold">How it works</h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">{[["1. Tell us about you","Age, family income, category and whether you study."],["2. Compare results","Each card says why it matches or what is missing."],["3. Verify and apply","Collect documents and confirm the rules on the source page."]].map(([t,d])=><li key={t} className={panel}><b>{t}</b><p className="mt-1 text-sm text-slate-600">{d}</p></li>)}</ol></section>
      <section id="faq" className="scroll-mt-20 space-y-3"><h2 className="text-2xl font-bold">Common questions</h2>
        {[["Is this a government website?","No. It is a student project. Always apply through official channels."],["Where is my data kept?","Your account and saved schemes stay in this browser only."],["Does “Likely eligible” guarantee approval?","No. It checks only the main rules, and states may add their own."],["Why do I see only some schemes?","We hide schemes meant for other groups or outside your age or income. Add more details to refine the list."],["What if my scheme is not listed?","Search the government’s myScheme portal at myscheme.gov.in. This project covers only a selection."],["Which documents do I need?","Open “Details and documents” on a card for the usual list."]].map(([q,a])=><details key={q} className={panel}><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-sm text-slate-600">{a}</p></details>)}</section>
    </div>
    <footer className="bg-indigo-950 text-sm text-indigo-200"><div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-3">
      <div><b className="text-lg text-white">🪔 Yojana Finder</b><p className="mt-2">A simpler way to check scheme eligibility in Hindi or English.</p></div>
      <div><b className="text-white">Official portals</b>{[["myScheme","https://www.myscheme.gov.in"],["National Scholarship Portal","https://scholarships.gov.in"],["Jan Suraksha","https://jansuraksha.gov.in"]].map(([t,u])=><a key={t} href={u} target="_blank" rel="noopener" className="mt-2 block hover:text-white">{t} ↗</a>)}</div>
      <div><b className="text-white">Project</b><a href="https://github.com/arpitaTech55/yojana-finder" target="_blank" rel="noopener" className="mt-2 block hover:text-white">Source code on GitHub ↗</a><p className="mt-2">Built by Arpita with React and Tailwind CSS.</p></div>
    </div><p className="border-t border-white/10 p-4 text-center text-xs">Student project, not a government website. Scheme details checked December 2026.</p></footer>
  </div>;
}
