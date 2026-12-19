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
  1: [
    'Do you work or study?','What do you enjoy doing in your free time?','How often do you use the internet?','Do you prefer studying alone or with others?','What kind of music do you enjoy?','Do you like learning languages?','What is your favourite time of day?','How do you usually travel around your town?','Do you enjoy cooking?','How often do you read?','What kind of weather do you prefer?','Do you like taking photographs?','Where do you usually study?','Do you prefer mornings or evenings?','What apps do you use most often?','Do you enjoy visiting museums?','How do you celebrate special occasions?','What subject did you enjoy at school?','Do you like making plans?','What do you usually do at weekends?',
    'Do you enjoy spending time outdoors?','What is your favourite room at home?','Do you often meet your friends?','What do you usually have for breakfast?','Do you like wearing comfortable clothes?','How often do you use public transport?','What do you do when you have a day off?','Do you prefer hot or cold drinks?','Is your hometown a good place for young people?','Do you keep a diary or make notes?','What kind of films do you enjoy?','Do you like shopping?','How often do you exercise?','Do you prefer texting or calling?','What is your favourite season?','Do you enjoy learning about history?','Are you good at remembering names?','What makes a café or restaurant pleasant?','Do you like plants or flowers?','How do you usually spend your evenings?','Do you prefer travelling by train or by car?','What household task do you dislike?','Do you enjoy trying new food?','How often do you visit relatives?','What do you usually do to relax?','Do you like working in a team?','What is one thing you would like to improve?','Do you enjoy watching sports?','Is it easy to find quiet places where you live?','What do you usually do online?','Do you prefer new or old buildings?','How important is punctuality to you?','Do you like rainy days?','What kind of books do you find interesting?','Do you enjoy drawing or painting?','How do you remember important dates?','Do you prefer a busy or quiet lifestyle?','What was your favourite game as a child?','Do you often listen to podcasts?','What do you usually do during school holidays?','Do you like visiting new places in your town?','How important is music in your daily life?','Do you prefer studying in the morning or at night?','What is something you collect or would like to collect?','Do you enjoy helping other people?','What kind of weather is best for outdoor activities?','Do you like taking part in competitions?','How often do you use a computer?','What makes a good friend?','Do you prefer eating at home or outside?','Is there a skill you use every day?','Do you like planning trips in advance?','What do you usually do when you feel bored?','Do you enjoy going to markets?','What is your favourite way to celebrate your birthday?','Do you prefer listening to music with headphones?','How often do you learn something outside school?','What public place do you visit most often?','Do you like keeping your room tidy?','What is one thing you use every single day?'
  ],
  2: [
    'Describe a skill you would like to learn.','Describe a place where you feel comfortable.','Describe a person who has helped you.','Describe a memorable journey.','Describe a book or film you enjoyed.','Describe something useful you own.','Describe a time you solved a problem.','Describe a celebration you enjoyed.','Describe a teacher who influenced you.','Describe a website you find useful.','Describe a goal you hope to achieve.','Describe an interesting conversation.','Describe a time you helped someone.','Describe a quiet place you like.','Describe a piece of technology you use daily.','Describe a new activity you tried.','Describe a time you learned from a mistake.','Describe a public event you attended.','Describe a person with an interesting job.','Describe something you do to relax.',
    'Describe a friend you enjoy spending time with.','Describe a gift that was important to you.','Describe a journey you would like to take.','Describe a time you were proud of yourself.','Describe a useful app on your phone.','Describe a meal you really enjoyed.','Describe a place in your country that tourists should visit.','Describe a time you had to wait for something.','Describe an object you have kept for a long time.','Describe a person who speaks another language well.','Describe a memorable day at school.','Describe a time you made a difficult decision.','Describe a sport or game you would like to try.','Describe a photograph that means something to you.','Describe a time someone gave you good advice.','Describe a shop you often visit.','Describe a subject you would like to study in the future.','Describe a time you worked with other people.','Describe a place where you go to concentrate.','Describe a film you would recommend to a friend.','Describe an achievement you worked hard for.','Describe a time the weather changed your plans.','Describe a person you admire for their creativity.','Describe a tradition in your family or community.','Describe an item you would like to buy.','Describe a time you got lost.','Describe an activity you do with your family.','Describe a useful thing you learned outside school.','Describe a building that impressed you.','Describe a time you received unexpected news.','Describe a hobby you would recommend to others.','Describe a journey that did not go as planned.','Describe a person who taught you something practical.','Describe a memorable meal with other people.','Describe a time you had to speak in front of a group.','Describe a website or online resource that helped you.','Describe a natural place you would like to explore.','Describe a time you changed your opinion.','Describe a small business you find interesting.','Describe a rule you think is important.','Describe a time you organised an event.','Describe a language you would like to speak fluently.','Describe a time you supported a friend.','Describe an interesting animal you have seen.','Describe a decision that improved your daily routine.','Describe a piece of music connected to a memory.','Describe a time you learned to use new technology.','Describe a person whose work benefits society.','Describe a place you would like to revisit.','Describe a challenge you would like to take on.','Describe a time you found something you had lost.','Describe an important message you received.','Describe a useful object you would design.','Describe a time you made someone laugh.','Describe a project you completed with others.','Describe a public service people rely on.','Describe an experience that made you more confident.','Describe a time you discovered something interesting.','Describe a book you would like to read.','Describe a change you would make to your neighbourhood.','Describe a time you had to adapt to a new situation.','Describe an outdoor activity you enjoy.','Describe a person you would like to meet.','Describe a memorable school project.','Describe something you do to stay organised.','Describe a place where you can learn about local culture.','Describe a time you gave someone a recommendation.','Describe a useful skill for the future.','Describe an occasion when you celebrated success.','Describe a time you solved a problem creatively.','Describe something you would like to teach others.'
  ],
  3: [
    'Why do some people find it difficult to learn new skills?','How has technology changed the way people communicate?','Should schools focus more on practical skills?','What makes a city a good place for young people?','Do people have less free time than in the past?','How can communities encourage people to read?','Why do people have different attitudes towards change?','How might workplaces change in the future?','Is it better to learn independently or in groups?','How can governments make cities more liveable?','Why is preserving local culture important?','Do advertisements influence what people buy?','How has travel changed people’s attitudes?','Should public spaces be designed for all age groups?','What are the benefits and drawbacks of remote learning?','Why do some people prefer living in large cities?','How can schools encourage creativity?','Does technology always make communication easier?','What responsibilities do people have towards the environment?','How important is lifelong learning?',
    'Should children be given homework every day?','How can people balance work and personal life?','What makes a good leader?','Should public transport be free?','Why do some traditions disappear over time?','How can cities reduce traffic congestion?','Do social media platforms improve friendships?','What are the advantages of learning a foreign language?','Should museums be free to enter?','How has online shopping changed local businesses?','Why is teamwork important in education and work?','Should schools teach financial literacy?','How can communities support older residents?','What makes people trust information online?','Are modern lifestyles healthier than those in the past?','How can tourism benefit small communities?','Should governments invest more in public libraries?','Why do people choose to move to another country?','What are the risks of relying too much on technology?','How can people become more environmentally responsible?','Is competition always beneficial?','What role should creativity play in education?','How can employers help workers develop new skills?','Why is it important to protect historic buildings?','Should cities create more parks and green spaces?','How do films and television influence culture?','What can individuals do to reduce food waste?','Should university education be available to everyone?','Why do people have different ideas about success?','How might artificial intelligence change everyday jobs?','What are the benefits of volunteering?','How can schools prepare students for unfamiliar challenges?','Should people spend less time using smartphones?','Why is public speaking difficult for many people?','How can local communities attract visitors?','Do people learn more from success or failure?','What makes a workplace pleasant and productive?','Should governments do more to protect wildlife?','How has technology changed the way people shop?','Why is access to sports facilities important?','Can international travel make people more open-minded?','What are the advantages of living in a small town?','How can people judge whether online information is reliable?','Should students help decide what they learn at school?','Why do some people prefer traditional forms of entertainment?','How can cities become more accessible for everyone?','Does advertising create unnecessary demand?','What can be done to make public spaces safer and more welcoming?','How important is it for companies to act ethically?','Should working from home become more common?','Why do people value cultural festivals?','How can technology support people with disabilities?','What are the disadvantages of depending on cars?','Should schools place greater emphasis on communication skills?','How can young people contribute to their communities?','Why might people resist changes in society?','Is it important for a country to preserve regional languages?','How can businesses reduce their environmental impact?','What makes scientific information understandable to the public?','Should cities limit the number of cars in their centres?','How do hobbies contribute to people’s wellbeing?','Why is cooperation between countries necessary?','What are the strengths and weaknesses of online education?','How can people make better use of their free time?','Should famous people be expected to act as role models?','How might transport develop over the next fifty years?','Why do some communities have stronger social connections than others?','What is the best way to encourage people to read more?'
  ]
};
function getSpeakingGuide(question, part) {
  const q = question.toLowerCase();
  const topic = question.replace(/^(do you |what |how often |how much |how many |where |when |which |why |is it |are you |can you |should |would you |describe )/i, '').replace(/[?!.]$/, '').trim();
  const focus = /why|reason|important|benefit|advantage|disadvantage|should|how has|how can|what makes|what are/.test(q)
    ? 'Give a clear position, explain why it matters, then support it with a real or realistic example.'
    : /describe/.test(q)
      ? 'Tell the story in a clear order: introduce it, add details, explain why it mattered, and finish with your reflection.'
      : 'Answer the exact question first, then add one reason and one specific detail. Avoid giving a long introduction.';
  const sample = part === '1'
    ? 'Yes, I do, especially when I have some free time. The main reason is that it helps me relax and gives me something interesting to focus on. For example, I usually make time for it a few times a week. So, I would say it is a useful part of my routine.'
    : part === '2'
      ? 'I’d like to talk about an experience that stands out in my memory. It happened a while ago, when I had the opportunity to try something new. At first, I wasn’t completely sure what to expect, but I prepared carefully and gradually became more confident. What made it memorable was the people involved and what I learned from the experience. Looking back, it taught me to be more open to new challenges, and that is why I still remember it.'
      : 'I would argue that this depends on people’s circumstances, but there are several important factors to consider. One reason is that it can create opportunities while also requiring people to adapt. For instance, schools and workplaces may introduce new approaches, but these are most effective when people receive proper support. Overall, I believe a balanced approach is usually the most practical solution.';
  return { topic, focus, sample };
}

