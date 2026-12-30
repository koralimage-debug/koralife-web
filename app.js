"use strict";
const $=id=>document.getElementById(id), by=id=>$(id), topics=[
{id:"marriage",icon:"♡",title:"Marriage & relationships",desc:"Communication, disagreements and respect.",intro:"When you and your partner see time together differently, it can feel lonely or frustrating. If you feel safe, we can start by making room for what each of you needs, without trying to solve everything at once.",a:"Practice a calm opening",b:"Explore a respectful boundary",replyA:"One example: 'I miss having time together. Could we set aside a moment to talk about what each of us needs?' Speak only when it feels safe, and listen without deciding for the other person.",replyB:"A boundary is about your own choices, not controlling your partner. You might say: 'I need us to pause this discussion if we start shouting.' If there is coercion, fear or abuse, prioritize safety and contact a trained local service.",end:"No one has to resolve a relationship in one conversation. Try one safe, respectful step and seek a qualified counselor for recurring or serious conflict."},
{id:"family",icon:"⌂",title:"Family & parenting",desc:"Generations, expectations and connection.",intro:"When you and your family see a big decision differently, balancing closeness with your own independence can be hard. Your needs matter too. If it feels safe, we can explore a way to respect both connection and your choices.",a:"Practice hearing every viewpoint",b:"Think about family boundaries",replyA:"Ask each person what they are hoping for, not what someone else has decided on their behalf. Leave room for differences across generations.",replyB:"Being close to relatives does not mean giving up the right to make safe personal decisions. Decide which conversations you welcome and which you would rather keep private.",end:"Choose one conversation you feel ready for. A qualified family professional is appropriate for serious or persistent concerns."},
{id:"work",icon:"✧",title:"Work & purpose",desc:"Career uncertainty and difficult choices.",intro:"If you're weighing whether to stay in a job or try something new, it is understandable to feel uncertain. We can slow down and think about what matters to you, without rushing a decision.",a:"Consider priorities",b:"Find a small next step",replyA:"Consider what matters to you: stable income, meaningful work, learning, time with family or flexibility. Which tradeoff would you be willing to accept?",replyB:"One manageable step is to gather reliable information or talk to someone with experience, without committing to a big decision today.",end:"Your decision is yours. For employment, legal or financial matters, seek a qualified professional."},
{id:"change",icon:"↗",title:"Life transitions",desc:"New beginnings, migration and change.",intro:"When you are moving somewhere new or starting a different chapter, you may feel hopeful and uncertain at the same time. It is okay to make room for both feelings.",a:"Make room for uncertainty",b:"Keep connections",replyA:"You don't need to feel certain about everything at once. Start by identifying one practical need and one thing that brings you comfort.",replyB:"Consider who you might reach out to in your community, old or new. There is room for new traditions without giving up the old ones.",end:"Pick one small action that feels realistic. Ask a trusted person or appropriate specialist for support when needed."},
{id:"confidence",icon:"◉",title:"Confidence & motivation",desc:"Everyday encouragement and self-worth.",intro:"When things don't go as you hoped, you might feel discouraged. One difficult day does not define your value. You deserve kindness while you find your footing.",a:"Reflect on strengths",b:"Try a manageable step",replyA:"Think of a challenge you have handled in the past. What personal strength or support helped? You may have more resources than today makes it feel.",replyB:"Consider one small task you can complete, or take a pause if rest is what you need. You don't have to earn the right to be treated with kindness.",end:"You deserve support without needing to prove anything. Persistent or severe distress deserves support from a qualified mental health professional."},
{id:"loss",icon:"◌",title:"Grief & loss",desc:"Comfort through difficult days.",intro:"If you're carrying a loss, even ordinary moments can feel different. There is no right way or timetable for grief. We can take a quiet moment for encouragement; if grief feels unmanageable, a qualified professional can help.",a:"Explore gentle support",b:"Remember a connection",replyA:"If it feels right, reach out to a trusted person and ask for company or practical help. It's okay to decline activities that feel overwhelming.",replyB:"People sometimes find comfort in a memory, a ritual they choose or sharing a story with someone they trust. There is no requirement to do any of these.",end:"Grief can take many forms. If you feel unable to cope, or distress persists, a qualified grief or mental health professional can help."},
{id:"illness",icon:"✚",title:"Illness & caregiving",desc:"Encouragement alongside medical care.",intro:"If you're facing illness or caring for someone you love, the uncertainty can be exhausting. You deserve compassion and appropriate medical support. We can reflect on finding comfort and practical help; a qualified doctor should address symptoms and treatment.",a:"Prepare for human support",b:"Find encouragement",replyA:"Consider asking a trusted person to accompany you or help you arrange a medical appointment. Keep medical questions for your qualified healthcare team.",replyB:"You deserve care and kindness. If faith or community matters to you, you can choose to draw on that support alongside medical care.",end:"For serious or worsening symptoms, seek medical care promptly. If there is immediate danger, contact emergency services. Encouragement never replaces treatment."},
{id:"distress",icon:"☁",title:"Feeling low or overwhelmed",desc:"Encouragement and routes to professional help.",intro:"When you're feeling low or overwhelmed, it can be hard to know where to begin. You deserve a listening ear and care from people who can support you. A licensed mental health professional can help with ongoing or serious distress. If you feel unsafe or might hurt yourself, seek immediate human support.",a:"Connect with someone",b:"Explore a small step",replyA:"It can help to tell a trusted person that you are having a difficult time and would like support. A real professional can listen and offer care appropriate to you.",replyB:"You do not have to solve everything today. If possible, consider one manageable everyday action or ask someone to help you arrange professional care.",end:"Please seek qualified mental health support for persistent or serious distress. If you might hurt yourself or someone else, contact local emergency or crisis services now."}
];
topics.push({id:"singleparent",icon:"⌂",title:"Single Mothers & Parents",desc:"Child support resources, skills and independence.",intro:"If you're raising children on your own, you may be carrying responsibilities that others don't always see. You deserve respect, practical support and time for your own goals. You do not have to carry everything alone.",a:"Explore child-support and childcare resources",b:"Think about learning a skill",replyA:"Child support rules depend on where you live and your individual circumstances. A local child-support agency or family-law professional can explain the official process. If contacting someone would feel unsafe, ask a qualified support service first. You can also explore childcare and family assistance resources in the Parent Support area.",replyB:"Start with your strengths and a skill that fits your schedule and interests: digital tools, trade apprenticeships, creative work, administration or services. Compare local demand, recognized qualifications, childcare, transport and total cost before committing. There is no guaranteed income.",end:"Your future belongs to you. Choose one practical next step without putting pressure on yourself. Legal or benefits questions belong to a qualified professional or official agency."});
topics.push({id:"financial",icon:"$",
 title:"Financial crisis & money worries",desc:"Debt, job loss, bills and finding support.",
 intro:"If you're worried about money after losing work, falling behind on bills or facing an unexpected expense, you may feel overwhelmed. Your financial situation does not define your worth. If someone controls your money, prevents you from accessing essentials, or threatens you about finances, this may be financial coercion or economic abuse; you deserve safe, free support. We can explore general encouragement and trustworthy help, not personalized financial, tax, lending or legal advice.",
 a:"I am struggling with essential expenses",b:"I am worried about debt or losing income",
 replyA:"If you are without food, safe housing, utilities or necessary care, seek local human assistance promptly. Official benefit and community support services can help you understand available options. You do not need to provide financial or identity details to this guide.",
 replyB:"A general starting point is to gather information about upcoming bills and income privately, then ask a qualified credit or debt adviser or your financial institution about appropriate options. Be cautious of offers that promise instant money, guaranteed returns or debt relief for an upfront fee. A qualified adviser can help you decide what is appropriate; this guide does not recommend a loan, investment or repayment decision.",
 end:"Financial hardship is not a personal failure. You can seek help without shame. Explore official resources or a qualified adviser in your region; no assistance, funding or financial result is guaranteed."});
