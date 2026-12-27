import {lookup,topicMap} from './knowledge.mjs';
const q=id=>document.getElementById(id);
const countries={"United States":"US","United Kingdom":"GB","Canada":"CA","Nigeria":"NG"};
const regional={"global":"General education / international","US":"United States","GB":"United Kingdom","CA":"Canada","NG-LA":"Lagos State, Nigeria","NG":"Nigeria"};
function make(t,v,c){const n=document.createElement(t);if(v!==undefined)n.textContent=v;if(c)n.className=c;return n}
let economicContext=false;
function render(){
 const topic=q("knowledge-topic").value,region=q("knowledge-region").value,box=q("knowledge-list"),result=lookup(topic,region);
 q("knowledge-safety").hidden=topic!=="relationship";q("economic-safety-note").hidden=topic!=="relationship"||!economicContext;q("knowledge-practical").hidden=topic!=="practical";box.replaceChildren();
 if(result.fallback)box.append(make("p","We do not yet have source-checked local links for that selection. Check official local organizations; general international links may still be available.","resource-note"));
 if(result.stale)box.append(make("p","Some sources need to be rechecked and are temporarily hidden.","resource-note"));
 for(const s of result.sources){const a=make("article",undefined,"ref-card"),link=make("a","Read the source");link.href=s.url;link.target="_blank";link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";a.append(make("h3",s.title),make("p",s.summary),make("small",s.agency+" · "+regional[s.region]+" · Link checked "+s.checked),link);box.append(a)}
}
function open(topic="relationship",region="other",economic=false){const d=q("knowledge-dialog");if(d.open)return;economicContext=economic===true;q("knowledge-topic").value=topic;q("knowledge-region").value=region;render();d.showModal()}
const close=()=>q("knowledge-dialog").close();
q("knowledge-close").onclick=close;q("knowledge-home").onclick=()=>open();q("safety-home").onclick=()=>open();q("welcome-knowledge").onclick=()=>open();
q("knowledge-topic").onchange=()=>{economicContext=false;render()};q("knowledge-region").onchange=render;
q("knowledge-urgent").onclick=q("knowledge-human").onclick=()=>{const selected=q("knowledge-region").value;close();window.KoralifeHelp?.(selected)};
q("knowledge-practical").onclick=()=>{close();q("resource-home").click()};
q("knowledge-dialog").addEventListener("close",()=>{q("knowledge-list").replaceChildren();q("knowledge-region").value="other";economicContext=false;q("economic-safety-note").hidden=true});
window.KoralifeKnowledge={openFor:(topic,country)=>open(topicMap[topic]||"relationship",countries[country]||"other"),openForEconomicAbuse:(country)=>open("relationship",countries[country]||"other",true)};
