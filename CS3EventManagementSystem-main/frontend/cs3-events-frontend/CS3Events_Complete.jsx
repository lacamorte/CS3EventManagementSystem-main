import { useState, useMemo } from "react";
import { LayoutDashboard, CalendarDays, User, Layers, Plus, Eye, EyeOff, Check, X, Search, Clock, MapPin, TrendingUp } from "lucide-react";

/* ─────────────────────────────── DESIGN TOKENS ─────────────── */
const C = { amber:"#F5A500", amberHover:"#FFBA0A", teal:"#0AADBC", tealDark:"#077A86", navy:"#1B3A8B", black:"#0A0A0A", white:"#FFFFFF" };

const STYLES = `
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Barlow+Condensed:wght@400;600;700;800;900&family=Barlow:wght@400;500;600;700&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
.fa{font-family:'Anton','Arial Black',sans-serif;}
.fb{font-family:'Barlow',Arial,sans-serif;}
.fc{font-family:'Barlow Condensed','Arial Narrow',sans-serif;}
.nav-btn{display:flex;align-items:center;gap:6px;padding:8px 16px;border:3px solid #0A0A0A;border-radius:10px;background:#FFF;cursor:pointer;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:14px;text-transform:uppercase;letter-spacing:.06em;transition:all .13s ease;white-space:nowrap;}
.nav-btn:hover{background:#FFBA0A;transform:translateY(-1px);box-shadow:3px 3px 0 #0A0A0A;}
.nav-btn.active{background:#F5A500;box-shadow:3px 3px 0 #0A0A0A;}
.fi{width:100%;padding:12px 14px;background:#FFF;border:3px solid #0A0A0A;border-radius:2px;font-family:'Barlow Condensed',sans-serif;font-weight:600;font-size:16px;outline:none;transition:all .13s ease;color:#0A0A0A;}
.fi::placeholder{color:#aaa;font-weight:500;}
.fi:focus{border-color:#0AADBC;box-shadow:3px 3px 0 #0A0A0A;}
.bm{width:100%;padding:14px;background:#FFF;border:3px solid #0A0A0A;border-radius:2px;font-family:'Barlow Condensed',sans-serif;font-weight:900;font-size:18px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;box-shadow:4px 4px 0 #0A0A0A;transition:all .13s ease;}
.bm:hover:not(:disabled){background:#0AADBC;color:#FFF;transform:translate(-2px,-2px);box-shadow:6px 6px 0 #0A0A0A;}
.bm:active:not(:disabled){transform:translate(1px,1px);box-shadow:2px 2px 0 #0A0A0A;}
.bm:disabled{opacity:.55;cursor:not-allowed;}
.ecard{border:3px solid #0A0A0A;box-shadow:5px 5px 0 #F5A500;background:#FFF;display:flex;flex-direction:column;transition:transform .13s ease,box-shadow .13s ease;cursor:pointer;}
.ecard:hover{transform:translate(-2px,-2px);box-shadow:8px 8px 0 #F5A500;}
.ftab{padding:7px 18px;border:3px solid #0A0A0A;background:#FFF;font-family:'Barlow Condensed',sans-serif;font-weight:800;font-size:13px;letter-spacing:.08em;text-transform:uppercase;cursor:pointer;transition:all .13s ease;}
.ftab.active{background:#F5A500;box-shadow:3px 3px 0 #0A0A0A;}
@media(max-width:640px){.split-grid{grid-template-columns:1fr!important;}.brand-panel{display:none!important;}.stat-grid{grid-template-columns:1fr!important;}.dash-bottom{grid-template-columns:1fr!important;}}
`;