topics.push({id:"addiction",icon:"❋",title:"Addiction & Recovery",desc:"Alcohol, substances, gambling, pornography and compulsive habits — private and shame-free.",intro:"If alcohol, drugs or other substances, gambling, pornography, or another habit you keep returning to has started to feel bigger than you, thank you for coming here. You can pour out your heart without fear of judgment. Struggling with something like this does not make you weak, bad or broken, and you do not have to explain or defend yourself. Whatever brought you here today, you deserve kindness, privacy and hope. We can take this one gentle step at a time, and if faith matters to you, prayer can be part of it.",a:"Take one gentle step today",b:"Find confidential recovery support",replyA:"Start small and be kind to yourself. Notice, without judging, what usually comes just before the urge: a time of day, a feeling, a place, certain people or being alone. Then choose one caring action for that moment, such as drinking water, stepping outside, taking a short walk, calling or texting someone you trust, praying, or waiting ten minutes before deciding. If you slip, that is not the end of your story. Begin again with the next hour, not with shame.",replyB:"You do not have to carry this alone, and asking for help is a sign of strength. Confidential support is available. In the United States, the SAMHSA National Helpline is free, confidential and open 24/7 at 1-800-662-4357 (1-800-662-HELP). Peer groups such as Alcoholics Anonymous (AA), Narcotics Anonymous (NA), Gamblers Anonymous and similar recovery fellowships welcome people without judgment, and local recovery support, a doctor or a qualified counselor can help you find a path that fits you. If stopping alcohol, drugs or medication suddenly could be dangerous, or you feel unwell, speak with a doctor or emergency services.",end:"Recovery is often made of small, honest steps, and every new beginning counts. You are worthy of support, patience and hope. If you ever feel unsafe, might harm yourself, or think you may have overdosed, contact local emergency services right away."});
const scripture={
 christian:{text:"God is our refuge and strength, a very present help in trouble.",ref:"Psalm 46:1 · King James Version",url:"https://www.biblegateway.com/passage/?search=Psalm%2046%3A1&version=KJV"},
 muslim:{text:"Surely with hardship comes ease.",ref:"Qur’an 94:6 · short English rendering",url:"https://quran.com/ash-sharh/6"},
 jewish:{text:"The LORD is nigh unto them that are of a broken heart",ref:"Psalms 34:19 · JPS 1917 (excerpt)",url:"https://www.sefaria.org/Psalms.34.19?lang=bi&with=Translations"},
 hindu:{text:"To work alone you have the right, and not to the fruits.",ref:"Bhagavad Gita 2:47 · English translation excerpt",url:"https://heritage.iitk.ac.in/SBG/2.47"},
 buddhist:{text:"hatred ceases by love, this is an old rule.",ref:"Dhammapada 5 · Max Müller translation (excerpt)",url:"https://www.gutenberg.org/files/2017/2017-h/2017-h.htm"}
};
const christianTopics={
 marriage:{text:"let every man be swift to hear, slow to speak, slow to wrath",ref:"James 1:19 · KJV (excerpt)",url:"https://www.biblegateway.com/passage/?search=James%201%3A19&version=KJV"},
 family:{text:"let every man be swift to hear, slow to speak, slow to wrath",ref:"James 1:19 · KJV (excerpt)",url:"https://www.biblegateway.com/passage/?search=James%201%3A19&version=KJV"},
 loss:{text:"Blessed are they that mourn: for they shall be comforted.",ref:"Matthew 5:4 · KJV",url:"https://www.biblegateway.com/passage/?search=Matthew%205%3A4&version=KJV"},
 change:{text:"Fear thou not; for I am with thee",ref:"Isaiah 41:10 · KJV (excerpt)",url:"https://www.biblegateway.com/passage/?search=Isaiah%2041%3A10&version=KJV"}
};
const prayers={
 marriage:"Lord, give us patience to listen, wisdom to speak kindly, and courage to set safe boundaries. Help each person find understanding and the support they need, through Jesus Christ our Lord. Amen.",
 family:"Lord, grant us compassion across generations, the wisdom to respect one another, and the courage to seek help when we need it, through Jesus Christ our Lord. Amen.",
 loss:"Lord, comfort those who grieve. Give them strength for today and people who can walk beside them, through Jesus Christ our Lord. Amen.",
 illness:"Lord, bring comfort and courage during illness. Give wisdom to the healthcare professionals and strength to those giving care. Help us seek the support we need, through Jesus Christ our Lord. Amen.",
 distress:"Lord, bring comfort during difficult moments, give us courage to reach out for help, and guide us toward caring people and qualified support, through Jesus Christ our Lord. Amen.",
 financial:"Lord, grant us strength in uncertainty, peace when worries feel overwhelming, and wisdom and courage to seek trustworthy practical help, through Jesus Christ our Lord. Amen.",
 addiction:"Lord, You see every hidden struggle, and You do not turn away. Give strength for this day and freedom from what has held me captive. When the urge feels strong, be my refuge, steady my heart, and surround me with people who listen with kindness and without shame. Renew a right spirit within me, and give me courage to take one honest step and to receive help, through Jesus Christ our Lord. Amen."
};
const addictionFaithPrayers={christian:{scripture:{text:"Create in me a clean heart, O God; and renew a right spirit within me.",ref:"Psalm 51:10 · King James Version",url:"https://www.biblegateway.com/passage/?search=Psalm%2051%3A10&version=KJV"},prayer:"Lord, You see every hidden struggle, and You do not turn away. Give strength for this day and freedom from what has held me captive. When the urge feels strong, be my refuge, steady my heart, and surround me with people who listen with kindness and without shame. Renew a right spirit within me, and give me courage to take one honest step and to receive help, through Jesus Christ our Lord. Amen."},muslim:{scripture:{text:"Surely with hardship comes ease.",ref:"Qur’an 94:6 · short English rendering",url:"https://quran.com/ash-sharh/6"},prayer:"O Allah, Most Merciful, You know what is hidden in every heart. Grant strength for today, ease after hardship, and freedom from every habit that harms. Protect me in moments of weakness, fill my heart with patience and hope, and guide me to people and help that lead toward healing. O Allah, send peace and blessings upon Prophet Muhammad, and accept this prayer. Ameen."},jewish:{scripture:{text:"Create me a clean heart, O God; and renew a stedfast spirit within me.",ref:"Psalms 51:12 · JPS 1917",url:"https://www.sefaria.org/Psalms.51.12?lang=bi&with=Translations"},prayer:"Holy One, Source of compassion, You are close to those who struggle in secret. Create in me a clean heart and renew a steadfast spirit within me. Give me strength for today, freedom from what binds me, and courage to begin again without shame. Surround me with people who offer kindness and wise help. Blessed are You, Adonai, who gives strength to the weary. Amen."},hindu:{scripture:{text:"One should raise the self by his own mind and not allow the self to sink; for the mind alone is the friend of the self, and the mind alone is the foe of the self.",ref:"Bhagavad Gita 6:5 · Swami Adidevananda translation",url:"https://heritage.iitk.ac.in/SBG/6.5"},prayer:"O Divine, source of strength and compassion, help me raise myself with patience and not let myself sink. Calm my mind when craving arises, free me from habits that bind me, and guide me toward clarity, balance and a steady heart. Bless me with wise companions and the courage to seek help. Om Shanti, Shanti, Shanti."},buddhist:{scripture:{text:"By oneself the evil is done, by oneself one suffers; by oneself evil is left undone, by oneself one is purified.",ref:"Dhammapada 165 · Max Müller translation (excerpt)",url:"https://www.gutenberg.org/files/2017/2017-h/2017-h.htm"},prayer:"With a gentle and mindful heart, may I meet craving with awareness instead of judgment. May I be free from habits that cause suffering, and may each new beginning be met with patience and kindness. May I find wise friends and supportive guides on the path to freedom. May you and all beings be safe, peaceful, and free from suffering."},other:{scripture:null,prayer:"May I be met with kindness instead of shame. May I find strength for today, freedom from what holds me, and people who walk beside me with patience and hope. May peace, clarity, and strength stay with you."}};
const lenses={family:"If family or community expectations matter to you, consider which voices you want involved while protecting your own safety and autonomy.",privacy:"If personal independence and privacy matter to you, choose what you want to share and what you wish to keep private.",faith:"Make room for your chosen traditions without assuming they determine what you must do.",mixed:"You can draw on more than one cultural tradition without having to choose between them."};
let chosen=topics[0],step=0,guide="Maya",approved=false,stream=null,cameraEpoch=0,speaking=false,goal="",action="",paused=false;
const encouragement={
 marriage:"A difficult conversation is not the whole story of a relationship. Respect, safety and your own choices matter. You can take one step without trying to change everything.",
 family:"You can care about your loved ones and still make room for your own needs. Mutual respect takes practice.",
 work:"One challenging day does not erase what you have learned or contributed. It is reasonable to ask for help while you consider what comes next.",
 change:"You do not need to have every answer today. A small act of connection or care can be a beginning.",
 confidence:"Your worth isn't determined by how productive you are or what went wrong today. Treat yourself with the patience you would show someone you care about.",
 loss:"You do not have to hide your grief or meet anyone else's timeline. It is okay to seek company, comfort and qualified support.",
 illness:"You deserve compassion, practical help and appropriate medical care. Asking a doctor or trusted person for support is a meaningful step, not a failure.",
 distress:"Difficult feelings do not diminish your worth. You deserve human support and professional care if distress is serious or ongoing. You do not have to handle it alone."
};
encouragement.singleparent="Being a single parent does not define everything you can become. Your effort, care and ambitions matter. Seeking help is a strength.";
encouragement.financial="Financial pressure can be exhausting, but it does not take away your dignity. You deserve support without judgment. You do not have to resolve every problem today.";encouragement.addiction="Whatever you are struggling with, you are still worthy of love, patience and respect. Many people quietly carry habits they wish they could change, and reaching out, even privately, is a brave and hopeful step. You do not have to fix everything today. One kind moment, one honest breath and one small choice can be enough for now.";
const nextSteps={addiction:[["Choose one caring step for today","Pick one small action for the next urge, such as water, a short walk, a prayer, or a message to someone you trust, and be gentle with yourself if today is hard."],["Reach a trusted person","If it feels safe, tell one person you trust that you would like support. You can share only what you are comfortable sharing."],["Find confidential recovery support","In the United States, the SAMHSA National Helpline, 1-800-662-4357, is free and confidential, 24/7. AA, NA, Gamblers Anonymous and local recovery support are also available, and a doctor can help if stopping suddenly may be unsafe."]],financial:[["Find help with essential needs","Explore official food, housing, utility and benefits resources for your location."],["Prepare for a qualified adviser","Privately note upcoming bills and questions; ask a qualified adviser about your options without sharing account details here."],["Look for work or skills support","Use official employment or community services to learn about available help; no income is guaranteed."]],singleparent:[["Explore official child-support resources","Use Parent Support to find the relevant government agency or legal aid resources."],["Compare training programs","Choose one training option to research, taking cost, childcare and recognized credentials into account."],["Ask for practical support","Consider reaching out to a trusted person, childcare service or qualified family support worker."]],
 marriage:[["Choose a safe time to talk","If it is safe, arrange a short conversation with room for both viewpoints."],["Ask a qualified counselor","Look for a qualified relationship professional who respects your choices."],["Reach out to someone I trust","Consider asking a trusted person to listen or help you seek support."]],
 family:[["Listen to one viewpoint","If safe, invite a family member to share their concern without deciding for them."],["Protect a personal boundary","Reflect on what you do and do not wish to discuss."],["Seek qualified family support","Find a family professional when the concern is serious or persistent."]],
 work:[["Gather information","Identify one question and a reliable person or resource to help answer it."],["Speak with a trusted mentor","Arrange a conversation about your options before making a major decision."],["Get qualified advice","For employment, legal or financial questions, consult a qualified specialist."]],
 change:[["Connect with someone","Consider a call or message to a trusted person or community group."],["Choose one practical task","Pick one safe, manageable task for today."],["Ask for help","Ask a friend, community service or qualified professional for help with the next step."]],
 confidence:[["Do one manageable thing","Choose one small everyday action without judging yourself for how much you achieve."],["Connect with someone","Choose a trusted person you can talk with."],["Seek additional support","Persistent or severe distress deserves support from a qualified mental health professional."]],
 loss:[["Ask someone for company","Consider reaching out to a trusted person and asking them to spend time with you."],["Choose a meaningful ritual","If you want, remember a loved one in a way that feels right to you."],["Seek qualified grief support","Contact a licensed mental health or grief professional if you need more support."]],
 illness:[["Arrange a medical appointment","Contact a qualified doctor or your existing care team. Seek urgent care if symptoms are serious or worsening."],["Ask for practical help","Ask a trusted person to help arrange transport, an appointment or everyday support."],["Find a local specialist","Seek an appropriate healthcare professional; this guide cannot determine what treatment you need."]],
 distress:[["Talk to a trusted person","Reach out to a trusted person and let them know you would like support."],["Arrange professional support","Contact a licensed mental health professional or healthcare provider."],["Find crisis or urgent help","If you are in danger or might hurt yourself, seek immediate local emergency or crisis assistance."]]
};
const open=(d)=>{if(!d.open)d.showModal()};
let studioAudio=null,speechEpoch=0,studioTimer=null;
const studioNarration={"Maya": {"marriage": {"file": "audio/maya-marriage.mp3", "transcript": "When you and your partner see time together differently, it can feel lonely or frustrating. If you feel safe, we can start by making room for what each of you needs, without trying to solve everything at once. What would be helpful for you in this moment?"}, "family": {"file": "audio/maya-family.mp3", "transcript": "When you and your family see a big decision differently, balancing closeness with your own independence can be hard. Your needs matter too. If it feels safe, we can explore a way to respect both connection and your choices. What would be helpful for you in this moment?"}, "work": {"file": "audio/maya-work.mp3", "transcript": "If you're weighing whether to stay in a job or try something new, it is understandable to feel uncertain. We can slow down and think about what matters to you, without rushing a decision. What would be helpful for you in this moment?"}, "change": {"file": "audio/maya-change.mp3", "transcript": "When you are moving somewhere new or starting a different chapter, you may feel hopeful and uncertain at the same time. It is okay to make room for both feelings. What would be helpful for you in this moment?"}, "confidence": {"file": "audio/maya-confidence.mp3", "transcript": "When things don't go as you hoped, you might feel discouraged. One difficult day does not define your value. You deserve kindness while you find your footing. What would be helpful for you in this moment?"}, "loss": {"file": "audio/maya-loss.mp3", "transcript": "If you're carrying a loss, even ordinary moments can feel different. There is no right way or timetable for grief. We can take a quiet moment for encouragement; if grief feels unmanageable, a qualified professional can help. What would be helpful for you in this moment?"}, "illness": {"file": "audio/maya-illness.mp3", "transcript": "If you're facing illness or caring for someone you love, the uncertainty can be exhausting. You deserve compassion and appropriate medical support. We can reflect on finding comfort and practical help; a qualified doctor should address symptoms and treatment. What would be helpful for you in this moment?"}, "distress": {"file": "audio/maya-distress.mp3", "transcript": "When you're feeling low or overwhelmed, it can be hard to know where to begin. You deserve a listening ear and care from people who can support you. A licensed mental health professional can help with ongoing or serious distress. If you feel unsafe or might hurt yourself, seek immediate human support. What would be helpful for you in this moment?"}, "singleparent": {"file": "audio/maya-singleparent.mp3", "transcript": "If you're raising children on your own, you may be carrying responsibilities that others don't always see. You deserve respect, practical support and time for your own goals. You do not have to carry everything alone. What would be helpful for you in this moment?"}, "financial": {"file": "audio/maya-financial.mp3", "transcript": "If you're worried about money after losing work, falling behind on bills or facing an unexpected expense, you may feel overwhelmed. Your financial situation does not define your worth. If someone controls your money, prevents you from accessing essentials, or threatens you about finances, this may be financial coercion or economic abuse; you deserve safe, free support. We can explore general encouragement and trustworthy help, not personalized financial, tax, lending or legal advice. What would be helpful for you in this moment?"}, "addiction": {"file": "audio/maya-addiction.mp3", "transcript": "If alcohol, drugs or other substances, gambling, pornography, or another habit you keep returning to has started to feel bigger than you, thank you for coming here. You can pour out your heart without fear of judgment. Struggling with something like this does not make you weak, bad or broken, and you do not have to explain or defend yourself. Whatever brought you here today, you deserve kindness, privacy and hope. We can take this one gentle step at a time, and if faith matters to you, prayer can be part of it. What would be helpful for you in this moment?"}}, "Daniel": {"marriage": {"file": "audio/daniel-marriage.mp3", "transcript": "When you and your partner see time together differently, it can feel lonely or frustrating. If you feel safe, we can start by making room for what each of you needs, without trying to solve everything at once. What would be helpful for you in this moment?"}, "family": {"file": "audio/daniel-family.mp3", "transcript": "When you and your family see a big decision differently, balancing closeness with your own independence can be hard. Your needs matter too. If it feels safe, we can explore a way to respect both connection and your choices. What would be helpful for you in this moment?"}, "work": {"file": "audio/daniel-work.mp3", "transcript": "If you're weighing whether to stay in a job or try something new, it is understandable to feel uncertain. We can slow down and think about what matters to you, without rushing a decision. What would be helpful for you in this moment?"}, "change": {"file": "audio/daniel-change.mp3", "transcript": "When you are moving somewhere new or starting a different chapter, you may feel hopeful and uncertain at the same time. It is okay to make room for both feelings. What would be helpful for you in this moment?"}, "confidence": {"file": "audio/daniel-confidence.mp3", "transcript": "When things don't go as you hoped, you might feel discouraged. One difficult day does not define your value. You deserve kindness while you find your footing. What would be helpful for you in this moment?"}, "loss": {"file": "audio/daniel-loss.mp3", "transcript": "If you're carrying a loss, even ordinary moments can feel different. There is no right way or timetable for grief. We can take a quiet moment for encouragement; if grief feels unmanageable, a qualified professional can help. What would be helpful for you in this moment?"}, "illness": {"file": "audio/daniel-illness.mp3", "transcript": "If you're facing illness or caring for someone you love, the uncertainty can be exhausting. You deserve compassion and appropriate medical support. We can reflect on finding comfort and practical help; a qualified doctor should address symptoms and treatment. What would be helpful for you in this moment?"}, "distress": {"file": "audio/daniel-distress.mp3", "transcript": "When you're feeling low or overwhelmed, it can be hard to know where to begin. You deserve a listening ear and care from people who can support you. A licensed mental health professional can help with ongoing or serious distress. If you feel unsafe or might hurt yourself, seek immediate human support. What would be helpful for you in this moment?"}, "singleparent": {"file": "audio/daniel-singleparent.mp3", "transcript": "If you're raising children on your own, you may be carrying responsibilities that others don't always see. You deserve respect, practical support and time for your own goals. You do not have to carry everything alone. What would be helpful for you in this moment?"}, "financial": {"file": "audio/daniel-financial.mp3", "transcript": "If you're worried about money after losing work, falling behind on bills or facing an unexpected expense, you may feel overwhelmed. Your financial situation does not define your worth. If someone controls your money, prevents you from accessing essentials, or threatens you about finances, this may be financial coercion or economic abuse; you deserve safe, free support. We can explore general encouragement and trustworthy help, not personalized financial, tax, lending or legal advice. What would be helpful for you in this moment?"}, "addiction": {"file": "audio/daniel-addiction.mp3", "transcript": "If alcohol, drugs or other substances, gambling, pornography, or another habit you keep returning to has started to feel bigger than you, thank you for coming here. You can pour out your heart without fear of judgment. Struggling with something like this does not make you weak, bad or broken, and you do not have to explain or defend yourself. Whatever brought you here today, you deserve kindness, privacy and hope. We can take this one gentle step at a time, and if faith matters to you, prayer can be part of it. What would be helpful for you in this moment?"}}};
const stopSpeech=()=>{
 speechEpoch++;clearTimeout(studioTimer);studioTimer=null;
 if(studioAudio){const a=studioAudio;studioAudio=null;a.onended=a.onerror=a.onplaying=a.onpause=null;a.pause();a.removeAttribute("src");a.load();a.remove()}
 if(window.KoralifeVoice)window.KoralifeVoice.stop();if(typeof stopPrayer==="function")stopPrayer();speaking=false;$("video").classList.remove("speaking");$("state").textContent="Ready to begin";$("listen").textContent="Listen to reflection"
};
function stopCamera(){cameraEpoch++; if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}const v=$("self");v.srcObject=null;v.hidden=true;$("camera").textContent="Turn on camera (local)"}
function endSession(){stopSpeech();stopCamera();paused=false;$("pause-session").disabled=false;$("listen").disabled=false;$("camera").disabled=false;$("paused").hidden=true;$("conversation-content").hidden=false;$("takeaway").hidden=true;goal="";action="";if($("session").open)$("session").close()}
function showHelp(region){stopSpeech();stopCamera();$("us-resource").hidden=false;open($("human"));$("human").scrollTop=0;}
window.KoralifeStopLegacyAudio=()=>{stopSpeech();};
window.KoralifeHelp=showHelp;
$("session-knowledge").onclick=()=>{stopSpeech();stopCamera();window.KoralifeKnowledge?.openFor(chosen.id,$("country").value)};
$("pause-help").onclick=showHelp;$("help").onclick=showHelp;$("human-session").onclick=showHelp;$("welcome-help").onclick=showHelp;$("close-human").onclick=()=> $("human").close();
$("privacy").onclick=()=>open($("privacy-dialog"));$("close-privacy").onclick=()=> $("privacy-dialog").close();
$("welcome").addEventListener("cancel",e=>e.preventDefault());
$("welcome-check").onchange=()=>{$("welcome-continue").disabled=!$("welcome-check").checked};
$("welcome-continue").onclick=()=>{if(!$("welcome-check").checked)return;approved=true;$("welcome").close()};
function setup(t){if(!approved){document.querySelectorAll(".maya-live-link").forEach(link=>link.addEventListener("click",()=>stopSpeech()));
open($("welcome"));return}chosen=t||topics[0];$("adult").checked=false;$("faith-consent").checked=false;updateConsent();open($("setup"))}
window.KoralifeGuided={open:(id)=>{const topic=topics.find(t=>t.id===id);if(topic)setup(topic)}};$("culture").onclick=()=>setup(chosen);$("topics").replaceChildren(...topics.map(t=>{let b=document.createElement("button");b.className="topic";b.dataset.topic=t.id;let i=document.createElement("span");i.className="ico";i.textContent=t.icon;let title=document.createElement("b");title.textContent=t.title;let d=document.createElement("span");d.textContent=t.desc;b.append(i,title,d);b.onclick=()=>setup(t);return b}));
function updateConsent(){const wants=$("faith").value!=="none"&&$("faith").value!=="other";$("faith-consent-row").hidden=!wants;$("continue").disabled=!$("adult").checked||(wants&&!$("faith-consent").checked)}
$("adult").onchange=updateConsent;$("faith").onchange=()=>{$("faith-consent").checked=false;updateConsent()};$("faith-consent").onchange=updateConsent;
function renderGuide(){const art=document.createElement("img");art.src=guide==="Daniel"?"daniel.svg":"maya.svg";art.alt=(guide==="Daniel"?"Leo":guide)+", Your AI guide";$("room-art").replaceChildren(art);$("guide-name").textContent=guide==="Daniel"?"Leo":guide}

