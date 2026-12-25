import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShieldAlert, Sparkles, Zap, BrainCircuit, ScanSearch, ArrowUpRight, RotateCcw } from 'lucide-react';
import './styles.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

function GlassCursor() {
  const cursor = useRef(null);
  const glow = useRef(null);
  const frame = useRef(0);
  const target = useRef({ x: -100, y: -100 });
  const current = useRef({ x: -100, y: -100 });
  const lastRipple = useRef(0);
  const [ripples, setRipples] = useState([]);

  useEffect(() => {
    const move = (e) => {
      target.current = { x: e.clientX, y: e.clientY };
      const now = performance.now();
      if (now - lastRipple.current > 90) {
        lastRipple.current = now;
        const id = `${now}-${Math.random()}`;
        setRipples(r => [...r.slice(-7), { id, x: e.clientX, y: e.clientY }]);
        window.setTimeout(() => setRipples(r => r.filter(x => x.id !== id)), 750);
      }
    };
    const animate = () => {
      current.current.x += (target.current.x - current.current.x) * 0.16;
      current.current.y += (target.current.y - current.current.y) * 0.16;
      const { x, y } = current.current;
      if (cursor.current) cursor.current.style.transform = `translate3d(${x - 12}px,${y - 12}px,0)`;
      if (glow.current) glow.current.style.transform = `translate3d(${x - 180}px,${y - 180}px,0)`;
      frame.current = requestAnimationFrame(animate);
    };
    window.addEventListener('mousemove', move, { passive: true });
    frame.current = requestAnimationFrame(animate);
    return () => { window.removeEventListener('mousemove', move); cancelAnimationFrame(frame.current); };
  }, []);

  return <>
    <div className="cursor-glow" ref={glow}/>
    <div className="cursor-core" ref={cursor}><span/></div>
    <div className="ripple-layer">{ripples.map(r => <span key={r.id} className="ripple" style={{left:r.x,top:r.y}}/>)}</div>
  </>;
}

function GlassCard({ children, className = '', interactive = true }) {
  const ref = useRef(null);
  const onMove = (e) => {
    if (!interactive || window.matchMedia('(pointer: coarse)').matches) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.setProperty('--mx', `${x * 18}deg`);
    ref.current.style.setProperty('--my', `${y * -18}deg`);
    ref.current.style.setProperty('--gx', `${(x + .5) * 100}%`);
    ref.current.style.setProperty('--gy', `${(y + .5) * 100}%`);
  };
  const reset = () => { if (ref.current) { ref.current.style.setProperty('--mx','0deg'); ref.current.style.setProperty('--my','0deg'); ref.current.style.setProperty('--gx','50%'); ref.current.style.setProperty('--gy','50%'); } };
  return <div ref={ref} onMouseMove={onMove} onMouseLeave={reset} className={`glass-card ${className}`}>
    <div className="card-specular"/>{children}
  </div>;
}

function Hero() {
  return <section className="hero">
    <div className="hero-orbit orbit-a"/><div className="hero-orbit orbit-b"/>
    <div className="hero-orb"><div className="orb-inner"/></div>
    <div className="hero-copy">
      <div className="eyebrow"><span className="status-dot"/> AI • TF-IDF • SVM</div>
      <h1>AI SPAM<br/><em>DETECTOR</em></h1>
      <p>Detect suspicious emails with intelligent machine learning.</p>
      <div className="hero-meta"><span><Sparkles size={14}/> Private analysis</span><span><Zap size={14}/> Instant prediction</span></div>
    </div>
    <div className="scroll-cue"><span/> Scroll to analyze</div>
  </section>;
}

function ProcessingAnimation() {
  return <motion.div className="processing" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}>
    <div className="loader-orbit"><span/><i/><b/></div>
    <div><strong>Analyzing email...</strong><small>Vectorizing content · running SVM</small></div>
  </motion.div>;
}

