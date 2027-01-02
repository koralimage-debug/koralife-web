function tidy(value) {
  return typeof value === "string" ? value.replace(/[{}]/g, "").replace(/\s+/g, " ").trim() : "";
}
function sentence(value) {
  const v = tidy(value);
  if (!v) return "";
  return /[.!?]$/.test(v) ? v : v + ".";
}
function splitSentences(value) {
  return value.match(/[^.!?]+[.!?]+(?:\s+|$)|[^.!?]+$/g) || [];
}

export function briefingVariables({ name, title, bio, topic, talkingPoints }) {
  const guestName = tidy(name);
  const guestTitle = tidy(title);
  const guestBio = tidy(bio);
  const guestTopic = tidy(topic);
  const points = Array.isArray(talkingPoints) ? talkingPoints.map(tidy).filter(Boolean).slice(0, 5) : [];
  const first = guestName ? guestName.split(" ")[0] : "";

  let subject = "the life, work and lessons of tonight's featured guest";
  if (guestTopic) {
    let t = guestTopic.replace(/[.!?]+$/, "");
    t = t.replace(/^(Why|How|What|Where|When)\s+(he|she|they)\s+/i, (m, word) => word + " our featured guest ");
    const common = /^(Why|How|What|Where|When|The|A|An|His|Her|Their|My|Our|Building|Starting|Leading|Growing|Finding|Creating|Living|Helping|Overcoming|Lessons|Music|Faith|Community|Work)\b/;
    subject = common.test(t) ? t[0].toLowerCase() + t.slice(1) : t;
  }

  const identified = guestName ? guestName + (guestTitle ? ", " + guestTitle : "") : "a featured guest";
  const intro = ["Joining me here in the studio tonight is " + identified + "."];
  if (guestBio) {
    const bios = splitSentences(sentence(guestBio)).map(s => s.trim()).filter(Boolean);
    if (bios.length > 2) {
      // Keep the introduction to three sentences; the full biography remains available to the host.
      intro.push(bios[0]);
      intro.push(bios.slice(1).join(" "));
    } else {
      intro.push(...bios);
    }
    if (intro.length < 2) intro.push("We're glad to share this story with our listeners.");
  } else {
    intro.push("We're looking forward to hearing the story behind tonight's conversation.");
    intro.push("I know our listeners will find encouragement in what we hear tonight.");
  }

  const welcome = first ? first + ", welcome to the Koralife Radio studio." : "Welcome to the Koralife Radio studio.";
  const opening = "Good evening, and welcome to Koralife Radio Atlanta, your companion through every storm. I'm Grace. Tonight, we're talking about " + sentence(subject) + " " + intro.join(" ") + " " + welcome;

  let question = "take us back to the beginning of your journey and tell us how you first got started.";
  if (points.length) {
    question = "take us back to the beginning: how did your journey into this work start?";
  }

  return {
    guest_name: guestName || "our featured guest",
    guest_first_name: first || "our guest",
    guest_title: guestTitle || "featured guest",
    guest_identified: identified,
    guest_bio: guestBio || "No biography was supplied. Learn about the guest from their own answers, and do not invent credentials.",
    guest_topic: guestTopic || "The guest's life, work and lessons for listeners",
    guest_topic_spoken: subject,
    guest_talking_points: points.length ? points.map((p, i) => (i + 1) + ". " + sentence(p)).join(" ") : "Follow the standard interview sequence.",
    opening_message: opening,
    first_question: first ? first + ", " + question : question[0].toUpperCase() + question.slice(1)
  };
}
