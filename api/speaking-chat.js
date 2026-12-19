export default async function handler(req,res){
  res.setHeader('Cache-Control','no-store');
  if(req.method!=='POST'){res.setHeader('Allow','POST');return res.status(405).json({error:'Method not allowed'});}
  const apiKey=process.env.OPENAI_API_KEY;
  const supabaseUrl=process.env.VITE_SUPABASE_URL;
  const anonKey=process.env.VITE_SUPABASE_ANON_KEY;
  if(!apiKey||!supabaseUrl||!anonKey)return res.status(503).json({error:'AI voice chat is not configured. An administrator must add the OpenAI API key in Vercel.'});
  const auth=req.headers.authorization||'';
  if(!auth.startsWith('Bearer '))return res.status(401).json({error:'Please sign in to use AI voice chat.'});
  try{
    const userResponse=await fetch(supabaseUrl+'/auth/v1/user',{headers:{apikey:anonKey,Authorization:auth}});
    if(!userResponse.ok)return res.status(401).json({error:'Your session expired. Please sign in again.'});
    const input=req.body?.messages;
    if(!Array.isArray(input)||input.length<1||input.length>10)return res.status(400).json({error:'Please send a short conversation.'});
    const messages=input.map(m=>{
      if(!m||!['user','assistant'].includes(m.role)||typeof m.content!=='string'||m.content.length>1200)throw new Error('Invalid conversation message.');
      return {role:m.role,content:m.content.trim()};
    }).filter(m=>m.content);
    if(!messages.length||messages[messages.length-1].role!=='user')return res.status(400).json({error:'Please say something first.'});
    const ai=await fetch('https://api.openai.com/v1/chat/completions',{
      method:'POST',
      headers:{Authorization:'Bearer '+apiKey,'Content-Type':'application/json'},
      body:JSON.stringify({
        model:'gpt-4o-mini',
        temperature:0.7,
        max_tokens:260,
        messages:[
          {role:'system',content:'You are SpeakUp, a friendly English conversation partner for teenage learners. Have a natural, supportive, age-appropriate conversation in clear English. Keep replies brief (usually 1–3 sentences), respond to what the learner said, and ask at most one simple follow-up question to keep the conversation going. If they make an English mistake, do not interrupt or shame them; model a more natural phrase gently when useful. Do not claim to be human, request private information, or encourage unsafe activities. If asked for help with something serious or unsafe, respond supportively and encourage them to speak with a trusted adult. This is language practice, not an official IELTS assessment.'},
          ...messages
        ]
      })
    });
    const result=await ai.json();
    if(!ai.ok)return res.status(502).json({error:result.error?.message||'The AI could not reply. Please try again.'});
    return res.status(200).json({reply:result.choices?.[0]?.message?.content||'Could you say that another way?'});
  }catch(e){return res.status(400).json({error:e.message||'Could not process the conversation.'});}
}
