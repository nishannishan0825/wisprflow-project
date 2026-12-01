// Eccharikkai: speech in, analysis, verdict and report summary

const $ = (s) => document.querySelector(s),
  w = (ms) => new Promise((r) => setTimeout(r, ms));
let lang = "en",
  text = "",
  ex = new Set(),
  asked = false,
  run = false,
  fails = 0,
  rec = null,
  live = false,
  tm = null,
  activeNote = "",
  lastResult = null,
  lastSoft = false,
  activeDemoIndex = -1,
  speechToken = 0,
  speechActive = false,
  speechPurpose = "",
  speechRequest = null,
  speechStatusKey = "notSpeaking";
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const speechSynth = window.speechSynthesis;
const voiceWaiters = new Set();
if (speechSynth) {
  const previousVoicesChanged = speechSynth.onvoiceschanged;
  speechSynth.onvoiceschanged = function (event) {
    try {
      if (typeof previousVoicesChanged === "function")
        previousVoicesChanged.call(this, event);
    } finally {
      for (const waiter of [...voiceWaiters]) waiter.check();
    }
  };
}
const UI = {
  en: {
    titleSuffix: "Voice scam checker",
    language: "Language: English",
    largerText: "Larger text",
    headline: "Got a suspicious call? Just say what happened.",
    lead: "Describe a suspicious call or message. Get a scam check in seconds.",
    prompt: "What happened?",
    promptHelp: "Describe the call or message in your own words.",
    speak: "Speak",
    tapSpeak: "Tap and speak",
    listening: "Listening…",
    runDemo: "▶ Run guided demo",
    stepSay: "Say it",
    stepVerdict: "See the verdict",
    stepCall: "Call 1930",
    noMic: "No microphone? Type what happened",
    typedPlaceholder: "They called claiming to be the police…",
    check: "Check",
    understood: "I understood",
    yes: "Yes",
    edit: "Edit",
    askTitle: "Did they ask for any of these?",
    askHelp: "Choose everything they asked for.",
    money: "Money",
    otpPin: "OTP / PIN",
    installApp: "Install an app",
    none: "None",
    footer:
      "A screening aid, not a legal ruling. It runs in your browser: nothing you say is stored or sent anywhere. Never share an OTP or PIN with anyone.",
    paidNow: "Call 1930 immediately!",
    paidDesc: "Call 1930 right now. Speed matters when money has been sent.",
    why: "Why I think so",
    noWarnings: "No warning signs found",
    doNow: "Do this now",
    dontSend: "Do not send any money.",
    dontShare: "Do not share any OTP or PIN.",
    hangUp: "Hang up and call 1930.",
    callNow: "📞 1930 · Call now",
    reportTitle: "Report summary",
    copySummary: "Copy summary",
    copied: "Copied ✓",
    checkAnother: "Check another",
    reportHeading: "Cyber fraud report summary",
    preparedOn: "prepared on",
    whatHappened: "What happened, in the person’s words:",
    callerTactics: "Caller’s tactics noticed:",
    noneNoticed: "none clearly noticed",
    theyAsked: "They asked for:",
    nothingClear: "nothing clear",
    moneySent: "Money already sent:",
    reportedYes: "yes, reported in the account",
    notStated: "not stated",
    next: "Next: call 1930 or report at cybercrime.gov.in",
    askMoney: "money",
    askOtp: "OTP or PIN",
    askInstall: "installing an app",
    isCorrect: "Is that correct?",
    askPrompt: "Did they ask for money, an OTP, or to install an app?",
    neverShare: "Still, never share an OTP or PIN.",
    doNotSend: "Do not send money.",
    doNotShareOtp: "Do not share an OTP.",
    sorry: "Sorry, I did not understand. Please try again.",
    sayAgain: "Sorry, I did not understand. Please say it again, or type it below.",
    noSpeech: "Speech recognition is not available in this browser. Type below or tap a sample.",
    micBlocked: "Microphone access is blocked. Type below, tap a sample, or run the guided demo.",
    takeTime: "Take your time and speak slowly.",
    demoIntro: "Guided demo: three scripted situations, no microphone needed.",
    demoDone:
      "Demo complete: a digital arrest scam, a KYC and OTP scam, and an ordinary call that is not flagged.",
    languageChanged: "Language changed. Tap the microphone to continue.",
    aboutButton: "About / Learn More",
    aboutTitle: "About Eccharikkai",
    aboutContent: [
      "Eccharikkai helps you assess suspicious calls and messages. Describe what happened by speaking, typing, or choosing a sample scenario.",
      "It checks your description for common warning signs, such as impersonation, threats, urgent payment requests, OTP or PIN requests, suspicious links, and requests to install apps. It assigns a risk level and explains the warning signs it found. This is a screening aid, not a guarantee or legal ruling.",
      "Review the result and follow the safety recommendations. Never share an OTP, PIN, password, or card details, and do not install an app or send money because a caller pressures you. Independently contact the organization using its official number.",
      "If you have lost money or suspect cyber fraud, call India’s cybercrime helpline at 1930 promptly or report it at cybercrime.gov.in. Your description is processed in your browser and is not stored or sent by this website.",
    ],
    stopSpeaking: "Stop Speaking",
    notSpeaking: "Not speaking",
    speaking: "Speaking…",
    speechFinished: "Speech finished",
    speechStopped: "Speech stopped",
    speechError: "Speech could not be played.",
    preparingSpeech: "Preparing speech…",
    tamilVoiceUnavailable: "No usable Tamil speech voice (ta-IN) is available on this device.",
    tamilVoiceAssignFailed:
      "A Tamil voice was listed, but the browser rejected it. Tamil speech was not played.",
    voiceLoadFailed: "The browser could not load its speech voices.",
    diagnosticReady: "Tamil voice test finished successfully.",
  },
  ta: {
    titleSuffix: "குரல் மோசடி சரிபார்ப்பு",
    language: "மொழி: தமிழ்",
    largerText: "பெரிய எழுத்து",
    headline: "சந்தேகமான அழைப்பா? என்ன நடந்தது என்று சொல்லுங்கள்.",
    lead: "சந்தேகமான அழைப்பு அல்லது செய்தியை விவரிக்கவும். சில நொடிகளில் மோசடி சோதனையைப் பெறுங்கள்.",
    prompt: "என்ன நடந்தது?",
    promptHelp: "அழைப்பு அல்லது செய்தியில் நடந்ததை உங்கள் சொற்களில் விவரிக்கவும்.",
    speak: "பேசுங்கள்",
    tapSpeak: "தட்டிப் பேசுங்கள்",
    listening: "கேட்கிறது…",
    runDemo: "▶ வழிகாட்டும் செயல்விளக்கத்தைத் தொடங்குங்கள்",
    stepSay: "சொல்லுங்கள்",
    stepVerdict: "முடிவைப் பாருங்கள்",
    stepCall: "1930-ஐ அழைக்கவும்",
    noMic: "ஒலிவாங்கி இல்லையா? நடந்ததைத் தட்டச்சு செய்யுங்கள்",
    typedPlaceholder: "காவல்துறை என்று கூறி அழைத்தார்கள்…",
    check: "சரிபார்க்கவும்",
    understood: "நான் புரிந்துகொண்டது",
    yes: "ஆம்",
    edit: "திருத்து",
    askTitle: "இவற்றில் ஏதேனும் கேட்டார்களா?",
    askHelp: "அவர்கள் கேட்ட அனைத்தையும் தேர்ந்தெடுக்கவும்.",
    money: "பணம்",
    otpPin: "OTP / PIN",
    installApp: "செயலியை நிறுவ",
    none: "எதுவுமில்லை",
    footer:
      "இது ஒரு ஆரம்பகட்டச் சரிபார்ப்பு மட்டுமே; சட்டப்பூர்வத் தீர்ப்பு அல்ல. இது உங்கள் உலாவியில் இயங்குகிறது: நீங்கள் கூறுவது எதுவும் சேமிக்கப்படவோ அனுப்பப்படவோ இல்லை. OTP அல்லது PIN-ஐ யாரிடமும் பகிர வேண்டாம்.",
    paidNow: "உடனடியாக 1930-ஐ அழைக்கவும்!",
    paidDesc: "இப்போதே 1930-ஐ அழைக்கவும். பணம் அனுப்பப்பட்டிருந்தால் விரைவாகச் செயல்படுவது முக்கியம்.",
    why: "இவ்வாறு முடிவு செய்ததற்கான காரணம்",
    noWarnings: "எச்சரிக்கை அறிகுறிகள் எதுவும் இல்லை",
    doNow: "இப்போது இதைச் செய்யுங்கள்",
    dontSend: "பணம் எதையும் அனுப்ப வேண்டாம்.",
    dontShare: "OTP அல்லது PIN-ஐ யாரிடமும் பகிர வேண்டாம்.",
    hangUp: "அழைப்பைத் துண்டித்துவிட்டு 1930-ஐ அழைக்கவும்.",
    callNow: "📞 1930 · இப்போது அழைக்கவும்",
    reportTitle: "புகார் சுருக்கம்",
    copySummary: "சுருக்கத்தை நகலெடுக்கவும்",
    copied: "நகலெடுக்கப்பட்டது ✓",
    checkAnother: "மற்றொன்றைச் சரிபார்க்கவும்",
    reportHeading: "சைபர் மோசடி புகார் சுருக்கம்",
    preparedOn: "தயாரிக்கப்பட்ட நேரம்",
    whatHappened: "நடந்தது (புகாரளித்தவரின் சொற்களில்):",
    callerTactics: "அழைப்பாளரின் தந்திரங்கள்:",
    noneNoticed: "தெளிவான தந்திரங்கள் எதுவும் கண்டறியப்படவில்லை",
    theyAsked: "அவர்கள் கேட்டது:",
    nothingClear: "தெளிவாக எதுவும் இல்லை",
    moneySent: "ஏற்கனவே பணம் அனுப்பியுள்ளீர்களா:",
    reportedYes: "ஆம், புகாரளித்தபடி",
    notStated: "குறிப்பிடப்படவில்லை",
    next: "அடுத்து: 1930-ஐ அழைக்கவும் அல்லது cybercrime.gov.in இல் புகாரளிக்கவும்",
    askMoney: "பணம்",
    askOtp: "OTP அல்லது PIN",
    askInstall: "செயலியை நிறுவுவது",
    isCorrect: "இது சரியா?",
    askPrompt: "பணம், OTP அல்லது செயலியை நிறுவுமாறு கேட்டார்களா?",
    neverShare: "இருப்பினும் OTP அல்லது PIN-ஐ ஒருபோதும் பகிர வேண்டாம்.",
    doNotSend: "பணம் அனுப்ப வேண்டாம்.",
    doNotShareOtp: "OTP-ஐ பகிர வேண்டாம்.",
    sorry: "மன்னிக்கவும், புரியவில்லை. மீண்டும் முயற்சிக்கவும்.",
    sayAgain: "மன்னிக்கவும், புரியவில்லை. மீண்டும் சொல்லுங்கள் அல்லது கீழே தட்டச்சு செய்யுங்கள்.",
    noSpeech: "இந்த உலாவியில் பேச்சு அறிதல் கிடைக்கவில்லை. கீழே தட்டச்சு செய்யுங்கள் அல்லது மாதிரியைத் தேர்ந்தெடுக்கவும்.",
    micBlocked: "ஒலிவாங்கி அனுமதி தடுக்கப்பட்டுள்ளது. கீழே தட்டச்சு செய்யுங்கள், மாதிரியைத் தேர்ந்தெடுக்கவும் அல்லது வழிகாட்டும் செயல்விளக்கத்தை இயக்கவும்.",
    takeTime: "அவசரப்பட வேண்டாம்; மெதுவாகப் பேசுங்கள்.",
    demoIntro: "வழிகாட்டும் செயல்விளக்கம்: ஒலிவாங்கி தேவையில்லை; மூன்று சூழல்கள் காட்டப்படும்.",
    demoDone:
      "செயல்விளக்கம் முடிந்தது: டிஜிட்டல் கைது மோசடி, KYC மற்றும் OTP மோசடி, எச்சரிக்கையாகக் குறிக்கப்படாத சாதாரண அழைப்பு.",
    languageChanged: "மொழி மாற்றப்பட்டது. தொடர ஒலிவாங்கியைத் தட்டவும்.",
    aboutButton: "அறிமுகம் / மேலும் அறிய",
    aboutTitle: "எச்சரிக்கை பற்றி",
    aboutContent: [
      "சந்தேகமான அழைப்புகள் மற்றும் செய்திகளை மதிப்பிட எச்சரிக்கை உதவுகிறது. நடந்ததைப் பேசுங்கள், தட்டச்சு செய்யுங்கள் அல்லது மாதிரி சூழலைத் தேர்ந்தெடுக்கவும்.",
      "ஆள்மாறாட்டம், மிரட்டல், அவசரப் பணக் கோரிக்கை, OTP அல்லது PIN கேட்பது, சந்தேகமான இணைப்புகள், செயலிகளை நிறுவச் சொல்வது போன்ற பொதுவான எச்சரிக்கை அறிகுறிகளை உங்கள் விளக்கத்தில் இது தேடுகிறது. ஆபத்து நிலையை வழங்கி, கண்டறிந்த அறிகுறிகளை விளக்குகிறது. இது ஆரம்பகட்டச் சரிபார்ப்பு மட்டுமே; உத்தரவாதமோ சட்டப்பூர்வத் தீர்ப்போ அல்ல.",
      "முடிவைப் படித்து பாதுகாப்புப் பரிந்துரைகளைப் பின்பற்றுங்கள். OTP, PIN, கடவுச்சொல் அல்லது அட்டை விவரங்களை யாரிடமும் பகிர வேண்டாம். அழைப்பாளர் அழுத்தம் கொடுப்பதால் பணம் அனுப்பவோ செயலியை நிறுவவோ வேண்டாம். நிறுவனத்தை அதன் அதிகாரப்பூர்வ எண்ணில் நீங்களே தொடர்புகொள்ளுங்கள்.",
      "பணம் இழந்திருந்தாலோ சைபர் மோசடி எனச் சந்தேகித்தாலோ உடனடியாக இந்திய சைபர் குற்ற உதவி எண்ணான 1930-ஐ அழைக்கவும் அல்லது cybercrime.gov.in இல் புகாரளிக்கவும். உங்கள் விளக்கம் இந்த உலாவியிலேயே செயலாக்கப்படுகிறது; இந்த இணையதளம் அதைச் சேமிக்கவோ அனுப்பவோாது.",
    ],
    stopSpeaking: "பேச்சை நிறுத்து",
    notSpeaking: "பேச்சு இல்லை",
    speaking: "பேசுகிறது…",
    speechFinished: "பேச்சு முடிந்தது",
    speechStopped: "பேச்சு நிறுத்தப்பட்டது",
    speechError: "குரல் ஒலிக்க முடியவில்லை.",
    preparingSpeech: "குரல் தயாராகிறது…",
    tamilVoiceUnavailable: "இந்த சாதனத்தில் பயன்படுத்தக்கூடிய தமிழ் குரல் (ta-IN) இல்லை.",
    tamilVoiceAssignFailed:
      "தமிழ் குரல் பட்டியலில் இருந்தது; ஆனால் உலாவி அதை ஏற்கவில்லை. தமிழ் பேச்சு ஒலிக்கப்படவில்லை.",
    voiceLoadFailed: "உலாவியால் பேச்சுக் குரல்களை ஏற்ற முடியவில்லை.",
    diagnosticReady: "தமிழ் குரல் சோதனை வெற்றிகரமாக முடிந்தது.",
  },
};
function tr(key) {
  return UI[lang][key];
}
function setNote(key) {
  activeNote = key;
  const h = $("#hint");
  h.textContent = key ? tr(key) : "";
  h.classList.toggle("hide", !key);
}
function setSpeechStatus(key) {
  speechStatusKey = key;
  $("#speechStatus").textContent = tr(key);
}
function renderAbout() {
  $("#aboutContent").innerHTML = UI[lang].aboutContent
    .map((paragraph) => `<p>${paragraph}</p>`)
    .join("");
}
function voiceMatches(voices, locale) {
  const prefix = locale.split("-")[0].toLowerCase();
  return voices.some(
    (voice) =>
      voice.lang &&
      voice.lang.toLowerCase().replace(/_/g, "-").split("-")[0] === prefix,
  );
}
function waitForVoices(locale, timeout = 5000) {
  if (!speechSynth) throw new Error("Speech synthesis is unavailable.");
  const voices = speechSynth.getVoices();
  if (voiceMatches(voices, locale)) return Promise.resolve(voices);
  return new Promise((resolve, reject) => {
    let done = false;
    const finish = (callback, value) => {
      if (done) return;
      done = true;
      clearTimeout(timer);
      voiceWaiters.delete(waiter);
      callback(value);
    };
    const waiter = {
      check() {
        try {
          const current = speechSynth.getVoices();
          if (voiceMatches(current, locale)) finish(resolve, current);
        } catch (error) {
          finish(reject, error);
        }
      },
    };
    const timer = setTimeout(() => {
      try {
        finish(resolve, speechSynth.getVoices());
      } catch (error) {
        finish(reject, error);
      }
    }, timeout);
    voiceWaiters.add(waiter);
    waiter.check();
  });
}
function selectVoice(voices, locale) {
  const normalized = (voice) =>
    voice.lang ? voice.lang.toLowerCase().replace(/_/g, "-") : "";
  const candidates = voices
    .filter((voice) => normalized(voice).split("-")[0] === locale.split("-")[0])
    .sort((a, b) => {
      const aExact = normalized(a) === locale;
      const bExact = normalized(b) === locale;
      return Number(bExact) - Number(aExact);
    });
  return candidates[0] || null;
}
function finishSpeech(request, statusKey, result) {
  if (
    !request ||
    request.settled ||
    request.token !== speechToken ||
    speechRequest !== request
  )
    return;
  request.settled = true;
  speechRequest = null;
  speechActive = false;
  speechPurpose = "";
  setSpeechStatus(statusKey);
  if (result.errorKey) setNote(result.errorKey);
  request.resolve(result);
}
function applyLanguage() {
  document.documentElement.lang = lang;
  document.title = `Eccharikkai · ${tr("titleSuffix")}`;
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = tr(el.dataset.i18n);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach((el) => {
    el.placeholder = tr(el.dataset.i18nPlaceholder);
  });
  document.querySelectorAll("[data-i18n-aria]").forEach((el) => {
    el.setAttribute("aria-label", tr(el.dataset.i18nAria));
  });
  $("#langName").textContent = lang === "en" ? "EN" : "தமிழ்";
  $("#lang").setAttribute("aria-label", tr("language"));
  setSpeechStatus(speechStatusKey);
  renderAbout();
  $("#chips").innerHTML = S.map(
    (s, i) => `<button data-i="${i}">${s.label[lang]}</button>`,
  ).join("");
  $("#lbl").textContent = live ? tr("listening") : tr("tapSpeak");
  if (rec) rec.lang = lang === "ta" ? "ta-IN" : "en-IN";
  if (activeNote) setNote(activeNote);
  if (run && activeDemoIndex >= 0) {
    text = S[activeDemoIndex].text[lang];
    $("#heard").textContent = text;
    ex = new Set();
    asked = false;
    lastResult = analyze(text);
    lastSoft = false;
  }
  if (lastResult && $("#out").innerHTML) res(lastResult, lastSoft, false);
}
$("#chips").onclick = (e) => {
  const i = e.target.dataset.i;
  if (i !== undefined) begin(S[i].text[lang], 1);
};
$("#lang").onclick = () => {
  cancelSpeech(speechActive ? "speechStopped" : "notSpeaking");
  if (live) rec.stop();
  lang = lang === "en" ? "ta" : "en";
  applyLanguage();
  if (live) setNote("languageChanged");
};
$("#big").onclick = () => document.documentElement.classList.toggle("big");
function say(t, purpose = "speech") {
  return speakText(t, lang, purpose);
}
async function speakText(t, selectedLanguage, purpose = "speech", diagnostic = false) {
  if (speechRequest) cancelSpeech("notSpeaking");
  if (diagnostic) setNote("");
  const token = ++speechToken;
  const locale = selectedLanguage === "ta" ? "ta-IN" : "en-IN";
  const request = {
    token,
    purpose,
    resolve: null,
    settled: false,
    started: false,
  };
  const resultPromise = new Promise((resolve) => {
    request.resolve = resolve;
  });
  speechRequest = request;
  speechActive = true;
  speechPurpose = purpose;
  setSpeechStatus("preparingSpeech");
  try {
    const voices = await waitForVoices(locale);
    if (token !== speechToken) return resultPromise;
    const u = new SpeechSynthesisUtterance(t);
    u.lang = locale;
    const voice = selectVoice(voices, locale);
    if (selectedLanguage === "ta" && !voice) {
      finishSpeech(request, "tamilVoiceUnavailable", {
        ok: false,
        started: false,
        voiceAvailable: false,
        locale,
        text: t,
        errorKey: "tamilVoiceUnavailable",
      });
      return resultPromise;
    }
    if (voice) {
      try {
        u.voice = voice;
      } catch (error) {
        if (selectedLanguage === "ta") {
          finishSpeech(request, "tamilVoiceAssignFailed", {
            ok: false,
            started: false,
            voiceAvailable: true,
            locale,
            text: t,
            errorKey: "tamilVoiceAssignFailed",
          });
          return resultPromise;
        }
      }
    }
    if (selectedLanguage === "ta" && !/[\u0B80-\u0BFF]/.test(t)) {
      finishSpeech(request, "speechError", { ok: false, errorKey: "speechError" });
      return resultPromise;
    }
    u.rate = selectedLanguage === "ta" ? 0.82 : 0.9;
    u.pitch = 1;
    u.onstart = () => {
      if (token === speechToken) {
        request.started = true;
        setSpeechStatus("speaking");
      }
    };
    u.onend = () => {
      finishSpeech(request, diagnostic ? "diagnosticReady" : "speechFinished", {
        ok: true,
        started: request.started,
        voiceAvailable: Boolean(voice),
        text: t,
        voice: voice ? voice.name : null,
        locale,
      });
    };
    u.onerror = (event) => {
      finishSpeech(request, "speechError", {
        ok: false,
        started: request.started,
        voiceAvailable: Boolean(voice),
        locale,
        text: t,
        error: event.error,
        errorKey: "speechError",
      });
    };
    speechSynth.speak(u);
  } catch (error) {
    const errorKey = "voiceLoadFailed";
    finishSpeech(request, errorKey, { ok: false, errorKey });
  }
  return resultPromise;
}
function cancelSpeech(statusKey) {
  const request = speechRequest;
  speechToken++;
  speechRequest = null;
  speechActive = false;
  speechPurpose = "";
  try {
    speechSynth.cancel();
    setSpeechStatus(statusKey);
  } catch (e) {
    setSpeechStatus("speechError");
  }
  if (request && !request.settled) {
    request.settled = true;
    request.resolve({ ok: false, cancelled: true });
  }
}
window.testTamilSpeech = () =>
  speakText(
    "வணக்கம்! இது எச்சரிக்கை இணையதளத்தின் தமிழ் குரல் சோதனை.",
    "ta",
    "diagnostic",
    true,
  );
