import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Mic, Users, GraduationCap, Award, Flame, Sparkles, ChevronLeft, ChevronRight, CheckCircle2, Volume2 } from 'lucide-react';

const cards = [
  ['articulate','able to express ideas clearly','She gave an articulate answer during the discussion.'],
  ['compelling','very interesting or convincing','The speaker made a compelling argument.'],
  ['reluctant','not willing or eager to do something','He was reluctant to speak in front of the class.'],
  ['versatile','able to adapt to many different uses','English is a versatile tool for international communication.'],
  ['substantial','large in amount or importance','There has been substantial progress this year.'],
  ['perspective','a particular way of viewing something','Try to understand the issue from another perspective.']
];

const questions = [
  {q:'Which phrase best introduces a contrasting point?',a:['In addition','On the other hand','For instance','As a result'],correct:1,why:'“On the other hand” introduces a contrasting idea.'},
  {q:'Choose the grammatically correct sentence.',a:['She suggested to go earlier.','She suggested going earlier.','She suggested go earlier.','She suggesting going earlier.'],correct:1,why:'Suggest is commonly followed by a gerund (-ing form).'},
  {q:'What is the closest meaning of “significant”?',a:['Unimportant','Temporary','Important','Unusual'],correct:2,why:'Significant means important or meaningful.'},
  {q:'Complete the sentence: If I had known, I ___ you.',a:['will tell','would have told','told','would tell'],correct:1,why:'This is a third conditional: If + past perfect, would have + past participle.'},
  {q:'Which is the most suitable academic phrase?',a:['Kids these days','A lot of stuff','A considerable number of','Things are pretty bad'],correct:2,why:'“A considerable number of” is more formal and precise.'}
];

const prompts = [
  'Describe a skill you would like to learn. Why is it useful?',
  'Do you think technology makes people more creative?',
  'Describe a place where you feel comfortable.',
  'Should schools teach practical life skills? Why or why not?'
];