/* ─────────────────────────────── DATA ──────────────────────── */
const EVENTS_DATA = [
  { id:1, status:"upcoming",  title:"CS180: STUDENT RESEARCH COLLOQUIUM",  date:"March 9, 2026",    time:"1:00 PM – 5:00 PM", venue:"ICT AVR",    desc:"This Research Colloquium provided the opportunity for the 4th year CS students to present their thesis, share ideas, and explore new directions in computer science.", img:"https://picsum.photos/seed/cs3a/400/220" },
  { id:2, status:"ongoing",   title:"FREE CUPCAKES: CS ACADEMIC AWARDS",   date:"March 14, 2026",   time:"1:00 PM – 5:00 PM", venue:"DRER Hall",  desc:"Annual academic awards recognizing excellence in CS courses, research contributions, and leadership within the Computer Science Student Society.", img:"https://picsum.photos/seed/cs3b/400/220" },
  { id:3, status:"completed", title:"BACK TO BASICS WORKSHOP",             date:"January 23, 2026", time:"1:00 PM – 5:00 PM", venue:"ICT AVR",    desc:"Hands-on workshop helping students revisit core programming fundamentals, data structures, and algorithmic thinking through collaborative exercises.", img:"https://picsum.photos/seed/cs3c/400/220" },
  { id:4, status:"upcoming",  title:"HACKATHON SPRINT 2026",               date:"April 5, 2026",    time:"8:00 AM – 6:00 PM", venue:"CCS Building",desc:"10-hour hackathon where teams compete to build innovative software solutions for real-world problems. Open to all CS students.", img:"https://picsum.photos/seed/cs3d/400/220" },
  { id:5, status:"ongoing",   title:"UI/UX DESIGN BOOTCAMP",               date:"March 14, 2026",   time:"9:00 AM – 3:00 PM", venue:"Lab 3",      desc:"Hands-on bootcamp covering Figma, design systems, and user-centered design principles. Bring your laptop!", img:"https://picsum.photos/seed/cs3e/400/220" },
  { id:6, status:"completed", title:"OPEN SOURCE CONTRIBUTION DAY",        date:"February 12, 2026",time:"10:00 AM – 4:00 PM",venue:"ICT AVR",    desc:"Students collaborated on open source projects, learned version control workflows, and contributed to real GitHub repositories.", img:"https://picsum.photos/seed/cs3f/400/220" },
  { id:7, status:"upcoming",  title:"DATA SCIENCE SYMPOSIUM",              date:"April 18, 2026",   time:"1:00 PM – 5:00 PM", venue:"DRER Hall",  desc:"Symposium showcasing student data science projects featuring talks from industry practitioners and faculty researchers.", img:"https://picsum.photos/seed/cs3g/400/220" },
  { id:8, status:"completed", title:"NETWORKING NIGHT 2025",               date:"December 10, 2025",time:"5:00 PM – 8:00 PM", venue:"CCS Lobby",  desc:"Annual networking event connecting CS students with industry professionals, alumni, and potential employers from top tech companies.", img:"https://picsum.photos/seed/cs3h/400/220" },
  { id:9, status:"completed", title:"CYBER SECURITY AWARENESS WEEK",       date:"November 5, 2025", time:"8:00 AM – 5:00 PM", venue:"ICT AVR",    desc:"Week-long series of talks and workshops on cybersecurity fundamentals, ethical hacking, and digital safety for everyday users.", img:"https://picsum.photos/seed/cs3i/400/220" },
];

const STATS = [
  { label:"UPCOMING",  count: EVENTS_DATA.filter(e=>e.status==="upcoming").length,  bg:C.navy },
  { label:"ONGOING",   count: EVENTS_DATA.filter(e=>e.status==="ongoing").length,   bg:C.teal },
  { label:"COMPLETED", count: EVENTS_DATA.filter(e=>e.status==="completed").length, bg:"#4a9ea8" },
];

const RULES = [
  { label:"8+ characters", test:v=>v.length>=8 },
  { label:"Uppercase",     test:v=>/[A-Z]/.test(v) },
  { label:"Number",        test:v=>/\d/.test(v) },
];

/* ─────────────────────────────── SHARED UI ─────────────────── */
function Label({children}) {
  return <label className="fc" style={{display:"block",fontWeight:800,fontSize:12,letterSpacing:"0.12em",textTransform:"uppercase",marginBottom:6,color:C.black}}>{children}</label>;
}

function FieldRow({Icon,text}) {
  return (
    <span style={{display:"flex",alignItems:"center",gap:5,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:600,fontSize:12,color:"#555",textTransform:"uppercase",letterSpacing:"0.04em"}}>
      <Icon size={12} strokeWidth={2.5} style={{flexShrink:0}}/> {text}
    </span>
  );
}

