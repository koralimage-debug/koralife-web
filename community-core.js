"use strict";
(()=>{
const $=id=>document.getElementById(id);
const resources={
 "United States":{
 support:[["Child support enforcement · Childcare.gov","https://childcare.acf.gov/consumer-education/other-support-and-resources/child-support-enforcement","Find official local child support assistance through state or territory resources."]],
 care:[["Childcare financial assistance","https://www.childcare.gov/consumer-education/get-help-paying-for-child-care/child-care-financial-assistance-options","Learn about childcare subsidies and other assistance; eligibility varies."],["Family assistance resources","https://childcare.gov/consumer-education/other-support-and-resources/financial-assistance-for-families","Find official links for food, family and other essentials."]],
 skills:[["CareerOneStop training finder","https://cloudfront.careeronestop.org/Toolkit/Training/training.aspx","Compare local training, qualifications and funding resources."],["American Job Centers","https://cloudfront.careeronestop.org/LocalHelp/AmericanJobCenters/american-job-centers.aspx","Find employment and career counseling services near you."]]},
 "United Kingdom":{
 support:[["Child Maintenance Service · GOV.UK","https://www.gov.uk/child-maintenance-service/how-to-apply","Official application guidance; check the rules for your UK jurisdiction."]],
 care:[["Childcare support · GOV.UK","https://www.gov.uk/free-childcare-if-working/what-youll-get","England-specific eligibility and childcare information; other UK nations have separate arrangements."]],
 skills:[["National Careers Service courses","https://nationalcareers.service.gov.uk/find-a-course","Search courses and apprenticeships in England. Check eligibility and local services."]]},
 "Canada":{
 support:[["Child support · Justice Canada","https://www.justice.gc.ca/eng/fl-df/child-enfant/index.html","Information about child support and provincial or territorial rules."],["Family support services","https://www.justice.gc.ca/eng/fl-df/fjs-sjf/bfjs-sjfb/fsce-ecsf.html","Official resources for family support enforcement and legal referral."]],
 skills:[["Job Bank training finder","https://www.jobbank.gc.ca/career-planning/find-training","Explore training and career development options across Canada."]]},
 "Nigeria":{
 support:[["Legal Aid Council mandate · Ministry of Justice","https://justice.gov.ng/mandates-and-statutory-functions-of-the-federal-ministry-of-justice/","Official description of legal aid. Ask a local family-law professional about child support and eligibility."]],
 skills:[["3 Million Technical Talent (3MTT)","https://3mtt.nitda.gov.ng/","Explore official Nigerian technology training; verify current enrollment, eligibility and costs."]]}
};
const skills={
 "Digital & office skills":"Start with spreadsheets, email, document tools, customer support and bookkeeping basics. Check local job requirements and choose practice projects.",
 "Skilled trades":"Explore apprenticeships or vocational colleges in areas such as carpentry, welding, electrical or technician roles. Check safety, licensing and recognized training.",
 "Creative & media":"Explore design, photography, editing or digital content production. Build a small original portfolio and compare local demand.",
 "Business & services":"Explore customer service, business administration, sales or service operations. Learn how to estimate costs, communicate professionally and verify any permits.",
 "Technology":"Explore IT support, web design, coding or data skills. Begin with accessible introductory training and compare provider credibility."
};
let parentTab="support";
function el(tag,text,cls){const x=document.createElement(tag);if(text!==undefined)x.textContent=text;if(cls)x.className=cls;return x}
function resource(entry){let x=el("div",undefined,"parent-resource"),a=el("a",entry[0]);a.href=entry[1];a.target="_blank";a.rel="noopener noreferrer";x.append(a,el("p",entry[2]));return x}
function renderParent(){
 const country=$("parent-country").value, box=$("parent-content");box.replaceChildren();
 const data={support:["Child-support information","Child support laws and processes vary. Start with your official local agency or a qualified family-law attorney. If a situation is unsafe, seek specialist support before contacting another parent."],care:["Childcare and family essentials","Explore licensed childcare providers, local assistance, food support, housing assistance and community resources. Ask the official agency what you may qualify for."],skills:["Choose a skill to explore","Choose a field based on your interests, existing experience, time, cost and local opportunities. Your skills and goals are not limited by parenthood."]}[parentTab];
 box.append(el("h3",data[0]),el("p",data[1]));
 if(parentTab==="skills"){const grid=el("div",undefined,"skill-grid"),detail=el("p","Choose a skill area to see a starting point.","resource-note");Object.entries(skills).forEach(([name,text])=>{const b=el("button",name);b.onclick=()=>{detail.textContent=text};grid.append(b)});box.append(grid,detail)}
 const list=resources[country]?.[parentTab]||[];
 if(list.length){box.append(el("h3","Official resources"));list.forEach(x=>box.append(resource(x)))}else box.append(el("p","No verified country-specific link for this topic is included yet. Start with your local government family services, legal aid, employment office or recognized vocational training provider.","resource-note"));
 const b=el("button",parentTab==="support"?"Find nearby legal aid or family lawyer":parentTab==="care"?"Find nearby childcare providers":"Find nearby training centers","secondary");
 b.onclick=()=>{const dir=$("directory");if(!dir.open){$("find-specialist").click();$("specialty-select").value=parentTab==="support"?"legalAid":parentTab==="care"?"childcare":"training";$("directory-country").value=["United States","Nigeria","United Kingdom","Canada","Ghana","South Africa","India","Kenya"].includes(country)?country:""}};box.append(b);
 for(const btn of document.querySelectorAll("[data-parent-tab]")){btn.classList.toggle("active",btn.dataset.parentTab===parentTab);btn.setAttribute("aria-pressed",btn.dataset.parentTab===parentTab?"true":"false")}
}
function openParent(){if(!$("parent-support").open){$("parent-country").value=$("country").value;parentTab="support";renderParent();$("parent-support").showModal()}}
window.KoralifeCommunity={openParent};
$("parents-home").onclick=openParent;$("parents-from-help").onclick=openParent;
$("close-parent").onclick=()=>$("parent-support").close();$("parent-country").onchange=renderParent;
for(const b of document.querySelectorAll("[data-parent-tab]"))b.onclick=()=>{parentTab=b.dataset.parentTab;renderParent()};
$("parent-safety").onclick=()=>{$("parent-support").close();if(!$("human").open)$("help").click()};
})();