function ResultCard({ result }) {
  const spam = result === 'spam';
  return <motion.div className={`result ${spam ? 'spam' : 'safe'}`} initial={{opacity:0,scale:.94,y:18,filter:'blur(14px)'}} animate={{opacity:1,scale:1,y:0,filter:'blur(0px)'}} transition={{duration:.55,ease:[.16,1,.3,1]}}>
    <div className="result-icon">{spam ? <ShieldAlert/> : <CheckCircle2/>}</div>
    <div className="result-copy"><span className="result-kicker">Classification complete</span><h3>{spam ? 'SPAM DETECTED' : 'SAFE EMAIL'}</h3><p>{spam ? 'This email has been classified as suspicious.' : 'This email appears to be legitimate.'}</p></div>
    <div className="result-pill">{spam ? 'FLAGGED' : 'VERIFIED'}</div>
  </motion.div>;
}

function EmailAnalyzer() {
  const [email,setEmail] = useState('');
  const [result,setResult] = useState(null);
  const [loading,setLoading] = useState(false);
  const [error,setError] = useState('');
  const analyze = async () => {
    if (!email.trim()) { setError('Paste an email message first.'); return; }
    setLoading(true); setResult(null); setError('');
    try {
      const res = await fetch(`${API_URL}/predict`, {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Prediction failed.');
      setResult(data.prediction);
    } catch (e) { setError(`${e.message} Make sure the Python API is running on port 5000.`); }
    finally { setLoading(false); }
  };
  const clear = () => { setEmail(''); setResult(null); setError(''); };
  return <section className="analyzer-wrap" id="analyzer">
    <div className="section-label"><span>01</span><p>EMAIL ANALYZER</p><i/></div>
    <GlassCard className="analyzer-card" interactive={false}>
      <div className="analyzer-top"><div><span className="mini-label">Secure input</span><h2>Paste your email</h2></div><div className="shield-mark"><ScanSearch size={20}/><span>LOCAL API</span></div></div>
      <div className="textarea-shell"><textarea value={email} onChange={e=>{setEmail(e.target.value);setError('')}} placeholder="Paste the email content here..." spellCheck="false"/><div className="textarea-footer"><span>{email.length.toLocaleString()} characters</span><span>TF-IDF ready</span></div></div>
      <AnimatePresence mode="wait">{loading ? <ProcessingAnimation/> : <div className="actions"><motion.button whileTap={{scale:.98}} whileHover={{y:-2}} className="primary-btn" onClick={analyze}><span>Analyze Email</span><ArrowUpRight size={17}/></motion.button><button className="clear-btn" onClick={clear}><RotateCcw size={15}/> Clear</button></div>}</AnimatePresence>
      {error && <motion.div className="error-msg" initial={{opacity:0,y:4}} animate={{opacity:1,y:0}}>{error}</motion.div>}
      <AnimatePresence>{result && !loading && <ResultCard result={result}/>}</AnimatePresence>
    </GlassCard>
  </section>;
}

function StatsSection() {
  const stats = [
    {icon:<ScanSearch/>, title:'TF-IDF', text:'Text Feature Extraction'},
    {icon:<BrainCircuit/>, title:'SVM', text:'Machine Learning Classification'},
    {icon:<Zap/>, title:'Real-Time', text:'Instant Email Analysis'}
  ];
  return <section className="tech-wrap"><div className="section-label"><span>02</span><p>UNDER THE GLASS</p><i/></div><div className="stats-grid">{stats.map((s,i)=><GlassCard key={s.title} className="stat-card"><div className="stat-icon">{s.icon}</div><div><h3>{s.title}</h3><p>{s.text}</p></div><span className="stat-index">0{i+1}</span></GlassCard>)}</div></section>;
}

function App() {
  return <><GlassCursor/><main><nav className="nav"><div className="brand"><span className="brand-dot"/> SENTINEL<span>/AI</span></div><a href="#analyzer">Analyze <ArrowUpRight size={15}/></a></nav><Hero/><EmailAnalyzer/><StatsSection/><footer><span>AI SPAM DETECTOR</span><span>TF-IDF × LINEAR SVM</span><span>BUILT FOR THE INBOX</span></footer></main></>;
}

createRoot(document.getElementById('root')).render(<App/>);