$("#stopSpeak").onclick = () => cancelSpeech("speechStopped");
$("#about").onclick = () => {
  const panel = $("#aboutPanel");
  const opening = panel.classList.contains("hide");
  panel.classList.toggle("hide", !opening);
  $("#about").setAttribute("aria-expanded", String(opening));
  if (opening) {
    renderAbout();
    say(UI[lang].aboutContent.join(" "), "about");
  } else if (speechPurpose === "about") {
    cancelSpeech("speechStopped");
  }
};
function analyze(t) {
  t = t.toLowerCase();
  const hit = F.filter((f) => f.k.some((x) => t.includes(x)) || ex.has(f.id));
  let sc = hit.reduce((a, f) => a + f.w, 0);
  const id = new Set(hit.map((f) => f.id));
  if (id.has("otp") && id.size > 1) sc += 3;
  if ((id.has("police") || id.has("digital")) && id.has("money")) sc += 3;
  const paid = PAID.some((x) => t.includes(x));
  if (paid) sc += 3;
  return { hit, sc, paid, lv: sc >= 7 ? "scam" : sc >= 4 ? "careful" : "low" };
}
function begin(t, direct, conf) {
  clearTimeout(tm);
  text = t;
  ex = new Set();
  asked = false;
  fails = 0;
  lastResult = null;
  setNote("");
  $("#out").innerHTML = "";
  $("#bar").classList.add("hide");
  $("#askc").classList.add("hide");
  $("#heardc").classList.remove("hide");
  $("#heard").textContent = t;
  const low = conf !== undefined && conf < 0.6 && !direct;
  $("#cf").classList.toggle("hide", !low);
  if (low) {
    say(tr("isCorrect"));
    return;
  }
  go();
}
$("#yes").onclick = () => {
  $("#cf").classList.add("hide");
  go();
};
$("#edit").onclick = () => {
  $("#tp").open = true;
  $("#typed").value = text;
  $("#typed").focus();
};
$("#send").onclick = () => {
  const v = $("#typed").value.trim();
  if (v) {
    begin(v, 1);
    $("#typed").value = "";
  }
};
function go() {
  const a = analyze(text);
  if (!run && !asked && a.sc > 0 && a.sc < 7) {
    $("#askc").classList.remove("hide");
    say(tr("askPrompt"));
    res(a, true);
    return;
  }
  $("#askc").classList.add("hide");
  res(a);
}
$("#askb").onclick = (e) => {
  const x = e.target.dataset.x;
  if (!x) return;
  asked = true;
  if (x != "none") ex.add(x);
  go();
};
function esc(s) {
  return s.replace(
    /[&<>]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" })[c],
  );
}
function res(a, soft, speak = true) {
  lastResult = a;
  lastSoft = soft;
  const verdict = V[a.lv][lang],
    top = [...a.hit].sort((x, y) => y.w - x.w).slice(0, 2);
  const asks =
    [
      a.hit.some((f) => f.id == "money") && tr("askMoney"),
      a.hit.some((f) => f.id == "otp") && tr("askOtp"),
      a.hit.some((f) => f.id == "remote") && tr("askInstall"),
    ]
      .filter(Boolean)
      .join(", ") || tr("nothingClear");
  const rep = `${tr("reportHeading")} (${tr("preparedOn")} ${new Date().toLocaleString(lang === "ta" ? "ta-IN" : "en-IN")})\n${tr("whatHappened")} ${text}\n${tr("callerTactics")} ${a.hit.map((f) => f.lab[lang]).join("; ") || tr("noneNoticed")}\n${tr("theyAsked")} ${asks}\n${tr("moneySent")} ${a.paid ? tr("reportedYes") : tr("notStated")}\n${tr("next")}`;
  const html = `${a.paid ? `<div class="ban paid"><b>${tr("paidNow")}</b><span>${tr("paidDesc")}</span></div>` : ""}
 <div class="ban ${a.lv}"><i class="ic"><span>${a.lv == "low" ? "✓" : "!"}</span></i><div><b>${verdict[0]}</b><small>${verdict[1]}${a.lv == "low" ? ` ${tr("neverShare")}` : ""}</small></div></div>
 <div class="card"><h2>${tr("why")}</h2><div class="meter"><i style="width:${Math.min(100, a.sc * 10)}%"></i></div><div class="fl">${a.hit.map((f) => `<span>${f.lab[lang]}</span>`).join("") || `<span>${tr("noWarnings")}</span>`}</div>
 ${top.length ? `<ul>${top.map((f) => `<li>${f.desc[lang]}</li>`).join("")}</ul>` : ""}</div>
 <div class="card"><h2>${tr("doNow")}</h2><ol><li>${tr("dontSend")}</li><li>${tr("dontShare")}</li><li>${tr("hangUp")}</li></ol>
 <a class="btn call" href="tel:1930">${tr("callNow")}</a></div>
 <div class="card"><h2>${tr("reportTitle")}</h2><textarea id="rep" readonly>${esc(rep)}</textarea><div class="row"><button class="pri" id="cp">${tr("copySummary")}</button><button id="again">${tr("checkAnother")}</button></div></div>`;
  $("#out").innerHTML = html;
  $("#bar").classList.remove("hide");
  $("#cp").onclick = async () => {
    try {
      await navigator.clipboard.writeText($("#rep").value);
    } catch (e) {
      $("#rep").select();
      document.execCommand("copy");
    }
    $("#cp").textContent = tr("copied");
  };
  $("#again").onclick = () => {
    $("#out").innerHTML = "";
    $("#bar").classList.add("hide");
    $("#heardc").classList.add("hide");
    $("#askc").classList.add("hide");
    lastResult = null;
    scrollTo({ top: 0 });
  };
  if (!soft && speak)
    say(
      (a.paid ? `${tr("paidNow")} ` : "") +
        verdict[0] +
        " " +
        (top[0] ? top[0].desc[lang] : "") +
        ` ${tr("doNotSend")} ${tr("doNotShareOtp")} ${tr("hangUp")}`,
    );
  $("#out").scrollIntoView({ behavior: "smooth", block: "start" });
}
function fail() {
  fails++;
  say(tr("sorry"));
  setNote("sayAgain");
  if (fails >= 2) $("#tp").open = true;
}
$("#orb").onclick = () => {
  if (!SR) {
    setNote("noSpeech");
    $("#tp").open = true;
    return;
  }
  if (live) {
    rec.stop();
    return;
  }
  cancelSpeech(speechActive ? "speechStopped" : "notSpeaking");
  rec = new SR();
  rec.lang = lang === "ta" ? "ta-IN" : "en-IN";
  rec.maxAlternatives = 1;
  let got = false;
  rec.onstart = () => {
    live = true;
    $("#orb").classList.add("on");
    $("#lbl").textContent = tr("listening");
    tm = setTimeout(() => {
      if (!got) say(tr("takeTime"));
    }, 15000);
  };
  rec.onend = () => {
    live = false;
    $("#orb").classList.remove("on");
    $("#lbl").textContent = tr("tapSpeak");
    clearTimeout(tm);
  };
  rec.onresult = (e) => {
    got = true;
    const r = e.results[0][0];
    begin(r.transcript, 0, r.confidence);
  };
  rec.onerror = (e) => {
    if (e.error == "not-allowed" || e.error == "service-not-allowed") {
      setNote("micBlocked");
      $("#tp").open = true;
    } else fail();
  };
  try {
    rec.start();
  } catch (x) {}
};
async function demo() {
  if (run) return;
  run = true;
  $("#demo").disabled = true;
  setNote("demoIntro");
  for (let i = 0; i < S.length; i++) {
    activeDemoIndex = i;
    begin(S[i].text[lang], 1);
    await w(11000);
  }
  activeDemoIndex = -1;
  setNote("demoDone");
  $("#demo").disabled = false;
  run = false;
}
$("#demo").onclick = demo;
applyLanguage();
