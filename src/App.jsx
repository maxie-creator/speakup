import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight, BookOpen, Check, ChevronRight, CircleHelp, Clock3, Flame,
  GraduationCap, Headphones, LockKeyhole, LogOut, Menu, Mic2, Plus,
  Search, Sparkles, Star, Target, Trash2, X, Zap
} from 'lucide-react';
import { isConfigured, supabase } from './supabase';
import FeatureHub from './FeatureHub';

const demoLessons = [
  { id:'d1', title:'Speak with confidence', level:'B1', category:'Speaking', duration:8, description:'Learn simple ways to sound more natural when sharing your opinion.', content:'Start with a clear opinion. Add one reason, then support it with a small example. Try useful openers like “From my perspective…”, “One reason is that…”, and “A good example would be…”. Keep your sentences clear rather than trying to use complicated words.', published:true },
  { id:'d2', title:'Everyday expressions', level:'A2', category:'Vocabulary', duration:6, description:'Useful expressions for real conversations, not just textbooks.', content:'“That makes sense” means you understand. “I’m not sure about that” is a polite way to disagree. “It depends” helps when the answer changes by situation. Learn expressions in full sentences and practise saying them aloud.', published:true },
  { id:'d3', title:'Tell a better story', level:'B1', category:'Speaking', duration:10, description:'Make your stories easier to follow with a simple structure.', content:'Use a beginning, a key moment, and an ending. Set the scene with when and where. Explain what happened. Finish with how you felt or what you learned. Linking phrases: “At first…”, “A little later…”, “In the end…”.', published:true },
  { id:'d4', title:'Small grammar, big impact', level:'B2', category:'Grammar', duration:7, description:'Fix common mistakes that can make your message unclear.', content:'Pay attention to subject–verb agreement, articles, and verb tense consistency. Read your sentence once for meaning and once for grammar. A useful habit is to check every sentence for a clear subject and verb.', published:true }
];

