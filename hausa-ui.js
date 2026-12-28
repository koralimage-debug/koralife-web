"use strict";
(()=>{
 const dict={
  "Home": "Gida",
  "Knowledge library": "Laburaren ilimi",
  "Life chapters": "Babi-babin rayuwa",
  "Prayers": "Addu'o'i",
  "Daily Prayer": "Addu'ar yau",
  "Testimonies": "Shaidu",
  "Radio": "Radiyo",
  "Plus": "Plus",
  "Find help": "Nemi taimako",
  "Urgent help": "Taimakon gaggawa",
  "Life, with": "Rayuwa, da",
  "clarity.": "fahimta.",
  "A quiet, judgment-free space to pour out your mind — no gossip, no betrayal, just clarity at your own pace.": "Wuri mai natsuwa ba tare da hukunci ba don zubar da abin da ke zuciyarka — babu gulma, babu cin amana, sai dai fahimta a hankali bisa ga lokacinka.",
  "Adults 18+ · AI guidance · Not therapy or emergency care": "Manya 18+ · Jagorar AI · Ba magani ko taimakon gaggawa ba ne",
  "A LITTLE SPACE FOR YOU": "ƊAN ƘARAMIN WURI DOMIN KA",
  "How can we help today?": "Ta yaya za mu taimaka yau?",
  "Daily Prayer Companion": "Abokin Addu'a na Yau da Kullum",
  "Optional morning and night prayer, for all faiths. Stay with you through hard times.": "Addu'ar safiya da dare ta zaɓi, ga dukan addinai. Muna tare da kai a lokutan wahala.",
  "Before using the app": "Kafin amfani da manhaja",
  "WELCOME": "BARKA DA ZUWA",
  "Preferred language": "Harshe da kake so",
  "Language": "Harshe",
  "Faith / Tradition": "Addini / Al'ada",
  "Prayer": "Addu'a",
  "Faith": "Addini",
  "PRAYERS": "ADDU'O'I",
  "Prayers for what you are carrying.": "Addu'o'i ga abin da kake ɗaukewa.",
  "Choose a faith or tradition, a language, and a prayer. Each prayer opens with a passage from that tradition and closes in its own way. Prayer is optional and is not a substitute for care.": "Zaɓi addini ko al'ada, harshe, da addu'a. Kowace addu'a tana farawa da wani ɓangare daga wannan al'adar kuma tana ƙarewa ta hanyarta. Addu'a zaɓi ne kuma ba ta maye gurbin kulawa.",
  "Listen / Read aloud": "Saurara / Karanta da ƙarfi",
  "Soft music: On": "Kiɗa mai laushi: A kunne",
  "Soft music: Off": "Kiɗa mai laushi: A kashe",
  "Click to pray": "Danna don addu'a",
  "Click to start": "Danna don farawa",
  "Start guided reflection": "Fara tunani mai jagora",
  "Pure voice is the default for Islamic prayers. You can turn soft music on anytime.": "Murya kaɗai ita ce aka saba da ita ga addu'o'in Musulunci. Za ka iya kunna kiɗa mai laushi kowane lokaci.",
  "Christianity": "Kiristanci",
  "Islam": "Musulunci",
  "Judaism": "Yahudanci",
  "Hinduism": "Hindu",
  "Buddhism": "Buddha",
  "Universal / Spiritual": "Duniya / Ruhaniya",
  "All Faiths": "Dukan Addinai",
  "Interfaith": "Addinai daban-daban",
  "Peace & Anxiety": "Salama da Damuwa",
  "Healing & Health": "Warkewa da Lafiya",
  "Strength & Freedom from Addiction": "Ƙarfi da 'Yanci daga Jaraba",
  "Family & Relationships": "Iyali da Alaƙa",
  "Gratitude & New Beginnings": "Godiya da Sabbin Farawa",
  "Guidance & Wisdom": "Shiriya da Hikima",
  "Grief & Comfort": "Baƙin Ciki da Ta'aziyya",
  "TESTIMONIES": "SHAIDU",
  "Stories of hope, shared with care.": "Labaran fata, da aka raba da kulawa.",
  "Every journey holds a moment worth remembering. Share what brought you peace, strength, or a fresh beginning. You are welcome to remain anonymous.": "Kowace tafiya tana da lokacin da ya cancanci tunawa. Ka raba abin da ya kawo maka salama, ƙarfi, ko sabon farawa. Kana iya ɓoye sunanka.",
  "AN INVITATION FROM KORALIFE": "GAYYATA DAGA KORALIFE",
  "What has lifted your heart?": "Me ya ɗaga maka zuciya?",
  "As we begin this new year, Koralife invites you to share a moment of hope. Choose a theme below, or write freely in your own words.": "Yayin da muke fara wannan sabuwar shekara, Koralife tana gayyatar ka ka raba lokacin fata. Zaɓi jigo a ƙasa, ko ka rubuta cikin 'yanci da kalmominka.",
  "Peace": "Salama",
  "Family": "Iyali",
  "Healing": "Warkewa",
  "Gratitude": "Godiya",
  "Recovery": "Murmurewa",
  "New Beginnings": "Sabbin Farawa",
  "When did you find a moment of calm?": "Yaushe ka sami lokacin natsuwa?",
  "What kindness brought you closer to someone you love?": "Wane alheri ya kusantar da kai da wanda kake ƙauna?",
  "What helped you through a difficult season?": "Me ya taimaka maka a lokaci mai wahala?",
  "What are you thankful for today?": "Me kake godiya a kai yau?",
  "Which small step gave you strength to continue?": "Wane ƙaramin mataki ya ba ka ƙarfin ci gaba?",
  "What hope are you carrying into this new chapter?": "Wace fata kake ɗaukewa zuwa wannan sabon babi?",
  "Share your testimony": "Raba shaidarka",
  "Your privacy matters. Leave your name blank to share as Anonymous. There is no gossip here. Please leave out other people’s names and personal contact details.": "Sirrinka yana da muhimmanci. Ka bar sunanka babu komai don rabawa ba tare da suna ba. Babu gulma a nan. Da fatan kada ka saka sunayen wasu ko bayanan tuntuɓar mutum.",
  "First name (optional)": "Sunan farko (zaɓi)",
  "Anonymous if left blank.": "Ba za a saka suna ba idan ka bar shi.",
  "Topic (optional)": "Jigo (zaɓi)",
  "Choose a topic": "Zaɓi jigo",
  "Your testimony": "Shaidarka",
  "Your words will be saved on this device and sent privately to Koralife for review. Nothing is published without review.": "Za a ajiye kalmominka a wannan na'urar a kuma aika su a asirce zuwa Koralife don dubawa. Ba a wallafa komai ba tare da dubawa ba.",
  "Done": "An gama",
  "Your testimonies": "Shaidunka",
  "TESTIMONIES & RADIO": "SHAIDU DA RADIYO",
  "Share a little hope. Rest in a gentle moment.": "Raba ɗan fata. Ka huta a lokaci mai laushi.",
  "Tell us what brought you peace, privately and anonymously if you wish, or listen to scripture, prayers, and reflections with Maya and Leo.": "Ka faɗa mana abin da ya kawo maka salama, a asirce kuma ba tare da suna ba idan kana so, ko ka saurari littattafai masu tsarki, addu'o'i, da tunani tare da Maya da Leo.",
  "24-Hour Koralife Radio": "Rediyon Koralife na Awanni 24",
  "KORALIFE RADIO": "REDIYON KORALIFE",
  "A peaceful station of scripture, prayer, and gentle reflections with Maya and Leo. Tune in at any hour; you can keep listening while you explore Koralife.": "Tashar rediyo mai salama ta littattafai masu tsarki, addu'a, da tunani mai laushi tare da Maya da Leo. Ka saurara kowane lokaci; za ka iya ci gaba da saurare yayin da kake yawo a Koralife.",
  "Open this passage": "Buɗe wannan sashe",
 "Now Playing": "Abin da ake watsawa",
  "Next": "Na gaba",
  "Coming up next": "Abin da ke biyo baya",
  "Recorded readings are in English. Pure voice is the default for Islamic prayers unless you choose to turn soft music on.": "Karatu da aka rikoda yana cikin Turanci. Murya kaɗai ita ce aka saba da ita ga addu'o'in Musulunci sai ka zaɓi kunna kiɗa mai laushi.",
  "Support & Sponsorship": "Tallafi da Go baya",
  "SUPPORT & SPONSORSHIP": "TALLAFI DA GO BAYA",
  "A quiet moment": "Lokaci mai natsuwa",
  "Listen to reflection": "Saurari tunani",
  "Continue": "Ci gaba",
  "Close": "Rufe",
  "Illustrated AI guide": "Jagoran AI na zane",
  "If you are in immediate danger, use Urgent help. In the United States, call or text 988 for emotional crisis support.": "Idan kana cikin haɗari nan take, yi amfani da Taimakon gaggawa. A Amurka, ka kira ko ka aika saƙo zuwa 988 don taimakon damuwa."
};
 const originals=new WeakMap();
 const L=window.KoralifeLaunch;
 const $=id=>document.getElementById(id);
 let active=false;
 function translateNode(node){
   const parent=node.parentElement;
   if(!parent||parent.closest("script,style,textarea,.testimony-text,.prayer-scripture,#language option,#session-language option"))return;
   const value=node.nodeValue;
   const prev=originals.get(node);
   if(prev&&value===prev.translated){
     if(!active){node.nodeValue=prev.original;originals.delete(node);}
     return;
   }
   if(!active){if(prev)originals.delete(node);return;}
   const key=value.trim();
   let translated=Object.prototype.hasOwnProperty.call(dict,key)?dict[key]:null;
   if(translated===null){
     const m=/^Read by (Maya|Leo)$/.exec(key);
     if(m)translated="Mai karatu: "+m[1];
   }
   if(translated!==null){
     const next=value.replace(key,translated);
     originals.set(node,{original:value,translated:next});
     node.nodeValue=next;
   }
 }
 function walk(root){
   if(root.nodeType===3){translateNode(root);return;}
   if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
   const tw=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
   let n;while((n=tw.nextNode()))translateNode(n);
 }
 function mount(){
   const language=$("language");if(!language)return;
   // A visible selector makes changing language possible without reopening the welcome dialog.
   const nav=document.querySelector(".main-nav");
   let quick=null;
   if(nav){
     const bar=document.createElement("div");bar.className="language-bar";
     const label=document.createElement("label");label.htmlFor="quick-language";label.textContent="Language";
     quick=document.createElement("select");quick.id="quick-language";
     for(const o of language.options){const c=o.cloneNode(true);quick.append(c);}
     quick.value=language.value;
     bar.append(label,quick);
     const doors=document.querySelector(".section.doors[data-panel='home']");
     if(doors)doors.prepend(bar);
     quick.addEventListener("change",()=>{
       language.value=quick.value;
       language.dispatchEvent(new Event("change",{bubbles:true}));
     });
   }
   const observer=new MutationObserver(records=>{
     if(!active)return;
     observer.disconnect();
     for(const r of records){
       if(r.type==="characterData")translateNode(r.target);
       else for(const n of r.addedNodes)walk(n);
     }
     observe();
   });
   function observe(){observer.observe(document.body,{subtree:true,childList:true,characterData:true});}
   function apply(initial=false){
     const code=L?L.lang():"en";
     observer.disconnect();
     active=code==="ha";
     walk(document.body);
     if(quick){
       quick.value=language.value;
       quick.previousElementSibling.textContent=active?"Harshe":"Language";
     }
     document.documentElement.lang=code;
     document.documentElement.dir=code==="ar"?"rtl":"ltr";
     if(!initial){
       const pl=$("prayer-language");
       if(pl&&pl.value!==code){pl.value=code;pl.dispatchEvent(new Event("change",{bubbles:true}));}
       const cl=$("companion-language");
       if(cl&&cl.value!==code){cl.value=code;cl.dispatchEvent(new Event("change",{bubbles:true}));}
     }
     observe();
     document.dispatchEvent(new CustomEvent("koralife:language",{detail:code}));
     if(active){observer.disconnect();walk(document.body);observe();}
   }
   language.addEventListener("change",()=>apply(false));
   const session=$("session-language");
   if(session)session.addEventListener("change",()=>{if(language.value!==session.value)language.value=session.value;apply(false);});
   // Preserve the selected language when moving between the website and the app.
   function updateLinks(){
     const code=L?L.lang():"en";
     document.querySelectorAll('a[href]').forEach(a=>{
       const href=a.getAttribute("href");
       if(!/^(?:\.\/)?(?:app\.html|index\.html)(?:[?#]|$)/.test(href))return;
       const u=new URL(href,location.href);
       if(code==="en")u.searchParams.delete("lang");else u.searchParams.set("lang",code);
       a.setAttribute("href",u.pathname.split("/").pop()+u.search+u.hash);
     });
   }
   document.addEventListener("koralife:language",updateLinks);
   apply(true);
 }
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",mount);else mount();
})();