function analyseSpeakingAnswer(value, part) {
  const text = (value || '').trim();
  const words = text ? text.split(/\\s+/).filter(Boolean) : [];
  const lower = text.toLowerCase();
  const notes = [];
  if (!text) return { count: 0, notes: ['Write or dictate an answer first. Your review will appear here.'] };
  const minimum = part === '1' ? 20 : part === '2' ? 90 : 45;
  if (words.length < minimum) notes.push(part === '2'
    ? 'Part 2 needs a much longer talk. Aim to speak for 1–2 minutes and develop each cue-card point.'
    : 'Your answer is quite short. Add another explanation or a specific example so your idea is developed.');
  else notes.push('Good start: you have enough material to develop your response. Check that every sentence answers the question.');
  if (!/because|since|as a result|the reason/.test(lower)) notes.push('Add a reason. Example: “I enjoy it because it gives me a chance to learn something new.”');
  if (!/for example|for instance|such as/.test(lower)) notes.push('Include a concrete example. Example: “For instance, last week I…”');
  if ((lower.match(/\\b(um|uh|like|you know)\\b/g) || []).length >= 3) notes.push('You may be relying on fillers. Pause briefly instead of repeating “um”, “like” or “you know”.');
  if (/\\bi am agree\\b/.test(lower)) notes.push('Correction: say “I agree”, not “I am agree”.');
  if (/\\bhe go\\b|\\bshe go\\b/.test(lower)) notes.push('Grammar check: in the present simple, use “he goes” or “she goes”.');
  if (/\\byesterday i go\\b/.test(lower)) notes.push('Tense correction: for a finished past event, say “Yesterday, I went…”.');
  if (/\\bmore better\\b/.test(lower)) notes.push('Correction: say “better”, not “more better”.');
  if (/\\bpeople is\\b/.test(lower)) notes.push('Subject–verb agreement: say “people are”, not “people is”.');
  if (!/[.!?]$/.test(text)) notes.push('Try finishing with a complete concluding sentence rather than stopping abruptly.');
  notes.push('These are automatic practice checks, not an official IELTS band score or a complete grammar assessment.');
  return { count: words.length, notes };
}