const categories = ['All', 'Speaking', 'Vocabulary', 'Grammar'];
const initials = (name='Learner') => name.trim().slice(0,1).toUpperCase();

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [lessons, setLessons] = useState(demoLessons);
  const [progress, setProgress] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [adminOpen, setAdminOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({title:'', level:'B1', category:'Speaking', duration:8, description:'', content:'', published:true});
  const [mobileMenu, setMobileMenu] = useState(false);

useEffect(() => {
  if (!session?.user) {
    setProfile(null);
    setProgress([]);
    return;
  }

  let alive = true;

  (async () => {
    const [profileResult, progressResult] = await Promise.all([
      supabase.from('profiles')
        .select('*')
        .eq('id', session.user.id)
        .maybeSingle(),

      supabase.from('user_progress')
        .select('lesson_id, completed_at')
        .eq('user_id', session.user.id)
    ]);

    console.log('Profile result:', profileResult);
    console.log('Progress result:', progressResult);

    if (!alive) return;

    setProfile(profileResult.data);
    setProgress(progressResult.data || []);
  })();

  return () => {
    alive = false;
  };
}, [session]);

  const isAdmin = ['admin','teacher'].includes(String(profile?.role || '').toLowerCase());
  const completed = progress.length;
  const filtered = useMemo(() => lessons.filter(l =>
    (category === 'All' || l.category === category) &&
    (l.title + ' ' + l.description).toLowerCase().includes(search.toLowerCase()) &&
    (l.published || isAdmin)
  ), [lessons, category, search, isAdmin]);

  async function loadLessons() {
    if (!isConfigured) return;
    const {data, error} = await supabase.from('lessons').select('*').order('created_at', {ascending:false});
    if (!error && data) setLessons(data);
  }
  useEffect(() => { if (isConfigured) loadLessons(); }, []);

  async function handleAuth(e) {
    e.preventDefault(); setBusy(true); setMessage('');
    if (!isConfigured) { setMessage('Connect Supabase first to enable accounts. Demo browsing still works.'); setBusy(false); return; }
    try {
      if (authMode === 'signup') {
        const {error} = await supabase.auth.signUp({email, password, options:{data:{display_name:displayName}}});
        if (error) throw error;
        setMessage('Account created. Check your email if confirmation is enabled, then sign in.');
        setAuthMode('login');
      } else {
        const {error} = await supabase.auth.signInWithPassword({email, password});
        if (error) throw error;
        setAuthOpen(false); setEmail(''); setPassword('');
      }
    } catch (err) { setMessage(err.message); }
    setBusy(false);
  }

  async function signOut() { await supabase?.auth.signOut(); setAdminOpen(false); }

  async function markComplete(lesson) {
    if (!session) { setAuthOpen(true); setAuthMode('signup'); setMessage('Create an account to save your learning progress.'); return; }
    const exists = progress.some(p => p.lesson_id === lesson.id);
    if (exists) return;
    const {data, error} = await supabase.from('user_progress').insert({user_id:session.user.id, lesson_id:lesson.id}).select().single();
    if (!error) setProgress(p => [...p, data]);
    else setMessage(error.message);
  }

  function startNewLesson() { setEditing(null); setForm({title:'',level:'B1',category:'Speaking',duration:8,description:'',content:'',published:true}); setAdminOpen(true); }
  function startEdit(lesson) { setEditing(lesson.id); setForm({...lesson}); setAdminOpen(true); }
  async function saveLesson(e) {
    e.preventDefault();
    if (!isAdmin) return;
    const payload = {...form, duration:Number(form.duration)};
    const result = editing
      ? await supabase.from('lessons').update(payload).eq('id', editing)
      : await supabase.from('lessons').insert(payload);
    if (result.error) { setMessage(result.error.message); return; }
    await loadLessons(); setAdminOpen(false); setSelected(null);
  }
  async function deleteLesson(id) {
    if (!isAdmin || !confirm('Delete this lesson?')) return;
    const {error} = await supabase.from('lessons').delete().eq('id', id);
    if (error) setMessage(error.message); else { await loadLessons(); setSelected(null); }
  }

  const isDone = id => progress.some(p => p.lesson_id === id);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" onClick={() => setSelected(null)}><span className="brand-mark">s.</span><span>speak<span className="brand-light">up</span></span></a>
        <nav className={mobileMenu ? 'nav-links open' : 'nav-links'}>
          <a href="#learn" onClick={() => {setSelected(null);setMobileMenu(false)}}>Explore</a>
          <a href="#features" onClick={() => setMobileMenu(false)}>Features</a>\n          <a href="#how" onClick={() => setMobileMenu(false)}>How it works</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>About</a>
        </nav>
        <div className="top-actions">
          {session ? <div className="user-menu">
            {isAdmin && <button className="admin-link" onClick={() => setAdminOpen(true)}>Admin</button>}
            <span className="avatar">{initials(profile?.display_name || session.user.email)}</span>
            <button className="icon-btn" title="Sign out" onClick={signOut}><LogOut size={17}/></button>
          </div> : <button className="btn btn-dark btn-small" onClick={() => {setAuthMode('signup');setAuthOpen(true)}}>Get started <ArrowUpRight size={15}/></button>}
          <button className="mobile-toggle" onClick={() => setMobileMenu(v=>!v)}><Menu/></button>
        </div>
      </header>

      <main>
        {!selected ? <>
          <section className="hero">
            <div className="hero-copy">
              <div className="eyebrow"><span className="pulse-dot"></span> YOUR VOICE, YOUR PACE</div>
              <h1>English feels<br/><em>better</em> when you<br/>speak it.</h1>
              <p className="hero-text">Build real confidence with short, practical lessons made for everyday conversations.</p>
              <div className="hero-actions">
                <button className="btn btn-lime" onClick={() => document.getElementById('learn')?.scrollIntoView({behavior:'smooth'})}>Explore lessons <ArrowUpRight size={17}/></button>
                <a className="text-link" href="#how"><span className="play-icon">▶</span> How it works</a>
              </div>
              <div className="hero-proof"><div className="mini-avatars"><span>M</span><span>A</span><span>S</span></div><span><strong>Small steps.</strong> Real progress.</span></div>
            </div>
            <div className="hero-art">
              <div className="art-orbit orbit-one"></div><div className="art-orbit orbit-two"></div>
              <div className="art-card card-main"><div className="card-top"><span className="live-pill"><i></i> SPEAKING PRACTICE</span><Sparkles size={18}/></div><div className="sound-bars"><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/><i/></div><div className="quote-mark">“</div><p>Find the words.<br/><b>Find your voice.</b></p><div className="card-bottom"><span>01 / 04</span><span className="progress-line"><i/></span><span>08 min</span></div></div>
              <div className="floating-note note-top"><span className="note-icon"><Mic2 size={17}/></span><span><b>Speak naturally</b><small>One phrase at a time</small></span></div>
              <div className="floating-note note-bottom"><span className="note-icon yellow"><Flame size={17}/></span><span><b>Keep your streak</b><small>Consistency wins</small></span><span className="note-number">03</span></div>
              <div className="art-spark">✳</div>
            </div>
            <div className="hero-footer"><span>MADE FOR REAL-LIFE ENGLISH</span><span>LEARN · PRACTISE · GROW</span></div>
          </section>

          <section className="stats-strip">
            <div><span className="stat-icon"><BookOpen size={18}/></span><b>{lessons.length.toString().padStart(2,'0')}</b><small>Short lessons</small></div>
            <div><span className="stat-icon"><Clock3 size={18}/></span><b>5–10</b><small>Minutes a day</small></div>
            <div><span className="stat-icon"><Target size={18}/></span><b>{completed.toString().padStart(2,'0')}</b><small>Lessons completed</small></div>
            <div><span className="stat-icon"><Zap size={18}/></span><b>Anytime</b><small>Your own pace</small></div>
          </section>

          <section className="learn-section section-wrap" id="learn">
            <div className="section-heading"><div><div className="eyebrow dark-eyebrow">THE LEARNING SPACE</div><h2>Make every word <em>count.</em></h2><p>Choose a lesson, learn something useful, and put it into practice.</p></div><div className="lesson-count"><span>{filtered.length}</span> LESSONS TO EXPLORE</div></div>
            <div className="lesson-tools"><div className="filters">{categories.map(c=><button key={c} className={category===c?'filter active':'filter'} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search lessons"/></label></div>
            <div className="lesson-grid">
              {filtered.map((lesson,i)=><article className="lesson-card" key={lesson.id}>
                <div className="lesson-card-top"><span className={`category-tag tag-${lesson.category.toLowerCase()}`}>{lesson.category}</span><span className="lesson-index">0{i+1}</span></div>
                <div className="lesson-illustration"><div className="illustration-circle">{lesson.category==='Speaking'?<Mic2/>:lesson.category==='Vocabulary'?<BookOpen/>:<GraduationCap/>}</div><span className="illustration-star">✳</span><span className="illustration-line"></span></div>
                <div className="lesson-meta"><span>{lesson.level} LEVEL</span><span><Clock3 size={13}/> {lesson.duration} MIN</span></div>
                <h3>{lesson.title}</h3><p>{lesson.description}</p>
                <div className="lesson-card-bottom">{isDone(lesson.id)?<span className="done-label"><Check size={15}/> Completed</span>:<span className="start-label">Ready when you are</span>}<button className="round-arrow" onClick={()=>setSelected(lesson)} aria-label={`Open ${lesson.title}`}><ArrowUpRight size={18}/></button></div>
                {isAdmin && <div className="admin-card-actions"><button onClick={()=>startEdit(lesson)}>Edit</button><button onClick={()=>deleteLesson(lesson.id)}><Trash2 size={13}/> Delete</button></div>}
              </article>)}
              {filtered.length===0 && <div className="empty-state">No lessons found. Try another search.</div>}
            </div>
          </section>

          <FeatureHub session={session} profile={profile} progress={progress} isAdmin={isAdmin} supabase={supabase} onMessage={setMessage} />\n\n          <section className="how-section" id="how"><div className="section-wrap how-inner"><div><div className="eyebrow">SIMPLE BY DESIGN</div><h2>A little practice.<br/><em>A lot more confidence.</em></h2><p>Learning doesn't have to feel overwhelming. Keep it focused, useful, and yours.</p></div><div className="steps">
            <div className="step"><span>01</span><div><h3>Pick a topic</h3><p>Choose something you want to improve, from speaking to vocabulary.</p></div><ChevronRight/></div>
            <div className="step"><span>02</span><div><h3>Learn in minutes</h3><p>Get clear explanations and phrases you can use straight away.</p></div><ChevronRight/></div>
            <div className="step"><span>03</span><div><h3>Track your growth</h3><p>Sign in to save completed lessons and see your progress.</p></div><ChevronRight/></div>
          </div></div></section>

          <section className="cta-section section-wrap" id="about"><div className="cta-box"><div className="cta-star">✳</div><div className="eyebrow">YOUR NEXT CHAPTER STARTS HERE</div><h2>Ready to find<br/>your <em>voice?</em></h2><p>Start small. Show up. Speak up.</p><button className="btn btn-lime" onClick={()=>{setAuthMode('signup');setAuthOpen(true)}}>Create your free account <ArrowUpRight size={17}/></button></div></section>
        </> : <section className="lesson-detail section-wrap">
          <button className="back-link" onClick={()=>setSelected(null)}>← Back to lessons</button>
          <div className="detail-layout"><div><div className="eyebrow dark-eyebrow">{selected.category} · {selected.level} LEVEL</div><h1>{selected.title}</h1><p className="detail-intro">{selected.description}</p><div className="detail-content">{selected.content}</div><button className="btn btn-dark" onClick={()=>markComplete(selected)}>{isDone(selected.id)?<><Check size={17}/> Completed</>:<>Mark as complete <Check size={17}/></>}</button></div><aside className="detail-aside"><div className="detail-icon"><Headphones size={32}/></div><span>QUICK LEARNING</span><h3>Take your time.</h3><p>Read the lesson, say the examples aloud, and try using one new idea today.</p><div className="aside-time"><Clock3 size={16}/> About {selected.duration} minutes</div></aside></div>
        </section>}
      </main>

      <footer className="footer"><a className="brand footer-brand" href="#"><span className="brand-mark">s.</span><span>speak<span className="brand-light">up</span></span></a><span>Find your voice. One lesson at a time.</span><span>© 2026 SPEAKUP</span></footer>

      {message && <div className="toast" role="status">{message}<button onClick={()=>setMessage('')}><X size={15}/></button></div>}

      {authOpen && <div className="modal-backdrop" onClick={()=>setAuthOpen(false)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAuthOpen(false)}><X/></button><div className="eyebrow dark-eyebrow">WELCOME TO SPEAKUP</div><h2>{authMode==='signup'?'Start speaking up.':'Welcome back.'}</h2><p>{authMode==='signup'?'Create an account to save your progress.':'Sign in to continue learning.'}</p><form onSubmit={handleAuth}>
        {authMode==='signup'&&<input required placeholder="Your name" value={displayName} onChange={e=>setDisplayName(e.target.value)}/>}
        <input required type="email" placeholder="Email address" value={email} onChange={e=>setEmail(e.target.value)}/>
        <input required type="password" minLength="6" placeholder="Password (at least 6 characters)" value={password} onChange={e=>setPassword(e.target.value)}/>
        <button className="btn btn-dark full-btn" disabled={busy}>{busy?'Please wait…':authMode==='signup'?'Create account':'Sign in'} <ArrowUpRight size={16}/></button>
      </form><button className="switch-auth" onClick={()=>{setAuthMode(authMode==='signup'?'login':'signup');setMessage('')}}>{authMode==='signup'?'Already have an account? Sign in':'New to SpeakUp? Create an account'}</button>{!isConfigured&&<div className="setup-hint"><LockKeyhole size={15}/> Accounts activate after Supabase setup.</div>}</div></div>}

      {adminOpen && <div className="modal-backdrop" onClick={()=>setAdminOpen(false)}><div className="modal admin-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setAdminOpen(false)}><X/></button><div className="eyebrow dark-eyebrow">ADMIN WORKSPACE</div><h2>{editing?'Edit lesson':'Add a lesson'}</h2><p>Publish useful, original learning content for your community.</p><form onSubmit={saveLesson}>
        <input required placeholder="Lesson title" value={form.title} onChange={e=>setForm({...form,title:e.target.value})}/>
        <div className="form-row"><select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>Speaking</option><option>Vocabulary</option><option>Grammar</option></select><select value={form.level} onChange={e=>setForm({...form,level:e.target.value})}><option>A1</option><option>A2</option><option>B1</option><option>B2</option><option>C1</option></select></div>
        <input type="number" min="1" max="60" value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})} placeholder="Duration in minutes"/>
        <input required placeholder="Short description" value={form.description} onChange={e=>setForm({...form,description:e.target.value})}/>
        <textarea required rows="6" placeholder="Lesson content" value={form.content} onChange={e=>setForm({...form,content:e.target.value})}/>
        <label className="publish-check"><input type="checkbox" checked={form.published} onChange={e=>setForm({...form,published:e.target.checked})}/> Published and visible to learners</label>
        <button className="btn btn-dark full-btn" disabled={!isAdmin}>Save lesson <Check size={16}/></button>
        {!isAdmin&&<div className="setup-hint"><LockKeyhole size={15}/> Admin access is granted securely in Supabase after setup.</div>}
      </form></div></div>}
    </div>
  );
}
