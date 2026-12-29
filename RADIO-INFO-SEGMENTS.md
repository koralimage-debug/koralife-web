# Koralife Radio information segments

Preview-only station information.

- Weather is fetched in the browser from Open-Meteo, with the National Weather Service as a fallback. The browser combines prerecorded host phrases into one audio file for the radio player.
- Atlanta briefs come from `data/atlanta-briefs.json`. Only entries with `approved: true` air. Each entry needs a matching recorded host clip in `radio-station-clips.js`, or a provider that supplies audio.
- To replace a source, register a provider after `radio-station.js` loads:

```js
window.KoralifeInfoSegments.register("atlanta-brief", {
  schedule(context) {
    // Optional: return the recorded track used to reserve time in the schedule.
    return window.KoralifeStationClips["atlanta-beltline"];
  },
  async load(context) {
    // Return text and one of: file, audio (Blob), audioUrl, or parts.
    return { text, file };
  }
});
```

The provider names are `weather` and `atlanta-brief`. If an information source fails, the radio plays a short station link instead of presenting missing information as current.
