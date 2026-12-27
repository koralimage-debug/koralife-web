/**
 * Koralife review build: same-origin API contract. All live actions are
 * permanently disabled in this artifact. A reviewed production build needs
 * new release authorization, backend gates and tested identity/consent.
 * Never store session text, provider secrets or identifiers in browser storage.
 */
const MODES=Object.freeze(["text","voice","video"]);
const BASE="/api/v1";
export const LIVE_RELEASE_APPROVED=false;
const offline=()=>({version:1,mode:"offline-review",text:{enabled:false},voice:{enabled:false},video:{enabled:false}});
export function normalizeStatus(value){
 if(!value||value.version!==1||typeof value.mode!=="string"||MODES.some(m=>typeof value[m]?.enabled!=="boolean"))return offline();
 // Even a compromised/misconfigured backend can't enable this review.
 return {version:1,mode:"offline-review",...Object.fromEntries(MODES.map(m=>[m,{enabled:LIVE_RELEASE_APPROVED&&value[m].enabled===true}]))};
}
function safeSessionId(id){return typeof id==="string"&&/^[a-zA-Z0-9_-]{16,96}$/.test(id)}
export function createClient(fetchImpl=globalThis.fetch){
 async function request(path,method="GET",body){
  if(typeof fetchImpl!=="function")throw new Error("API unavailable");
  const abort=new AbortController(),timer=setTimeout(()=>abort.abort(),5000);
  try{
   const result=await fetchImpl(BASE+path,{method,credentials:"same-origin",cache:"no-store",redirect:"error",headers:{"Accept":"application/json",...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{}),signal:abort.signal});
   if(!result.ok||!String(result.headers?.get("content-type")||"").includes("application/json"))throw new Error("API unavailable");
   return await result.json();
  }finally{clearTimeout(timer)}
 }
 return Object.freeze({
  async status(){try{return {...normalizeStatus(await request("/status")),reachable:true}}catch{return {...offline(),reachable:false}}},
  async start(mode,context,consents){
   if(!LIVE_RELEASE_APPROVED||!MODES.includes(mode))throw new Error("live_disabled");
   return request("/sessions","POST",{mode,context,consents});
  },
  async turn(id,text){
   if(!LIVE_RELEASE_APPROVED||!safeSessionId(id))throw new Error("live_disabled");
   return request("/sessions/"+id+"/turn","POST",{text});
  },
  async end(id){
   if(!LIVE_RELEASE_APPROVED||!safeSessionId(id))throw new Error("live_disabled");
   return request("/sessions/"+id+"/end","POST",{});
  }
 });
}
