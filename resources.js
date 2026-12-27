"use strict";
(()=>{
const find=id=>document.getElementById(id);
const checked="Dec 26, 2026";
const statewide=[
 {category:"support",name:"Apply for Georgia child support services",provider:"Georgia DHS · Division of Child Support Services",area:"Georgia",url:"https://childsupport.georgia.gov/programs-services/application-child-support-services",desc:"Official application instructions and county office links. Confirm which application applies to your situation."},
 {category:"care",name:"Georgia childcare assistance (CAPS)",provider:"Georgia.gov · DECAL",area:"Georgia",url:"https://georgia.gov/apply-childcare-and-parent-services-caps-program",desc:"Read official eligibility and application steps for help with childcare costs."},
 {category:"skills",name:"WorkSource Georgia job training",provider:"Georgia.gov · Technical College System of Georgia",area:"Georgia",url:"https://georgia.gov/find-job-training",desc:"Find training, career guidance and local workforce centers."},
 {category:"verify",name:"Check a Georgia dental license",provider:"Georgia Board of Dentistry",area:"Georgia",url:"https://gbd.georgia.gov/online-services",desc:"Choose License Verification on the state board page to check a dentist independently."}
];
const national=[
 {category:"support",name:"Child-support enforcement services",provider:"U.S. Office of Child Care · Childcare.gov",area:"United States",url:"https://childcare.acf.gov/consumer-education/other-support-and-resources/child-support-enforcement",desc:"Find information on official state or territory child-support agencies."},
 {category:"care",name:"Childcare financial assistance options",provider:"U.S. Office of Child Care · Childcare.gov",area:"United States",url:"https://www.childcare.gov/consumer-education/get-help-paying-for-child-care/child-care-financial-assistance-options",desc:"Explore government childcare subsidies and other assistance."},
 {category:"skills",name:"CareerOneStop training",provider:"U.S. Department of Labor · CareerOneStop",area:"United States",url:"https://cloudfront.careeronestop.org/Toolkit/Training/training.aspx",desc:"Find local training, certification and support options."},
 {category:"business",name:"SBA local mentorship",provider:"U.S. Small Business Administration",area:"United States, including Georgia",url:"https://www.sba.gov/counseling/local-assistance/",desc:"Find local Small Business Development Centers and SCORE mentoring. No guaranteed funding."}
];
function element(tag,t,cls){const x=document.createElement(tag);if(t!==undefined)x.textContent=t;if(cls)x.className=cls;return x}
function card(r){const a=element("article",undefined,"ref-card"),link=element("a","Open official resource");link.href=r.url;link.target="_blank";link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";a.append(element("h3",r.name),element("p",r.desc),element("small",r.provider+" · Serves "+r.area+" · Link checked "+checked),link);return a}
function render(){const region=find("resource-region").value,cat=find("resource-category").value,box=find("resource-list");box.replaceChildren();if(!region){box.append(element("p","Choose a region to see available links.","resource-note"));return;}if(region==="world"){box.append(element("p","Regional guidance is not yet complete for every country. For local child support, childcare, career and business services, consult your government’s official agencies. Find A Helpline provides country-specific emotional and safety support.","resource-note"));const a=element("a","Open Find A Helpline");a.href="https://findahelpline.com/";a.target="_blank";a.rel="noopener noreferrer";a.referrerPolicy="no-referrer";box.append(a);return}
 let list=region==="ga"?[...statewide,national.find(x=>x.category==="business")]:national;
 if(cat!=="all")list=list.filter(x=>x.category===cat);
 if(!list.length){box.append(element("p","No verified license-board link is included for this region yet. Search the professional licensing agency for your state, and verify any provider directly.","resource-note"));return}
 list.forEach(r=>box.append(card(r)));
}
function open(){const d=find("official-resources");if(!d.open){find("resource-region").value="";find("resource-category").value="all";render();d.showModal()}}
for(const id of ["resource-home","welcome-resources","resource-from-help","resource-from-directory"])find(id).onclick=open;
find("close-resources").onclick=()=>find("official-resources").close();find("resource-region").onchange=render;find("resource-category").onchange=render;
find("urgent-resources").onclick=()=>{find("official-resources").close();if(!find("human").open)find("help").click()};
})();
