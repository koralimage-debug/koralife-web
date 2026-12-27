"use strict";
(()=>{
 const q=id=>document.getElementById(id);
 const needs={
  pause:{label:"Room to pause",note:"You do not have to solve everything at once.",actions:["Take a quiet moment in a comfortable place.","Choose one non-urgent task to leave until later.","Ask someone you trust for a little practical help."]},
  connection:{label:"Connection with someone",note:"It is okay to ask for support, without having all the answers.",actions:["Reach out to someone you feel safe with.","Ask a trusted person to share some time with you.","Look for a community group or qualified support service."]},
  direction:{label:"A practical next step",note:"One doable action is enough for now.",actions:["Find one reliable source of information.","Choose one simple task you can do without pressure.","Ask someone with relevant experience for guidance."]},
  kindness:{label:"Encouragement and kindness",note:"Your worth is not defined by today’s challenges.",actions:["Make room for an activity you personally enjoy.","Give yourself permission to take a break from a non-urgent task.","Ask a trusted person for encouragement."]}
 };
 const support={
  trusted:"A trusted friend or family member",
  community:"A community or faith group I choose",
  professional:"A qualified professional",
  private:"For now, quiet time on my own"
 };
 let need="",person="",action=-1;
 function el(tag,value,cls){const x=document.createElement(tag);if(value!==undefined)x.textContent=value;if(cls)x.className=cls;return x}
 function radioGroup(box,name,options,current,onchange){
  box.replaceChildren();
  options.forEach(([value,label])=>{const wrapper=el("label",undefined,"hope-choice"),input=el("input");input.type="radio";input.name=name;input.value=value;input.checked=String(current)===String(value);input.addEventListener("change",()=>onchange(value));wrapper.append(input,el("span",label));box.append(wrapper)});
 }
 function update(){q("hope-plan").disabled=!(need&&person&&action>=0)}
 function listActions(){radioGroup(q("hope-action"),"hope-action",needs[need].actions.map((x,i)=>[i,x]),action,v=>{action=Number(v);update()});q("hope-action-section").hidden=false}
 function reset(){need="";person="";action=-1;q("hope-result").replaceChildren();q("hope-result").hidden=true;q("hope-form").hidden=false;q("hope-support-section").hidden=true;q("hope-action-section").hidden=true;
 radioGroup(q("hope-need"),"hope-need",Object.entries(needs).map(([k,v])=>[k,v.label]),need,v=>{need=v;action=-1;q("hope-support-section").hidden=false;q("hope-action-section").hidden=!person;if(person)listActions();update()});
 radioGroup(q("hope-support"),"hope-support",Object.entries(support),person,v=>{person=v;listActions();update()});update()}
 function open(){if(q("welcome").open||!q("welcome-check").checked)return;reset();q("hope-dialog").showModal()}
 q("hope-home").onclick=open;q("free-tools").onclick=open;q("hope-close").onclick=()=>q("hope-dialog").close();q("hope-dialog").addEventListener("close",reset);
 q("hope-urgent").onclick=()=>{q("hope-dialog").close();q("help").click()};q("hope-resources").onclick=()=>{q("hope-dialog").close();q("resource-home").click()};
 q("hope-plan").onclick=()=>{if(!need||!person||action<0||!needs[need]?.actions[action])return;
 const box=q("hope-result");box.replaceChildren(el("span","YOUR PLAN FOR TODAY","eyebrow"),el("h3",needs[need].note),el("p","My next step: "+needs[need].actions[action]),el("p","Support I can consider: "+support[person]));
 if(person==="trusted"){const prompt=el("blockquote","Hi, could we talk when you have a moment? I would appreciate some company or support.");box.append(el("p","If you want, use this message in your own words. Koralife does not send it."),prompt)}
 if(person==="professional"){const b=el("button","Browse specialists","primary");b.type="button";b.onclick=()=>{q("hope-dialog").close();q("find-specialist").click()};box.append(b)}
 const again=el("button","Start again","secondary");again.type="button";again.onclick=reset;box.append(again);q("hope-form").hidden=true;box.hidden=false;box.scrollIntoView({block:"nearest"});
 };
})();
