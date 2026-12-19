import React, { useEffect, useMemo, useState } from 'react';
import { words as revisionWords } from './LearningExtras';
import { BookOpen, Mic, Users, GraduationCap, Award, Flame, Sparkles, ChevronLeft, ChevronRight, CheckCircle2, Volume2 } from 'lucide-react';

const starterCards = [
  ['articulate','able to express ideas clearly','She gave an articulate answer during the discussion.'],
  ['compelling','very interesting or convincing','The speaker made a compelling argument.'],
  ['reluctant','not willing or eager to do something','He was reluctant to speak in front of the class.'],
  ['versatile','able to adapt to many different uses','English is a versatile tool for international communication.'],
  ['substantial','large in amount or importance','There has been substantial progress this year.'],
  ['perspective','a particular way of viewing something','Try to understand the issue from another perspective.']
];

const cards = [...starterCards, ...revisionWords.map(([word,meaning])=>[word,meaning,`The article uses “${word}” in its discussion.`])];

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

const readingLibrary = [
{title:'Rethinking the city commute',text:'For much of the twentieth century, many growing cities planned around private cars. Roads were widened and parking areas expanded, but congestion continued to increase. One city later combined frequent buses, protected cycle routes and pedestrian areas. A common travel card made transfers between services simpler. Some shop owners initially feared that less roadside parking would reduce customers. The council introduced changes gradually and published reports. Bus journey times later fell on key routes, while cycling increased. However, outer neighbourhoods still had fewer services, showing that transport reform requires continued investment.',qs:[
['What was the central problem described?',['Rising congestion','A lack of airports','Too many cycle routes','Falling school numbers'],0,'The passage says congestion continued to increase.'],
['What made transfers easier?',['A common travel card','Free taxis','More parking','A new road'],0,'The shared payment system simplified transfers.'],
['Why did some shop owners object?',['They feared losing customers','They wanted more buses','They opposed cycling','They needed new offices'],0,'They worried less roadside parking would discourage customers.'],
['Which result followed the changes?',['Bus journeys became shorter on key routes','All traffic disappeared','Outer areas gained the most services','Train fares doubled'],0,'The passage reports shorter bus journey times on key routes.'],
['What is the writer’s conclusion?',['Transport improvements need ongoing investment','Cars should be banned immediately','One change solves every problem','Cycling is unsuitable for cities'],0,'The final point stresses continued investment.']]},
{title:'The changing work of urban trees',text:'Urban trees are often valued for their appearance, yet their contribution to city life is more complex. Leaves provide shade and can lower surface temperatures during hot periods. Tree roots may also help rainwater enter the soil rather than flow directly into drains. Researchers caution, however, that planting programmes require careful planning. Some species are poorly suited to narrow streets or dry conditions, and young trees need regular care. Several municipalities now select species according to local climate and available space. They also involve residents in watering schemes. The most successful projects treat trees as long-term infrastructure rather than decoration.',qs:[
['What is the main focus of the passage?',['The practical benefits and planning of urban trees','The history of wooden buildings','The commercial timber industry','Forest tourism'],0,'It discusses city trees, their benefits and the planning they require.'],
['How can trees help during hot weather?',['By providing shade','By increasing traffic','By blocking all wind','By warming roads'],0,'The passage says leaves provide shade and lower surface temperatures.'],
['Why must species be selected carefully?',['Some are unsuitable for local conditions','All trees grow at the same speed','Residents dislike leaves','Trees need no maintenance'],0,'Species may not suit narrow streets or dry conditions.'],
['What role do residents sometimes play?',['Helping water young trees','Designing motorways','Measuring shop sales','Removing all roots'],0,'Some programmes involve residents in watering.'],
['The writer compares successful trees to what?',['Long-term infrastructure','Temporary decoration','A tourist attraction','A private commodity'],0,'The final sentence makes this comparison.']]},
{title:'Why museums are rethinking labels',text:'Museum labels were traditionally written as short explanations of objects, often using specialist vocabulary. In recent years, curators have experimented with different ways of helping visitors understand collections. Some museums now offer several layers of information: a brief introduction for casual visitors and optional deeper material for those who want more detail. Others invite community groups to contribute perspectives that may be missing from older displays. Digital guides can provide translations, audio and links to related objects. Yet technology is not automatically the answer. Visitors still need clear writing, readable displays and the freedom to explore at their own pace.',qs:[
['What change are museums making?',['Offering different levels of information','Removing all labels','Displaying only digital objects','Reducing visitor access'],0,'The passage describes layered information and varied approaches.'],
['Who may contribute perspectives to displays?',['Community groups','Only manufacturers','Transport companies','Sports clubs'],0,'Some museums invite community groups to contribute.'],
['What can digital guides provide?',['Translations and audio','Free transport','Food delivery','Museum construction plans'],0,'Translations and audio are specifically mentioned.'],
['What warning does the writer give?',['Technology alone is not enough','Labels should be longer in every case','Visitors dislike clear writing','Museums should close galleries'],0,'The passage says technology is not automatically the answer.'],
['What should visitors be able to do?',['Explore at their own pace','Read every label aloud','Use only one language','Avoid optional material'],0,'The final sentence emphasises freedom to explore.']]},
{title:'The science of repairing old buildings',text:'Repairing historic buildings can involve more than replacing damaged materials. Conservation specialists first investigate how a structure was built and how it has changed over time. Modern cement, for example, may appear convenient but can trap moisture in walls originally designed to breathe. For this reason, compatible traditional materials are sometimes preferred. Detailed surveys help teams identify the source of dampness before work begins. Although careful restoration can take longer than a quick renovation, it may preserve original features and reduce the need for repeated repairs. The challenge is to balance safety, accessibility and historical value.',qs:[
['What do specialists investigate first?',['How the building was constructed and altered','Its current market price','The number of nearby shops','The colour of modern cars'],0,'The opening sentence describes this investigation.'],
['Why might modern cement be unsuitable?',['It can trap moisture','It is always too expensive','It changes the building’s height','It attracts visitors'],0,'The passage says it can trap moisture in breathable walls.'],
['What helps identify dampness?',['Detailed surveys','New furniture','Advertising','Tourist maps'],0,'Surveys are used to locate the source of dampness.'],
['What may careful restoration achieve?',['Preserve original features','Remove all historical details','Guarantee no future maintenance','Make every building identical'],0,'Preserving original features is stated as a benefit.'],
['What must restoration balance?',['Safety, access and historical value','Speed, colour and advertising','Profit and entertainment only','Noise and traffic'],0,'The final sentence lists these considerations.']]},
{title:'Learning a language through exchange',text:'Language exchange programmes pair learners who want to practise a language with speakers of the language they are studying. Meetings may take place in person or online. Participants often divide their time equally between the two languages, so that neither person becomes a permanent tutor. Organisers recommend agreeing on topics in advance and correcting only the mistakes that affect understanding. Regular meetings can build confidence, but progress depends on preparation and consistency. A short conversation followed by notes on unfamiliar expressions may be more useful than an unstructured session that lasts several hours.',qs:[
['What is the purpose of a language exchange?',['To let partners practise each other’s languages','To replace all classroom learning','To test professional translators','To teach only grammar rules'],0,'The first sentence explains the exchange arrangement.'],
['How should partners divide their time?',['Equally between both languages','Only in the stronger language','Mostly in silence','According to age'],0,'The passage recommends equal time.'],
['What do organisers recommend correcting?',['Mistakes that affect understanding','Every pronunciation detail','Only spelling in messages','No mistakes at all'],0,'The passage recommends selective correction.'],
['What supports progress?',['Preparation and consistency','Long sessions without planning','Avoiding unfamiliar words','Changing partners daily'],0,'Preparation and consistency are named.'],
['What may be more useful than a very long session?',['A short planned talk with notes','An unstructured all-day meeting','Memorising a dictionary','Avoiding conversation'],0,'The final sentence compares these approaches.']]},
{title:'The rise of community science',text:'Community science projects invite members of the public to help collect or analyse information for research. Volunteers might record bird sightings, measure rainfall or classify images of distant galaxies. These contributions can provide researchers with observations across wider areas than a small professional team could cover alone. Good projects nevertheless require training and clear instructions. Data quality can vary when participants use different methods, so organisers often provide examples and review a sample of submissions. Participants may gain scientific knowledge, while researchers benefit from a larger pool of observations.',qs:[
['What do community science projects involve?',['Public participation in research','Replacing universities','Selling laboratory equipment','Limiting observations to cities'],0,'The passage defines projects as public help with research.'],
['Why are volunteers useful?',['They can collect information across wide areas','They always have specialist degrees','They remove the need for analysis','They guarantee perfect data'],0,'Their numbers and locations extend coverage.'],
['Why is training important?',['Methods need to be consistent','Volunteers must buy equipment','Research must be secret','Projects avoid instructions'],0,'Different methods can affect data quality.'],
['What might organisers review?',['A sample of submissions','Every volunteer’s school grades','Local shop prices','Weather forecasts only'],0,'The passage says organisers review sample submissions.'],
['Who benefits from these projects?',['Both participants and researchers','Only equipment companies','Only professional photographers','Neither group'],0,'The passage identifies benefits for both.']]},
{title:'A new approach to food waste',text:'Food waste occurs at several stages, from farms and factories to shops and households. Some supermarkets have begun adjusting orders using sales data, while charities collect safe surplus food for redistribution. At home, planning meals and storing ingredients correctly can prevent avoidable waste. However, experts warn that donation schemes cannot solve the entire problem because food may already have been wasted before it reaches a shop. They argue that prevention should come first, supported by better measurement and cooperation throughout the supply chain.',qs:[
['Where can food waste occur?',['At several stages of the supply chain','Only in restaurants','Only on farms','Only in private homes'],0,'The passage lists farms, factories, shops and households.'],
['How do some supermarkets reduce excess stock?',['They use sales data to adjust orders','They stop selling fresh food','They avoid recording sales','They increase every order'],0,'Sales data helps them adjust orders.'],
['What is a limitation of donation schemes?',['They cannot prevent waste at every earlier stage','They make food unsafe','They reduce farm production','They require no organisation'],0,'Food may be wasted before reaching shops.'],
['What should come first, according to experts?',['Prevention','Advertising','Long-distance transport','Packaging design only'],0,'The passage says prevention should come first.'],
['What broader approach is recommended?',['Measurement and supply-chain cooperation','Working separately','Ignoring household habits','Producing more surplus'],0,'The final sentence calls for measurement and cooperation.']]},
{title:'How coastal wetlands protect communities',text:'Coastal wetlands such as salt marshes and mangrove forests form a transition between land and sea. Their dense vegetation can slow waves and help trap sediment, reducing erosion in some locations. They also provide habitats for fish and birds and can store significant amounts of carbon in their soils. Yet wetlands are vulnerable to drainage, construction and changes in water quality. Restoration projects often reconnect water channels and allow native plants to return. Scientists stress that results depend on local conditions and that wetlands complement, rather than replace, other coastal protection measures.',qs:[
['Where are coastal wetlands located?',['Between land and sea','Only on mountain tops','In underground caves','Inside deserts'],0,'They form a transition between land and sea.'],
['How can vegetation help coastlines?',['By slowing waves and trapping sediment','By increasing erosion everywhere','By removing all tides','By preventing rainfall'],0,'These are the functions described.'],
['What threatens wetlands?',['Drainage and construction','Bird migration','Native plants','Sediment collection'],0,'Drainage, construction and water-quality changes are listed.'],
['What may restoration projects do?',['Reconnect water channels','Build shopping centres','Remove all vegetation','Stop all tidal movement'],0,'The passage describes reconnecting channels.'],
['How should wetlands be viewed in coastal protection?',['As a complement to other measures','As a complete replacement for all defences','As irrelevant to erosion','As useful only for tourism'],0,'The final sentence says they complement other measures.']]},
{title:'The hidden design of public libraries',text:'Modern public libraries are increasingly designed as flexible spaces rather than quiet rooms containing shelves alone. Alongside books, they may provide study areas, workshops, digital access and rooms for community events. Designers must consider how different activities can take place without disturbing one another. Some libraries use movable furniture and separate zones for group work and silent reading. Staff also play an important role by helping visitors find reliable information and use digital services. The building’s success is therefore measured not only by the size of its collection but also by how effectively it serves its community.',qs:[
['How are modern libraries increasingly viewed?',['As flexible community spaces','As book storage only','As private offices','As entertainment centres without books'],0,'The passage contrasts flexible spaces with shelves alone.'],
['What design challenge is mentioned?',['Allowing activities without disturbing one another','Making every room identical','Removing study areas','Preventing digital access'],0,'The passage discusses separating different activities.'],
['What may movable furniture help create?',['Different activity zones','More traffic outside','Larger book collections automatically','Lower reading levels'],0,'Furniture supports group and quiet zones.'],
['What do staff help visitors do?',['Find reliable information and use digital services','Publish novels','Repair roads','Choose building materials'],0,'These support tasks are stated directly.'],
['How is library success measured?',['By how well it serves the community','Only by the number of shelves','By its age','By its opening-day attendance'],0,'The final sentence broadens the measure of success.']]},
{title:'Why some islands generate their own energy',text:'Small islands often depend on fuel shipped from distant mainland ports. This can make electricity expensive and leave communities vulnerable to transport delays. Wind and solar power offer alternatives, but their output changes with the weather and time of day. Some island projects combine renewable generation with batteries and improved demand management. Local authorities also need to plan for maintenance, since specialist technicians may not be immediately available. The transition can reduce reliance on imported fuel, although careful design is needed to keep the system reliable throughout the year.',qs:[
['Why can island electricity be expensive?',['Fuel must be shipped from elsewhere','There is no demand for power','Wind is always absent','Ports never operate'],0,'The passage links cost to imported fuel.'],
['What challenge affects wind and solar output?',['Weather and time of day','The number of libraries','Road signs','Ocean depth alone'],0,'Their output varies with weather and daylight.'],
['What may renewable projects combine with generation?',['Batteries and demand management','More imported fuel only','Underground railways','Desalination alone'],0,'Both are named as supporting elements.'],
['Why is maintenance planning important?',['Specialist technicians may not be nearby','Equipment never needs repairs','Islands have unlimited staff','Weather cannot affect equipment'],0,'The passage notes limited access to specialists.'],
['What is the main conclusion?',['Renewables can help, but reliability needs careful design','Renewables always work without planning','Imported fuel is always cheaper','Islands should stop using electricity'],0,'The final sentence balances benefits and planning needs.']]},
{title:'The value of restoring historic waterways',text:'Canals once carried raw materials and finished goods between industrial towns. As road and rail networks expanded, many waterways lost their commercial role and fell into disrepair. In some regions, restoration groups have cleaned polluted sections, repaired towpaths and adapted old warehouses for public use. Supporters point to recreation, tourism and improved habitats as benefits. Critics note that restoration can be costly and may increase visitor pressure on fragile areas. Projects that involve local residents from the planning stage are more likely to identify practical priorities and protect valued features.',qs:[
['Why did many canals decline?',['Road and rail networks expanded','Factories stopped using materials','Waterways became mountains','Tourism disappeared completely'],0,'The passage connects decline with expanding alternatives.'],
['What have restoration groups done?',['Cleaned waterways and repaired paths','Built airports','Removed all warehouses','Closed public access'],0,'These actions are listed in the passage.'],
['Which benefits are mentioned?',['Recreation, tourism and habitats','Lower school fees','More road capacity','Faster air travel'],0,'The passage names these three benefits.'],
['What concern do critics raise?',['Cost and pressure from visitors','Too few historic buildings','Lack of road signs','Excessive rainfall'],0,'Both cost and visitor pressure are mentioned.'],
['What can local involvement improve?',['Identifying priorities and protecting valued features','Guaranteeing free construction','Removing all project costs','Preventing any visitors'],0,'The final sentence explains the value of local involvement.']]},
{title:'Sleep and the learning process',text:'Sleep plays an important role in how people remember new information. During rest, the brain processes experiences and helps stabilise some memories. This does not mean that simply sleeping longer guarantees better academic results. Regular routines, a suitable sleep environment and time for revision also matter. Researchers studying students have found that irregular schedules can make concentration more difficult. They therefore recommend treating sleep as part of a balanced study plan rather than as a substitute for preparation or active learning.',qs:[
['What role does sleep play?',['It helps process and stabilise memories','It replaces all revision','It guarantees top marks','It prevents new information'],0,'The passage describes memory processing during rest.'],
['What does the writer say about longer sleep?',['It does not guarantee better results by itself','It always improves every subject','It makes revision unnecessary','It removes the need for routines'],0,'The passage explicitly rejects this guarantee.'],
['What can irregular schedules affect?',['Concentration','Library opening hours','Exam dates','Internet speed'],0,'Researchers link irregular schedules to concentration difficulty.'],
['What else is important for learning?',['Routines and revision','Avoiding all breaks','Studying only at night','Removing the sleep environment'],0,'Both are named as relevant factors.'],
['How should sleep be treated?',['As part of a balanced study plan','As a replacement for learning','As unrelated to memory','As the only measure of ability'],0,'This is the concluding recommendation.']]},
{title:'The economics of repairing electronics',text:'Electronic devices are often replaced when a relatively small component fails. Repair advocates argue that access to spare parts, clear manuals and affordable repair services can extend product life. Manufacturers sometimes respond that compact designs and specialised components make repairs difficult. Some governments have introduced rules requiring clearer information or longer availability of parts. However, repair is not always the best option: an old device may use excessive energy or no longer receive security updates. Consumers therefore need reliable information to compare repair, reuse and replacement.',qs:[
['Why are devices sometimes replaced?',['A small component has failed','They are always too old','Manuals are too clear','Spare parts are unlimited'],0,'The opening sentence describes this situation.'],
['What can extend a device’s life?',['Parts, manuals and affordable repairs','More advertising','Sealed components','Shorter warranties only'],0,'These supports are listed by repair advocates.'],
['Why can repairs be difficult?',['Compact designs and specialised parts','Devices are too large','Consumers have too much information','All parts are standard'],0,'The passage names these design issues.'],
['When might replacement be reasonable?',['When an old device lacks security updates','Whenever a new colour appears','If a manual exists','When repair is always free'],0,'Security support is given as one consideration.'],
['What do consumers need?',['Reliable information to compare options','A rule to repair every device','No information about energy use','Only manufacturer advertising'],0,'The final sentence calls for reliable comparisons.']]},
{title:'How scientific maps are made',text:'Maps used in scientific research are not simply pictures of the world. They combine measurements, decisions about scale and choices about which features to display. A map of vegetation, for instance, may use satellite images alongside observations made on the ground. Before the information is published, researchers check for gaps and differences in measurement methods. The map’s legend and notes are essential because they explain what the colours and symbols represent. Without this context, readers may draw conclusions that the data cannot support.',qs:[
['What do scientific maps combine?',['Measurements and choices about presentation','Only artistic drawings','Personal opinions alone','Road names exclusively'],0,'The passage lists measurements, scale and feature selection.'],
['What might a vegetation map use?',['Satellite images and ground observations','Only historical paintings','Traffic cameras only','Weather forecasts alone'],0,'Both sources are mentioned.'],
['Why do researchers check the data?',['To find gaps and inconsistent methods','To add decorative colours','To remove the legend','To change the landscape'],0,'The passage says they check gaps and measurement differences.'],
['What does a legend explain?',['The meaning of colours and symbols','The age of the researcher','The map’s printing cost','The location of every laboratory'],0,'This is the role of the legend.'],
['What risk exists without context?',['Readers may make unsupported conclusions','Maps become physically larger','Measurements improve automatically','Symbols disappear'],0,'The final sentence warns about unsupported conclusions.']]},
{title:'Designing quieter learning spaces',text:'Noise in schools and universities can affect concentration, particularly during tasks that require reading or detailed thought. Architects increasingly consider sound when planning classrooms, libraries and shared study areas. Soft surfaces can reduce echoes, while doors and partitions may limit noise travelling between spaces. Yet complete silence is not suitable for every activity: group discussion and collaborative projects require conversation. Effective design therefore offers a range of spaces, allowing learners to choose an environment that matches the task. Staff guidance and shared expectations also help maintain appropriate noise levels.',qs:[
['What can noise affect?',['Concentration','Building height','School uniforms','Transport fares'],0,'The first sentence links noise to concentration.'],
['How can soft surfaces help?',['By reducing echoes','By increasing traffic','By blocking daylight','By creating more desks'],0,'The passage says soft surfaces reduce echoes.'],
['Why is complete silence not always suitable?',['Some tasks require discussion','All learners dislike quiet','Partitions prevent learning','Libraries need music'],0,'Group work requires conversation.'],
['What does effective design provide?',['A range of spaces for different tasks','One identical room for everyone','Only silent rooms','No shared areas'],0,'The passage recommends varied environments.'],
['What else helps manage noise?',['Staff guidance and shared expectations','Removing all doors','Increasing class size','Turning off all lights'],0,'The final sentence mentions these supports.']]},
{title:'The return of traditional markets',text:'In some towns, traditional markets have adapted to competition from large supermarkets and online shopping. Rather than relying only on low prices, market organisers have highlighted local produce, specialist knowledge and direct contact between sellers and customers. Some have introduced digital directories and improved facilities while retaining familiar stalls. Success varies, however, and markets may struggle with high rents or limited public transport. Local authorities can support them through accessible locations, clear regulations and events that attract a wider range of visitors.',qs:[
['How have some markets responded to competition?',['By emphasising local products and personal service','By selling only imported goods','By closing traditional stalls','By avoiding all improvements'],0,'The passage describes these points of difference.'],
['What modern feature have some markets introduced?',['Digital directories','Private airports','Factory lines','University courses'],0,'Digital directories are specifically mentioned.'],
['Which difficulties can markets face?',['High rents and limited transport','Too many free parking spaces','A lack of online shopping','Excessive school holidays'],0,'Both difficulties are listed.'],
['How can local authorities help?',['With accessible locations and clear regulations','By banning visitors','By removing public transport','By limiting events'],0,'The final sentence gives these measures.'],
['What is the passage mainly about?',['How traditional markets adapt and what support they need','The history of supermarkets only','How to grow vegetables','The decline of all town centres'],0,'It covers adaptation and support.']]},
{title:'Measuring the health of rivers',text:'River health cannot be judged by appearance alone. Clear water may still contain pollutants, while naturally muddy water may support a healthy ecosystem. Scientists examine several indicators, including oxygen levels, nutrients, small aquatic organisms and the presence of particular fish species. Measurements taken repeatedly are more useful than a single visit because river conditions change with rainfall and season. Community monitoring can add observations from many locations, but volunteers need consistent methods and suitable equipment. Combining these sources gives a more complete picture of river conditions.',qs:[
['Why is appearance insufficient?',['Clear water may still be polluted','All muddy water is unsafe','Fish cannot live in clear water','Rivers never change'],0,'The passage gives clear water as an example.'],
['What do scientists examine?',['Several environmental indicators','Only water colour','Nearby house prices','The number of bridges'],0,'Multiple indicators are listed.'],
['Why are repeated measurements useful?',['Conditions change with rainfall and season','One visit is always inaccurate','Equipment cannot measure oxygen','Fish never move'],0,'The passage explains seasonal and rainfall variation.'],
['What do volunteers need?',['Consistent methods and suitable equipment','No training or tools','Only photographs','A separate river'],0,'These requirements are stated.'],
['What gives a fuller picture?',['Combining different sources of information','Using appearance alone','Measuring only once','Ignoring community observations'],0,'The final sentence supports combining sources.']]}
];

