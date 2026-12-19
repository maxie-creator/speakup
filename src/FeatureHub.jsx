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
  {q:'Choose the grammatically correct sentence.',a:['She suggested to go earlier.','She suggested going earlier.','She suggested go earlier.','She suggesting going earlier.'],correct:1,why:'Suggest is commonly followed by a gerund.'},
  {q:'What is the closest meaning of “significant”?',a:['Unimportant','Temporary','Important','Unusual'],correct:2,why:'Significant means important or meaningful.'},
  {q:'If I had known, I ___ you.',a:['will tell','would have told','told','would tell'],correct:1,why:'This is a third conditional.'},
  {q:'Which is the most suitable academic phrase?',a:['Kids these days','A lot of stuff','A considerable number of','Things are pretty bad'],correct:2,why:'This is more formal and precise.'},
  {q:'Choose the correct form: The number of applicants ___ increased.',a:['have','are','has','were'],correct:2,why:'“The number” is singular, so use has.'},
  {q:'The word “mitigate” is closest in meaning to:',a:['Worsen','Reduce','Predict','Ignore'],correct:1,why:'Mitigate means to make something less severe.'},
  {q:'Choose the correct collocation.',a:['Do a decision','Make a decision','Create a homework','Take an effort'],correct:1,why:'The natural collocation is “make a decision”.'},
  {q:'Although the method was expensive, it was ___ effective.',a:['nevertheless','despite','whereas','otherwise'],correct:0,why:'“Nevertheless” links a contrast with the previous clause.'},
  {q:'Which sentence uses the article correctly?',a:['She is an university student.','She is a university student.','She is university student.','She is the university student.'],correct:1,why:'University begins with a /juː/ sound, so use “a”.'},
  {q:'“A growing body of evidence” means:',a:['Evidence is disappearing','More evidence is becoming available','Evidence is physical','The evidence is unreliable'],correct:1,why:'The phrase describes an increasing amount of research or evidence.'},
  {q:'Choose the best completion: Not only ___ the cost, but it also saves time.',a:['it reduces','does it reduce','it reduce','reduces it'],correct:1,why:'Inversion follows “Not only” at the beginning of a clause.'}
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
  const [ieltsMode,setIeltsMode] = useState('questions');
  const [readingAnswers,setReadingAnswers] = useState({});
  const [readingSubmitted,setReadingSubmitted] = useState(false);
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
  const readingQuestions = [
    {q:'What is the main purpose of the passage?',a:['To argue that all cities should ban cars','To explain how one city changed its transport system','To compare train manufacturers','To describe the history of cycling'],correct:1,why:'The passage describes a city’s transport changes and their effects.'},
    {q:'What problem did the city face before the changes?',a:['A shortage of schools','Heavy congestion in the centre','Too many railway stations','A lack of tourists'],correct:1,why:'The passage identifies congestion in the central area as a major problem.'},
    {q:'Why were some residents initially doubtful?',a:['They thought the project would be too expensive','They preferred travelling by boat','They wanted fewer buses','They opposed new housing'],correct:0,why:'Some residents questioned whether the investment would be worthwhile.'},
    {q:'Which improvement helped passengers change between transport types?',a:['A single payment system','Free bicycles for everyone','A new airport','Longer shop opening hours'],correct:0,why:'One payment system made transfers easier.'},
    {q:'The word “gradually” is closest in meaning to:',a:['Suddenly','Carefully','Little by little','Unwillingly'],correct:2,why:'Gradually means happening over a period of time.'},
    {q:'What does the writer suggest about the project’s success?',a:['It solved every transport problem','It had benefits but still needs further work','It failed to attract passengers','It only helped visitors'],correct:1,why:'The final paragraph notes improvements while recognising remaining challenges.'}
  ];
  const readingScore = readingQuestions.reduce((n,q,i)=>n+(readingAnswers[i]===q.correct?1:0),0);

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

    {tab==='ielts' && <div className="feature-panel quiz-panel">
      <div><span className="feature-kicker">IELTS PREPARATION</span><h3>Practise with IELTS-style tasks.</h3><p>Original practice material modelled on IELTS task formats and difficulty. These are not copied official test questions and do not produce an official band score.</p></div>
      <div className="ielts-mode-tabs"><button className={ieltsMode==='questions'?'active':''} onClick={()=>setIeltsMode('questions')}>Language & skills</button><button className={ieltsMode==='reading'?'active':''} onClick={()=>setIeltsMode('reading')}>Reading test</button></div>
      {ieltsMode==='questions'?<div className="ielts-question-bank"><p className="practice-tip">12 multiple-choice questions · Grammar, vocabulary and academic language</p>{questions.map((q,i)=><div className="quiz-question" key={i}><strong>{i+1}. {q.q}</strong>{q.a.map((a,j)=><label key={j}><input type="radio" name={'q'+i} checked={quiz[i]===j} onChange={()=>{setQuiz(p=>({...p,[i]:j}));setSubmitted(false)}}/>{a}</label>)}{submitted&&<p className={quiz[i]===q.correct?'correct':'incorrect'}>{quiz[i]===q.correct?'Correct. ':'Review: '}{q.why}</p>}</div>)}<button className="btn btn-dark" onClick={()=>setSubmitted(true)}>Check answers</button>{submitted&&<strong className="quiz-score">Your result: {score} / {questions.length}</strong>}</div>:<div className="reading-test">
        <div className="reading-instructions"><strong>IELTS Academic Reading · Practice passage</strong><span>Suggested time: 12 minutes · 6 questions</span></div>
        <article className="reading-passage"><h4>Rethinking the city commute</h4>
          <p>For much of the twentieth century, many growing cities treated the private car as the central feature of urban transport planning. Roads were widened and parking areas expanded, often at the expense of public spaces. Over time, however, rising traffic levels made journeys through city centres slower and less predictable. Local authorities began to consider whether adding more road capacity was really a lasting solution.</p>
          <p>One medium-sized city decided to take a different approach. Rather than focusing on a single form of transport, its council introduced a programme combining more frequent buses, protected cycle routes and improved pedestrian areas. A key part of the plan was a common payment system, allowing passengers to use one travel card across several services. This made changing from a bus to a train simpler and reduced the need to buy separate tickets.</p>
          <p>The programme was not universally welcomed at first. Some shop owners worried that reducing roadside parking would discourage customers, while residents questioned whether the investment would justify its cost. The council responded by introducing the changes in stages and collecting feedback from local businesses and passengers. It also published regular reports comparing travel times and public transport use before and after each stage.</p>
          <p>After several years, the city recorded shorter average bus journey times on key routes and an increase in the number of people cycling to work. Surveys also suggested that more residents were willing to leave their cars at home for shorter journeys. Nevertheless, the results were not uniform: outer neighbourhoods still had fewer services, and crowded buses remained a concern during peak hours.</p>
          <p>Transport researchers say the experience offers a useful lesson. A successful system rarely depends on one dramatic change. Instead, reliable connections, clear information and steady investment can make alternatives to driving more attractive. The city’s work is continuing, with further improvements planned for areas that have so far benefited less.</p>
        </article>
        {readingQuestions.map((q,i)=><div className="quiz-question" key={i}><strong>{i+1}. {q.q}</strong>{q.a.map((a,j)=><label key={j}><input type="radio" name={'r'+i} checked={readingAnswers[i]===j} onChange={()=>{setReadingAnswers(p=>({...p,[i]:j}));setReadingSubmitted(false)}}/>{a}</label>)}{readingSubmitted&&<p className={readingAnswers[i]===q.correct?'correct':'incorrect'}>{readingAnswers[i]===q.correct?'Correct. ':'Review: '}{q.why}</p>}</div>)}
        <button className="btn btn-dark" onClick={()=>setReadingSubmitted(true)}>Submit reading answers</button>{readingSubmitted&&<strong className="quiz-score">Reading result: {readingScore} / {readingQuestions.length}</strong>}
      </div>}
    </div>}