// Deep studio prayer audio: start
const prayerAudioFiles={marriage:"audio/prayers/marriage.mp3",family:"audio/prayers/family.mp3",loss:"audio/prayers/loss.mp3",illness:"audio/prayers/illness.mp3",distress:"audio/prayers/distress.mp3",financial:"audio/prayers/financial.mp3",addiction:"audio/prayers/addiction.mp3"};
let prayerAudio=null,prayerButton=null;
function stopPrayer(){
 if(prayerAudio){const a=prayerAudio;prayerAudio=null;a.onended=a.onerror=null;a.pause();a.removeAttribute("src");a.load()}
 if(prayerButton){prayerButton.textContent="Hear prayer";prayerButton=null}
}
function playPrayer(button){
 if(prayerAudio){stopPrayer();return}
 if(window.KoralifeRadio&&window.KoralifeRadio.state().playing)window.KoralifeRadio.pause();
 stopSpeech();
 const file=prayerAudioFiles[chosen.id]||"audio/prayers/default.mp3";
 const a=new Audio();prayerAudio=a;prayerButton=button;
 a.id="prayer-audio";a.preload="auto";a.setAttribute("aria-label","Prayer read in a deep studio voice");
 a.onended=()=>{if(prayerAudio===a)stopPrayer()};
 a.onerror=()=>{if(prayerAudio===a){stopPrayer();button.textContent="Prayer audio unavailable. You can read the prayer above."}};
 button.textContent="Stop prayer";
 a.src=file;
 const p=a.play();if(p&&typeof p.catch==="function")p.catch(()=>{if(prayerAudio===a){stopPrayer();button.textContent="Prayer audio unavailable. You can read the prayer above."}});
}
// Deep studio prayer audio: end
function renderAddictionPrayer(box,f){const entry=addictionFaithPrayers[f];const b=document.createElement("button");b.className="secondary prayer";b.textContent="Pray with me (optional)";const prayer=document.createElement("div");prayer.hidden=true;prayer.id="addiction-prayer";const title=document.createElement("b");title.textContent="Prayer for Strength & Freedom from Addiction";prayer.append(title);if(entry.scripture){const passage=document.createElement("p");passage.className="prayer-scripture";passage.textContent="“"+entry.scripture.text+"” — "+entry.scripture.ref;prayer.append(passage)}const message=document.createElement("p");message.textContent=entry.prayer;prayer.append(message);if(f==="christian"){const hear=document.createElement("button");hear.className="secondary";hear.textContent="Hear prayer";hear.id="hear-prayer";hear.onclick=()=>playPrayer(hear);prayer.append(hear)}b.onclick=()=>{prayer.hidden=!prayer.hidden;b.textContent=prayer.hidden?"Pray with me (optional)":"Close prayer";if(prayer.hidden){stopSpeech();stopPrayer()}};box.append(b,prayer)}
function showRecoverySupport(){stopSpeech();stopCamera();const dlg=document.createElement("dialog");dlg.id="recovery-support";dlg.setAttribute("aria-labelledby","recovery-title");const body=document.createElement("div");body.className="dialog-body";const head=document.createElement("div");head.className="dialog-head";const wrap=document.createElement("div");const eye=document.createElement("span");eye.className="eyebrow";eye.textContent="ADDICTION & RECOVERY · PRIVATE AND SHAME-FREE";const h=document.createElement("h2");h.id="recovery-title";h.textContent="Confidential recovery support";wrap.append(eye,h);const close=document.createElement("button");close.className="x";close.setAttribute("aria-label","Close recovery support");close.textContent="×";close.onclick=()=>dlg.close();head.append(wrap,close);const intro=document.createElement("p");intro.textContent="You deserve help without judgment. These confidential resources are here whenever you feel ready. You do not need to share your name or details with Koralife.";const list=document.createElement("ul");for(const [label,text,href] of [["SAMHSA National Helpline (United States)","Free, confidential, 24/7 treatment referral and information for substance use and mental health: 1-800-662-4357 (1-800-662-HELP).","https://www.samhsa.gov/find-help/national-helpline"],["Alcoholics Anonymous","Find local or online AA meetings and support.","https://www.aa.org/find-aa"],["Narcotics Anonymous","Find local or online NA meetings and support.","https://na.org/meetingsearch/"],["Local recovery support","A doctor, qualified counselor, faith or community group you trust, or local recovery services can help you find a path that fits you.",""]]){const li=document.createElement("li");const b=document.createElement("b");b.textContent=label;li.append(b,document.createTextNode(" — "+text));if(href){const a=document.createElement("a");a.href=href;a.target="_blank";a.rel="noopener noreferrer";a.textContent=" Open official site";li.append(a)}list.append(li)}const note=document.createElement("p");note.className="tiny muted";note.textContent="If stopping alcohol, drugs or medication suddenly could be dangerous, speak with a doctor. If you feel unsafe, might harm yourself, or think someone may have overdosed, contact local emergency services now.";body.append(head,intro,list,note);dlg.append(body);dlg.addEventListener("close",()=>dlg.remove());document.body.append(dlg);dlg.showModal()}
function reflection(){if(window.KoralifePrayers&&window.KoralifePrayerLibrary){const f=$("faith").value,box=$("reflection");box.replaceChildren();if(f==="none"){box.hidden=true;return}const faith=f==="other"?"other":f;const langName=$("language").value;const lang=window.KoralifePrayers.langMap[langName]||"en";const theme=window.KoralifePrayers.topicTheme[chosen.id]||"peace";const data=window.KoralifePrayers.entry(faith,lang,theme);if(!data){box.hidden=true;return}box.hidden=false;box.dir=lang==="ar"?"rtl":"ltr";const label=document.createElement("b");label.textContent="OPTIONAL FAITH REFLECTION";const q=document.createElement("p");q.textContent="\u201c"+data.scripture+"\u201d";box.append(label,q);if(data.url){const a=document.createElement("a");a.href=data.url;a.rel="noopener";a.target="_blank";a.textContent=data.ref;box.append(a)}const sm=document.createElement("small");sm.textContent="For reflection and comfort only. No promise of healing or outcome.";box.append(sm);const b=document.createElement("button");b.className="secondary prayer";b.textContent="Pray with me (optional)";const prayer=document.createElement("div");prayer.hidden=true;if(chosen.id==="addiction"){prayer.id="addiction-prayer";const title=document.createElement("b");title.textContent="Prayer for Strength & Freedom from Addiction";prayer.append(title)}const passage=document.createElement("p");passage.className="prayer-scripture";passage.textContent="\u201c"+data.scripture+"\u201d \u2014 "+data.ref;prayer.append(passage);const message=document.createElement("p");message.textContent=data.prayer;prayer.append(message);const hear=document.createElement("button");hear.className="secondary";hear.textContent="Hear prayer";hear.id="hear-prayer";hear.onclick=()=>window.KoralifePrayers.playLibraryPrayer(hear,faith,lang,theme);prayer.append(hear);b.onclick=()=>{prayer.hidden=!prayer.hidden;b.textContent=prayer.hidden?"Pray with me (optional)":"Close prayer";if(prayer.hidden){stopSpeech();stopPrayer();window.KoralifePrayers.stopLibraryAudio()}};box.append(b,prayer);return}
const f=$("faith").value, data=(chosen.id==="addiction"&&addictionFaithPrayers[f]&&addictionFaithPrayers[f].scripture)||(f==="christian"&&christianTopics[chosen.id])||scripture[f],box=$("reflection");box.replaceChildren();box.hidden=!data&&!(chosen.id==="addiction"&&f==="other");if(box.hidden)return;if(chosen.id==="addiction"&&f==="other"){renderAddictionPrayer(box,"other");return}const label=document.createElement("b");label.textContent="OPTIONAL FAITH REFLECTION";const q=document.createElement("p");q.textContent="“"+data.text+"”";const a=document.createElement("a");a.href=data.url;a.rel="noopener";a.target="_blank";a.textContent=data.ref;const sm=document.createElement("small");sm.textContent="For reflection and comfort only. No promise of healing or outcome.";box.append(label,q,a,sm);if(chosen.id==="addiction"&&addictionFaithPrayers[f]){renderAddictionPrayer(box,f);return}if(f==="christian"){const b=document.createElement("button");b.className="secondary prayer";b.textContent="Pray with me (optional)";const prayer=document.createElement("div");prayer.hidden=true;const message=document.createElement("p");message.textContent=prayers[chosen.id]||"Lord, grant us peace, wisdom for the decisions before us, strength for today, and courage to seek help when we need it, through Jesus Christ our Lord. Amen.";const hear=document.createElement("button");hear.className="secondary";hear.textContent="Hear prayer";hear.id="hear-prayer";hear.onclick=()=>playPrayer(hear);prayer.append(message,hear);b.onclick=()=>{prayer.hidden=!prayer.hidden;b.textContent=prayer.hidden?"Pray with me (optional)":"Close prayer";if(prayer.hidden){stopSpeech();stopPrayer()}};box.append(b,prayer)}}
function setTurn(text,buttons){stopSpeech();$("turn").textContent=text;$("turn-label").textContent=(guide==="Daniel"?"Leo":guide).toUpperCase()+" · GUIDED REFLECTION";$("progress").textContent=(step+1)+" of 4";$("takeaway").hidden=true;const ctx=[...document.querySelectorAll("input[name=lens]:checked")].map(x=>lenses[x.value]);const lang=$("language").value;const country=$("country").value;$("context").dataset.liveLanguageContext=lang!=="English"?liveLanguageContext(lang):"";$("context").textContent=[country?"Selected country: "+country+". We do not infer beliefs from nationality.":"",lang!=="English"?liveLanguageContext(lang):"",...ctx].filter(Boolean).join(" ")||"Your experience and choices matter. The guide should ask, not assume.";reflection();$("choices").replaceChildren(...(chosen.id==="addiction"?[...buttons,["Confidential recovery support",()=>showRecoverySupport()]]:chosen.id==="singleparent"?[...buttons,["Open Parent Support resources",()=>window.KoralifeCommunity?.openParent()]]:chosen.id==="financial"?[...buttons,["Find financial hardship resources",()=>{const country=$("country").value;endSession();window.KoralifeKnowledge?.openFor("financial",country)}],["I may be experiencing financial coercion or economic abuse",()=>{const country=$("country").value;endSession();window.KoralifeKnowledge?.openForEconomicAbuse(country)}]]:chosen.id==="marriage"||chosen.id==="family"?[...buttons,["I feel unsafe or controlled",()=>{const topic=chosen.id,country=$("country").value;endSession();window.KoralifeKnowledge?.openFor(topic,country)}]]:buttons).map(([label,fn])=>{const b=document.createElement("button");b.textContent=label;b.onclick=fn;return b}));}
function begin(){if(!approved||$("continue").disabled)return;guide=document.querySelector("input[name=guide]:checked").value;step=0;goal="";action="";paused=false;$("pause-session").disabled=false;$("listen").disabled=false;$("camera").disabled=false;$("paused").hidden=true;$("conversation-content").hidden=false;$("session-mode").textContent="Guided reflection";$("setup").close();$("room-title").textContent=chosen.title;renderGuide();open($("session"));setTurn(chosen.intro+" What would be helpful for you in this moment?",[["I need encouragement",()=>selectGoal("encouragement")],["I want to think through a practical next step",()=>selectGoal("practical")],["I would like to reflect on the situation",()=>selectGoal("reflection")],["I need a specialist or urgent support",showHelp]])}
function selectGoal(g){goal=g;step=1;$("session-mode").textContent={encouragement:"Encouragement",practical:"Practical next steps",reflection:"Guided reflection"}[g];let lead=g==="encouragement"?encouragement[chosen.id]:g==="practical"?(guide==="Daniel"?"Let's start with one thing you can realistically do. No need to solve it all at once.":"We can take this slowly. One small, manageable step is enough to begin."):(guide==="Daniel"?"Let's look at what matters most to you before considering options.":"There's room for mixed feelings here. Let's take a moment to consider what matters to you.");setTurn(lead,[[chosen.a,()=>next(chosen.replyA)],[chosen.b,()=>next(chosen.replyB)],["I prefer to talk to a real person",showHelp]])}
function next(reply){step=2;setTurn(reply+" If you feel ready, is there one small step that would help?",[...nextSteps[chosen.id].map(([label,detail])=>[label,()=>finish(label,detail)]),["No next step right now",()=>finish("Take a pause","It is okay to pause. If your concern is serious or goes beyond encouragement, seek qualified help.")],["Speak to a human instead",showHelp]])}
function finish(label,detail){step=3;action=label;setTurn(chosen.end,[["Find a qualified professional",showHelp],["Start a different reflection",()=>{endSession();setup(chosen)}],["End this reflection",endSession]]);const t=$("takeaway");const h=document.createElement("h3");h.textContent="Your optional next step";const p=document.createElement("p");p.textContent=label+" — "+detail;const note=document.createElement("small");note.textContent="This is your choice, not a treatment or financial plan. Nothing is saved or shared.";t.replaceChildren(h,p,note);t.hidden=false;if(label==="Find crisis or urgent help")showHelp()}
$("change-preferences").onclick=()=>{const old=chosen;endSession();setup(old)};
$("pause-session").onclick=()=>{if(paused)return;paused=true;stopSpeech();stopCamera();$("paused").hidden=false;$("conversation-content").hidden=true;$("pause-session").disabled=true;$("listen").disabled=true;$("camera").disabled=true};
$("resume-session").onclick=()=>{paused=false;$("pause-session").disabled=false;$("listen").disabled=false;$("camera").disabled=false;$("paused").hidden=true;$("conversation-content").hidden=false;$("pause-session").disabled=false;$("listen").disabled=false;$("camera").disabled=false};
$("continue").onclick=begin;$("end").onclick=endSession;$("close-session").onclick=endSession;$("session").addEventListener("cancel",e=>{e.preventDefault();endSession()});$("session").addEventListener("close",()=>{stopSpeech();stopCamera()});document.addEventListener("visibilitychange",()=>{if(document.hidden){stopCamera();stopSpeech()}});window.addEventListener("pagehide",()=>{stopCamera();stopSpeech()});
function recordedReflection(text){
 const voice=guide==="Daniel"?"Leo":"Maya";
 const data={text,lang:"en",faith:"other"};
 if(!window.KoralifeVoice){$("state").textContent="This voice recording is not available right now. You can read the reflection below, or talk live with Maya or Leo.";return}
 window.KoralifeVoice.toggle(data,voice,{
   button:$("listen"),label:"Listen to reflection",stopLabel:"Stop voice",
   controls:true,container:$("listen").parentElement,music:false,
   unavailable:"This voice recording is not available right now. You can read the reflection below, or talk live with Maya or Leo.",
   onStatus:t=>{if(t)$("state").textContent=t;},
   onPlaying:()=>{$("video").classList.add("speaking");$("state").textContent=voice+" is reading the guided reflection";},
   onPause:()=>{$("video").classList.remove("speaking");$("state").textContent="Narration paused";},
   onEnd:unavailable=>{speaking=false;$("video").classList.remove("speaking");if(!unavailable)$("state").textContent="Ready to begin";}
 });
 speaking=!!window.KoralifeVoice.active();
}
function speak(text,useStudio=false){
 if(speaking){stopSpeech();return}
 if(window.KoralifeRadio&&window.KoralifeRadio.state().playing)window.KoralifeRadio.pause();
 if(paused)return;
 const clip=useStudio&&step===0?studioNarration[guide]?.[chosen.id]:null;
 if(!clip||clip.transcript!==text){recordedReflection(text);return}
 const epoch=++speechEpoch;
 let a=null,fellBack=false;
 const fallback=()=>{
  if(epoch!==speechEpoch||fellBack)return;
  fellBack=true;clearTimeout(studioTimer);studioTimer=null;
  if(a){a.onended=a.onerror=a.onplaying=a.onpause=null;a.pause();a.removeAttribute("src");a.load();a.remove();if(studioAudio===a)studioAudio=null}
  speaking=false;$("video").classList.remove("speaking");$("listen").textContent="Listen to reflection";
   $("state").textContent="This voice recording is not available right now. You can read the reflection below, or talk live with Maya or Leo.";
 };
 try{
  a=new Audio();studioAudio=a;a.id="studio-narration";a.controls=true;a.preload="none";a.autoplay=false;
  a.setAttribute("aria-label",guide+" narration. The full transcript is shown below.");
  a.setAttribute("controlslist","nodownload");
  a.onended=()=>{if(epoch===speechEpoch)stopSpeech()};
  a.onerror=fallback;
  a.onplaying=()=>{if(epoch!==speechEpoch)return;clearTimeout(studioTimer);studioTimer=null;$("video").classList.add("speaking");$("state").textContent=(guide==="Daniel"?"Leo":guide)+" is reading the guided reflection"};
  a.onpause=()=>{if(epoch!==speechEpoch||a.ended)return;$("video").classList.remove("speaking");$("state").textContent="Narration paused"};
  $("listen").parentElement.insertAdjacentElement("afterend",a);
  speaking=true;$("state").textContent="Loading narration";$("listen").textContent="Stop voice";
  studioTimer=setTimeout(fallback,10000);
  a.src=clip.file;
  const playing=a.play();if(playing&&typeof playing.catch==="function")playing.catch(fallback);
 }catch{fallback()}
}
$("listen").onclick=()=>speak($("turn").textContent,true);
$("camera").onclick=async()=>{if(stream){stopCamera();return}if(!navigator.mediaDevices?.getUserMedia){$("state").textContent="Camera preview unavailable in this browser.";return}const epoch=++cameraEpoch;try{const s=await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});if(epoch!==cameraEpoch||!$("session").open||document.hidden){s.getTracks().forEach(t=>t.stop());return}stream=s;$("self").srcObject=s;$("self").hidden=false;$("camera").textContent="Turn off camera"}catch{if(epoch===cameraEpoch)$("state").textContent="Camera unavailable or permission denied."}};
open($("welcome"));

