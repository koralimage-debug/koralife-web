import {createClient} from './api-client.mjs';
const api=createClient();
const q=id=>document.getElementById(id);
const button=q("session-live-status"),note=q("session-live-result"),dialog=q("session");
let epoch=0;
const initial="Live voice with Maya and Daniel is active in English, Spanish, French, Portuguese, Arabic, Yoruba and Igbo. Live text and video remain planned.";
function reset(){epoch++;button.disabled=false;note.textContent=initial}
dialog.addEventListener("close",reset);
button.onclick=async()=>{
 const request=++epoch;button.disabled=true;note.textContent="Checking connection without sending conversation information…";
 const state=await api.status();
 if(request!==epoch||!dialog.open)return;
 button.disabled=false;
 note.textContent=state.reachable?"Server responded. Live voice is active in English, Spanish, French, Portuguese, Arabic, Yoruba and Igbo. Live text and video remain planned.":"Live API is not connected to this preview. Continue using the scripted reflection or find human support.";
};
