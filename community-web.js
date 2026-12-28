"use strict";
(()=>{
const $=id=>document.getElementById(id);
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function resource(entry){let x=el("div",undefined,"parent-resource"),a=el("a",entry[0]);a.href=entry[1];a.target="_blank";a.rel="noopener noreferrer";x.append(a,el("p",entry[2]));return x}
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
 [...businessSteps[stage],extra].forEach(text=>{const l=el("label",undefined,"check"),check=el("input");check.type="checkbox";l.append(check,document.createTextNode(text));wrap.append(l)});box.append(wrap,el("h3","Official funding and mentorship resources"));const list=funding[country]||[];if(list.length)list.forEach(x=>box.append(resource(x)));else box.append(el("p","No verified country-specific funding listing is available for this country yet. Search your government's business development agency and regulated finance providers.","resource-note"));box.append(el("p","Never pay an unknown contact for a promised investment. Independently verify credentials and funding terms. Nothing here sends your pitch to another party.","tiny muted"));box.hidden=false;
};
})();