/* ─────────────────────────────── NAVBAR ────────────────────── */
function Navbar({ page, setPage, isAuth }) {
  const items = [["dashboard","Dashboard",LayoutDashboard],["events","Events",Layers],["calendar","Calendar",CalendarDays],["profile","Profile",User]];
  return (
    <header style={{background:C.white,borderBottom:`4px solid ${C.black}`,padding:"10px 24px",display:"flex",alignItems:"center",gap:12,position:"sticky",top:0,zIndex:100}}>
      <div style={{display:"flex",alignItems:"center",gap:8,marginRight:8,cursor:"pointer",flexShrink:0}} onClick={()=>isAuth&&setPage("dashboard")}>
        <div style={{width:44,height:44,background:C.amber,border:`3px solid ${C.black}`,borderRadius:8,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <span className="fa" style={{fontSize:14,color:C.black}}>CS³</span>
        </div>
        <span className="fc" style={{fontWeight:900,fontSize:11,letterSpacing:"0.12em",textTransform:"uppercase",color:"#777"}}>CSSEVENTS</span>
      </div>
      <nav style={{display:"flex",gap:8,overflowX:"auto",flex:1}}>
        {items.map(([key,label,Icon])=>(
          <button key={key} className={`nav-btn${isAuth&&page===key?" active":""}`}
            onClick={()=>isAuth&&setPage(key)}
            style={{opacity:isAuth?1:0.5,cursor:isAuth?"pointer":"default"}}>
            <Icon size={15} strokeWidth={2.5}/> {label}
          </button>
        ))}
      </nav>
      {isAuth&&(
        <button style={{display:"flex",alignItems:"center",gap:6,padding:"8px 16px",border:`3px solid ${C.black}`,background:C.amber,cursor:"pointer",fontFamily:"'Barlow Condensed',sans-serif",fontWeight:900,fontSize:13,textTransform:"uppercase",letterSpacing:"0.08em",boxShadow:`4px 4px 0 ${C.black}`,transition:"all .13s ease",flexShrink:0,lineHeight:1.3}}
          onMouseEnter={e=>{e.currentTarget.style.background=C.teal;e.currentTarget.style.color=C.white;e.currentTarget.style.transform="translate(-2px,-2px)";e.currentTarget.style.boxShadow=`6px 6px 0 ${C.black}`;}}
          onMouseLeave={e=>{e.currentTarget.style.background=C.amber;e.currentTarget.style.color=C.black;e.currentTarget.style.transform="";e.currentTarget.style.boxShadow=`4px 4px 0 ${C.black}`;}}>
          <Plus size={16} strokeWidth={3}/><span>CREATE<br/>EVENT</span>
        </button>
      )}
    </header>
  );
}

/* ─────────────────────────────── FOOTER ────────────────────── */
function Footer() {
  return (
    <footer style={{background:C.amber,borderTop:`4px solid ${C.black}`,padding:"20px 24px"}}>
      <div className="fc" style={{fontWeight:900,fontSize:20,letterSpacing:"0.08em",textTransform:"uppercase",color:C.black,marginBottom:4}}>CS³ EVENTS USTP</div>
      <div className="fb" style={{fontSize:13,color:"rgba(0,0,0,0.65)",marginBottom:12}}>A centralized event management platform for Computer Science Student Society.</div>
      <div style={{borderTop:"2px solid rgba(0,0,0,0.2)",paddingTop:10}}>
        <span className="fb" style={{fontSize:12,color:"rgba(0,0,0,0.5)"}}>All rights reserved.</span>
      </div>
    </footer>
  );
}

/* ─────────────────────────────── BRAND PANEL ───────────────── */
function BrandPanel() {
  return (
    <div className="brand-panel" style={{padding:"24px 16px",display:"flex",flexDirection:"column",justifyContent:"center",gap:12}}>
      <div style={{background:C.teal,border:`6px solid ${C.black}`,padding:"24px 28px",transform:"rotate(-1.5deg)",boxShadow:`10px 10px 0 ${C.black}`,marginBottom:14}}>
        <div className="fa" style={{fontSize:"clamp(60px,9vw,98px)",lineHeight:0.85,color:C.white,letterSpacing:"-2px",textShadow:"4px 4px 0 rgba(0,0,0,0.2)"}}>CS3</div>
        <div className="fa" style={{fontSize:"clamp(60px,9vw,98px)",lineHeight:0.85,color:C.white,letterSpacing:"-3px",textShadow:"4px 4px 0 rgba(0,0,0,0.2)"}}>EVENTS</div>
      </div>
      <div style={{background:C.navy,border:`6px solid ${C.black}`,padding:"14px 20px",transform:"rotate(0.5deg)",boxShadow:`10px 10px 0 ${C.black}`}}>
        <div className="fa" style={{fontSize:"clamp(18px,2.5vw,28px)",color:C.white,lineHeight:1.15}}>COMPUTER SCIENCE<br/>STUDENT SOCIETY</div>
      </div>
    </div>
  );
}

/* ─────────────────────────────── LOGIN PAGE ────────────────── */
function LoginPage({ onSignup, onLogin }) {
  const [email,setEmail]=useState(""); const [pass,setPass]=useState(""); const [show,setShow]=useState(false);
  const [loading,setLoading]=useState(false); const [err,setErr]=useState("");
  const submit = async e => {
    e.preventDefault(); setErr(""); setLoading(true);
    await new Promise(r=>setTimeout(r,900));
    setLoading(false);
    if(email&&pass) { onLogin(); } else { setErr("Please enter your email and password."); }
  };
  return (
    <section style={{flex:1,background:C.white,padding:"40px 24px"}}>
      <div className="split-grid" style={{maxWidth:960,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"center"}}>
        <div style={{background:C.amber,border:`5px solid ${C.black}`,padding:"36px 32px",boxShadow:`8px 8px 0 ${C.black}`}}>
          <h1 className="fa" style={{fontSize:46,color:C.black,marginBottom:28,letterSpacing:"0.02em"}}>LOGIN <span style={{color:C.teal,WebkitTextStroke:`1px ${C.black}`}}>PORTAL</span></h1>
          <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:18}}>
            <div><Label>Email Address</Label><input type="email" className="fi" placeholder="you@ustp.edu.ph" value={email} onChange={e=>setEmail(e.target.value)} required/></div>
            <div><Label>Password</Label>
              <div style={{position:"relative"}}>
                <input type={show?"text":"password"} className="fi" placeholder="••••••••" value={pass} onChange={e=>setPass(e.target.value)} required style={{paddingRight:48}}/>
                <button type="button" onClick={()=>setShow(v=>!v)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#666",display:"flex"}}>
                  {show?<EyeOff size={18}/>:<Eye size={18}/>}
                </button>
              </div>
            </div>
            {err&&<div className="fc" style={{fontWeight:700,fontSize:13,color:"#7b0000",background:"#fde8e8",border:"2px solid #c0392b",padding:"8px 12px"}}>{err}</div>}
            <button type="submit" className="bm" disabled={loading} style={{marginTop:4}}>{loading?"AUTHENTICATING…":"ACCESS DASHBOARD"}</button>
          </form>
          <div style={{borderTop:"2px solid rgba(0,0,0,0.22)",margin:"24px 0"}}/>
          <div style={{textAlign:"center",display:"flex",flexDirection:"column",gap:10}}>
            <button className="fc" style={{fontWeight:800,fontSize:13,letterSpacing:"0.1em",textDecoration:"underline",textTransform:"uppercase",background:"none",border:"none",cursor:"pointer",color:C.black}}>VIEW AS GUEST</button>
            <p className="fb" style={{fontSize:14,color:"rgba(0,0,0,0.65)"}}>Don't have an account?{" "}
              <button onClick={onSignup} className="fc" style={{fontWeight:800,fontSize:13,textTransform:"uppercase",letterSpacing:"0.08em",textDecoration:"underline",background:"none",border:"none",cursor:"pointer",color:C.black}}>SIGN UP</button>
            </p>
          </div>
        </div>
        <BrandPanel/>
      </div>
    </section>
  );
}

/* ─────────────────────────────── SIGNUP PAGE ───────────────── */
function SignUpPage({ onLogin }) {
  const [f,setF]=useState({name:"",email:"",password:"",confirm:""});
  const [showP,setShowP]=useState(false); const [showC,setShowC]=useState(false);
  const [loading,setLoading]=useState(false); const [done,setDone]=useState(false);
  const upd = e => setF(p=>({...p,[e.target.name]:e.target.value}));
  const match = f.password&&f.confirm&&f.password===f.confirm;
  const strong = RULES.every(r=>r.test(f.password));
  const submit = async e => {
    e.preventDefault(); if(!match||!strong)return;
    setLoading(true); await new Promise(r=>setTimeout(r,1200)); setLoading(false); setDone(true);
  };
  if(done) return (
    <section style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:24,background:C.white}}>
      <div style={{background:C.amber,border:`5px solid ${C.black}`,padding:"40px 32px",boxShadow:`8px 8px 0 ${C.black}`,maxWidth:400,width:"100%",textAlign:"center"}}>
        <div style={{width:64,height:64,background:C.teal,border:`4px solid ${C.black}`,borderRadius:"50%",display:"flex",alignItems:"center",justifyContent:"center",margin:"0 auto 20px"}}>
          <Check size={30} strokeWidth={3} color={C.white}/>
        </div>
        <h2 className="fa" style={{fontSize:34,color:C.black,marginBottom:10}}>ACCOUNT CREATED!</h2>
        <p className="fb" style={{fontSize:14,color:"rgba(0,0,0,0.65)",marginBottom:24}}>Welcome to CS³ Events. You can now log in and explore upcoming events.</p>
        <button onClick={onLogin} className="bm">GO TO LOGIN</button>
      </div>
    </section>
  );
  return (
    <section style={{flex:1,background:C.white,padding:"40px 24px"}}>
      <div className="split-grid" style={{maxWidth:960,margin:"0 auto",display:"grid",gridTemplateColumns:"1fr 1fr",gap:32,alignItems:"start"}}>
        <div style={{background:C.amber,border:`5px solid ${C.black}`,padding:"36px 32px",boxShadow:`8px 8px 0 ${C.black}`}}>
          <h1 className="fa" style={{fontSize:46,color:C.black,marginBottom:24,letterSpacing:"0.02em"}}>CREATE <span style={{color:C.teal,WebkitTextStroke:`1px ${C.black}`}}>ACCOUNT</span></h1>
          <form onSubmit={submit} style={{display:"flex",flexDirection:"column",gap:14}}>
            <div><Label>Full Name</Label><input type="text" name="name" className="fi" placeholder="Juan Dela Cruz" value={f.name} onChange={upd} required/></div>
            <div><Label>Email Address</Label><input type="email" name="email" className="fi" placeholder="you@ustp.edu.ph" value={f.email} onChange={upd} required/></div>
            <div>
              <Label>Password</Label>
              <div style={{position:"relative"}}>
                <input type={showP?"text":"password"} name="password" className="fi" placeholder="Min. 8 characters" value={f.password} onChange={upd} required style={{paddingRight:48}}/>
                <button type="button" onClick={()=>setShowP(v=>!v)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#666",display:"flex"}}>{showP?<EyeOff size={18}/>:<Eye size={18}/>}</button>
              </div>
              {f.password&&(
                <div style={{marginTop:8,display:"flex",flexDirection:"column",gap:4}}>
                  {RULES.map(rule=>{const ok=rule.test(f.password);return(
                    <div key={rule.label} style={{display:"flex",alignItems:"center",gap:6}}>
                      <div style={{width:16,height:16,borderRadius:"50%",background:ok?C.teal:C.white,border:`2px solid ${ok?C.tealDark:C.black}`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
                        {ok?<Check size={9} strokeWidth={3} color={C.white}/>:<X size={9} strokeWidth={3}/>}
                      </div>
                      <span className="fc" style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:ok?C.tealDark:"rgba(0,0,0,0.5)"}}>{rule.label}</span>
                    </div>);
                  })}
                </div>
              )}
            </div>
            <div>
              <Label>Confirm Password</Label>
              <div style={{position:"relative"}}>
                <input type={showC?"text":"password"} name="confirm" className="fi" placeholder="Re-enter password" value={f.confirm} onChange={upd} required style={{paddingRight:48,borderColor:f.confirm?(match?C.teal:"#c0392b"):C.black}}/>
                <button type="button" onClick={()=>setShowC(v=>!v)} style={{position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",cursor:"pointer",color:"#666",display:"flex"}}>{showC?<EyeOff size={18}/>:<Eye size={18}/>}</button>
              </div>
              {f.confirm&&!match&&<p className="fc" style={{fontSize:11,fontWeight:700,textTransform:"uppercase",letterSpacing:"0.08em",color:"#7b0000",marginTop:4}}>Passwords do not match</p>}
            </div>
            <button type="submit" className="bm" disabled={loading||!match||!strong} style={{marginTop:6}}>{loading?"CREATING ACCOUNT…":"CREATE ACCOUNT"}</button>
          </form>
          <div style={{borderTop:"2px solid rgba(0,0,0,0.22)",margin:"20px 0"}}/>
          <p className="fb" style={{fontSize:14,color:"rgba(0,0,0,0.65)",textAlign:"center"}}>
            Already have an account?{" "}
            <button onClick={onLogin} className="fc" style={{fontWeight:800,fontSize:13,textTransform:"uppercase",letterSpacing:"0.08em",textDecoration:"underline",background:"none",border:"none",cursor:"pointer",color:C.black}}>LOGIN</button>
          </p>
        </div>
        <BrandPanel/>
      </div>
    </section>
  );
}

/* ─────────────────────────────── BAR CHART ─────────────────── */
function BarChart() {
  const bars=[{label:"Upcoming",value:STATS[0].count,color:C.amber},{label:"Ongoing",value:STATS[1].count,color:C.black},{label:"Past",value:STATS[2].count,color:C.amber}];
  const max=Math.max(...bars.map(b=>b.value));
  return(
    <div style={{display:"flex",flexDirection:"column",height:"100%"}}>
      <div style={{flex:1,display:"flex",alignItems:"flex-end",gap:20,padding:"0 8px 0 28px",position:"relative",minHeight:160}}>
        {[0,2,4,6,8].map(tick=>(
          <div key={tick} style={{position:"absolute",left:24,right:8,bottom:`${(tick/(max+2))*100}%`,borderTop:"1px dashed #ccc",display:"flex",alignItems:"center"}}>
            <span className="fc" style={{fontSize:11,fontWeight:700,color:"#888",marginLeft:-24,width:20,textAlign:"right"}}>{tick}</span>
          </div>
        ))}
        {bars.map(bar=>(
          <div key={bar.label} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:6,position:"relative",zIndex:1}}>
            <div style={{width:"100%",maxWidth:56,height:`${(bar.value/(max+2))*160}px`,background:bar.color,border:`2px solid ${C.black}`,transition:"height 0.5s cubic-bezier(0.22,1,0.36,1)"}}/>
          </div>
        ))}
      </div>
      <div style={{display:"flex",gap:20,padding:"8px 8px 0 28px",borderTop:`2px solid ${C.black}`}}>
        {bars.map(b=>(
          <div key={b.label} style={{flex:1,textAlign:"center"}}>
            <span className="fc" style={{fontSize:11,fontWeight:700,color:"#555",textTransform:"uppercase",letterSpacing:"0.06em"}}>{b.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ─────────────────────────────── DASHBOARD ─────────────────── */
function DashboardPage({ onViewEvents }) {
  const ongoing = EVENTS_DATA.filter(e=>e.status==="ongoing");
  return(
    <section style={{flex:1,background:C.white,padding:"36px 32px"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <h1 className="fa" style={{fontSize:60,color:C.black,letterSpacing:"0.02em",lineHeight:1,marginBottom:6}}>DASHBOARD</h1>
        <p className="fb" style={{fontSize:16,color:"#555",marginBottom:32}}>Welcome back, Authorized user!</p>
        {/* Stats */}
        <div className="stat-grid" style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:20,marginBottom:32}}>
          {STATS.map(s=>(
            <div key={s.label} style={{background:s.bg,border:`4px solid ${C.black}`,boxShadow:`6px 6px 0 ${C.black}`,padding:"24px 28px"}}>
              <p className="fc" style={{fontWeight:900,fontSize:14,letterSpacing:"0.1em",color:"#fff",marginBottom:8}}>{s.label}</p>
              <p className="fa" style={{fontSize:56,color:"#fff",lineHeight:1}}>{s.count}</p>
            </div>
          ))}
        </div>
        {/* Bottom panels */}
        <div className="dash-bottom" style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:24}}>
          {/* Analytics */}
          <div style={{border:`4px solid ${C.black}`,boxShadow:`6px 6px 0 ${C.amber}`,padding:24,background:C.white,minHeight:280}}>
            <p className="fc" style={{fontWeight:900,fontSize:18,letterSpacing:"0.08em",textTransform:"uppercase",color:C.black,marginBottom:20,display:"flex",alignItems:"center",gap:8}}>
              <TrendingUp size={18} strokeWidth={2.5}/> EVENT ANALYTICS
            </p>
            <div style={{height:220}}><BarChart/></div>
          </div>
          {/* Ongoing events */}
          <div style={{border:`4px solid ${C.black}`,boxShadow:`6px 6px 0 ${C.amber}`,padding:24,background:C.white,display:"flex",flexDirection:"column"}}>
            <p className="fc" style={{fontWeight:900,fontSize:18,letterSpacing:"0.08em",textTransform:"uppercase",color:C.black,marginBottom:16}}>ONGOING EVENTS</p>
            <div style={{flex:1,display:"flex",flexDirection:"column",gap:12}}>
              {ongoing.map(ev=>(
                <div key={ev.id} style={{display:"flex",gap:12,alignItems:"flex-start",padding:12,border:"2px solid #e0e0e0"}}>
                  <img src={ev.img} alt={ev.title} style={{width:90,height:60,objectFit:"cover",border:`2px solid ${C.black}`,flexShrink:0}}/>
                  <div>
                    <p className="fc" style={{fontWeight:800,fontSize:13,textTransform:"uppercase",color:C.black,lineHeight:1.2,marginBottom:6}}>{ev.title}</p>
                    <div style={{display:"flex",flexWrap:"wrap",gap:"3px 10px"}}>
                      <FieldRow Icon={CalendarDays} text={ev.date}/>
                      <FieldRow Icon={Clock} text={ev.time}/>
                      <FieldRow Icon={MapPin} text={ev.venue}/>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={onViewEvents} className="bm" style={{marginTop:16,fontSize:14,padding:"10px"}}>VIEW ALL EVENTS</button>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────────── EVENT CARD ────────────────── */
const STATUS_STYLES={upcoming:{bg:C.navy,text:C.white,label:"UPCOMING"},ongoing:{bg:C.teal,text:C.white,label:"ONGOING"},completed:{bg:"#5D5D5D",text:C.white,label:"COMPLETED"}};
function EventCard({event}) {
  const s=STATUS_STYLES[event.status];
  return(
    <div className="ecard">
      <div style={{position:"relative"}}>
        <img src={event.img} alt={event.title} style={{width:"100%",height:180,objectFit:"cover",display:"block",borderBottom:`3px solid ${C.black}`}}/>
        <span style={{position:"absolute",top:10,right:10,background:s.bg,color:s.text,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:800,fontSize:10,letterSpacing:"0.1em",textTransform:"uppercase",padding:"3px 8px",border:`2px solid ${C.black}`}}>{s.label}</span>
      </div>
      <div style={{padding:"16px 18px",flex:1,display:"flex",flexDirection:"column",gap:10}}>
        <h3 className="fc" style={{fontWeight:800,fontSize:17,textTransform:"uppercase",color:C.black,lineHeight:1.2}}>{event.title}</h3>
        <div style={{display:"flex",flexDirection:"column",gap:4}}>
          <FieldRow Icon={CalendarDays} text={event.date}/>
          <FieldRow Icon={Clock} text={event.time}/>
          <FieldRow Icon={MapPin} text={event.venue}/>
        </div>
        <p className="fb" style={{fontSize:13,color:"#444",lineHeight:1.55,marginTop:"auto"}}>{event.desc}</p>
      </div>
    </div>
  );
}

/* ─────────────────────────────── EVENTS DIRECTORY ──────────── */
function EventsDirectoryPage() {
  const [filter,setFilter]=useState("all");
  const [search,setSearch]=useState("");
  const filtered=useMemo(()=>{
    let list=EVENTS_DATA;
    if(filter!=="all")list=list.filter(e=>e.status===filter);
    if(search.trim())list=list.filter(e=>e.title.toLowerCase().includes(search.toLowerCase()));
    return list;
  },[filter,search]);
  return(
    <section style={{flex:1,background:C.white,padding:"36px 32px"}}>
      <div style={{maxWidth:1100,margin:"0 auto"}}>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:16,marginBottom:20}}>
          <h1 className="fa" style={{fontSize:52,color:C.black,letterSpacing:"0.02em",lineHeight:1}}>EVENTS DIRECTORY</h1>
          <div style={{position:"relative"}}>
            <Search size={16} strokeWidth={2.5} style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"#999"}}/>
            <input type="text" placeholder="Search Events..." value={search} onChange={e=>setSearch(e.target.value)}
              style={{padding:"10px 14px 10px 36px",border:`3px solid ${C.black}`,fontFamily:"'Barlow Condensed',sans-serif",fontWeight:600,fontSize:14,width:240,outline:"none",boxShadow:`3px 3px 0 ${C.black}`}}/>
          </div>
        </div>
        <div style={{display:"flex",gap:8,marginBottom:6}}>
          {["all","upcoming","ongoing","completed"].map(f=>(
            <button key={f} className={`ftab${filter===f?" active":""}`} onClick={()=>setFilter(f)}>{f.toUpperCase()}</button>
          ))}
        </div>
        <div style={{borderBottom:`3px solid ${C.black}`,marginBottom:28}}/>
        {filtered.length===0
          ?(
            <div style={{textAlign:"center",padding:"60px 20px"}}>
              <p className="fa" style={{fontSize:32,color:"#ccc"}}>NO EVENTS FOUND</p>
              <p className="fb" style={{color:"#aaa",marginTop:8}}>Try a different filter or search term.</p>
            </div>
          ):(
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",gap:24}}>
              {filtered.map(e=><EventCard key={e.id} event={e}/>)}
            </div>
          )
        }
      </div>
    </section>
  );
}

/* ─────────────────────────────── PLACEHOLDER ───────────────── */
function PlaceholderPage({title,emoji}) {
  return(
    <section style={{flex:1,display:"flex",alignItems:"center",justifyContent:"center",padding:40}}>
      <div style={{textAlign:"center"}}>
        <div style={{fontSize:64,marginBottom:16}}>{emoji}</div>
        <h2 className="fa" style={{fontSize:48,color:C.black}}>{title}</h2>
        <p className="fb" style={{color:"#777",marginTop:8}}>This page is coming soon.</p>
      </div>
    </section>
  );
}

/* ─────────────────────────────── ROOT APP ──────────────────── */
export default function App() {
  const [page,setPage]=useState("login");
  const isAuth=!["login","signup"].includes(page);
  return(
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      <style>{STYLES}</style>
      <Navbar page={page} setPage={setPage} isAuth={isAuth}/>
      <div style={{display:"flex",flexDirection:"column",flex:1}}>
        {page==="login"    &&<LoginPage     onSignup={()=>setPage("signup")} onLogin={()=>setPage("dashboard")}/>}
        {page==="signup"   &&<SignUpPage    onLogin={()=>setPage("login")}/>}
        {page==="dashboard"&&<DashboardPage onViewEvents={()=>setPage("events")}/>}
        {page==="events"   &&<EventsDirectoryPage/>}
        {page==="calendar" &&<PlaceholderPage title="CALENDAR" emoji="📅"/>}
        {page==="profile"  &&<PlaceholderPage title="PROFILE"  emoji="👤"/>}
      </div>
      <Footer/>
    </div>
  );
}