export default function FeatureHub({session, profile, progress, isAdmin, supabase, onMessage, initialTab='speaking', allowedTabs=null, compact=false}) {
  const [tab,setTab] = useState(initialTab);
  const [card,setCard] = useState(0);
  const [flipped,setFlipped] = useState(false);
  const [answer,setAnswer] = useState('');
  const [reviewRequested,setReviewRequested] = useState(false);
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
  const currentSpeakingQuestion = speakingPrompts[speakingPart][prompt%speakingPrompts[speakingPart].length];
  const speakingGuide = getSpeakingGuide(currentSpeakingQuestion, speakingPart);
  const speakingFeedback = analyseSpeakingAnswer(answer || transcript, speakingPart);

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
        <div className="ielts-mode-tabs">{['1','2','3'].map(part=><button key={part} className={speakingPart===part?'active':''} onClick={()=>{setSpeakingPart(part);setPrompt(0);setAnswer('');setTranscript('');setReviewRequested(false)}}>Part {part}</button>)}</div>
        <div className="prompt-card"><small>{speakingPart==='1'?'SHORT QUESTIONS · 4–5 MINUTES':speakingPart==='2'?'LONG TURN · 1–2 MINUTES':'DISCUSSION · 4–5 MINUTES'}</small><strong>{speakingPrompts[speakingPart][prompt%speakingPrompts[speakingPart].length]}</strong><button onClick={()=>{setPrompt((prompt+1)%speakingPrompts[speakingPart].length);setAnswer('');setTranscript('');setReviewRequested(false)}}>Next question <ChevronRight size={15}/></button></div>
        <div className="speaking-review">
          <strong><BookOpen size={16}/> How to answer this question</strong>
          <p><b>Question focus:</b> {speakingGuide.focus}</p>
          {speakingPart==='1' ? <><p><b>Part 1 method:</b> Answer in 2–4 natural sentences. Give your direct answer, one reason and a small personal detail. Keep it conversational.</p><p><b>Useful language:</b> “I’m quite keen on…”, “One reason is…”, “I usually…”, “It depends on…”</p></> : speakingPart==='2' ? <><p><b>Part 2 method:</b> Use the 1-minute preparation time to note keywords, not full sentences. Speak for 1–2 minutes: introduce the topic, describe details in time order, explain your feelings and finish with why it was memorable.</p><p><b>Useful language:</b> “I’d like to talk about…”, “What I remember most is…”, “At the time…”, “Looking back…”</p></> : <><p><b>Part 3 method:</b> Give a clear opinion, explain the reason, add an example, then consider a contrast or consequence. Develop ideas rather than giving only a yes/no answer.</p><p><b>Useful language:</b> “I would argue that…”, “This is largely because…”, “For instance…”, “Having said that…”</p></>}
          <details><summary>Show a model sample answer</summary><p>{speakingGuide.sample}</p><small>This is a model of structure and language. Adapt it to the exact question and your own experience; do not memorise it.</small></details>
          <details><summary>Common mistakes and how to correct them</summary><p><b>Too short:</b> “Yes.” → “Yes, I do, mainly because it helps me relax. For example, I often do it after school.”</p><p><b>No explanation:</b> “It is useful.” → “It is useful because it saves time and makes information easier to access.”</p><p><b>Unclear example:</b> “For example, many things.” → “For example, last month I used it to prepare a presentation.”</p><p><b>Memorised language:</b> Avoid forcing advanced words into every sentence. Choose clear, natural expressions that fit your meaning.</p></details>
        </div>
        <div className="practice-card"><label>Your practice answer</label><textarea value={answer||transcript} onChange={e=>{setAnswer(e.target.value);setTranscript('');setReviewRequested(false)}} placeholder="Type your answer or use the microphone if your browser supports speech recognition..." rows="6"/><div className="practice-actions"><button className="btn btn-dark" onClick={startSpeech} disabled={recording}><Mic size={16}/>{recording?'Listening…':'Dictate answer'}</button><button className="btn btn-lime" onClick={()=>{setAnswer('');setTranscript('');setReviewRequested(false)}}>Clear</button><button className="btn btn-lime" onClick={()=>setReviewRequested(true)}>Review my answer</button></div><p className="practice-tip">Try to answer directly, explain your idea, add a specific example and finish naturally.</p></div>
        {reviewRequested && <div className="speaking-review speaking-feedback"><strong><CheckCircle2 size={16}/> Your practice review</strong><p><b>Word count:</b> {speakingFeedback.count}</p>{speakingFeedback.notes.map((note,i)=><p key={i}>• {note}</p>)}</div>}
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