// Direct language links (?lang=): start
(()=>{const language=document.getElementById("language");if(!language)return;let raw="";try{raw=new URLSearchParams(location.search).get("lang")||""}catch{return}const key=raw.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");if(!key)return;const aliases={en:"English",eng:"English",english:"English",yo:"Yoruba",yor:"Yoruba",yoruba:"Yoruba",ig:"Igbo",ibo:"Igbo",igbo:"Igbo",ha:"English",hau:"English",hausa:"English","ha-ng":"English",es:"Spanish",spa:"Spanish",spanish:"Spanish",espanol:"Spanish",fr:"French",fra:"French",french:"French",francais:"French",pt:"Portuguese",por:"Portuguese",portuguese:"Portuguese",portugues:"Portuguese",ar:"Arabic",ara:"Arabic",arabic:"Arabic"};const want=aliases[key];if(!want)return;if(![...language.options].some(o=>o.value===want))return;language.value=want;const sessionLanguage=document.getElementById("session-language");if(sessionLanguage)sessionLanguage.value=want;language.dataset.fromLink=want;document.documentElement.dataset.langLink=want})();
// Direct language links (?lang=): end
// Live voice language wiring: start
function liveLanguageContext(lang){
 if(["Spanish","French","Portuguese","Arabic","Yoruba","Igbo"].includes(lang))return "The guided reflection is in English. Live voice is available in "+lang+".";
 if(lang==="Other")return "The guided reflection is in English. Live voice is available in English, Spanish, French, Portuguese, Arabic, Yoruba and Igbo.";
 return "The guided reflection is in English. Live voice is available in English, Spanish, French, Portuguese, Arabic, Yoruba and Igbo.";
}
(()=>{
 const language=document.getElementById("language");
 const sessionLanguage=document.getElementById("session-language");
 if(!language)return;
 const options={
  English:{code:"en",Maya:["agent_9901maxca9b2fmhr91mpq2fy6wcd","Talk Live with Maya (English)"],Daniel:["agent_7201maxcaddbfegt14tes4d841fv","Talk Live with Leo (English)"]},
  Spanish:{code:"es",Maya:["agent_8401maxcaf5tesrr50029s3y5m2v","Habla en vivo con Maya (Español)"],Daniel:["agent_1001maxcahene71rbyfkn4kdzp88","Habla en vivo con Leo (Español)"]},
  French:{code:"fr",Maya:["agent_0901maxcakrvf1pa8c9rxjpdjzv5","Parler en direct avec Maya (Français)"],Daniel:["agent_1101maxcan2ee0tadp0q5ffpgfxc","Parler en direct avec Leo (Français)"]},
  Portuguese:{code:"pt",Maya:["agent_0201maxcaq5aefwtaeyv75kt7jy0","Converse ao vivo com Maya (Português)"],Daniel:["agent_1201maxcasbrexttz4z84h1mg4fk","Converse ao vivo com Leo (Português)"]},
  Arabic:{code:"ar",Maya:["agent_0201maxcavhjfv69r3ckcmrtdpc3","تحدث مباشرة مع مايا (العربية)"],Daniel:["agent_1801maxcax2den0tfq3381n7zypr","تحدث مباشرة مع ليو (العربية)"]},
  Yoruba:{code:"yo",Maya:["agent_8301maxcaydme5yapfhyv9qh2ks7","Bá Maya sọ̀rọ̀ ní Yorùbá"],Daniel:["agent_2401maxcb0c2e9at5c7dbj5gaa7y","Bá Leo sọ̀rọ̀ ní Yorùbá"]},
  Igbo:{code:"ig",Maya:["agent_3701maxcb2j5exrr8r84vrdf5xw0","Soro Maya kwuo okwu ugbu a (Igbo)"],Daniel:["agent_9201maxcb3wkfv7rb7avk9tvcmjd","Soro Leo kwuo okwu ugbu a (Igbo)"]},
  Hausa:{code:"ha",Maya:["agent_8901max7mereegt9t4tr9weprwmf","Yi magana kai tsaye da Maya (Hausa)"],Daniel:["agent_8301max7mhccfgcatcsq1tbtc85d","Yi magana kai tsaye da Leo (Hausa)"]}
 };
 function sync(){
  const selected=language.value;
  const supported=Object.prototype.hasOwnProperty.call(options,selected);
  const config=supported?options[selected]:options.English;
  if(sessionLanguage)sessionLanguage.value=selected;
  document.querySelectorAll("[data-live-guide]").forEach(link=>{
   const guide=link.getAttribute("data-live-guide");
   const target=config[guide];
   if(!target)return;
   link.setAttribute("data-live-agent",target[0]);
   link.removeAttribute("href");
   const startTop=link.querySelector&&link.querySelector(".live-start-top");
   const startSub=link.querySelector&&link.querySelector(".live-start-sub");
   if(startTop&&startSub){
    const subtitles={English:["Maya (English)","Leo (English)"],Spanish:["Maya (Español)","Leo (Español)"],French:["Maya (Français)","Leo (Français)"],Portuguese:["Maya (Português)","Leo (Português)"],Arabic:["مايا (العربية)","ليو (العربية)"],Yoruba:["Maya (Yorùbá)","Leo (Yorùbá)"],Igbo:["Maya (Igbo)","Leo (Igbo)"],Hausa:["Maya (Hausa)","Leo (Hausa)"]};
    const pair=subtitles[supported?selected:"English"]||subtitles.English;
    startTop.textContent="Click to start";
    startSub.textContent=pair[guide==="Daniel"?1:0];
    link.setAttribute("aria-label",target[1]);
   }else link.textContent=target[1];
   link.setAttribute("hreflang",config.code);
   link.setAttribute("lang",config.code);
   link.setAttribute("dir",config.code==="ar"?"rtl":"ltr");
  });
  document.querySelectorAll(".live-language-note").forEach(note=>{
   note.textContent=supported?"":"Live voice is available in English, Spanish, French, Portuguese, Arabic, Yoruba and Igbo.";
   note.hidden=supported;
  });
 }
 language.addEventListener("change",sync);
 if(sessionLanguage)sessionLanguage.addEventListener("change",()=>{
  language.value=sessionLanguage.value;
  sync();
  const context=document.getElementById("context");
  if(context&&context.dataset){
   // Keep the existing context message consistent with the newly selected language.
   const parts=context.textContent;
   const previous=context.dataset.liveLanguageContext||"";
   const next=language.value!=="English"?liveLanguageContext(language.value):"";
   if(previous&&parts.includes(previous))context.textContent=parts.replace(previous,next).replace(/\s{2,}/g," ").trim();
   else if(next)context.textContent=(parts+" "+next).trim();
   context.dataset.liveLanguageContext=next;
  }
 });
 document.addEventListener("DOMContentLoaded",sync);
 window.addEventListener("pageshow",sync);
 sync();
})();
// Live voice language wiring: end

// Live voice in-page call: start
(()=>{
 const panel=document.getElementById("live-call");
 if(!panel)return;
 const OPT_KEY="koralife.rememberLastTalk",NOTE_KEY="koralife.lastTalk";
 const LIMIT=300;
 let dailyRemaining=LIMIT,dailySession=null,dailyBeat=null,dailyBlocked=false,freeLeft=LIMIT,paidLeft=0,callFreeStart=LIMIT;
 const el=id=>document.getElementById(id);
 const status=el("live-call-status"),timer=el("live-call-timer"),caption=el("live-call-caption"),welcome=el("live-call-welcome");
 const startBtn=el("live-call-start"),muteBtn=el("live-call-mute"),endBtn=el("live-call-end"),reconnectBtn=el("live-call-reconnect"),errorBox=el("live-call-error");
 const firstNameInput=el("live-first-name");
 const toggle=el("live-memory-toggle"),saveBox=el("live-memory-save"),noteInput=el("live-memory-note"),keepBtn=el("live-memory-keep"),savedText=el("live-memory-saved"),clearBtn=el("live-memory-clear"),editBtn=el("live-memory-edit");
 const UI={"en":{"talkHeading":"Talk live with Maya / Leo","listenHeading":"Listen to a guided reflection","preview":"Hear a 5-second voice preview","previewStop":"Stop preview","previewMaya":"Hear Maya (5s)","previewLeo":"Hear Leo (5s)","eyebrow":"KORALIFE · LIVE VOICE","close":"Close live voice","ready":"Ready","connecting":"Connecting","listening":"Listening","speaking":"Speaking","ended":"Call ended","endedLimit":"Call ended · 5-minute limit","disconnected":"Call disconnected","timeLeft":"Time left in this call","consent":"I agree to use my microphone for this live call. My live audio is processed by Koralife Voice and our live speech technology partners. Free urgent help is always available.","start":"Start call","mute":"Mute mic","unmute":"Unmute mic","end":"End call","reconnect":"Reconnect","urgent":"Free urgent help","report":"Report an AI response","consentNeeded":"Please tick the microphone consent box before starting the call.","loadError":"Live voice could not load. Please check your connection and try again.","micError":"Microphone access is needed for live voice. Please allow the microphone and try again.","callError":"The live call ran into a problem. You can reconnect.","connectError":"Live voice could not connect right now. Please try again in a moment.","disconnectedNote":"The call disconnected. Tap Reconnect to continue.","memoryToggle":"Remember me on this device","noteLabel":"Your saved one-line note","notePlaceholder":"For example: work stress and feeling tired","save":"Save note on this device","saveEdit":"Save changes","saved":"Saved on this device:","cleared":"Saved memory cleared.","needNote":"Write a short note first, then save it.","memoryInfo":"Off by default. Your note stays only on this device. It is shared with your guide on the next call only while this toggle is on, and you can view, edit, or erase it anytime in one tap.","welcome":"Welcome back. Your guide will remember:","callInfo":"Each live call lasts up to 5 minutes. Maya and Leo are AI guides for adults 18+, not emergency services.","reportTitle":"Report an AI response","reportIntro":"Tell us if something Maya or Leo said felt wrong, unsafe, or offensive. Nothing is sent from this page; you can also email us directly.","reportReason":"Reason","reasonChoose":"Choose a reason","reasonHarmful":"Harmful or unsafe response","reasonOffensive":"Offensive or disrespectful response","reasonWrong":"Incorrect or unhelpful response","reasonOther":"Something else","reportNote":"Optional note (please do not include personal details)","reportSend":"Submit report","reportThanks":"Thank you. Nothing was sent from this page. To send your report to our team, email support.","reportEmail":"Email support@koralimage.com","reportNeedReason":"Please choose a reason.","reportClose":"Close report","editLabel":"Edit saved note","clearLabel":"Clear saved memory","firstNameLabel":"Your first name (optional)","firstNamePlaceholder":"e.g., Kim"},"es":{"talkHeading":"Habla en vivo con Maya / Leo","listenHeading":"Escucha una reflexión guiada","preview":"Escucha 5 segundos de vista previa de voz","previewStop":"Detener vista previa","previewMaya":"Escucha 5 segundos de la voz de Maya","previewLeo":"Escucha 5 segundos de la voz de Leo","eyebrow":"KORALIFE · VOZ EN VIVO","close":"Cerrar voz en vivo","ready":"Listo","connecting":"Conectando","listening":"Escuchando","speaking":"Hablando","ended":"Llamada terminada","endedLimit":"Llamada terminada · límite de 5 minutos","disconnected":"Llamada desconectada","timeLeft":"Tiempo restante de esta llamada","consent":"Acepto usar mi micrófono para esta llamada en vivo. Koralife Voice y nuestros socios de tecnología de voz procesan mi audio en vivo. La ayuda urgente gratuita siempre está disponible.","start":"Iniciar llamada","mute":"Silenciar micrófono","unmute":"Activar micrófono","end":"Terminar llamada","reconnect":"Volver a conectar","urgent":"Ayuda urgente gratuita","report":"Informar sobre una respuesta de la IA","consentNeeded":"Marca la casilla de consentimiento del micrófono antes de iniciar la llamada.","loadError":"No se pudo cargar la voz en vivo. Revisa tu conexión e inténtalo de nuevo.","micError":"Se necesita acceso al micrófono para la voz en vivo. Permite el micrófono e inténtalo de nuevo.","callError":"La llamada en vivo tuvo un problema. Puedes volver a conectar.","connectError":"La voz en vivo no pudo conectarse ahora. Inténtalo de nuevo en un momento.","disconnectedNote":"La llamada se desconectó. Toca Volver a conectar para continuar.","memoryToggle":"Recuérdame en este dispositivo","noteLabel":"Tu nota guardada de una línea","notePlaceholder":"Por ejemplo: estrés en el trabajo y cansancio","save":"Guardar nota en este dispositivo","saveEdit":"Guardar cambios","saved":"Guardado en este dispositivo:","cleared":"Memoria guardada borrada.","needNote":"Escribe primero una nota breve y luego guárdala.","memoryInfo":"Desactivado por defecto. Tu nota se queda solo en este dispositivo. Se comparte con tu guía en la próxima llamada solo mientras esta opción esté activada, y puedes verla, editarla o borrarla cuando quieras con un toque.","welcome":"Qué bueno tenerte de vuelta. Tu guía recordará:","callInfo":"Cada llamada en vivo dura hasta 5 minutos. Maya y Leo son guías de IA para adultos de 18 años o más, no servicios de emergencia.","reportTitle":"Informar sobre una respuesta de la IA","reportIntro":"Cuéntanos si algo que dijo Maya o Leo te pareció incorrecto, inseguro u ofensivo. Nada se envía desde esta página; también puedes escribirnos directamente.","reportReason":"Motivo","reasonChoose":"Elige un motivo","reasonHarmful":"Respuesta dañina o insegura","reasonOffensive":"Respuesta ofensiva o irrespetuosa","reasonWrong":"Respuesta incorrecta o poco útil","reasonOther":"Otra cosa","reportNote":"Nota opcional (no incluyas datos personales)","reportSend":"Enviar informe","reportThanks":"Gracias. No se envió nada desde esta página. Para enviar tu informe a nuestro equipo, escribe a soporte.","reportEmail":"Escribir a support@koralimage.com","reportNeedReason":"Elige un motivo.","reportClose":"Cerrar informe","editLabel":"Editar nota guardada","clearLabel":"Borrar memoria guardada","firstNameLabel":"Tu nombre (opcional)","firstNamePlaceholder":"p. ej., Kim"},"fr":{"talkHeading":"Parler en direct avec Maya / Leo","listenHeading":"Écouter une réflexion guidée","preview":"Écouter un aperçu vocal de 5 secondes","previewStop":"Arrêter l'aperçu","previewMaya":"Écouter un aperçu de 5 secondes de la voix de Maya","previewLeo":"Écouter un aperçu de 5 secondes de la voix de Leo","eyebrow":"KORALIFE · VOIX EN DIRECT","close":"Fermer la voix en direct","ready":"Prêt","connecting":"Connexion","listening":"À l'écoute","speaking":"En train de parler","ended":"Appel terminé","endedLimit":"Appel terminé · limite de 5 minutes","disconnected":"Appel déconnecté","timeLeft":"Temps restant pour cet appel","consent":"J'accepte d'utiliser mon microphone pour cet appel en direct. Mon audio en direct est traité par Koralife Voice et nos partenaires de technologie vocale. Une aide urgente gratuite est toujours disponible.","start":"Démarrer l'appel","mute":"Couper le micro","unmute":"Réactiver le micro","end":"Terminer l'appel","reconnect":"Reconnecter","urgent":"Aide urgente gratuite","report":"Signaler une réponse de l'IA","consentNeeded":"Veuillez cocher la case de consentement du microphone avant de démarrer l'appel.","loadError":"La voix en direct n'a pas pu se charger. Vérifiez votre connexion et réessayez.","micError":"L'accès au microphone est nécessaire pour la voix en direct. Autorisez le microphone et réessayez.","callError":"L'appel en direct a rencontré un problème. Vous pouvez vous reconnecter.","connectError":"La voix en direct n'a pas pu se connecter pour le moment. Réessayez dans un instant.","disconnectedNote":"L'appel a été déconnecté. Touchez Reconnecter pour continuer.","memoryToggle":"Se souvenir de moi sur cet appareil","noteLabel":"Votre note enregistrée en une ligne","notePlaceholder":"Par exemple : stress au travail et fatigue","save":"Enregistrer la note sur cet appareil","saveEdit":"Enregistrer les modifications","saved":"Enregistré sur cet appareil :","cleared":"Mémoire enregistrée effacée.","needNote":"Écrivez d'abord une courte note, puis enregistrez-la.","memoryInfo":"Désactivé par défaut. Votre note reste uniquement sur cet appareil. Elle n'est partagée avec votre guide lors du prochain appel que tant que cette option est activée, et vous pouvez la consulter, la modifier ou l'effacer à tout moment en un geste.","welcome":"Bon retour parmi nous. Votre guide se souviendra de :","callInfo":"Chaque appel en direct dure jusqu'à 5 minutes. Maya et Leo sont des guides IA pour les adultes de 18 ans et plus, pas des services d'urgence.","reportTitle":"Signaler une réponse de l'IA","reportIntro":"Dites-nous si quelque chose que Maya ou Leo a dit vous a semblé inapproprié, dangereux ou offensant. Rien n'est envoyé depuis cette page ; vous pouvez aussi nous écrire directement.","reportReason":"Motif","reasonChoose":"Choisissez un motif","reasonHarmful":"Réponse nuisible ou dangereuse","reasonOffensive":"Réponse offensante ou irrespectueuse","reasonWrong":"Réponse incorrecte ou peu utile","reasonOther":"Autre chose","reportNote":"Note facultative (n'incluez pas de données personnelles)","reportSend":"Envoyer le signalement","reportThanks":"Merci. Rien n'a été envoyé depuis cette page. Pour envoyer votre signalement à notre équipe, écrivez au support.","reportEmail":"Écrire à support@koralimage.com","reportNeedReason":"Veuillez choisir un motif.","reportClose":"Fermer le signalement","editLabel":"Modifier la note enregistrée","clearLabel":"Effacer la mémoire enregistrée","firstNameLabel":"Votre prénom (facultatif)","firstNamePlaceholder":"ex. Kim"},"pt":{"talkHeading":"Converse ao vivo com Maya / Leo","listenHeading":"Ouça uma reflexão guiada","preview":"Ouça uma prévia de voz de 5 segundos","previewStop":"Parar prévia","previewMaya":"Ouça uma prévia de 5 segundos da voz de Maya","previewLeo":"Ouça uma prévia de 5 segundos da voz de Leo","eyebrow":"KORALIFE · VOZ AO VIVO","close":"Fechar voz ao vivo","ready":"Pronto","connecting":"Conectando","listening":"Ouvindo","speaking":"Falando","ended":"Chamada encerrada","endedLimit":"Chamada encerrada · limite de 5 minutos","disconnected":"Chamada desconectada","timeLeft":"Tempo restante desta chamada","consent":"Concordo em usar meu microfone nesta chamada ao vivo. Meu áudio ao vivo é processado pelo Koralife Voice e nossos parceiros de tecnologia de voz. A ajuda urgente gratuita está sempre disponível.","start":"Iniciar chamada","mute":"Silenciar microfone","unmute":"Ativar microfone","end":"Encerrar chamada","reconnect":"Reconectar","urgent":"Ajuda urgente gratuita","report":"Denunciar uma resposta da IA","consentNeeded":"Marque a caixa de consentimento do microfone antes de iniciar a chamada.","loadError":"Não foi possível carregar a voz ao vivo. Verifique sua conexão e tente novamente.","micError":"O acesso ao microfone é necessário para a voz ao vivo. Permita o microfone e tente novamente.","callError":"A chamada ao vivo teve um problema. Você pode reconectar.","connectError":"A voz ao vivo não conseguiu conectar agora. Tente novamente em instantes.","disconnectedNote":"A chamada foi desconectada. Toque em Reconectar para continuar.","memoryToggle":"Lembrar de mim neste aparelho","noteLabel":"Sua nota salva de uma linha","notePlaceholder":"Por exemplo: estresse no trabalho e cansaço","save":"Salvar nota neste aparelho","saveEdit":"Salvar alterações","saved":"Salvo neste aparelho:","cleared":"Memória salva apagada.","needNote":"Escreva primeiro uma nota curta e depois salve.","memoryInfo":"Desativado por padrão. Sua nota fica somente neste aparelho. Ela é compartilhada com seu guia na próxima chamada apenas enquanto esta opção estiver ativada, e você pode ver, editar ou apagar quando quiser com um toque.","welcome":"Que bom ter você de volta. Seu guia vai lembrar:","callInfo":"Cada chamada ao vivo dura até 5 minutos. Maya e Leo são guias de IA para adultos com 18 anos ou mais, não serviços de emergência.","reportTitle":"Denunciar uma resposta da IA","reportIntro":"Conte se algo que Maya ou Leo disse pareceu errado, inseguro ou ofensivo. Nada é enviado desta página; você também pode nos escrever diretamente.","reportReason":"Motivo","reasonChoose":"Escolha um motivo","reasonHarmful":"Resposta prejudicial ou insegura","reasonOffensive":"Resposta ofensiva ou desrespeitosa","reasonWrong":"Resposta incorreta ou pouco útil","reasonOther":"Outra coisa","reportNote":"Nota opcional (não inclua dados pessoais)","reportSend":"Enviar denúncia","reportThanks":"Obrigado. Nada foi enviado desta página. Para enviar sua denúncia à nossa equipe, escreva para o suporte.","reportEmail":"Escrever para support@koralimage.com","reportNeedReason":"Escolha um motivo.","reportClose":"Fechar denúncia","editLabel":"Editar nota salva","clearLabel":"Apagar memória salva","firstNameLabel":"Seu primeiro nome (opcional)","firstNamePlaceholder":"ex.: Kim"},"ar":{"talkHeading":"تحدث مباشرة مع مايا / ليو","listenHeading":"استمع إلى تأمل موجّه","preview":"استمع إلى معاينة صوتية لمدة 5 ثوانٍ","previewStop":"إيقاف المعاينة","previewMaya":"استمع إلى معاينة لمدة 5 ثوانٍ لصوت مايا","previewLeo":"استمع إلى معاينة لمدة 5 ثوانٍ لصوت ليو","eyebrow":"KORALIFE · صوت مباشر","close":"إغلاق الصوت المباشر","ready":"جاهز","connecting":"جارٍ الاتصال","listening":"يستمع","speaking":"يتحدث","ended":"انتهت المكالمة","endedLimit":"انتهت المكالمة · حد 5 دقائق","disconnected":"انقطع الاتصال","timeLeft":"الوقت المتبقي في هذه المكالمة","consent":"أوافق على استخدام الميكروفون في هذه المكالمة المباشرة. تتم معالجة الصوت المباشر بواسطة Koralife Voice وشركائنا في تقنية الكلام المباشر. المساعدة العاجلة المجانية متاحة دائمًا.","start":"بدء المكالمة","mute":"كتم الميكروفون","unmute":"إلغاء كتم الميكروفون","end":"إنهاء المكالمة","reconnect":"إعادة الاتصال","urgent":"مساعدة عاجلة مجانية","report":"الإبلاغ عن رد من الذكاء الاصطناعي","consentNeeded":"يرجى تحديد مربع الموافقة على الميكروفون قبل بدء المكالمة.","loadError":"تعذر تحميل الصوت المباشر. يرجى التحقق من الاتصال والمحاولة مرة أخرى.","micError":"يلزم السماح بالميكروفون للصوت المباشر. يرجى السماح بالميكروفون والمحاولة مرة أخرى.","callError":"واجهت المكالمة المباشرة مشكلة. يمكنك إعادة الاتصال.","connectError":"تعذر الاتصال بالصوت المباشر الآن. يرجى المحاولة مرة أخرى بعد قليل.","disconnectedNote":"انقطع الاتصال. اضغط على إعادة الاتصال للمتابعة.","memoryToggle":"تذكرني على هذا الجهاز","noteLabel":"ملاحظتك المحفوظة في سطر واحد","notePlaceholder":"مثلًا: ضغط العمل والشعور بالتعب","save":"حفظ الملاحظة على هذا الجهاز","saveEdit":"حفظ التغييرات","saved":"محفوظ على هذا الجهاز:","cleared":"تم مسح الذاكرة المحفوظة.","needNote":"اكتب ملاحظة قصيرة أولًا ثم احفظها.","memoryInfo":"متوقف افتراضيًا. تبقى ملاحظتك على هذا الجهاز فقط. تتم مشاركتها مع مرشدك في المكالمة التالية فقط ما دام هذا الخيار مفعّلًا، ويمكنك عرضها أو تعديلها أو مسحها في أي وقت بلمسة واحدة.","welcome":"أهلًا بعودتك. سيتذكر مرشدك:","callInfo":"تستمر كل مكالمة مباشرة حتى 5 دقائق. مايا وليو مرشدان بالذكاء الاصطناعي للبالغين 18 عامًا فأكثر، وليسا من خدمات الطوارئ.","reportTitle":"الإبلاغ عن رد من الذكاء الاصطناعي","reportIntro":"أخبرنا إذا بدا لك شيء قالته مايا أو ليو خاطئًا أو غير آمن أو مسيئًا. لا يُرسل أي شيء من هذه الصفحة؛ ويمكنك أيضًا مراسلتنا مباشرة.","reportReason":"السبب","reasonChoose":"اختر سببًا","reasonHarmful":"رد ضار أو غير آمن","reasonOffensive":"رد مسيء أو غير محترم","reasonWrong":"رد غير صحيح أو غير مفيد","reasonOther":"شيء آخر","reportNote":"ملاحظة اختيارية (يرجى عدم تضمين بيانات شخصية)","reportSend":"إرسال البلاغ","reportThanks":"شكرًا لك. لم يتم إرسال أي شيء من هذه الصفحة. لإرسال بلاغك إلى فريقنا، راسل الدعم عبر البريد الإلكتروني.","reportEmail":"مراسلة support@koralimage.com","reportNeedReason":"يرجى اختيار سبب.","reportClose":"إغلاق البلاغ","editLabel":"تعديل الملاحظة المحفوظة","clearLabel":"مسح الذاكرة المحفوظة","firstNameLabel":"اسمك الأول (اختياري)","firstNamePlaceholder":"مثال: كيم"},"yo":{"talkHeading":"Bá Maya / Leo sọ̀rọ̀ ní tààrà","listenHeading":"Gbọ́ ìṣàrò tí a darí","preview":"Gbọ́ ohùn fún ìṣẹ́jú-àáyá márùn-ún","previewStop":"Dá ìgbọ́hùn dúró","previewMaya":"Gbọ́ ohùn Maya fún ìṣẹ́jú-àáyá márùn-ún","previewLeo":"Gbọ́ ohùn Leo fún ìṣẹ́jú-àáyá márùn-ún","eyebrow":"KORALIFE · OHÙN TÀÀRÀ","close":"Pa ohùn tààrà","ready":"Ó ti ṣetán","connecting":"Ń so pọ̀","listening":"Ń gbọ́","speaking":"Ń sọ̀rọ̀","ended":"Ìpè ti parí","endedLimit":"Ìpè ti parí · ìyè ìṣẹ́jú márùn-ún","disconnected":"Ìpè ti já","timeLeft":"Àkókò tó kù nínú ìpè yìí","consent":"Mo gbà láti lo gbohùngbohùn mi fún ìpè tààrà yìí. Koralife Voice àti àwọn alábàáṣiṣẹ́pọ̀ tẹ́knọ́lọ́jì ohùn wa ni ó ń ṣiṣẹ́ lórí ohùn mi. Ìrànlọ́wọ́ pàjáwìrì ọ̀fẹ́ wà ní gbogbo ìgbà.","start":"Bẹ̀rẹ̀ ìpè","mute":"Pa gbohùngbohùn mọ́","unmute":"Ṣí gbohùngbohùn","end":"Parí ìpè","reconnect":"Tún so pọ̀","urgent":"Ìrànlọ́wọ́ pàjáwìrì ọ̀fẹ́","report":"Ròyìn ìdáhùn AI","consentNeeded":"Jọ̀wọ́ samisi àpótí ìgbàláàyè gbohùngbohùn kí o tó bẹ̀rẹ̀ ìpè.","loadError":"A kò lè gbé ohùn tààrà wọlé. Jọ̀wọ́ ṣàyẹ̀wò ìsopọ̀ rẹ kí o sì tún gbìyànjú.","micError":"A nílò gbohùngbohùn fún ohùn tààrà. Jọ̀wọ́ gba gbohùngbohùn láàyè kí o sì tún gbìyànjú.","callError":"Ìṣòro kan wáyé nínú ìpè tààrà. O lè tún so pọ̀.","connectError":"Ohùn tààrà kò lè so pọ̀ nísinsin yìí. Jọ̀wọ́ tún gbìyànjú ní ìṣẹ́jú díẹ̀.","disconnectedNote":"Ìpè ti já. Tẹ Tún so pọ̀ láti tẹ̀síwájú.","memoryToggle":"Rántí mi lórí ẹ̀rọ yìí","noteLabel":"Àkọsílẹ̀ ìlà kan tí o fi pamọ́","notePlaceholder":"Bí àpẹẹrẹ: ìdààmú iṣẹ́ àti rírẹ̀","save":"Fi àkọsílẹ̀ pamọ́ sórí ẹ̀rọ yìí","saveEdit":"Fi àyípadà pamọ́","saved":"A fi pamọ́ sórí ẹ̀rọ yìí:","cleared":"A ti pa ìrántí tí a fi pamọ́ rẹ́.","needNote":"Kọ àkọsílẹ̀ kúkúrú ná, kí o sì fi pamọ́.","memoryInfo":"Ó wà ní pípa ní ìbẹ̀rẹ̀. Àkọsílẹ̀ rẹ ń dúró lórí ẹ̀rọ yìí nìkan. A ó pín in pẹ̀lú amọ̀nà rẹ ní ìpè tó ń bọ̀ nìkan tí àṣàyàn yìí bá wà ní ṣíṣí, o sì lè wo ó, ṣàtúnṣe rẹ̀, tàbí pa á rẹ́ nígbàkúgbà ní ìtẹ̀kan.","welcome":"Ẹ kú àbọ̀ padà. Amọ̀nà rẹ yóò rántí:","callInfo":"Ìpè tààrà kọ̀ọ̀kan ń pé tó ìṣẹ́jú márùn-ún. Maya àti Leo jẹ́ amọ̀nà AI fún àgbàlagbà ọmọ ọdún 18 sókè, wọn kì í ṣe iṣẹ́ pàjáwìrì.","reportTitle":"Ròyìn ìdáhùn AI","reportIntro":"Sọ fún wa tí ohun tí Maya tàbí Leo sọ bá dà bí ohun tí kò tọ́, tí kò ní ààbò, tàbí tí ó ṣàìbọ̀wọ̀. A kò fi ohunkóhun ránṣẹ́ láti ojúewé yìí; o sì tún lè kọ̀wé sí wa ní tààrà.","reportReason":"Ìdí","reasonChoose":"Yan ìdí kan","reasonHarmful":"Ìdáhùn tó lè ṣeni léṣe tàbí tí kò ní ààbò","reasonOffensive":"Ìdáhùn tí ó ṣàìbọ̀wọ̀","reasonWrong":"Ìdáhùn tí kò tọ́ tàbí tí kò ràn ní lọ́wọ́","reasonOther":"Ohun mìíràn","reportNote":"Àkọsílẹ̀ tí o bá fẹ́ (jọ̀wọ́ má ṣe fi àlàyé ara ẹni kún un)","reportSend":"Fi ìròyìn ránṣẹ́","reportThanks":"Ẹ ṣé. A kò fi ohunkóhun ránṣẹ́ láti ojúewé yìí. Láti fi ìròyìn rẹ ránṣẹ́ sí ẹgbẹ́ wa, kọ̀wé sí ẹgbẹ́ ìrànlọ́wọ́.","reportEmail":"Kọ̀wé sí support@koralimage.com","reportNeedReason":"Jọ̀wọ́ yan ìdí kan.","reportClose":"Pa ìròyìn","editLabel":"Ṣàtúnṣe àkọsílẹ̀ tí a fi pamọ́","clearLabel":"Pa ìrántí tí a fi pamọ́ rẹ́","firstNameLabel":"Orúkọ àbísọ rẹ (àṣàyàn)","firstNamePlaceholder":"bí àpẹẹrẹ: Kim"},"ig":{"talkHeading":"Soro Maya / Leo kwuo okwu ugbu a","listenHeading":"Gee ntị na ntụgharị uche a na-eduzi","preview":"Nụrụ olu ruo sekọnd ise","previewStop":"Kwụsị nnwale olu","previewMaya":"Nụrụ olu Maya ruo sekọnd ise","previewLeo":"Nụrụ olu Leo ruo sekọnd ise","eyebrow":"KORALIFE · OKWU OLỤ NDỤ","close":"Mechie okwu olu ndụ","ready":"Adịla njikere","connecting":"Na-ejikọ","listening":"Na-ege ntị","speaking":"Na-ekwu okwu","ended":"Oku agwụla","endedLimit":"Oku agwụla · oke nkeji ise","disconnected":"Oku akwụsịla","timeLeft":"Oge fọdụrụ n'oku a","consent":"Ekwenyere m iji igwe okwu m maka oku ndụ a. Koralife Voice na ndị mmekọ anyị na-ahazi olu m. Enyemaka mberede n'efu dị mgbe niile.","start":"Malite oku","mute":"Mechie igwe okwu","unmute":"Mepee igwe okwu","end":"Kwụsị oku","reconnect":"Jikọọ ọzọ","urgent":"Enyemaka mberede n'efu","report":"Kọọ maka nzaghachi AI","consentNeeded":"Biko kaa igbe nkwenye igwe okwu tupu ị malite oku.","loadError":"Enweghị ike ibunye okwu olu ndụ. Biko lelee njikọ gị ma nwaa ọzọ.","micError":"A chọrọ igwe okwu maka okwu olu ndụ. Biko kwe ka e jiri igwe okwu, ma nwaa ọzọ.","callError":"Nsogbu mere n'oku ndụ a. Ị nwere ike ijikọ ọzọ.","connectError":"Okwu olu ndụ enweghị ike ijikọ ugbu a. Biko nwaa ọzọ n'oge na-adịghị anya.","disconnectedNote":"Oku akwụsịla. Pịa Jikọọ ọzọ ka ị gaa n'ihu.","memoryToggle":"Cheta m na ngwaọrụ a","noteLabel":"Ahịrịokwu gị otu echekwara","notePlaceholder":"Dịka ọmụmaatụ: nchekasị ọrụ na ike ọgwụgwụ","save":"Chekwaa ndetu na ngwaọrụ a","saveEdit":"Chekwaa mgbanwe","saved":"Echekwara na ngwaọrụ a:","cleared":"Ehichapụla ihe nchekwa echekwara.","needNote":"Dee obere ndetu mbụ, wee chekwaa ya.","memoryInfo":"Ọ na-agbanyụ na mbụ. Ndetu gị na-anọ naanị na ngwaọrụ a. A na-ekerịta ya na onye nduzi gị n'oku ọzọ naanị mgbe nhọrọ a gbanyere, ị nwekwara ike ịhụ ya, idezi ya, ma ọ bụ hichapụ ya mgbe ọ bụla n'otu mpị.","welcome":"Nnọọ ọzọ. Onye nduzi gị ga-echeta:","callInfo":"Oku ndụ ọ bụla na-adị ruo nkeji ise. Maya na Leo bụ ndị nduzi AI maka ndị okenye dị afọ 18 gbagoo, ha abụghị ọrụ mberede.","reportTitle":"Kọọ maka nzaghachi AI","reportIntro":"Gwa anyị ma ọ bụrụ na ihe Maya ma ọ bụ Leo kwuru dị ka ihe na-ezighị ezi, na-enweghị nchekwa, ma ọ bụ nlelị. Ọ dịghị ihe e zipụrụ site na ibe a; ị nwekwara ike izitere anyị ozi ozugbo.","reportReason":"Ihe kpatara ya","reasonChoose":"Họrọ ihe kpatara ya","reasonHarmful":"Nzaghachi nwere ike imerụ mmadụ ahụ ma ọ bụ na-enweghị nchekwa","reasonOffensive":"Nzaghachi nlelị ma ọ bụ nkwanye ugwu na-adịghị","reasonWrong":"Nzaghachi na-ezighị ezi ma ọ bụ na-enyeghị aka","reasonOther":"Ihe ọzọ","reportNote":"Ndetu ị chọrọ (biko etinyela nkọwa onwe gị)","reportSend":"Zipu mkpesa","reportThanks":"Daalụ. Ọ dịghị ihe e zipụrụ site na ibe a. Iji zipu mkpesa gị nye ndị otu anyị, ziga ndị nkwado ozi.","reportEmail":"Ziga support@koralimage.com ozi","reportNeedReason":"Biko họrọ ihe kpatara ya.","reportClose":"Mechie mkpesa","editLabel":"Dezie ndetu echekwara","clearLabel":"Hichapụ ihe nchekwa echekwara","firstNameLabel":"Aha mbụ gị (nhọrọ)","firstNamePlaceholder":"dịka ọmụmaatụ: Kim"},"ha":{"talkHeading":"Yi magana kai tsaye da Maya / Leo","listenHeading":"Saurari tunani mai jagora","preview":"Saurari murya na daƙiƙa 5","previewStop":"Tsayar da sauraro","previewMaya":"Saurari Maya (daƙiƙa 5)","previewLeo":"Saurari Leo (daƙiƙa 5)","eyebrow":"KORALIFE · MURYAR KAI TSAYE","close":"Rufe muryar kai tsaye","ready":"Shirye","connecting":"Ana haɗawa","listening":"Ana saurare","speaking":"Ana magana","ended":"Kiran ya ƙare","endedLimit":"Kiran ya ƙare · iyakar minti 5","disconnected":"Kiran ya katse","timeLeft":"Lokacin da ya rage a wannan kiran","consent":"Na yarda a yi amfani da makirufo nawa ga wannan kiran kai tsaye. Koralife Voice da abokan aikinmu na fasahar murya suna sarrafa muryata kai tsaye. Taimakon gaggawa kyauta yana nan koyaushe.","start":"Fara kira","mute":"Kashe makirufo","unmute":"Kunna makirufo","end":"Ƙare kira","reconnect":"Sake haɗawa","urgent":"Taimakon gaggawa kyauta","report":"Kai rahoton amsar AI","consentNeeded":"Da fatan ka yi alamar amincewa da makirufo kafin fara kira.","loadError":"Ba a iya ɗauko muryar kai tsaye ba. Da fatan ka duba haɗin intanet ka sake gwadawa.","micError":"Ana buƙatar izinin makirufo don muryar kai tsaye. Da fatan ka ba da izinin makirufo ka sake gwadawa.","callError":"Kiran kai tsaye ya sami matsala. Za ka iya sake haɗawa.","connectError":"Muryar kai tsaye ba ta iya haɗawa a yanzu ba. Da fatan ka sake gwadawa nan ba da jimawa ba.","disconnectedNote":"Kiran ya katse. Danna Sake haɗawa don ci gaba.","memoryToggle":"Ka tuna da ni a wannan na'urar","noteLabel":"Layin bayanin da ka ajiye","notePlaceholder":"Misali: damuwar aiki da jin gajiya","save":"Ajiye bayani a wannan na'urar","saveEdit":"Ajiye sauye-sauye","saved":"An ajiye a wannan na'urar:","cleared":"An goge abin da aka ajiye.","needNote":"Ka fara rubuta gajeren bayani, sannan ka ajiye shi.","memoryInfo":"A kashe yake tun farko. Bayaninka yana nan a wannan na'urar kawai. Ana raba shi da jagoranka a kira na gaba ne kawai idan wannan yana kunne, kuma za ka iya ganinsa, gyara shi, ko goge shi kowane lokaci da dannawa ɗaya.","welcome":"Barka da dawowa. Jagoranka zai tuna da:","callInfo":"Kowane kira kai tsaye yana ɗaukar har minti 5. Maya da Leo jagororin AI ne ga manya daga shekaru 18, ba sabis na gaggawa ba ne.","reportTitle":"Kai rahoton amsar AI","reportIntro":"Ka faɗa mana idan wani abu da Maya ko Leo ya faɗa bai yi daidai ba, ba shi da aminci, ko ya ɓata maka rai. Ba a aika komai daga wannan shafin; za ka kuma iya aika mana imel kai tsaye.","reportReason":"Dalili","reasonChoose":"Zaɓi dalili","reasonHarmful":"Amsa mai cutarwa ko marar aminci","reasonOffensive":"Amsa mai ɓata rai ko marar mutunci","reasonWrong":"Amsa mara daidai ko marar amfani","reasonOther":"Wani abu dabam","reportNote":"Bayani na zaɓi (da fatan kada ka saka bayanan sirri)","reportSend":"Aika rahoto","reportThanks":"Na gode. Ba a aika komai daga wannan shafin. Don aika rahotonka ga ƙungiyarmu, aika imel ga masu taimako.","reportEmail":"Aika imel zuwa support@koralimage.com","reportNeedReason":"Da fatan ka zaɓi dalili.","reportClose":"Rufe rahoto","editLabel":"Gyara bayanin da aka ajiye","clearLabel":"Goge abin da aka ajiye","firstNameLabel":"Sunanka na farko (zaɓi)","firstNamePlaceholder":"misali: Amina"}};
 let conversation=null,sdkPromise=null,current=null,muted=false,startedAt=0,tick=null,callEpoch=0,hadCall=false,lastTopic="";
 let statusKey="ready",uiLang="en",canReconnect=false,callState="idle",editing=false,memoryCleared=false;
 const t=k=>(UI[uiLang]&&UI[uiLang][k])||UI.en[k]||k;
 const store={
  get(k){try{return localStorage.getItem(k)}catch{return null}},
  set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}},
  del(k){try{localStorage.removeItem(k)}catch{}}
 };
 const optedIn=()=>store.get(OPT_KEY)==="on";
 function savedMemory(){
  if(!optedIn())return null;
  try{const m=JSON.parse(store.get(NOTE_KEY)||"null");return m&&typeof m==="object"?m:null}catch{return null}
 }
 function memoryLine(m){
  if(!m)return "";
  const parts=[];
  if(m.topic)parts.push(m.topic);
  if(m.note)parts.push(m.note);
  return parts.join(" — ").slice(0,240);
 }
 const AGREEMENT={"en": ["Maya and Leo are AI companions. By calling, you agree to our ", "Terms", " and ", "Privacy Policy", "."], "es": ["Maya y Leo son compañeros de IA. Al llamar, aceptas nuestros ", "Términos", " y nuestra ", "Política de privacidad", "."], "fr": ["Maya et Leo sont des compagnons IA. En appelant, vous acceptez nos ", "Conditions", " et notre ", "Politique de confidentialité", "."], "pt": ["Maya e Leo são companheiros de IA. Ao ligar, você concorda com nossos ", "Termos", " e nossa ", "Política de privacidade", "."], "ar": ["مايا وليو رفيقان يعملان بالذكاء الاصطناعي. بإجراء المكالمة، فإنك توافق على ", "الشروط", " و", "سياسة الخصوصية", "."], "yo": ["Àwọn èrò AI ni Maya àti Leo. Nígbà tí o bá pè wọ́n, o fara mọ́ ", "Àwọn òfin wa", " àti ", "Ìlànà àṣírí", "."], "ig": ["Maya na Leo bụ ndị enyi AI. Site n'ịkpọ oku, ị kwenyere na ", "Usoro anyị", " na ", "Amụma nzuzo", "."], "ha": ["Maya da Leo abokan AI ne. Ta yin kira, ka yarda da ", "Sharuɗɗanmu", " da ", "Manufar sirri", "."]};
 function renderAgreement(){
  const n=el("live-call-agreement");if(!n)return;
  const words=AGREEMENT[uiLang]||AGREEMENT.en;
  n.textContent="";
  words.forEach((w,i)=>{
   if(i===1||i===3){const a=document.createElement("a");a.href=i===1?"terms.html":"privacy.html";a.target="_blank";a.rel="noopener";a.textContent=w;n.appendChild(a)}
   else n.appendChild(document.createTextNode(w));
  });
 }
 function applyLanguage(lang){
  uiLang=UI[lang]?lang:"en";
  if(phaseEl&&!phaseEl.hidden)showPhase(LIMIT-Math.floor((Date.now()-startedAt)/1000));
  if(completeCard&&!completeCard.hidden)showComplete();
  const rtl=uiLang==="ar";
  panel.setAttribute("lang",uiLang);panel.setAttribute("dir",rtl?"rtl":"ltr");
  const report=el("ai-report");
  if(report){report.setAttribute("lang",uiLang);report.setAttribute("dir",rtl?"rtl":"ltr")}
  const set=(id,key)=>{const n=el(id);if(n)n.textContent=t(key)};
  set("live-call-eyebrow","eyebrow");
  el("live-call-close").setAttribute("aria-label",t("close"));
  timer.setAttribute("aria-label",t("timeLeft"));
  set("live-call-start","start");
  muteBtn.textContent=muted?t("unmute"):t("mute");
  set("live-call-end","end");set("live-call-reconnect","reconnect");set("live-call-urgent","urgent");set("live-call-report","report");
  set("live-memory-toggle-text","memoryToggle");set("live-first-name-label","firstNameLabel");if(firstNameInput)firstNameInput.placeholder=t("firstNamePlaceholder");set("live-memory-note-label","noteLabel");
  noteInput.placeholder=t("notePlaceholder");
  renderAgreement();
  if(typeof renderComp==="function")renderComp();
  status.textContent=t(statusKey);
  document.querySelectorAll("[data-live-heading]").forEach(n=>{n.textContent=t(n.getAttribute("data-live-heading"))});
  document.querySelectorAll("[data-voice-preview]").forEach(b=>{
   const g=b.getAttribute("data-voice-preview");
   const playing=b.dataset.playing==="1";
   b.textContent=playing?t("previewStop"):t(g==="Leo"?"previewLeo":"previewMaya");
   b.setAttribute("aria-label",playing?t("previewStop"):t(g==="Leo"?"previewLeo":"previewMaya"));
   b.setAttribute("lang",uiLang);b.setAttribute("dir",rtl?"rtl":"ltr");
  });
  document.querySelectorAll("[data-report-open]").forEach(b=>{b.textContent=t("report")});
  if(report){
   set("ai-report-title","reportTitle");set("ai-report-intro","reportIntro");set("ai-report-reason-label","reportReason");
   const sel=el("ai-report-reason");
   const map={"":"reasonChoose",harmful:"reasonHarmful",offensive:"reasonOffensive",wrong:"reasonWrong",other:"reasonOther"};
   [...sel.options].forEach(o=>{o.textContent=t(map[o.value])});
   set("ai-report-note-label","reportNote");set("ai-report-send","reportSend");set("ai-report-email","reportEmail");set("ai-report-urgent","urgent");
   el("ai-report-close").setAttribute("aria-label",t("reportClose"));
  }
  refreshMemory();
 }

 function cleanFirstName(value){
  return String(value||"").replace(/<[^>]*>[\s\S]*?<\/[^>]*>/g,"").replace(/<[^>]*>/g,"").replace(/[\u0000-\u001f\u007f]/g,"").replace(/[^\p{L}\p{M} '’-]/gu,"").trim().replace(/\s+/g," ").slice(0,40);
 }
 function currentFirstName(){
  return cleanFirstName(firstNameInput&&firstNameInput.value);
 }
 function persistFirstName(){
  if(!optedIn()||!firstNameInput)return;
  const name=cleanFirstName(firstNameInput.value);
  const prev=savedMemory()||{};
  if(!name&&!prev.note&&!prev.topic&&!prev.firstName)return;
  const next={...prev,firstName:name,savedAt:new Date().toISOString()};
  if(!name)delete next.firstName;
  if(!next.firstName&&!next.note&&!next.topic)store.del(NOTE_KEY);
  else store.set(NOTE_KEY,JSON.stringify(next));
 }
 function fillFirstName(){
  if(!firstNameInput)return;
  const m=savedMemory();
  if(optedIn()&&m&&m.firstName&&!firstNameInput.value)firstNameInput.value=cleanFirstName(m.firstName);
 }
 function refreshMemory(){
  const on=optedIn();
  toggle.checked=on;
  const m=savedMemory();
  const line=memoryLine(m)||(m&&m.firstName?cleanFirstName(m.firstName):"");
  fillFirstName();
  clearBtn.hidden=!(on&&line);
  editBtn.hidden=!(on&&line)||editing;
  editBtn.textContent=t("editLabel");clearBtn.textContent=t("clearLabel");
  savedText.hidden=!(on&&line);
  if(on&&line)savedText.textContent=t("saved")+" "+line;
  const showEditor=on&&!memoryCleared&&(!line||editing||(hadCall&&!conversation&&callState!=="live"));
  saveBox.hidden=!showEditor;
  keepBtn.textContent=line?t("saveEdit"):t("save");
  if(showEditor&&line&&editing&&document.activeElement!==noteInput&&!noteInput.dataset.dirty)noteInput.value=m.note||"";
  const showWelcome=on&&line&&!conversation;
  welcome.hidden=!showWelcome;
  if(showWelcome)welcome.textContent=t("welcome")+" "+line;
 }
 function loadSdk(){
  if(window.KoralifeVoiceClient&&window.KoralifeVoiceClient.Conversation)return Promise.resolve(window.KoralifeVoiceClient);
  if(!sdkPromise)sdkPromise=new Promise((resolve,reject)=>{
   const s=document.createElement("script");
   s.src="koralife-voice-client.js";s.async=true;
   s.onload=()=>window.KoralifeVoiceClient&&window.KoralifeVoiceClient.Conversation?resolve(window.KoralifeVoiceClient):reject(new Error("sdk"));
   s.onerror=()=>{sdkPromise=null;reject(new Error("sdk"))};
   document.head.appendChild(s);
  });
  return sdkPromise;
 }
 function fmt(sec){sec=Math.max(0,sec);return Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0")}
 function setStatus(key){statusKey=key;status.textContent=t(key);panel.dataset.state=key}
 function showError(text){errorBox.textContent=text;errorBox.hidden=!text}
 function stopTick(){if(tick){clearInterval(tick);tick=null}}
 function selectedTopic(){
  try{const s=document.getElementById("session"),u=document.getElementById("setup");if(((s&&s.open)||(u&&u.open))&&typeof chosen!=="undefined"&&chosen&&chosen.title)return String(chosen.title)}catch{}
  return "";
 }
 function selectedTopicId(){
  try{const s=document.getElementById("session"),u=document.getElementById("setup");if(((s&&s.open)||(u&&u.open))&&typeof chosen!=="undefined"&&chosen&&chosen.id)return String(chosen.id)}catch{}
  return "";
 }
 const phaseEl=el("live-call-phase");
 const completeCard=el("live-session-complete");
 function sessionApi(){return window.KoralifeSession||null}
 function hideComplete(){if(completeCard)completeCard.hidden=true}
 function showPhase(left){
  if(!phaseEl)return;
  const api=sessionApi();
  if(phaseEl.hidden)phaseEl.hidden=false;
  const phaseText=api?api.phaseLabel(uiLang,left):"";
  const phase=api?api.phaseForRemaining(left):"encouragement";
  if(phaseEl.textContent!==phaseText)phaseEl.textContent=phaseText;
  if(phaseEl.dataset.phase!==phase)phaseEl.dataset.phase=phase;
 }
 function hidePhase(){if(phaseEl)phaseEl.hidden=true}
 function showComplete(){
  if(!completeCard)return;
  const api=sessionApi();
  const copy=api?api.inviteCopy(uiLang):{title:"",body:"",button:""};
  const title=el("live-session-complete-title"),body=el("live-session-complete-body"),btn=el("live-session-plans"),again=el("live-session-again");
  if(title)title.textContent=copy.title;
  if(body)body.textContent=copy.body;
  if(btn)btn.textContent=copy.button;
  if(again)again.textContent=copy.again||"Start another 5-minute session";
  completeCard.hidden=false;
 }
 function rememberSessionContext(){
  if(!optedIn())return;
  const prev=savedMemory()||{};
  const topic=lastTopic||selectedTopic()||prev.topic||"";
  const note=(prev.note||"").trim();
  const firstName=cleanFirstName((firstNameInput&&firstNameInput.value)||prev.firstName||"");
  if(!topic&&!note&&!firstName)return;
  const next={...prev,topic,note,firstName,guide:current?current.guide:(prev.guide||""),language:current?current.lang:(prev.language||""),savedAt:new Date().toISOString()};
  if(!next.note)delete next.note;
  if(!next.topic)delete next.topic;
  if(!next.firstName)delete next.firstName;
  store.set(NOTE_KEY,JSON.stringify(next));
 }
 function savedFirstName(mem){
  if(!optedIn()||!mem||!mem.firstName)return "";
  return cleanFirstName(mem.firstName);
 }
 function isReturningVisitor(mem){
  const seen=store.get("koralife.liveSeen")==="1";
  const remembered=!!(mem&&(mem.note||mem.topic||mem.firstName));
  return seen||remembered;
 }

 // Daily free allowance: 5 minutes per person per day, checked by the Koralife server.
 const LIVE_API=(location.hostname==="koralife-staging.onrender.com"||location.hostname==="localhost"||location.hostname==="127.0.0.1")?"":"https://koralife-staging.onrender.com";
 const DAILY={
  en:{left:"Free call: {t} left today",used:"You've used today's free 5 minutes with {g}. Come back tomorrow for another free call.",note:"If you need urgent help, tap Free urgent help above for free resources, any time.",support:"Support Koralife",busy:"Live voice could not check today's free minutes. Please try again in a moment.",more:"Want to talk more? Add talk time now.",pack20:"$4.99 · 20 minutes",pack45:"$9.99 · 45 minutes",added:"Talk time added. Thank you for supporting Koralife.",pending:"Your payment is being confirmed. Your talk time will appear here in a moment.",buyFail:"Talk time could not be started right now. Please try again in a moment.",talk:"Talk time: {t} left"},
  es:{left:"Llamada gratis: quedan {t} hoy",used:"Ya usaste tus 5 minutos gratis de hoy con {g}. Vuelve mañana para otra llamada gratis.",note:"Si necesitas ayuda urgente, toca Ayuda urgente gratuita arriba para ver recursos gratuitos, en cualquier momento.",support:"Apoya a Koralife",busy:"No se pudieron comprobar tus minutos gratis de hoy. Inténtalo de nuevo en un momento.",more:"¿Quieres hablar más? Añade tiempo de conversación ahora.",pack20:"$4.99 · 20 minutos",pack45:"$9.99 · 45 minutos",added:"Tiempo de conversación añadido. Gracias por apoyar a Koralife.",pending:"Tu pago se está confirmando. Tu tiempo de conversación aparecerá aquí en un momento.",buyFail:"No se pudo iniciar la compra ahora. Inténtalo de nuevo en un momento.",talk:"Tiempo de conversación: quedan {t}"},
  fr:{left:"Appel gratuit : {t} restantes aujourd'hui",used:"Vous avez utilisé vos 5 minutes gratuites d'aujourd'hui avec {g}. Revenez demain pour un autre appel gratuit.",note:"Si vous avez besoin d'une aide urgente, touchez Aide urgente gratuite ci-dessus pour voir des ressources gratuites, à tout moment.",support:"Soutenir Koralife",busy:"Impossible de vérifier vos minutes gratuites du jour. Veuillez réessayer dans un instant.",more:"Envie de parler plus ? Ajoutez du temps de conversation maintenant.",pack20:"$4.99 · 20 minutes",pack45:"$9.99 · 45 minutes",added:"Temps de conversation ajouté. Merci de soutenir Koralife.",pending:"Votre paiement est en cours de confirmation. Votre temps de conversation apparaîtra ici dans un instant.",buyFail:"Impossible de démarrer l’achat pour le moment. Veuillez réessayer dans un instant.",talk:"Temps de conversation : {t} restant"},
  pt:{left:"Chamada grátis: {t} restantes hoje",used:"Você já usou seus 5 minutos grátis de hoje com {g}. Volte amanhã para outra chamada grátis.",note:"Se precisar de ajuda urgente, toque em Ajuda urgente gratuita acima para ver recursos gratuitos, a qualquer momento.",support:"Apoie a Koralife",busy:"Não foi possível verificar seus minutos grátis de hoje. Tente novamente em instantes.",more:"Quer conversar mais? Adicione tempo de conversa agora.",pack20:"$4.99 · 20 minutos",pack45:"$9.99 · 45 minutos",added:"Tempo de conversa adicionado. Obrigado por apoiar a Koralife.",pending:"Seu pagamento está sendo confirmado. Seu tempo de conversa aparecerá aqui em instantes.",buyFail:"Não foi possível iniciar a compra agora. Tente novamente em instantes.",talk:"Tempo de conversa: {t} restante"},
  ar:{left:"مكالمة مجانية: متبقٍ {t} اليوم",used:"لقد استخدمت دقائقك الخمس المجانية اليوم مع {g}. عد غدًا لمكالمة مجانية أخرى.",note:"إذا كنت بحاجة إلى مساعدة عاجلة، فاضغط على مساعدة عاجلة مجانية أعلاه للاطلاع على موارد مجانية في أي وقت.",support:"ادعم Koralife",busy:"تعذر التحقق من دقائقك المجانية اليوم. يرجى المحاولة مرة أخرى بعد قليل.",more:"هل تريد التحدث أكثر؟ أضف وقت تحدث الآن.",pack20:"$4.99 · 20 دقيقة",pack45:"$9.99 · 45 دقيقة",added:"تمت إضافة وقت التحدث. شكرًا لدعمك Koralife.",pending:"يتم تأكيد دفعتك. سيظهر وقت التحدث هنا بعد قليل.",buyFail:"تعذر بدء الشراء الآن. يرجى المحاولة مرة أخرى بعد قليل.",talk:"وقت التحدث: متبقٍ {t}"},
  yo:{left:"Ìpè ọ̀fẹ́: {t} ló kù lónìí",used:"O ti lo ìṣẹ́jú márùn-ún ọ̀fẹ́ tirẹ ti òní pẹ̀lú {g}. Padà wá lọ́la fún ìpè ọ̀fẹ́ mìíràn.",note:"Bí o bá nílò ìrànlọ́wọ́ pajawiri, tẹ Ìrànlọ́wọ́ pajawiri ọ̀fẹ́ lókè fún àwọn ohun ìrànlọ́wọ́ ọ̀fẹ́, nígbàkúgbà.",support:"Ṣe àtìlẹ́yìn fún Koralife",busy:"A kò lè ṣàyẹ̀wò ìṣẹ́jú ọ̀fẹ́ rẹ ti òní. Jọ̀wọ́ gbìyànjú lẹ́ẹ̀kansí ní ìṣẹ́jú díẹ̀.",more:"Ṣé o fẹ́ sọ̀rọ̀ sí i? Fi àkókò ìfọ̀rọ̀wérọ̀ kún un báyìí.",pack20:"$4.99 · ìṣẹ́jú 20",pack45:"$9.99 · ìṣẹ́jú 45",added:"A ti fi àkókò ìfọ̀rọ̀wérọ̀ kún un. A dúpẹ́ fún àtìlẹ́yìn rẹ fún Koralife.",pending:"A ń jẹ́rìí sí ìsanwó rẹ. Àkókò ìfọ̀rọ̀wérọ̀ rẹ yóò hàn níbí láìpẹ́.",buyFail:"A kò lè bẹ̀rẹ̀ ìsanwó báyìí. Jọ̀wọ́ gbìyànjú lẹ́ẹ̀kansí ní ìṣẹ́jú díẹ̀.",talk:"Àkókò ìfọ̀rọ̀wérọ̀: {t} ló kù"},
  ig:{left:"Oku efu: {t} fọdụrụ taa",used:"I jirila nkeji ise efu gị nke taa mee ihe na {g}. Lọghachi echi maka oku efu ọzọ.",note:"Ọ bụrụ na ịchọrọ enyemaka mberede, kpatụ Enyemaka mberede efu dị n'elu maka akụrụngwa efu, mgbe ọ bụla.",support:"Kwado Koralife",busy:"Enweghị ike ịlele nkeji efu gị nke taa. Biko nwaa ọzọ n'obere oge.",more:"Ị chọrọ ikwu okwu ọzọ? Tinye oge mkparịta ụka ugbu a.",pack20:"$4.99 · nkeji 20",pack45:"$9.99 · nkeji 45",added:"Etinyela oge mkparịta ụka. Daalụ maka ịkwado Koralife.",pending:"A na-akwado ịkwụ ụgwọ gị. Oge mkparịta ụka gị ga-apụta ebe a n’obere oge.",buyFail:"Enweghị ike ịmalite ịkwụ ụgwọ ugbu a. Biko nwaa ọzọ n’obere oge.",talk:"Oge mkparịta ụka: {t} fọdụrụ"},
  ha:{left:"Kira kyauta: {t} suka rage yau",used:"Ka yi amfani da mintuna 5 na kyauta na yau tare da {g}. Ka dawo gobe don wani kira na kyauta.",note:"Idan kana bukatar taimako na gaggawa, danna Taimakon gaggawa kyauta a sama don samun kayan taimako kyauta, a kowane lokaci.",support:"Goyi bayan Koralife",busy:"Ba a iya duba mintunan kyauta na yau ba. Da fatan za a sake gwadawa anjima.",more:"Kana son ƙarin magana? Ƙara lokacin magana yanzu.",pack20:"$4.99 · mintuna 20",pack45:"$9.99 · mintuna 45",added:"An ƙara lokacin magana. Mun gode da goyon bayan Koralife.",pending:"Ana tabbatar da biyan kuɗinka. Lokacin maganarka zai bayyana nan anjima.",buyFail:"Ba a iya fara biyan kuɗi yanzu ba. Da fatan za a sake gwadawa anjima.",talk:"Lokacin magana: {t} ya rage"}
 };
 function dt(key){return (DAILY[uiLang]||DAILY.en)[key]||DAILY.en[key]}
 function guideName(){return current&&current.guide==="Daniel"?((current.lang||"en")==="ar"?"ليو":"Leo"):"Maya"}
 function deviceId(){
  let id="";
  try{id=localStorage.getItem("koralife.liveDevice")||""}catch{}
  if(!/^[A-Za-z0-9_-]{16,80}$/.test(id)){
   const m=/(?:^|;\s*)koralife_live_device=([A-Za-z0-9_-]{16,80})/.exec(document.cookie||"");
   if(m)id=m[1];
  }
  if(!/^[A-Za-z0-9_-]{16,80}$/.test(id)){
   const a=new Uint8Array(16);crypto.getRandomValues(a);id=Array.from(a,b=>b.toString(16).padStart(2,"0")).join("");
  }
  try{localStorage.setItem("koralife.liveDevice",id)}catch{}
  try{document.cookie="koralife_live_device="+id+"; path=/; max-age=31536000; SameSite=Lax"+(location.protocol==="https:"?"; Secure":"")}catch{}
  return id;
 }

 // Complimentary calls
 const COMP_KEY="koralife.complimentaryCode";
 let compCode="";
 try{compCode=localStorage.getItem(COMP_KEY)||""}catch{}
 let compActive=false,compUnlimited=false,compVersion=0,compMessage="",compOpen=null;
 const COMP_TEXT={
  en:["Have a complimentary code?","Complimentary call","Complimentary code","Use code","Remove complimentary code","This code is ready. You can start a complimentary call.","We couldn't recognize that code. Please check it and gently try again.","We couldn't check your code right now. Please try again in a moment.","Your complimentary time has ended. You can start another complimentary call if time is available.","Your complimentary time for today is used up. Come back tomorrow.","Your complimentary code is saved. It will apply to your next call."]
 };
 function ct(i){return (COMP_TEXT[uiLang]||COMP_TEXT.en)[i]}
 function saveComp(code){
  compCode=code||"";compVersion++;
  try{if(compCode)localStorage.setItem(COMP_KEY,compCode);else localStorage.removeItem(COMP_KEY)}catch{}
 }
 const compWidgets=[];
 function renderComp(){
  for(const w of compWidgets){
   w.toggle.textContent=ct(0);
   w.label.textContent=ct(2);
   w.submit.textContent=ct(3);
   w.remove.textContent=ct(4);
   w.remove.hidden=!compCode;
   w.message.textContent=compMessage;
   w.form.hidden=compOpen!==w;
   w.toggle.setAttribute("aria-expanded",String(compOpen===w));
  }
 }
 function setCompMessage(text){compMessage=text||"";renderComp()}
 function addCompWidget(parent,id){
  if(!parent)return;
  const root=document.createElement("div");root.id=id;root.className="live-complimentary";
  const toggle=document.createElement("button");toggle.type="button";toggle.className="live-comp-toggle";
  const form=document.createElement("form");form.hidden=true;form.id=id+"-form";
  toggle.setAttribute("aria-controls",form.id);
  const label=document.createElement("label");
  const input=document.createElement("input");input.type="text";input.id=id+"-input";label.htmlFor=input.id;
  input.maxLength=100;input.autocomplete="off";input.autocapitalize="characters";input.spellcheck=false;input.enterKeyHint="done";input.required=true;
  const submit=document.createElement("button");submit.type="submit";submit.className="live-comp-submit";
  const remove=document.createElement("button");remove.type="button";remove.className="live-comp-toggle";remove.hidden=true;
  const message=document.createElement("p");message.className="live-comp-message";message.setAttribute("role","status");message.setAttribute("aria-live","polite");
  form.append(label,input,submit,remove);
  root.append(toggle,form,message);parent.append(root);
  const w={root,toggle,form,label,input,submit,remove,message};compWidgets.push(w);
  toggle.onclick=()=>{compOpen=compOpen===w?null:w;renderComp();if(compOpen===w)input.focus({preventScroll:true});};
  const showEntry=()=>{root.scrollIntoView({block:"nearest",inline:"nearest"});};
  input.addEventListener("focus",()=>setTimeout(showEntry,300));
  let busy=false;
  form.addEventListener("submit",async e=>{
   e.preventDefault();if(busy)return;
   const value=input.value.trim();
   if(!value){setCompMessage(ct(6));return}
   busy=true;submit.disabled=true;setCompMessage("");
   try{
    const r=await livePost("/api/live/status",{deviceId:deviceId(),complimentaryCode:value},false,true);
    if(r.status===403&&r.data.error==="invalid_complimentary_code"){setCompMessage(ct(6));return}
    if(r.status!==200||!r.data.complimentary){setCompMessage(ct(7));return}
    saveComp(value);input.value="";input.blur();
    if(conversation||callState==="connecting"){
     setCompMessage(ct(10));return;
    }
    applyAllowance(r.data);hideComplete();canReconnect=false;
    compOpen=null;
    if(dailyBlocked){showDailyLimit();}
    else{hideDailyLimit();setControls("idle");setStatus("ready");showError("");showDailyTimer(dailyRemaining);}
    setCompMessage(ct(5));
   }catch{setCompMessage(ct(7));}
   finally{busy=false;submit.disabled=false;}
  });
  remove.onclick=async()=>{
   if(conversation||callState==="connecting"){showError("End this call before removing your complimentary code.");return}
   saveComp("");compActive=false;compUnlimited=false;compOpen=null;setCompMessage("");
   await refreshDailyStatus();
   if(!dailyBlocked){setControls("idle");setStatus("ready");}
  };
  renderComp();
 }
 function dropInvalidComp(){
  saveComp("");compActive=false;compUnlimited=false;
  setCompMessage(ct(6));
 }
 async function livePost(path,payload,keepalive,explicitCode){
  const ctl=typeof AbortController!=="undefined"?new AbortController():null;
  const to=ctl?setTimeout(()=>ctl.abort(),9000):null;
  const sentCode=!explicitCode&&compCode&&["/api/live/status","/api/live/start","/api/live/heartbeat","/api/live/end"].includes(path)?compCode:"";
  const requestBody=sentCode?Object.assign({},payload,{complimentaryCode:sentCode}):payload;
  try{
   const r=await fetch(LIVE_API+path,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(requestBody),keepalive:!!keepalive,signal:ctl?ctl.signal:undefined,credentials:"omit",cache:"no-store"});
   let data=null;try{data=await r.json()}catch{}
   return {status:r.status,data:data||{}};
  }finally{if(to)clearTimeout(to)}
 }
 function dailyLabel(sec){return dt("left").replace("{t}",fmt(sec))}
 function showDailyTimer(sec){
  if(compActive){timer.textContent=ct(1)+" · "+fmt(Math.max(0,sec));return}
  // sec is the total left (free today + paid talk time). Show paid label once free minutes are gone.
  sec=Math.max(0,sec);
  if(paidLeft>0&&freeLeft<=0)timer.textContent=dt("talk").replace("{t}",fmt(sec));
  else timer.textContent=dailyLabel(Math.min(sec,freeLeft>0?freeLeft:sec));
 }
 function showCallTimer(left,elapsed){
  left=Math.max(0,left);
  if(compActive){timer.textContent=ct(1)+" · "+fmt(left);return}
  if(paidLeft>0&&elapsed>=callFreeStart)timer.textContent=dt("talk").replace("{t}",fmt(left));
  else if(paidLeft>0)timer.textContent=dailyLabel(Math.max(0,callFreeStart-elapsed));
  else timer.textContent=dailyLabel(left);
 }
 function applyAllowance(d){
  if(!d||typeof d.remainingSeconds!=="number")return;
  compActive=d.complimentary===true;
  compUnlimited=compActive&&d.complimentaryUnlimited===true;
  dailyRemaining=d.remainingSeconds;
  freeLeft=typeof d.freeRemainingSeconds==="number"?d.freeRemainingSeconds:Math.min(LIMIT,d.remainingSeconds);
  paidLeft=typeof d.paidRemainingSeconds==="number"?d.paidRemainingSeconds:0;
  dailyBlocked=dailyRemaining<5;
 }
 let limitBox=null;
 function againBtnRef(){return el("live-session-again")}
 function ensureLimitBox(){
  if(limitBox)return limitBox;
  limitBox=document.createElement("div");
  limitBox.id="live-daily-limit";limitBox.className="live-session-complete live-daily-limit";limitBox.hidden=true;
  limitBox.setAttribute("role","status");
  const msg=document.createElement("p");msg.id="live-daily-limit-message";msg.className="live-session-complete-title";
  const more=document.createElement("p");more.id="live-daily-limit-more";more.className="live-daily-more";
  const packs=document.createElement("div");packs.className="live-daily-packs";
  const b20=document.createElement("button");b20.type="button";b20.className="primary";b20.id="live-daily-pack20";
  const b45=document.createElement("button");b45.type="button";b45.className="primary";b45.id="live-daily-pack45";
  b20.onclick=()=>buyPack("pack20",b20);b45.onclick=()=>buyPack("pack45",b45);
  packs.append(b20,b45);
  const buyStatus=document.createElement("p");buyStatus.id="live-daily-buy-status";buyStatus.className="tiny";buyStatus.setAttribute("role","status");buyStatus.hidden=true;
  const urgent=document.createElement("button");urgent.type="button";urgent.className="plain dark live-daily-urgent";urgent.id="live-daily-limit-urgent";
  urgent.onclick=()=>{const u=document.getElementById("live-call-urgent");if(u)u.click()};
  limitBox.append(msg,more,packs,buyStatus,urgent);
  addCompWidget(limitBox,"live-comp-limit");
  const stage=timer.parentNode;stage.parentNode.insertBefore(limitBox,stage.nextSibling);
  return limitBox;
 }
 function showDailyLimit(){
  const box=ensureLimitBox();
  dailyBlocked=true;
  hideComplete();
  el("live-daily-limit-message").textContent=compActive?ct(9):dt("used").replace("{g}",guideName());
  el("live-daily-limit-more").textContent=compActive?"":dt("more");
  box.querySelector(".live-daily-packs").hidden=compActive;
  el("live-daily-pack20").textContent=dt("pack20");
  el("live-daily-pack45").textContent=dt("pack45");
  el("live-daily-limit-urgent").textContent=t("urgent");
  box.hidden=false;
  showDailyTimer(0);
  canReconnect=false;
  setStatus("endedLimit");
  setControls("idle");
  startBtn.hidden=true;reconnectBtn.hidden=true;
  const again=againBtnRef();if(again)again.hidden=true;
 }
 async function buyPack(pack,button){
  const st=el("live-daily-buy-status");
  button.disabled=true;
  try{
   const r=await livePost("/api/live/checkout",{deviceId:deviceId(),pack});
   if(r.status===200&&typeof r.data.url==="string"&&new URL(r.data.url).hostname==="checkout."+"stripe.com"){location.assign(r.data.url);return}
   throw new Error("checkout");
  }catch{if(st){st.hidden=false;st.textContent=dt("buyFail")}}
  button.disabled=false;
 }
 async function claimReturnedTalkTime(){
  let q;try{q=new URLSearchParams(location.search)}catch{return}
  const state=q.get("talk_time");
  if(!state)return;
  const checkoutId=q.get("session_id")||"";
  try{q.delete("talk_time");q.delete("session_id");const rest=q.toString();history.replaceState(null,"",location.pathname+(rest?"?"+rest:"")+location.hash)}catch{}
  if(state!=="success"||!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(checkoutId))return;
  let text=dt("pending");
  for(let i=0;i<4;i++){
   try{
    const r=await livePost("/api/live/claim",{deviceId:deviceId(),checkoutId});
    if(r.status===200&&r.data.paid){applyAllowance(r.data);text=dt("added");break}
    if(r.status===200&&r.data.pending){await new Promise(res=>setTimeout(res,2500));continue}
    break;
   }catch{break}
  }
  const maya=document.querySelector('[data-live-guide="Maya"]');
  if(maya&&window.KoralifeLiveVoice)window.KoralifeLiveVoice.open(maya);
  setTimeout(()=>{
   const box=ensureLimitBox();
   const st=el("live-daily-buy-status");
   if(dailyBlocked)showDailyLimit();else{hideDailyLimit();showDailyTimer(dailyRemaining)}
   if(st){st.hidden=false;st.textContent=text}
   if(!dailyBlocked){caption.textContent=text}
  },600);
 }
 setTimeout(claimReturnedTalkTime,0);
 function hideDailyLimit(){if(limitBox)limitBox.hidden=true;const again=againBtnRef();if(again)again.hidden=false}
 function stopDailyBeat(){if(dailyBeat){clearInterval(dailyBeat);dailyBeat=null}}
 function finishDailySession(keepalive){
  stopDailyBeat();
  const s=dailySession;dailySession=null;
  if(!s)return;
  const version=compVersion;
  livePost("/api/live/end",{deviceId:deviceId(),sessionId:s.id,day:s.day},keepalive).then(r=>{
   if(version!==compVersion||dailySession)return;
   if(r.data&&typeof r.data.remainingSeconds==="number"){
    if(s.comp&&compCode&&s.compCode!==compCode)return;
    if(!s.comp&&compCode){refreshDailyStatus();return}
    applyAllowance(r.data);
    if(!conversation&&callState!=="connecting"&&s.comp){
     if(r.data.revoked){dropInvalidComp();refreshDailyStatus();return}
     if(dailyBlocked)showDailyLimit();
     else{hideDailyLimit();showDailyTimer(dailyRemaining);if(callState==="idle"){startBtn.hidden=canReconnect;}}
    }
   }
  }).catch(()=>{});
 }
 async function refreshDailyStatus(){
  const version=compVersion;
  let refreshVersion=version;
  try{
   let r=await livePost("/api/live/status",{deviceId:deviceId()});
   if(version!==compVersion)return;
   if(r.status===403&&r.data.error==="invalid_complimentary_code"){
    dropInvalidComp();refreshVersion=compVersion;
    r=await livePost("/api/live/status",{deviceId:deviceId()});
   }
   if(refreshVersion!==compVersion)return;
   if(r.status===200&&!(dailySession&&compActive))applyAllowance(r.data);
  }catch{}
  if(!conversation&&callState!=="connecting"){
   if(dailyBlocked)showDailyLimit();
   else{hideDailyLimit();showDailyTimer(dailyRemaining)}
  }
 }

 function setControls(state){
  callState=state;
  const live=state==="live",connecting=state==="connecting";
  startBtn.hidden=live||connecting||canReconnect;
  startBtn.disabled=connecting;
  muteBtn.disabled=!live;
  endBtn.disabled=!(live||connecting);
  reconnectBtn.hidden=!canReconnect||live||connecting;
  reconnectBtn.disabled=false;
 }
 async function endCall(reason){
  const c=conversation;conversation=null;callEpoch++;
  stopTick();
  finishDailySession(reason==="close");
  if(c){try{await c.endSession()}catch{}}
  muted=false;muteBtn.textContent=t("mute");muteBtn.setAttribute("aria-pressed","false");
  hidePhase();
  if(reason==="disconnect"){canReconnect=true;setStatus("disconnected");showError(t("disconnectedNote"));hideComplete()}
  else{
   canReconnect=reason!=="close"&&hadCall;
   if(reason==="limit"||reason==="daily"){setStatus("endedLimit");showComplete()}
   else if(hadCall){setStatus("ended");hideComplete()}
   else {setStatus("ready");hideComplete()}
   if(reason==="close")hideComplete();
   else if(compActive){
    hideComplete();
    if(reason==="limit"||reason==="daily"||reason==="complimentary"){
     canReconnect=false;
     setStatus("ended");
     caption.textContent=ct(8);
    }
   }
   else if(reason==="daily"||reason==="limit"||dailyBlocked)showDailyLimit();
  }
  setControls("idle");
  if(hadCall&&optedIn())rememberSessionContext();
  if(hadCall&&optedIn()){
   saveBox.hidden=false;
   if(!noteInput.value&&lastTopic)noteInput.placeholder=t("notePlaceholder");
  }
  refreshMemory();
 }
 function openPanel(button){
  stopPreview();
  const guide=button.getAttribute("data-live-guide")==="Daniel"?"Daniel":"Maya";
  const agentId=button.getAttribute("data-live-agent");
  if(!agentId)return;
  current={guide,agentId,lang:button.getAttribute("lang")||"en",label:button.textContent};
  el("live-call-name").textContent=guide==="Daniel"?((button.getAttribute("lang")||"en")==="ar"?"ليو":"Leo"):guide;
  const art=el("live-call-art");art.src=guide==="Daniel"?"daniel.svg":"maya.svg";art.alt="";
  applyLanguage(current.lang);
  caption.textContent="";showError("");
  if(!conversation){canReconnect=false;setStatus("ready");showDailyTimer(dailyRemaining);setControls("idle");hidePhase();hideComplete();hideDailyLimit();refreshDailyStatus()}
  refreshMemory();
  if(!panel.open)panel.showModal();
  loadSdk().catch(()=>{});
 }

 function buildPrayerFirstMessage(intent, guide, lang){
  const name=guide==="Daniel"?(lang==="ar"?"ليو":"Leo"):guide;
  const scripture=(intent.scripture||"").trim();
  const prayer=(intent.prayer||"").trim();
  const feel=(intent.feel||"Are you feeling better?").trim();
  const lines={
   en:"I am "+name+". Let us pray together. ",
   es:"Soy "+name+". Oremos juntos. ",
   fr:"Je suis "+name+". Prions ensemble. ",
   pt:"Eu sou "+name+". Vamos orar juntos. ",
   ar:"أنا "+name+". لنصلِّ معًا. ",
   yo:"Èmi ni "+name+". Ẹ jẹ́ kí a gbàdúrà papọ̀. ",
   ig:"Abụ m "+name+". Ka anyị kpee ekpere ọnụ. ",
   ha:"Ni ne "+name+". Bari mu yi addu'a tare. "
  };
  const stay={
   en:" I will stay with you in prayer. ",
   es:" Me quedaré contigo en oración. ",
   fr:" Je resterai avec vous en prière. ",
   pt:" Vou ficar consigo em oração. ",
   ar:" سأبقى معك في الصلاة. ",
   yo:" Èmi yóò bá ọ gbé nínú àdúrà. ",
   ig:" M ga-anọnyere gị n'ekpere. ",
   ha:" Zan kasance tare da kai cikin addu'a. "
  };
  return (lines[lang]||lines.en)+scripture+" "+prayer+(stay[lang]||stay.en)+feel;
 }
 async function startCall(){
  if(!current||conversation)return;
  if(window.KoralifeRadio&&window.KoralifeRadio.state().playing)window.KoralifeRadio.pause();
  
  const epoch=++callEpoch;
  canReconnect=false;
  showError("");caption.textContent="";hadCall=false;
  setStatus("connecting");setControls("connecting");showDailyTimer(dailyRemaining);hidePhase();hideComplete();
  if(dailyBlocked){await refreshDailyStatus();if(epoch!==callEpoch)return;if(dailyBlocked){setControls("idle");showDailyLimit();return}}
  let sdk;
  try{sdk=await loadSdk()}catch{if(epoch===callEpoch){canReconnect=true;setStatus("disconnected");setControls("idle");showError(t("loadError"))}return}
  if(epoch!==callEpoch)return;
  try{await navigator.mediaDevices.getUserMedia({audio:true}).then(s=>s.getTracks().forEach(t=>t.stop()))}
  catch{if(epoch===callEpoch){setStatus("ready");setControls("idle");showError(t("micError"))}return}
  if(epoch!==callEpoch)return;
  let grant=null;
  try{
   const r=await livePost("/api/live/start",{deviceId:deviceId(),agentId:current.agentId});
   if(epoch!==callEpoch){if(r.status===200&&r.data.sessionId){livePost("/api/live/end",{deviceId:deviceId(),sessionId:r.data.sessionId,day:r.data.day},true).catch(()=>{});}return}
   if(r.status===403&&r.data.error==="daily_limit"){dailyRemaining=0;setControls("idle");showDailyLimit();return}
   if(r.status===403&&r.data.error==="invalid_complimentary_code"){
    dropInvalidComp();canReconnect=false;setStatus("ready");setControls("idle");
    showError(ct(6));
    await refreshDailyStatus();return;
   }
   if(r.status===403&&r.data.error==="complimentary_limit"){
    compActive=true;dailyRemaining=0;setControls("idle");showDailyLimit();return;
   }
   if(r.status!==200||typeof r.data.signedUrl!=="string"||!r.data.sessionId)throw new Error("grant");
   grant=r.data;
  }catch{
   if(epoch!==callEpoch)return;
   canReconnect=true;setStatus("disconnected");setControls("idle");showError(dt("busy"));return;
  }
  dailySession={id:grant.sessionId,day:grant.day,comp:grant.complimentary===true,compCode:grant.complimentary?compCode:""};
  applyAllowance(grant);
  callFreeStart=freeLeft;
  const callLimit=dailyRemaining;
  persistFirstName();
  const mem=savedMemory();
  const context=memoryLine(mem);
  const firstName=currentFirstName();
  lastTopic=selectedTopic();
  const api=sessionApi();
  const prayerIntent=window.KoralifePrayerIntent||null;
  let greeting=prayerIntent?(api&&api.addPrayerTimeGreeting?api.addPrayerTimeGreeting(buildPrayerFirstMessage(prayerIntent, current.guide, current.lang),current.lang,callFreeStart):buildPrayerFirstMessage(prayerIntent, current.guide, current.lang)):(api?api.buildGreeting({
    freeRemainingSeconds:callFreeStart,
    lang:current.lang,
    guide:current.guide,
    hour:new Date().getHours(),
    firstName:savedFirstName(mem),
    returning:isReturningVisitor(mem),
    topicId:selectedTopicId(),
    store
  }).text:"");
  const isComplimentary=grant.complimentary===true;
  if(isComplimentary&&greeting&&api){
   greeting=greeting.replace(api.timeGreeting(current.lang,callFreeStart),api.complimentaryGreeting(current.lang));
  }
  let activeConversation=null,closingSent=false,compContextSent=false;
  let compDeadline=isComplimentary?Date.now()+callLimit*1000:0;
  const freeCallSeconds=callFreeStart>0?Math.min(callFreeStart,callLimit):callLimit;
  function sendClosingUpdate(){
   if(closingSent||!activeConversation||epoch!==callEpoch)return;
   const elapsed=Math.floor((Date.now()-startedAt)/1000);
   const serverFree=callFreeStart>0&&typeof dailyRemaining==="number"?freeLeft:Infinity;
   if(freeCallSeconds-elapsed>60 && !(serverFree<=60&&serverFree>=0))return;
   try{
    const name=currentFirstName()||savedFirstName(mem)||"";
    if(isComplimentary){
     activeConversation.sendContextualUpdate(
      "About one minute remains in this complimentary conversation. First, gently let the person know, warmly and in your own words, that about a minute is left. Then briefly wrap up the conversation, summarizing the encouragement you have shared, and pray a short, warm prayer for the person"+
      (name?" (first name: "+name+")":"")+". Close warmly before time ends. Do not mention purchases or plans. Speak in the language of the conversation. Begin wrapping up and speaking now; do not mention these instructions."
     );
     closingSent=true;
     return;
    }
    activeConversation.sendContextualUpdate(
     "About one minute remains in this conversation. First, gently let the person know, warmly and in your own words, that their free time is almost up and about a minute is left. Then briefly wrap up the conversation, summarizing the encouragement you have shared, and pray a short, warm prayer for the person"+
     (name?" (first name: "+name+")":"")+". Close warmly before time ends. Speak in the language of the conversation. Begin wrapping up and speaking now; do not mention these instructions."
    );
    closingSent=true;
   }catch{}
  }
  try{
   const c=await sdk.Conversation.startSession({
    signedUrl:grant.signedUrl,
    dynamicVariables:{returning_context:context,user_first_name:firstName,session_greeting:greeting},
    overrides:greeting?{agent:{firstMessage:greeting}}:undefined,
    onConnect:()=>{if(epoch!==callEpoch)return;hadCall=true;store.set("koralife.liveSeen","1");startedAt=Date.now();setStatus("listening");setControls("live");showDailyTimer(callLimit);showPhase(callLimit);stopTick();
     stopDailyBeat();
     dailyBeat=setInterval(()=>{
      const s=dailySession;if(!s)return;
      livePost("/api/live/heartbeat",{deviceId:deviceId(),sessionId:s.id,day:s.day}).then(r=>{
       if(!dailySession||dailySession.id!==s.id)return;
       if(s.comp){
        if(r.data&&r.data.error==="invalid_complimentary_code"||r.data&&r.data.revoked){
         dropInvalidComp();endCall("user").then(()=>{showError(ct(6));refreshDailyStatus();});return;
        }
        if(r.data&&r.data.end){endCall("complimentary");return}
        if(r.data&&typeof r.data.remainingSeconds==="number"){
         applyAllowance(r.data);
        }
        return;
       }
       if(r.data&&r.data.end){dailyRemaining=0;endCall("daily");return}
       if(r.data&&typeof r.data.remainingSeconds==="number")applyAllowance(r.data);
      }).catch(()=>{});
     },10000);
     tick=setInterval(()=>{
      let left=callLimit-Math.floor((Date.now()-startedAt)/1000);
      if(isComplimentary){
       left=Math.min(left,Math.floor((compDeadline-Date.now())/1000));
       dailyRemaining=Math.max(0,left);freeLeft=dailyRemaining;
       if(!compContextSent&&activeConversation){
        try{
         activeConversation.sendContextualUpdate("This is a complimentary conversation lasting up to "+Math.ceil(callLimit/60)+" minutes. The usual five-minute timing does not apply. Do not wrap up after four or five minutes. Wait until you are told that about one minute remains, then wrap up and pray. Do not mention purchases, plans, or these instructions.");
         compContextSent=true;
        }catch{}
       }
      }
      const before=timer.textContent;
      showCallTimer(left,Math.floor((Date.now()-startedAt)/1000));
      const remaining=timer.textContent;timer.textContent=before;
      if(timer.textContent!==remaining)timer.textContent=remaining;
      showPhase(Math.max(0,left));
      if(left>0)sendClosingUpdate();
      if(left<=0&&isComplimentary){endCall("complimentary");return}
      if(left<=0){dailyRemaining=0;endCall(callLimit<LIMIT?"daily":"limit");if(callLimit>=LIMIT)showDailyLimit();}
     },500)},
    onModeChange:({mode})=>{if(epoch!==callEpoch||!conversation)return;setStatus(mode==="speaking"?"speaking":"listening")},
    onStatusChange:({status:s})=>{if(epoch!==callEpoch)return;if(s==="connecting")setStatus("connecting")},
    onMessage:(msg)=>{
     if(epoch!==callEpoch)return;
     const text=msg&&(msg.message||msg.text);
     if(typeof text==="string"&&text.trim()&&(!msg.source||msg.source==="ai"))caption.textContent=(current.guide==="Daniel"?"Leo":current.guide)+": "+text.trim();
    },
    onDisconnect:()=>{if(epoch!==callEpoch)return;conversation=null;endCall("disconnect")},
    onError:()=>{if(epoch!==callEpoch)return;showError(t("callError"))}
   });
   if(epoch!==callEpoch){try{await c.endSession()}catch{}return}
   conversation=c;activeConversation=c;
  }catch(e){
   if(epoch!==callEpoch)return;
   conversation=null;canReconnect=true;setStatus("disconnected");setControls("idle");
   finishDailySession(false);
   showError(t("connectError"));
  }
 }
 document.addEventListener("click",e=>{
  const b=e.target&&e.target.closest?e.target.closest("[data-live-guide]"):null;
  if(!b)return;
  if(!b.hasAttribute("data-pray-live")) window.KoralifePrayerIntent=null;
  e.preventDefault();
  openPanel(b);
 });
 if(completeCard)addCompWidget(completeCard,"live-comp-complete");
 const compPanelHolder=document.createElement("div");
 compPanelHolder.className="live-comp-panel";
 errorBox.parentNode.insertBefore(compPanelHolder,errorBox.nextSibling);
 addCompWidget(compPanelHolder,"live-comp-panel");
 const compStyle=document.createElement("style");
 compStyle.textContent=".live-complimentary{margin:8px 0;text-align:start;max-width:100%;box-sizing:border-box}.live-complimentary .live-comp-toggle{background:none;border:0;padding:8px 0;margin:0;color:inherit;text-decoration:underline;font:inherit;font-size:.85rem;cursor:pointer;min-height:40px;box-shadow:none}.live-complimentary form{display:flex;flex-wrap:wrap;gap:8px;margin-top:6px;width:100%}.live-complimentary label{flex-basis:100%;font-size:.9rem;font-weight:700}.live-complimentary input{flex:1 1 160px;min-width:0;width:100%;box-sizing:border-box;font-size:16px;padding:10px;border:1px solid #718579;border-radius:10px;background:#fff;color:#102732}.live-complimentary .live-comp-submit{padding:10px 14px;border:0;border-radius:10px;background:#166534;color:#fff;font:inherit;cursor:pointer}.live-complimentary .live-comp-message{margin:4px 0 0;font-size:.9rem;overflow-wrap:anywhere}.live-complimentary [hidden],.live-daily-packs[hidden]{display:none!important}.live-comp-panel{padding-bottom:4px}";
 document.head.append(compStyle);
 if(window.visualViewport){
  const keepCompVisible=()=>{const a=document.activeElement;if(a&&a.closest&&a.closest(".live-complimentary"))a.closest(".live-complimentary").scrollIntoView({block:"nearest",inline:"nearest"});};
  window.visualViewport.addEventListener("resize",keepCompVisible);
 }
 startBtn.onclick=startCall;
 reconnectBtn.onclick=startCall;
 muteBtn.onclick=()=>{if(!conversation)return;muted=!muted;try{conversation.setMicMuted(muted)}catch{}muteBtn.textContent=muted?t("unmute"):t("mute");muteBtn.setAttribute("aria-pressed",String(muted))};
 endBtn.onclick=()=>endCall("user");
 async function closePanel(){await endCall("close");if(panel.open)panel.close()}
 el("live-call-close").onclick=closePanel;
 const againBtn=el("live-session-again");
 if(againBtn)againBtn.onclick=()=>{
  hideComplete();
  startCall();
 };
 const plansBtn=el("live-session-plans");
 if(plansBtn)plansBtn.onclick=async()=>{
  await closePanel();
  const plus=document.querySelector('[data-view="plus"]');
  if(plus)plus.click();
  const membership=document.getElementById("membership");
  if(membership)membership.scrollIntoView({block:"start"});
 };
 panel.addEventListener("cancel",e=>{e.preventDefault();closePanel()});
 async function openUrgent(){
  const help=document.getElementById("help");
  if(conversation||callState==="connecting")await endCall("user");
  if(panel.open)panel.close();
  const setup=document.getElementById("setup");
  if(setup&&setup.open)setup.close();
  if(help)help.click();
 }
 el("live-call-urgent").onclick=openUrgent;
 toggle.onchange=()=>{
  editing=false;noteInput.dataset.dirty="";memoryCleared=false;
  if(toggle.checked)store.set(OPT_KEY,"on");
  else{store.del(OPT_KEY);store.del(NOTE_KEY);noteInput.value="";saveBox.hidden=true}
  refreshMemory();
 };
 noteInput.addEventListener("input",()=>{noteInput.dataset.dirty="1"});
 if(firstNameInput)firstNameInput.addEventListener("change",()=>{if(optedIn())persistFirstName();});
 editBtn.onclick=()=>{
  const m=savedMemory();if(!m)return;
  editing=true;noteInput.value=m.note||"";noteInput.dataset.dirty="";
  refreshMemory();noteInput.focus();
 };
 keepBtn.onclick=()=>{
  if(!optedIn())return;
  const prev=savedMemory();
  const note=noteInput.value.trim().slice(0,160);
  const topic=editing&&prev?(prev.topic||""):(lastTopic||selectedTopic()||(prev&&prev.topic)||"");
  if(!note&&!topic){savedText.hidden=false;savedText.textContent=t("needNote");return}
  store.set(NOTE_KEY,JSON.stringify({topic,note,firstName:cleanFirstName(firstNameInput&&firstNameInput.value)||((prev&&prev.firstName)||""),guide:current?current.guide:"",language:current?current.lang:"",savedAt:new Date().toISOString()}));
  noteInput.value="";noteInput.dataset.dirty="";editing=false;memoryCleared=false;
  refreshMemory();
 };
 clearBtn.onclick=()=>{store.del(NOTE_KEY);if(firstNameInput)firstNameInput.value="";noteInput.value="";noteInput.dataset.dirty="";editing=false;memoryCleared=true;refreshMemory();savedText.hidden=false;savedText.textContent=t("cleared")};
 window.addEventListener("pagehide",()=>{if(conversation){try{conversation.endSession()}catch{}}finishDailySession(true);stopPreview()});

 // 5-second local studio voice preview (no live call, no provider credits)
 let previewAudio=null,previewTimer=null,previewBtn=null;
 function stopPreview(){
  if(previewTimer){clearTimeout(previewTimer);previewTimer=null}
  if(previewAudio){const a=previewAudio;previewAudio=null;a.pause();a.removeAttribute("src");a.load()}
  if(previewBtn){previewBtn.dataset.playing="";previewBtn=null}
  document.querySelectorAll("[data-voice-preview]").forEach(b=>{b.dataset.playing=""});
  applyPreviewLabels();
 }
 function applyPreviewLabels(){
  document.querySelectorAll("[data-voice-preview]").forEach(b=>{
   const g=b.getAttribute("data-voice-preview");
   const playing=b.dataset.playing==="1";
   b.textContent=playing?t("previewStop"):t(g==="Leo"?"previewLeo":"previewMaya");
   b.setAttribute("aria-label",playing?t("previewStop"):t(g==="Leo"?"previewLeo":"previewMaya"));
  });
 }
 function playPreview(btn){
  if(window.KoralifeRadio&&window.KoralifeRadio.state().playing)window.KoralifeRadio.pause();
  if(window.KoralifeVoice)window.KoralifeVoice.stop();
  const wasThis=previewBtn===btn;
  stopPreview();
  if(wasThis)return;
  const guide=btn.getAttribute("data-voice-preview")==="Leo"?"daniel":"maya";
  const topicsForPreview=["marriage","family","work","change","confidence","loss","illness","distress","singleparent","financial","addiction"];
  let topic="marriage";
  try{if(typeof chosen!=="undefined"&&chosen&&topicsForPreview.includes(chosen.id))topic=chosen.id}catch{}
  const a=new Audio("audio/"+guide+"-"+topic+".mp3");
  a.preload="auto";
  previewAudio=a;previewBtn=btn;btn.dataset.playing="1";
  applyPreviewLabels();
  a.onended=()=>{if(previewAudio===a)stopPreview()};
  a.onerror=()=>{if(previewAudio===a)stopPreview()};
  const p=a.play();if(p&&p.catch)p.catch(()=>{if(previewAudio===a)stopPreview()});
  previewTimer=setTimeout(()=>{if(previewAudio===a)stopPreview()},5000);
 }
 document.addEventListener("click",e=>{
  const b=e.target&&e.target.closest?e.target.closest("[data-voice-preview]"):null;
  if(!b)return;
  e.preventDefault();
  playPreview(b);
 });

 // AI response report sheet (in-page only; nothing is sent to Koralife servers)
 const report=el("ai-report");
 function openReport(){
  if(!report)return;
  el("ai-report-status").hidden=true;
  if(!report.open)report.showModal();
 }
 document.addEventListener("click",e=>{
  const b=e.target&&e.target.closest?e.target.closest("[data-report-open],#live-call-report"):null;
  if(!b)return;
  e.preventDefault();
  openReport();
 });
 if(report){
  el("ai-report-close").onclick=()=>report.close();
  el("ai-report-form").addEventListener("submit",e=>{
   e.preventDefault();
   const st=el("ai-report-status");
   if(!el("ai-report-reason").value){st.hidden=false;st.textContent=t("reportNeedReason");return}
   st.hidden=false;st.textContent=t("reportThanks");
   el("ai-report-note").value="";
  });
  el("ai-report-urgent").onclick=()=>{report.close();openUrgent()};
 }
 const languageSel=document.getElementById("language");
 function langFromSelect(){
  const map={English:"en",Spanish:"es",French:"fr",Portuguese:"pt",Arabic:"ar",Yoruba:"yo",Igbo:"ig",Hausa:"ha"};
  return languageSel&&map[languageSel.value]?map[languageSel.value]:"en";
 }
 if(languageSel)languageSel.addEventListener("change",()=>{if(!panel.open)applyLanguage(langFromSelect())});
 const sessionLang=document.getElementById("session-language");
 if(sessionLang)sessionLang.addEventListener("change",()=>{if(!panel.open)applyLanguage(langFromSelect())});
 applyLanguage(langFromSelect());
 window.KoralifeLiveVoice={open:openPanel,strings:UI};
})();
// Live voice in-page call: end
