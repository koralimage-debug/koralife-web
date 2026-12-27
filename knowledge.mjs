// Curated links and summaries, checked by source review, not clinical approval.
// All selections are explicit, with no free text, personal identifiers or provider access.
const checked="2026-12-26";
const source=(id,topic,region,title,agency,url,summary)=>Object.freeze({id,topic,region,title,agency,url,summary,checked,review:"source-linked; specialist review pending"});
export const sources=Object.freeze([
 source("cdc-ipv","relationship","global","Understanding relationship abuse","U.S. Centers for Disease Control and Prevention","https://www.cdc.gov/intimate-partner-violence/about/index.html","Learn about different forms of intimate partner violence, including threats, stalking, sexual violence and physical harm. General education; not an individual assessment."),
 source("hotline-economic","relationship","US","Understanding financial abuse","National Domestic Violence Hotline","https://www.thehotline.org/resources/financialabuse/","Learn how financial control can occur and how to find support from a trained advocate."),
 source("hotline-warning","relationship","US","Recognizing warning signs","National Domestic Violence Hotline","https://www.thehotline.org/identify-abuse/domestic-abuse-warning-signs/","Information about controlling, isolating and coercive behavior, and how to seek a trained advocate."),
 source("hotline-tech","relationship","US","Online and device safety","National Domestic Violence Hotline","https://www.thehotline.org/plan-for-safety/internet-safety/","Guidance for people concerned someone may monitor their devices or online activity."),
 source("hotline-plan","relationship","US","Speak to a trained advocate about safety","National Domestic Violence Hotline","https://www.thehotline.org/","US advocate services and options for confidential support; open the official site to check contact methods."),
 source("govuk-abuse","relationship","GB","Domestic abuse support","GOV.UK","https://www.gov.uk/guidance/domestic-abuse-how-to-get-help","Official UK guidance and links to specialist support services."),
 source("canada-abuse","relationship","CA","Family violence support services","Public Health Agency of Canada","https://www.canada.ca/en/public-health/services/health-promotion/stop-family-violence/services.html","Canadian national, provincial and territorial helplines and services."),
 source("lagos-dsva","relationship","NG-LA","Lagos State domestic and sexual violence support","Lagos State Government · Citizens Gate","https://citizensgate.lagosstate.gov.ng/","Official Lagos State service portal; includes reporting options for domestic and sexual violence. Not a national Nigerian service."),
 source("global-abuse","relationship","global","Find relationship abuse support by country","Find A Helpline","https://findahelpline.com/topics/abuse-domestic-violence","Independent helpline directory; choose your country and confirm the service locally."),
 source("samhsa-support","emotional","US","Find qualified mental health and community support","SAMHSA","https://www.samhsa.gov/find-support/health-care-or-support","Learn how to find appropriate professionals, programs and support groups."),
 source("samhsa-ask","emotional","US","How to ask someone for help","SAMHSA","https://www.samhsa.gov/find-support/how-to-cope/how-to-ask-for-help","Ideas for identifying the support you need and choosing someone you trust."),
 source("global-help","emotional","global","Find local emotional and crisis support","Find A Helpline","https://findahelpline.com/","International directory. Select your country, confirm coverage, and use local emergency services for immediate danger."),
 source("medline-talk","medical","global","Prepare for a medical appointment","MedlinePlus · U.S. National Library of Medicine","https://medlineplus.gov/talkingwithyourdoctor.html","General tips for preparing questions and communicating with your clinical team. It does not assess or treat symptoms."),
 source("childcare","practical","US","Childcare and family assistance","U.S. Office of Child Care","https://www.childcare.gov/consumer-education/get-help-paying-for-child-care/child-care-financial-assistance-options","Official resources for childcare assistance. Confirm your eligibility with the relevant agency."),
 source("career","practical","US","Explore job training","CareerOneStop · U.S. Department of Labor","https://cloudfront.careeronestop.org/Toolkit/Training/training.aspx","Search training paths and qualifications; verify costs and outcomes."),
 source("sba","practical","US","Business mentorship and advice","U.S. Small Business Administration","https://www.sba.gov/counseling/local-assistance/","Find small business mentoring resources. Funding is not guaranteed."),
 source("us-financial","financial","US","Help with living costs and essential bills","USAGov","https://www.usa.gov/financial-hardship","Official links to food, housing, utility and other benefits. Check eligibility with the program."),
 source("us-rent","financial","US","Emergency rent assistance","USAGov","https://www.usa.gov/emergency-pay-rent","Find state and local rental assistance and housing counselor referrals."),
 source("us-food","financial","US","Emergency food assistance","USAGov","https://www.usa.gov/emergency-food-assistance","Official options for immediate food resources; availability varies."),
 source("us-utility","financial","US","Help with utility costs","USAGov","https://www.usa.gov/help-with-utility-bills","Official information on energy and communication assistance programs."),
 source("us-credit","financial","US","Nonprofit credit counseling network","National Foundation for Credit Counseling","https://www.nfcc.org/debtsupport/","Find a nonprofit counseling agency. Ask about credentials, fees and the privacy policy before sharing any details."),
 source("ca-211","financial","CA","Find local essential-needs assistance","211 Canada","https://211.ca/","Community and government services for housing, food and employment. Confirm local availability."),
 source("cfpb-money","financial","US","Money management and help with bills","Consumer Financial Protection Bureau","https://www.consumerfinance.gov/consumer-tools/educator-tools/your-money-your-goals/booklets-talk-about-money/","General information and worksheets for tracking expenses and understanding debt. Not individualized advice."),
 source("gb-cost","financial","GB","Cost of living support","GOV.UK","https://www.gov.uk/cost-of-living/overview","Official benefits and support information for living costs; confirm your eligibility."),
 source("gb-debt","financial","GB","Find help with debt","MoneyHelper","https://www.moneyhelper.org.uk/en/money-troubles/dealing-with-debt/help-if-youre-struggling-with-debt","Information about debt and free advice from qualified services; confirm your circumstances with a trained adviser."),
 source("ca-benefits","financial","CA","Find benefits and financial assistance","Government of Canada","https://www.canada.ca/en/services/benefits/benefits-financial-support.html","Find available support for living expenses and links to relevant programs."),
 source("ca-debt","financial","CA","Getting help from a credit counsellor","Financial Consumer Agency of Canada","https://www.canada.ca/en/financial-consumer-agency/services/debt/debt-help.html","Information on selecting a counsellor, qualifications and fees; compare options before agreeing to services."),
 source("ng-consumer","financial","NG","Consumer complaints and protection","Federal Competition and Consumer Protection Commission","https://fccpc.gov.ng/consumers/complaint-handling/","Official Nigerian consumer complaint information; not a funding or debt-relief service."),
 source("lagos-financial","financial","NG-LA","Ask about Lagos State assistance","Lagos State Citizens Gate","https://citizensgate.lagosstate.gov.ng/","Official Lagos State assistance and enquiry portal. Eligibility and availability must be confirmed; this is not a nationwide benefit.")
]);
export const topicMap=Object.freeze({marriage:"relationship",family:"relationship",loss:"emotional",distress:"emotional",confidence:"emotional",change:"emotional",illness:"medical",work:"practical",singleparent:"practical",financial:"financial"});
const topics=new Set(["relationship","emotional","medical","practical","financial"]),regions=new Set(["US","GB","CA","NG-LA","NG","other"]);
export function lookup(topic,region,now=new Date()){
 if(!topics.has(topic)||!regions.has(region))return {ok:false,sources:[],fallback:true};
 if(!(now instanceof Date)||!Number.isFinite(now.getTime()))return {ok:false,sources:[],fallback:true};
 const rows=sources.filter(x=>x.topic===topic&&(x.region==="global"||x.region===region||(topic==="financial"&&region==="NG-LA"&&x.region==="NG")));
 const local=rows.filter(x=>x.region===region);
 // Stale sources are hidden, so this registry can't silently serve forever.
 const fresh=rows.filter(x=>{const days=(now.getTime()-Date.parse(x.checked+"T00:00:00Z"))/86400000;return days>=0&&days<=90});
 return {ok:true,sources:fresh,fallback:!fresh.some(x=>x.region===region),stale:rows.length-fresh.length,regional:local.length};
}