const speakingPrompts = {
  1: ['Do you work or study?','What do you enjoy doing in your free time?','How often do you use the internet?','Do you prefer studying alone or with others?','What kind of music do you enjoy?','Do you like learning languages?','What is your favourite time of day?','How do you usually travel around your town?','Do you enjoy cooking?','How often do you read?','What kind of weather do you prefer?','Do you like taking photographs?','Where do you usually study?','Do you prefer mornings or evenings?','What apps do you use most often?','Do you enjoy visiting museums?','How do you celebrate special occasions?','What subject did you enjoy at school?','Do you like making plans?','What do you usually do at weekends?'],
  2: ['Describe a skill you would like to learn.','Describe a place where you feel comfortable.','Describe a person who has helped you.','Describe a memorable journey.','Describe a book or film you enjoyed.','Describe something useful you own.','Describe a time you solved a problem.','Describe a celebration you enjoyed.','Describe a teacher who influenced you.','Describe a website you find useful.','Describe a goal you hope to achieve.','Describe an interesting conversation.','Describe a time you helped someone.','Describe a quiet place you like.','Describe a piece of technology you use daily.','Describe a new activity you tried.','Describe a time you learned from a mistake.','Describe a public event you attended.','Describe a person with an interesting job.','Describe something you do to relax.'],
  3: ['Why do some people find it difficult to learn new skills?','How has technology changed the way people communicate?','Should schools focus more on practical skills?','What makes a city a good place for young people?','Do people have less free time than in the past?','How can communities encourage people to read?','Why do people have different attitudes towards change?','How might workplaces change in the future?','Is it better to learn independently or in groups?','How can governments make cities more liveable?','Why is preserving local culture important?','Do advertisements influence what people buy?','How has travel changed people’s attitudes?','Should public spaces be designed for all age groups?','What are the benefits and drawbacks of remote learning?','Why do some people prefer living in large cities?','How can schools encourage creativity?','Does technology always make communication easier?','What responsibilities do people have towards the environment?','How important is lifelong learning?']
};
const sampleAnswer = 'I think it depends on the situation. One important reason is that it gives people more opportunities to learn from different perspectives. For example, students can share ideas, explain difficult topics and develop their communication skills. Overall, I believe the benefits are significant when people use these opportunities effectively.';

