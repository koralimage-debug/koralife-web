"use strict";
(()=>{
const labels={dentist:"dentist",doctor:"primary care doctor",hospital:"hospital",urgent:"urgent care clinic",therapist:"licensed mental health professional",relationship:"marriage and family counselor",optometrist:"optometrist",pharmacy:"pharmacy",physio:"physiotherapist",dermatologist:"dermatologist",pediatrician:"pediatrician",familylaw:"family law attorney",legalAid:"legal aid office",training:"vocational training center",childcare:"licensed child care provider"};
const get=id=>document.getElementById(id);
function clear(){get("directory-consent").checked=false;get("prepare-map").disabled=true;get("map-result").hidden=true;get("maps-link").removeAttribute("href");get("map-summary").textContent="";get("directory-error").textContent=""}
function enter(kind="dentist"){const d=get("directory");if(!d.open){clear();get("specialty-select").value=labels[kind]?kind:"dentist";get("directory-country").value=get("country").value;get("directory-area").value="";d.showModal()}}
function exit(){clear();get("directory-area").value="";get("directory").close()}
for(const el of document.querySelectorAll("[data-specialty]"))el.addEventListener("click",()=>enter(el.dataset.specialty));
get("find-specialist").onclick=()=>enter();
get("find-from-help").onclick=()=>enter();
get("close-directory").onclick=exit;
get("directory").addEventListener("close",()=>{clear();get("directory-area").value=""});
get("directory-help").onclick=()=>{exit();if(!get("human").open)get("help").click()};
for(const id of ["directory-country","specialty-select","directory-area"])get(id).addEventListener("input",clear);
get("directory-consent").onchange=()=>{get("prepare-map").disabled=!get("directory-consent").checked;if(!get("directory-consent").checked){get("map-result").hidden=true;get("maps-link").removeAttribute("href")}};
get("prepare-map").onclick=()=>{
 if(!get("directory-consent").checked)return;
 const kind=labels[get("specialty-select").value],area=get("directory-area").value.trim(),ct=get("directory-country").value;
 if(!kind||area.length>90||/[@<>\n\r]/.test(area)){get("directory-error").textContent="Enter only a city or postal code, not personal details.";return}
 const country=(ct==="Other / prefer not to say"?"":ct);
 const query=kind+" near "+(area?[area,country].filter(Boolean).join(", "):"me");
 const u=new URL("https://www.google.com/maps/search/");u.searchParams.set("api","1");u.searchParams.set("query",query);
 get("map-summary").textContent=query;
 get("maps-link").href=u.toString();
 get("map-result").hidden=false;
 get("directory-error").textContent="";
};
})();
