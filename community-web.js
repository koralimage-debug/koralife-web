"use strict";
(()=>{
const $=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function resource(entry){let x=el("div",undefined,"parent-resource"),a=el("a",entry[0]);a.href=entry[1];a.target="_blank";a.rel="noopener noreferrer";x.append(a,el("p",entry[2]));return x}
const profiles=[
 {name:"Sample A",goal:"marriage",values:["family","communication","growth"],about:"Fictional example: hopes to build a committed partnership with mutual kindness and open communication."},
 {name:"Sample B",goal:"longterm",values:["independence","communication","growth"],about:"Fictional example: values respect, independence and learning together."},
 {name:"Sample C",goal:"marriage",values:["faith","family","independence"],about:"Fictional example: values family traditions, faith conversations and mutual support."},
 {name:"Sample D",goal:"longterm",values:["faith","family","communication"],about:"Fictional example: values thoughtful conversation and a long-term connection."}
];
const valueNames={family:"Family and kindness",faith:"Personal faith/values",communication:"Respectful communication",growth:"Personal growth",independence:"Independence and mutual support"};
if(document.getElementById("match")){
function resetMatch(){
 $("match-consent").checked=false;$("show-matches").disabled=true;
 $("match-results").hidden=true;$("match-results").replaceChildren();
}
if($("match-home"))$("match-home").onclick=()=>{resetMatch();$("match-goal").value="marriage";for(const x of document.querySelectorAll("input[name=match-values]"))x.checked=false;$("match").showModal()};
$("close-match").onclick=()=>$("match").close();$("match").addEventListener("close",resetMatch);
$("match-goal").onchange=resetMatch;for(const b of document.querySelectorAll("input[name=match-values]"))b.onchange=resetMatch;
$("match-consent").onchange=()=>{$("show-matches").disabled=!$("match-consent").checked;if(!$("match-consent").checked){$("match-results").hidden=true;$("match-results").replaceChildren()}};
$("show-matches").onclick=()=>{
 if(!$("match-consent").checked)return;const picked=[...document.querySelectorAll("input[name=match-values]:checked")].map(x=>x.value),goal=$("match-goal").value,box=$("match-results");box.replaceChildren(el("h3","Fictional examples"),el("p","Sorted only by selected shared values in this simulation. No real people, compatibility guarantee or actual introductions."));
 let list=profiles.filter(x=>x.goal===goal).map(p=>({...p,shared:p.values.filter(v=>picked.includes(v))})).sort((a,b)=>b.shared.length-a.shared.length);
 list.forEach(p=>{let card=el("article",undefined,"match-card");card.append(el("span","FICTIONAL SAMPLE · NOT A REAL PERSON","fixture"),el("h3",p.name),el("p",p.about),el("p",p.shared.length?"Shared preference examples: "+p.shared.map(v=>valueNames[v]).join(", "):"No selected value overlap shown. Ask about values before assuming compatibility."));const b=el("button","Practice expressing interest","secondary"),status=el("p","");b.onclick=()=>{b.disabled=true;status.textContent="Demo interest recorded in this page only. No message sent. In a real service both verified adults must opt in before contact opens."};card.append(b,status);box.append(card)});box.hidden=false;
};
}
const funding={
 "United States":[["SBA local mentorship","https://www.sba.gov/counseling/local-assistance/","Find small business mentors and development centers."],["SEC capital-raising building blocks","https://www.sec.gov/resources-small-businesses/capital-raising-building-blocks","Learn about capital-raising options and laws; seek qualified legal advice before offering securities."],["SBA Lender Match (loans)","https://www.sba.gov/loans/lender-match/","Explore potential lenders; this is not an equity-investor introduction or guaranteed approval."]],
 "Nigeria":[["Bank of Industry MSME resources","https://www.boi.ng/who-we-serve/msmes/","Learn about financing and business support for eligible businesses."],["BOI business advisory","https://www.boi.ng/business-advisory/","Explore entrepreneurship advisory resources, not guaranteed investment."]],
 "United Kingdom":[["Finance and support · GOV.UK","https://www.gov.uk/business-finance-support","Explore relevant official business funding and support resources."]]
};
const businessSteps={
 idea:["Describe the customer problem in one clear sentence.","Identify who has that problem and why current options fall short.","Talk to potential customers and test a low-cost prototype before seeking money."],
 test:["Summarize what you tested and what customers told you.","Collect evidence of interest, a pilot or market demand.","Estimate the next milestone and the resources it requires."],
 revenue:["Summarize actual sales, expenses and customer retention accurately.","Define the next milestone and intended use of funds.","Prepare financial records for a qualified advisor and develop a realistic growth plan."],
 grow:["Document the key milestones, current results and business risks.","Prepare a credible use-of-funds plan and financial statements with professional help.","Discuss funding options and the applicable rules with a qualified professional."]
};

$("business-home").onclick=()=>{$("business-result").hidden=true;$("business-result").replaceChildren();$("business").showModal()};$("close-business").onclick=()=>$("business").close();
for(const id of ["business-stage","business-goal","business-country"])$(id).onchange=()=>{$("business-result").hidden=true;$("business-result").replaceChildren()};
$("business-plan").onclick=()=>{
 const stage=$("business-stage").value,goal=$("business-goal").value,country=$("business-country").value,box=$("business-result");box.replaceChildren(el("h3","Your preparation checklist"));const wrap=el("div",undefined,"business-checks"),extra={mentor:"Identify a reputable local business mentor and prepare questions.",pitch:"Write a clear short pitch covering problem, solution, market, evidence, team and intended use of resources.",funding:"Learn the distinction between grants, loans and equity; speak to a qualified legal or financial professional before committing."}[goal];
 [...businessSteps[stage],extra].forEach(text=>{const l=el("label",undefined,"check"),check=el("input");check.type="checkbox";l.append(check,document.createTextNode(text));wrap.append(l)});box.append(wrap,el("h3","Official funding and mentorship resources"));const list=funding[country]||[];if(list.length)list.forEach(x=>box.append(resource(x)));else box.append(el("p","No verified country-specific funding listing in this preview yet. Search your government's business development agency and regulated finance providers.","resource-note"));box.append(el("p","Never pay an unknown contact for a promised investment. Independently verify credentials and funding terms. Nothing here sends your pitch to another party.","tiny muted"));box.hidden=false;
};
})();