export default function FeatureHub({session, profile, progress, isAdmin, supabase, onMessage, initialTab='speaking', allowedTabs=null, compact=false}) {
  const [tab,setTab] = useState(initialTab);
  const [card,setCard] = useState(0);
  const [flipped,setFlipped] = useState(false);
  const [answer,setAnswer] = useState('');
  const [recording,setRecording] = useState(false);
  const [transcript,setTranscript] = useState('');
  const [prompt,setPrompt] = useState(0);
  const [speakingPart,setSpeakingPart] = useState('1');
  const [quiz,setQuiz] = useState({});
  const [ieltsMode,setIeltsMode] = useState('questions');
  const [readingAnswers,setReadingAnswers] = useState({});
  const [readingSubmitted,setReadingSubmitted] = useState(false);
  const [readingSet,setReadingSet] = useState(0);
  const [submitted,setSubmitted] = useState(false);
  const [posts,setPosts] = useState([]);
  const [post,setPost] = useState('');
  const [loadingPosts,setLoadingPosts] = useState(false);
  const [streak,setStreak] = useState(0);

  useEffect(()=>{
    const today = new Date().toISOString().slice(0,10);
    const key = 'speakup-streak';
    let old = {day:'',count:0};
    try { old = JSON.parse(localStorage.getItem(key) || '{"day":"","count":0}'); } catch {}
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
      if(alive && error) onMessage?.(`Community error: ${error.message}`);
      if(alive) setLoadingPosts(false);
    })();
    return ()=>{alive=false};
  },[session,supabase]);

  const xp = progress.length * 25;
  const score = useMemo(()=>questions.reduce((n,q,i)=>n+(quiz[i]===q.correct?1:0),0),[quiz]);
  const readingQuestions = readingLibrary[readingSet].qs.map(([q,a,correct,why])=>({q,a,correct,why}));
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

  async function publishPost(e){
    e.preventDefault();
    if(!session){onMessage?.('Sign in to join the community.');return;}
    const body=post.trim();
    if(body.length<3 || body.length>500){onMessage?.('Posts must be between 3 and 500 characters.');return;}
    const {data,error}=await supabase.from('community_posts').insert({body,author_name:profile?.display_name||'Learner',user_id:session.user.id}).select('id,body,created_at,author_name').single();
    if(error){onMessage?.(`Community error: ${error.message}`);return;}
    setPosts(p=>[data,...p]);setPost('');
  }

  const tabs=[
    ['speaking','Speaking',Mic],['vocabulary','Flashcards',BookOpen],['ielts','IELTS mock',GraduationCap],
    ['community','Community',Users],['progress','My progress',Award]
  ].filter(([id])=>!allowedTabs || allowedTabs.includes(id));

  return <section className="feature-hub section-wrap" id="features">
    {!compact && <div className="feature-heading"><div className="eyebrow dark-eyebrow">YOUR LEARNING TOOLKIT</div><h2>More ways to <em>grow.</em></h2><p>Practise a little every day. Your progress stays yours.</p></div>}
    {!compact && <div className="feature-tabs">{tabs.map(([id,label,Icon])=><button key={id} className={tab===id?'feature-tab active':'feature-tab'} onClick={()=>setTab(id)}><Icon size={16}/>{label}</button>)}</div>}

    {tab==='speaking' && <div className="speaking-studio">
      <div className="feature-panel-copy"><span className="feature-kicker"><Mic size={15}/> SPEAKING STUDIO</span><h3>Build confidence, one answer at a time.</h3><p>Practise IELTS Speaking Parts 1, 2 and 3 with questions and useful guidance.</p></div>
      <div className="speaking-studio-controls">
        <div className="ielts-mode-tabs">{['1','2','3'].map(part=><button key={part} className={speakingPart===part?'active':''} onClick={()=>{setSpeakingPart(part);setPrompt(0);setAnswer('');setTranscript('')}}>Part {part}</button>)}</div>
        <div className="prompt-card"><small>{speakingPart==='1'?'SHORT QUESTIONS · 4–5 MINUTES':speakingPart==='2'?'LONG TURN · 1–2 MINUTES':'DISCUSSION · 4–5 MINUTES'}</small><strong>{speakingPrompts[speakingPart][prompt%speakingPrompts[speakingPart].length]}</strong><button onClick={()=>{setPrompt((prompt+1)%speakingPrompts[speakingPart].length);setAnswer('');setTranscript('')}}>Next question <ChevronRight size={15}/></button></div>
        {speakingPart==='2' && <div className="reading-instructions"><strong>IELTS Part 2 tip</strong><span>Take up to 1 minute to prepare. Make brief notes about who, what, when, where and why.</span></div>}
        <div className="practice-card"><label>Your practice answer</label><textarea value={answer||transcript} onChange={e=>{setAnswer(e.target.value);setTranscript('')}} placeholder="Type your answer or use the microphone if your browser supports speech recognition..." rows="6"/><div className="practice-actions"><button className="btn btn-dark" onClick={startSpeech} disabled={recording}><Mic size={16}/>{recording?'Listening…':'Dictate answer'}</button><button className="btn btn-lime" onClick={()=>{setAnswer('');setTranscript('')}}>Clear</button></div><p className="practice-tip">Self-review: Did you answer directly? Explain your ideas? Give a relevant example? Use varied vocabulary and clear linking phrases?</p></div>
        <div className="speaking-review"><strong><BookOpen size={16}/> Example answer structure</strong><p><b>1. Answer:</b> Give your main idea clearly.</p><p><b>2. Explain:</b> Add a reason or detail.</p><p><b>3. Example:</b> Include a specific example.</p><p><b>4. Extend:</b> Add a result, contrast or personal reflection.</p><details><summary>Show a sample response</summary><p>{sampleAnswer}</p><small>Use this as a structure example, not something to memorise.</small></details></div>
      </div>
    </div>}

    {tab==='vocabulary' && <div className="feature-panel flashcard-panel"><div><span className="feature-kicker">VOCABULARY BUILDER</span><h3>One useful word at a time.</h3><p>Tap the card to reveal its meaning and example.</p></div><button className="flashcard" onClick={()=>setFlipped(v=>!v)}><span>{flipped?'MEANING & EXAMPLE':'WORD'}</span><strong>{flipped?<>{cards[card][1]}<small>{cards[card][2]}</small></>:cards[card][0]}</strong><small>Tap to {flipped?'see the word':'flip the card'}</small></button><div className="flashcard-controls"><button onClick={()=>{setCard((card+cards.length-1)%cards.length);setFlipped(false)}}><ChevronLeft/> Previous</button><span>{card+1} / {cards.length}</span><button onClick={()=>{setCard((card+1)%cards.length);setFlipped(false)}}>Next <ChevronRight/></button></div></div>}


    {tab==='community' && <div className="feature-panel community-panel">
      <div><span className="feature-kicker"><Users size={15}/> SPEAKUP COMMUNITY</span><h3>Learn together.</h3><p>Share a study tip, ask a learning question or encourage another learner. Keep posts respectful and avoid sharing private information.</p></div>
      {!session ? <div className="community-empty"><strong>Join the conversation</strong><p>Sign in to read and publish community posts.</p></div> : <>
        <form className="community-compose" onSubmit={publishPost}><label htmlFor="community-post">Your post</label><textarea id="community-post" value={post} onChange={e=>setPost(e.target.value)} maxLength={500} minLength={3} placeholder="What are you learning today?" rows="3"/><div className="community-compose-footer"><small>{post.length}/500 characters</small><button className="btn btn-dark" disabled={post.trim().length<3}>Publish post</button></div></form>
        <div className="community-feed"><div className="card-heading"><h3>Recent posts</h3><span>{posts.length} shown</span></div>
          {loadingPosts ? <p>Loading community posts…</p> : posts.length===0 ? <p>It's quiet here. Be the first to share something!</p> : posts.map(item=><article className="community-post" key={item.id}><div className="community-post-meta"><strong>{item.author_name||'Learner'}</strong><time>{item.created_at?new Date(item.created_at).toLocaleString():''}</time></div><p>{item.body}</p>{isAdmin&&<button className="community-delete" onClick={async()=>{const {error}=await supabase.from('community_posts').delete().eq('id',item.id);if(error)onMessage?.('Could not remove this post.');else setPosts(p=>p.filter(x=>x.id!==item.id));}}>Remove post</button>}</article>)}
        </div>
      </>}
    </div>}

    {tab==='progress' && <div className="feature-panel progress-panel">
      <div><span className="feature-kicker"><Award size={15}/> YOUR LEARNING JOURNEY</span><h3>Every lesson counts.</h3><p>Your saved lesson completions and practice activity at a glance.</p></div>
      <div className="progress-summary-grid"><div><small>LESSONS COMPLETED</small><strong>{progress.length}</strong></div><div><small>EXPERIENCE POINTS</small><strong>{xp} XP</strong></div><div><small>CURRENT VISIT STREAK</small><strong><Flame size={18}/> {streak} day{streak===1?'':'s'}</strong></div></div>
      <div className="progress-milestones"><h4>Milestones</h4>{[{n:1,label:'First steps',desc:'Complete your first lesson.'},{n:5,label:'Building momentum',desc:'Complete five lessons.'},{n:10,label:'Consistent learner',desc:'Complete ten lessons.'},{n:20,label:'Learning champion',desc:'Complete twenty lessons.'}].map(m=><div className={progress.length>=m.n?'milestone reached':'milestone'} key={m.n}><CheckCircle2 size={19}/><span><b>{m.label}</b><small>{m.desc}</small></span><strong>{Math.min(progress.length,m.n)}/{m.n}</strong></div>)}</div>
      {!session&&<p className="practice-tip">Sign in to save lesson progress across visits.</p>}
    </div>}

    {tab==='ielts' && <div className="feature-panel quiz-panel">
      <div><span className="feature-kicker">IELTS PREPARATION</span><h3>Practise with IELTS-style tasks.</h3><p>Original practice material modelled on IELTS task formats and difficulty. These are not copied official test questions and do not produce an official band score.</p></div>
      <div className="ielts-mode-tabs"><button className={ieltsMode==='questions'?'active':''} onClick={()=>setIeltsMode('questions')}>Language & skills</button><button className={ieltsMode==='reading'?'active':''} onClick={()=>setIeltsMode('reading')}>Reading test</button></div>
      {ieltsMode==='questions'?<div className="ielts-question-bank"><p className="practice-tip">12 multiple-choice questions · Grammar, vocabulary and academic language</p>{questions.map((q,i)=><div className="quiz-question" key={i}><strong>{i+1}. {q.q}</strong>{q.a.map((a,j)=><label key={j}><input type="radio" name={'q'+i} checked={quiz[i]===j} onChange={()=>{setQuiz(p=>({...p,[i]:j}));setSubmitted(false)}}/>{a}</label>)}{submitted&&<p className={quiz[i]===q.correct?'correct':'incorrect'}>{quiz[i]===q.correct?'Correct. ':'Review: '}{q.why}</p>}</div>)}<button className="btn btn-dark" onClick={()=>setSubmitted(true)}>Check answers</button>{submitted&&<strong className="quiz-score">Your result: {score} / {questions.length}</strong>}</div>:<div className="reading-test">
        <div className="reading-library-bar"><div><strong>Academic Reading library</strong><small>15 original IELTS-style practice passages</small></div><select value={readingSet} onChange={e=>{setReadingSet(Number(e.target.value));setReadingAnswers({});setReadingSubmitted(false)}}>{readingLibrary.map((item,i)=><option key={i} value={i}>Passage {i+1}: {item.title}</option>)}</select></div>
        <div className="reading-instructions"><strong>IELTS Academic Reading · Passage {readingSet+1} of {readingLibrary.length}</strong><span>Suggested time: 12 minutes · 5 questions</span></div>
        <article className="reading-passage"><h4>{readingLibrary[readingSet].title}</h4><p>{readingLibrary[readingSet].text}</p></article>
        {readingQuestions.map((q,i)=><div className="quiz-question" key={i}><strong>{i+1}. {q.q}</strong>{q.a.map((a,j)=><label key={j}><input type="radio" name={'r'+i} checked={readingAnswers[i]===j} onChange={()=>{setReadingAnswers(p=>({...p,[i]:j}));setReadingSubmitted(false)}}/>{a}</label>)}{readingSubmitted&&<p className={readingAnswers[i]===q.correct?'correct':'incorrect'}>{readingAnswers[i]===q.correct?'Correct. ':'Review: '}{q.why}</p>}</div>)}
        <div className="reading-actions"><button className="btn btn-dark" onClick={()=>setReadingSubmitted(true)}>Submit answers</button><button className="btn btn-lime" onClick={()=>{setReadingSet((readingSet+1)%readingLibrary.length);setReadingAnswers({});setReadingSubmitted(false)}}>Next passage <ChevronRight size={15}/></button></div>{readingSubmitted&&<strong className="quiz-score">Reading result: {readingScore} / {readingQuestions.length}</strong>}
      </div>}
    </div>}
  </section>;
}
