"use strict";
// Koralife Radio sponsor catalog.
// To add a sponsor, put its audio file in audio/radio/sponsors/ and add an entry to ads.
// Required: id, sponsor, file, duration (seconds), start, end, approved.
// start and end are Atlanta dates (YYYY-MM-DD), inclusive. end: null means no end date.
// Only entries with approved: true air.
// Optional sung brand jingle: jingle: {file:"audio/radio/sponsors/jingles/name.mp3", duration:5.2, position:"open"}
// Use position "open". Brand jingles always open the advert.
// Every advert audio file must end with a clear spoken closing line in the host voice over low music.
// Optional jingles: an array of jingle objects, rotated each time this sponsor airs.
// Example outside advertiser:
// {id:"sponsor-example",sponsor:"Business name",type:"paid",file:"audio/radio/sponsors/business.mp3",
//  duration:25,website:"example.com",start:"2027-01-05",end:"2027-01-31",approved:false,jingle:null}
window.KoralifeSponsorCatalog={
 "introductions": [
  {
   "id": "sponsor-intro-1",
   "file": "audio/radio/sponsors/intro-1.mp3",
   "duration": 4.049,
   "text": "Koralife Radio is supported by our sponsors. Here's a message from one of them."
  },
  {
   "id": "sponsor-intro-2",
   "file": "audio/radio/sponsors/intro-2.mp3",
   "duration": 4.153,
   "text": "Koralife Radio is supported by the following sponsor. Stay tuned, more is coming up."
  }
 ],
 "ads": [
  {
   "id": "sponsor-pivolta",
   "sponsor": "PIVOLTA Magazine",
   "type": "in-house",
   "file": "audio/radio/sponsors/pivolta-spoken-close.mp3",
   "duration": 21.473,
   "website": "pivolta.org",
   "text": "Our sponsor, PIVOLTA.org! Looking for stories from around the world? Meet PIVOLTA Magazine, the global culture magazine. People. Culture. Achievement. The Christmas Edition, Issue Two, is out now and free to read. Get the app on the App Store. Start reading today at PIVOLTA.org! Our sponsor, PIVOLTA.org.",
   "start": "2026-12-29",
   "end": null,
   "approved": true,
   "jingle": {
    "file": "audio/radio/sponsors/jingles/pivolta-jingle.mp3",
    "duration": 10.083,
    "position": "open"
   },
   "jingles": [
    {
     "file": "audio/radio/sponsors/jingles/pivolta-jingle.mp3",
     "duration": 10.083,
     "position": "open"
    },
    {
     "file": "audio/radio/sponsors/jingles/pivolta-jingle-2.mp3",
     "duration": 10.083,
     "position": "open"
    }
   ],
   "closingText": "Our sponsor, PIVOLTA.org.",
   "closingVoice": "Koralife Radio Host"
  },
  {
   "id": "sponsor-academy",
   "sponsor": "NISMCAA Music Academy",
   "type": "in-house",
   "file": "audio/radio/sponsors/academy-spoken-close.mp3",
   "duration": 29.753,
   "website": "academy.nismcaa.com",
   "text": "Every musician starts with a single note! At NISMCAA Music Academy, children and learners can take online lessons in piano, guitar, drums, singing, and more. Find a sound you love, and make music part of every day. Get the app on the App Store or Google Play. Start your music journey today at academy.nismcaa.com! Our sponsor, NISMCAA Music Academy. Visit academy.nismcaa.com.",
   "start": "2026-12-29",
   "end": null,
   "approved": true,
   "jingle": {
    "file": "audio/radio/sponsors/jingles/academy-jingle.mp3",
    "duration": 8.072,
    "position": "open"
   },
   "closingText": "Our sponsor, NISMCAA Music Academy. Visit academy.nismcaa.com.",
   "closingVoice": "Koralife Radio Host"
  },
  {
   "id": "sponsor-nismtutors",
   "sponsor": "NismTutors",
   "type": "in-house",
   "file": "audio/radio/sponsors/nismtutors-spoken-close.mp3",
   "duration": 23.928,
   "website": "tutor.nismcaa.com",
   "text": "Ready to take the next step in learning? NismTutors connects students with tutors online, so you can get help from wherever you are. Have a question that's been holding you back, or a subject you'd like to explore? Students and parents, take that step together. Connect with a tutor today at tutor.nismcaa.com! Our sponsor, NismTutors. Visit tutor.nismcaa.com.",
   "start": "2026-12-29",
   "end": null,
   "approved": true,
   "jingle": {
    "file": "audio/radio/sponsors/jingles/nismtutors-jingle.mp3",
    "duration": 8.072,
    "position": "open"
   },
   "closingText": "Our sponsor, NismTutors. Visit tutor.nismcaa.com.",
   "closingVoice": "Koralife Radio Host"
  },
  {
   "id": "sponsor-koravid",
   "sponsor": "Koravid",
   "type": "in-house",
   "file": "audio/radio/sponsors/koravid-spoken-close.mp3",
   "duration": 24.189,
   "website": "koravid.koralimage.com",
   "text": "Got moments you never want to forget? Turn your clips into a story with Koravid, the video editing app from Koral! Bring your video together with sound and words, arrange each on its own track, and make every edit your own. It's time to share what you've been creating. Start making your next video today at koravid.koralimage.com! Our sponsor, Koravid. Visit koravid.koralimage.com.",
   "start": "2026-12-29",
   "end": null,
   "approved": true,
   "jingle": {
    "file": "audio/radio/sponsors/jingles/koravid-jingle.mp3",
    "duration": 8.072,
    "position": "open"
   },
   "closingText": "Our sponsor, Koravid. Visit koravid.koralimage.com.",
   "closingVoice": "Koralife Radio Host"
  }
 ]
};