export default function FeatureHub({session, profile, progress, isAdmin, supabase, onMessage, initialTab='speaking', allowedTabs=null, compact=false}) {
  const [tab,setTab] = useState(initialTab);
  const [card,setCard] = useState(0);
  const [flipped,setFlipped] = useState(false);
  const [answer,setAnswer] = useState('');
  const [recording,setRecording] = useState(false);
  const [transcript,setTranscript] = useState('');
  const [prompt,setPrompt] = useState(0);
  const [quiz,setQuiz] = useState({});
  const [submitted,setSubmitted] = useState(false);
  const [posts,setPosts] = useState([]);
  const [post,setPost] = useState('');
  const [loadingPosts,setLoadingPosts] = useState(false);
  const [teachers,setTeachers] = useState([]);
  const [teacherRequests,setTeacherRequests] = useState([]);
  const [streak,setStreak] = useState(0);
  const [feedback,setFeedback] = useState('');
  const [feedbackLoading,setFeedbackLoading] = useState(false);
  const [voiceMessages,setVoiceMessages] = useState([]);
  const [voiceBusy,setVoiceBusy] = useState(false);
  const [voiceListening,setVoiceListening] = useState(false);

  useEffect(()=>{
    const today = new Date().toISOString().slice(0,10);
    const key = 'speakup-streak';
    const old = JSON.parse(localStorage.getItem(key) || '{"day":"","count":0}');
    if(old.day === today) setStreak(old.count);
    else {
      const yesterday = new Date(Date.now()-86400000).toISOString().slice(0,10);
      const count = old.day === yesterday ? old.count + 1 : 1;
      localStorage.setItem(key,JSON.stringify({day:today,count}));
      setStreak(count);
    }
  },[]);

  useEffect(()=>{
    if(!session || !supabase) return;
    let alive=true;
    (async()=>{
      setLoadingPosts(true);
      const {data,error}=await supabase.from('community_posts').select('id,body,created_at,author_name').order('created_at',{ascending:false}).limit(30);
      if(alive && !error) setPosts(data||[]);
      if(alive && error) onMessage?.('Community setup is pending. Run the SpeakUp feature migration in Supabase.');
      if(alive) setLoadingPosts(false);
    })();
    return ()=>{alive=false};
  },[session,supabase]);

  useEffect(()=>{
    if(!isAdmin || !supabase) return;
    Promise.all([supabase.from('profiles').select('id,display_name,role'),supabase.from('teacher_requests').select('id,user_id,display_name,created_at').eq('status','pending')]).then(([p,r])=>{setTeachers((p.data||[]).filter(x=>x.role==='teacher'));setTeacherRequests(r.data||[])});
  },[isAdmin,supabase]);

  const xp = progress.length * 25;
  const score = useMemo(()=>questions.reduce((n,q,i)=>n+(quiz[i]===q.correct?1:0),0),[quiz]);

  function startSpeech(){
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(!SpeechRecognition){ onMessage?.('Speech recognition is not supported in this browser. You can type your answer instead.'); return; }
    const recognition = new SpeechRecognition();
    recognition.lang='en-US'; recognition.interimResults=true; recognition.continuous=false;
    recognition.onstart=()=>setRecording(true);
    recognition.onresult=e=>setTranscript(Array.from(e.results).map(r=>r[0].transcript).join(' '));
    recognition.onerror=()=>{setRecording(false);onMessage?.('Microphone access was unavailable. Check browser permissions or type your answer.');};
    recognition.onend=()=>setRecording(false);
    recognition.start();
  }

  async function getSpeakingFeedback(){
    const responseText=(answer||transcript).trim();
    if(!session){onMessage?.('Sign in to get AI speaking feedback.');return;}
    if(responseText.length<15){onMessage?.('Please give a longer answer first.');return;}
    setFeedbackLoading(true);setFeedback('');
    try{
      const response=await fetch('/api/speaking-feedback',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({prompt:prompts[prompt],answer:responseText})});
      const data=await response.json();
      if(!response.ok)throw new Error(data.error||'Feedback could not be generated.');
      setFeedback(data.feedback);
    }catch(e){onMessage?.(e.message||'Could not generate feedback.');}
    finally{setFeedbackLoading(false);}
  }

  async function sendVoiceMessage(text){
    const message=String(text||'').trim();
    if(!message || !session) return;
    const next=[...voiceMessages,{role:'user',content:message}].slice(-10);
    setVoiceMessages(next);
    setVoiceBusy(true);
    try{
      const response=await fetch('/api/speaking-chat',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+session.access_token},body:JSON.stringify({messages:next})});
      const data=await response.json();
      if(!response.ok) throw new Error(data.error||'The AI could not reply. Please try again.');
      const reply=String(data.reply||'I could not prepare a reply. Please try again.');
      setVoiceMessages(p=>[...p,{role:'assistant',content:reply}].slice(-10));
      if('speechSynthesis' in window){
        window.speechSynthesis.cancel();
        const utterance=new SpeechSynthesisUtterance(reply);
        utterance.lang='en-US';
        utterance.rate=0.96;
        window.speechSynthesis.speak(utterance);
      }
    }catch(e){onMessage?.(e.message||'Voice chat is unavailable right now.');}
    finally{setVoiceBusy(false);}
  }

  function startVoiceChat(){
    const SpeechRecognition=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SpeechRecognition){onMessage?.('Voice input is not supported in this browser. Try Chrome or type your answer in speaking practice.');return;}
    if(!session){onMessage?.('Sign in to talk with the AI.');return;}
    if(!('speechSynthesis' in window)){onMessage?.('Spoken AI replies are not supported in this browser.');return;}
    window.speechSynthesis.cancel();
    const recognition=new SpeechRecognition();
    recognition.lang='en-US';recognition.interimResults=false;recognition.continuous=false;
    let spoken='';
    recognition.onstart=()=>setVoiceListening(true);
    recognition.onresult=e=>{spoken=Array.from(e.results).map(r=>r[0].transcript).join(' ').trim();};
    recognition.onerror=()=>{setVoiceListening(false);onMessage?.('Microphone access failed. Allow microphone access for this website and try again.');};
    recognition.onend=()=>{setVoiceListening(false);if(spoken) sendVoiceMessage(spoken);};
    try{recognition.start();}catch(e){setVoiceListening(false);onMessage?.('Could not start the microphone. Please try again.');}
  }

  async function publishPost(e){
    e.preventDefault();
    if(!session){onMessage?.('Sign in to join the community.');return;}
    const body=post.trim();
    if(body.length<3 || body.length>500){onMessage?.('Posts must be between 3 and 500 characters.');return;}
    const {data,error}=await supabase.from('community_posts').insert({body,author_name:profile?.display_name||'Learner',user_id:session.user.id}).select('id,body,created_at,author_name').single();
    if(error){onMessage?.('Community is not ready yet. Run the feature migration in Supabase.');return;}
    setPosts(p=>[data,...p]);setPost('');
  }

  async function requestTeacher(){
    if(!session){onMessage?.('Sign in first to request a teacher account.');return;}
    const {error}=await supabase.from('teacher_requests').insert({user_id:session.user.id,display_name:profile?.display_name||'Learner'});
    if(error) onMessage?.('Request could not be submitted. It may already be pending, or the database migration is not installed.');
    else onMessage?.('Teacher request submitted for administrator review.');
  }

  async function setTeacher(id,role){
    const {error}=await supabase.from('profiles').update({role}).eq('id',id);
    if(error){onMessage?.(error.message);return;}
    setTeachers(p=>p.filter(t=>t.id!==id));
    setTeacherRequests(p=>p.filter(t=>t.user_id!==id));
    await supabase.from('teacher_requests').update({status:role==='teacher'?'approved':'rejected'}).eq('user_id',id);
  }

  const tabs=[
    ['speaking','Speaking',Mic],['vocabulary','Flashcards',BookOpen],['ielts','IELTS mock',GraduationCap],
    ['community','Community',Users],['teachers','Teachers',GraduationCap],['progress','My progress',Award]
  ].filter(([id])=>!allowedTabs || allowedTabs.includes(id));

  return <section className="feature-hub section-wrap" id="features">
    {!compact && <div className="feature-heading"><div className="eyebrow dark-eyebrow">YOUR LEARNING TOOLKIT</div><h2>More ways to <em>grow.</em></h2><p>Practise a little every day. Your progress stays yours.</p></div>}
    {!compact && <div className="feature-tabs">{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'feature-tab active':'feature-tab'} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</div>}

    {tab==='speaking' && <div className="feature-panel"><div className="feature-panel-copy"><span className="feature-kicker"><Sparkles size={15}/> SPEAKING PRACTICE</span><h3>Find your words. Build your confidence.</h3><p>This practice partner gives you a fresh question, lets you record or type an answer, and helps you review it. Speech recognition depends on browser support.</p><div className="prompt-card"><small>YOUR QUESTION</small><strong>{prompts[prompt]}</strong><button onClick={()=>{setPrompt((prompt+1)%prompts.length);setTranscript('');setAnswer('')}}>New question <ChevronRight size={15}/></button></div></div><div className="practice-card"><label>Your answer</label><textarea value={answer||transcript} onChange={e=>{setAnswer(e.target.value);setTranscript('')}} placeholder="Speak or type your answer here..." rows="6"/><div className="practice-actions"><button className="btn btn-dark" onClick={startSpeech} disabled={recording}><Mic size={16}/>{recording?'Listening…':'Speak answer'}</button><button className="btn btn-lime" onClick={()=>setTranscript('')}>Clear</button></div><button className="btn btn-dark ai-feedback-button" onClick={getSpeakingFeedback} disabled={feedbackLoading||!(answer||transcript).trim()}><Sparkles size={16}/>{feedbackLoading?'Reviewing your answer…':'Get AI feedback'}</button>{feedback&&<div className="speaking-feedback"><strong><Sparkles size={16}/> Your speaking feedback</strong><div>{feedback}</div></div>}<p className="practice-tip">Review checklist: Did you answer the question? Give a reason? Add an example? Use linking phrases?</p></div></div>}

    {tab==='speaking' && <div className="voice-chat-panel">
      <div className="voice-chat-heading"><span className="feature-kicker"><Mic size={15}/> LIVE VOICE PRACTICE</span><h3>Have a conversation in English.</h3><p>Tap the microphone, say something, and SpeakUp's AI will answer aloud. Tap again for each turn.</p></div>
      <div className="voice-chat-window">
        <div className="voice-chat-messages">{voiceMessages.length?voiceMessages.map((m,i)=><div key={i} className={'voice-message '+m.role}><b>{m.role==='assistant'?'SpeakUp AI':'You'}</b><p>{m.content}</p></div>):<p className="voice-empty">Your conversation will appear here. Try saying: “Hi! Can we practise talking about hobbies?”</p>}</div>
        <div className="voice-chat-controls"><button className="btn btn-dark" onClick={startVoiceChat} disabled={voiceListening||voiceBusy}><Mic size={16}/>{voiceListening?'Listening…':voiceBusy?'Thinking…':'Talk to SpeakUp'}</button><button className="btn btn-lime" onClick={()=>{window.speechSynthesis?.cancel();setVoiceMessages([])}}>New conversation</button></div>
        <small className="voice-chat-note">Your browser will ask for microphone permission. Use headphones if audio echoes.</small>
      </div>
    </div>}

    {tab==='vocabulary' && <div className="feature-panel flashcard-panel"><div><span className="feature-kicker">VOCABULARY BUILDER</span><h3>One useful word at a time.</h3><p>Tap the card to reveal its meaning and example.</p></div><button className="flashcard" onClick={()=>setFlipped(v=>!v)}><span>{flipped?'MEANING & EXAMPLE':'WORD'}</span><strong>{flipped?<>{cards[card][1]}<small>{cards[card][2]}</small></>:cards[card][0]}</strong><small>Tap to {flipped?'see the word':'flip the card'}</small></button><div className="flashcard-controls"><button onClick={()=>{setCard((card+cards.length-1)%cards.length);setFlipped(false)}}><ChevronLeft/> Previous</button><span>{card+1} / {cards.length}</span><button onClick={()=>{setCard((card+1)%cards.length);setFlipped(false)}}>Next <ChevronRight/></button></div></div>}

    {tab==='ielts' && <div className="feature-panel quiz-panel"><div><span className="feature-kicker">IELTS-STYLE PRACTICE</span><h3>Quick English skills check.</h3><p>Five original questions for vocabulary and grammar practice. This is not an official IELTS score or full exam.</p></div>{questions.map((q,i)=><div className="quiz-question" key={i}><strong>{i+1}. {q.q}</strong>{q.a.map((a,j)=><label key={j}><input type="radio" name={'q'+i} checked={quiz[i]===j} onChange={()=>{setQuiz(p=>({...p,[i]:j}));setSubmitted(false)}}/>{a}</label>)}{submitted&&<p className={quiz[i]===q.correct?'correct':'incorrect'}>{quiz[i]===q.correct?'Correct. ': 'Review: '}{q.why}</p>}</div>)}<button className="btn btn-dark" onClick={()=>setSubmitted(true)}>Check answers</button>{submitted&&<strong className="quiz-score">Your result: {score} / {questions.length}</strong>}</div>}

    {tab==='community' && <div className="feature-panel community-panel"><div><span className="feature-kicker">LEARN TOGETHER</span><h3>A kind, helpful learning community.</h3><p>Share learning tips and questions. Keep posts respectful and never share private contact details.</p></div>{session?<form onSubmit={publishPost} className="community-form"><textarea value={post} onChange={e=>setPost(e.target.value)} maxLength="500" placeholder="Share a learning tip or ask a question..." rows="3"/><button className="btn btn-dark">Publish post</button></form>:<p>Sign in to participate in the community.</p>}<div className="community-feed">{loadingPosts?'Loading posts…':posts.length?posts.map(p=><article key={p.id}><div><strong>{p.author_name}</strong><small>{new Date(p.created_at).toLocaleDateString()}</small></div><p>{p.body}</p></article>):<p>No posts yet. Start a supportive conversation.</p>}</div></div>}

    {tab==='teachers' && <div className="feature-panel teacher-panel"><div><span className="feature-kicker">TEACHER SPACE</span><h3>Teach. Guide. Inspire.</h3><p>Teacher accounts can help manage learning content. Student accounts cannot grant themselves administrator privileges.</p></div>{isAdmin?<div className="teacher-list"><h4>Current teachers</h4>{teachers.length?teachers.map(t=><div key={t.id}><span>{t.display_name||'Teacher'}</span><button onClick={()=>setTeacher(t.id,'user')}>Remove teacher</button></div>):<p>No teacher accounts yet.</p>}<h4>Pending requests</h4>{teacherRequests.length?teacherRequests.map(t=><div key={t.id}><span>{t.display_name||'Learner'}</span><button onClick={()=>setTeacher(t.user_id,'teacher')}>Approve</button></div>):<p>No pending requests.</p>}</div>:<p>Interested in teaching on SpeakUp? Submit a request for administrator review.</p>}{!isAdmin&&<button className="btn btn-dark" onClick={requestTeacher}>Request teacher account</button>}</div>}

    {tab==='progress' && <div className="feature-panel progress-panel"><div><span className="feature-kicker">YOUR ACHIEVEMENTS</span><h3>Every lesson counts.</h3><p>Your XP is earned by completing lessons. Keep a steady learning routine and celebrate small wins.</p></div><div className="achievement-grid"><div><Sparkles/><strong>{xp} XP</strong><small>Total experience</small></div><div><Flame/><strong>{streak} day{streak===1?'':'s'}</strong><small>Daily visit streak*</small></div><div><CheckCircle2/><strong>{progress.length}</strong><small>Lessons completed</small></div></div><p className="streak-note">*Your visit streak is stored in this browser. XP and completed lessons are linked to your account progress.</p><button className="btn btn-dark" onClick={()=>window.print()}><Award size={16}/> Print learning certificate</button><p className="streak-note">Certificate is a personal progress summary, not an accredited qualification.</p></div>}
  </section>;
}
