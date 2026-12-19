export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
  const apiKey=process.env.OPENAI_API_KEY;
  const supabaseUrl=process.env.VITE_SUPABASE_URL;
  const anonKey=process.env.VITE_SUPABASE_ANON_KEY;
  if(!apiKey||!supabaseUrl||!anonKey)return res.status(503).json({error:'Speaking feedback is not configured yet. An administrator must add the OpenAI API key in Vercel.'});
  const auth=req.headers.authorization||'';
  if(!auth.startsWith('Bearer '))return res.status(401).json({error:'Please sign in to use speaking feedback.'});
  try{
    const userResponse=await fetch(supabaseUrl+'/auth/v1/user',{headers:{apikey:anonKey,Authorization:auth}});
    if(!userResponse.ok)return res.status(401).json({error:'Your session expired. Please sign in again.'});
    const {answer,prompt}=req.body||{};
    if(typeof answer!=='string'||answer.trim().length<15)return res.status(400).json({error:'Please give a little more detail before requesting feedback.'});
    if(answer.length>3000)return res.status(400).json({error:'Please keep your answer under 3,000 characters.'});
    const ai=await fetch('https://api.openai.com/v1/chat/completions',{
      method:'POST',
      headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
      body:JSON.stringify({
        model:'gpt-4o-mini',
        temperature:0.4,
        max_tokens:450,
        messages:[
          {role:'system',content:'You are SpeakUp, a kind and practical English speaking coach for teenage learners. Give concise, age-appropriate, encouraging feedback. Do not shame the learner or infer personal traits. Review the response for: (1) task response and clarity, (2) grammar, (3) vocabulary and natural phrasing, (4) one improved example sentence or short rewrite, and (5) one specific practice tip. Mention strengths first. Do not claim to provide an official IELTS band score; if relevant, say this is practice feedback only. Do not invent errors that are not present.'},
          {role:'user',content:'Speaking prompt: '+String(prompt||'Open speaking practice').slice(0,300)+'\n\nLearner response:\n'+answer.trim()}
        ]
      })
    });
    const result=await ai.json();
    if(!ai.ok)return res.status(502).json({error:result.error?.message||'The feedback service could not respond. Please try again.'});
    return res.status(200).json({feedback:result.choices?.[0]?.message?.content||'No feedback was returned. Please try again.'});
  }catch(e){return res.status(500).json({error:'Could not generate feedback right now. Please try again.'});}
}
