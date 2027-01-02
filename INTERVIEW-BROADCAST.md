# Studio interview sponsor breaks and closing jingles

Grace Studio Interview broadcasts use the interview API's /api/live/status endpoint.
The status includes the active sponsor break and the jingle selected when the studio
interview ends. public/interview-inserts.js controls the guest's sponsor break, and
public/listen.js plays the sponsor advertisement and the closing jingle for listeners.

Sponsor advertisements are read from the live station catalog at
https://koralife.org/radio-sponsors-catalog.js. Only approved advertisements within
their dates are used. server/station-inserts.json is a fallback if the station catalog
cannot be reached and also lists the existing Koralife station jingles.

The interview API reads the studio agent's maximum conversation duration when an
interview starts. Interviews longer than 10 minutes receive one sponsor break at the
midpoint. Shorter interviews have no sponsor break but still end with a jingle.

## Connecting the full station

This implementation is deployed on the interview preview only. The main koralife.org
station currently does not consume the interview broadcast. To carry live interviews
on the full station:

1. After upgrading the voice service, raise the Grace Studio Interview maximum
   conversation duration (conversation_config.conversation.max_duration_seconds) to
   1200 or 1500 seconds. The sponsor-break and closing cues adjust automatically.
   Update the studio prompt's Length section and the interview page's five-minute
   notice to match the longer program.
2. Connect the full station player and any server-side broadcast stream to the live
   interview API. Pause normal programming while a live interview is on air, play its
   audio chunks, play the advertisement named by sponsorBreak, and after the interview
   finishes play the jingle named by ended (or recentEnded) before resuming the station
   schedule. Do not use the older Micah-only station listener without these changes.
3. Decide the broadcast schedule and provide persistent storage for the interview API,
   which currently runs on a free service with an ephemeral disk.
4. Run one supervised live broadcast test after the upgrade.
