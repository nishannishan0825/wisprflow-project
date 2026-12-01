// Red-flag rules, sample situations and spoken verdict lines
const F = [
  {
    id: "police",
    w: 3,
    k: [
      "போலீஸ்",
      "காவல்",
      "சிபிஐ",
      "cbi",
      "police",
      "customs",
      "கஸ்டம்ஸ்",
      "court",
      "நீதிமன்ற",
      "narcotics",
      "நார்கோடிக்ஸ்",
      "cyber crime",
      "சைபர் கிரைம்",
    ],
    lab: {
      en: "Claims to be police, CBI or customs",
      ta: "காவல்துறை, CBI அல்லது சுங்கத்துறை எனக் கூறுவது",
    },
    desc: {
      en: "Real police, CBI or customs never ask for money over a call.",
      ta: "உண்மையான காவல்துறை, CBI அல்லது சுங்கத்துறை தொலைபேசியில் பணம் கேட்காது.",
    },
  },
  {
    id: "digital",
    w: 3,
    k: [
      "வீடியோ கால்",
      "video call",
      "digital arrest",
      "டிஜிட்டல் அரெஸ்ட்",
      "அரெஸ்ட்",
      "arrest",
      "கைது",
      "வாரண்ட்",
      "warrant",
      "skype",
    ],
    lab: {
      en: "Arrest or video-call threat",
      ta: "கைது அல்லது வீடியோ அழைப்பு மிரட்டல்",
    },
    desc: {
      en: "Threatening ‘arrest’ on a video call is a digital arrest scam.",
      ta: "வீடியோ அழைப்பில் ‘கைது’ செய்வதாக மிரட்டுவது டிஜிட்டல் கைது மோசடி.",
    },
  },
  {
    id: "money",
    w: 2,
    k: [
      "பணம்",
      "அனுப்ப",
      "ட்ரான்ஸ்பர்",
      "transfer",
      "upi",
      "யுபிஐ",
      "gpay",
      "phonepe",
      "deposit",
      "ரூபாய்",
      "money",
    ],
    lab: { en: "Asks for money", ta: "பணம் கேட்பது" },
    desc: {
      en: "Being rushed to send money is a scam sign.",
      ta: "அவசரமாகப் பணம் அனுப்பச் சொல்வது மோசடியின் அறிகுறி.",
    },
  },
  {
    id: "otp",
    w: 3,
    k: [
      "otp",
      "ஓடிபி",
      "cvv",
      "பின் நம்பர்",
      "pin number",
      "password",
      "பாஸ்வேர்ட்",
      "கார்டு நம்பர்",
      "card number",
    ],
    lab: {
      en: "Asks for OTP, PIN or card details",
      ta: "OTP, PIN அல்லது அட்டை விவரங்களைக் கேட்பது",
    },
    desc: {
      en: "Never share an OTP or PIN. Even your bank never asks.",
      ta: "OTP அல்லது PIN-ஐ யாரிடமும் பகிர வேண்டாம். உங்கள் வங்கியும் அதைக் கேட்காது.",
    },
  },
  {
    id: "remote",
    w: 3,
    k: [
      "anydesk",
      "teamviewer",
      "ஆப் இன்ஸ்டால்",
      "install",
      "apk",
      "டவுன்லோட்",
      "download",
      "screen share",
      "quicksupport",
    ],
    lab: {
      en: "Asks to install an app",
      ta: "செயலி நிறுவச் சொல்வது",
    },
    desc: {
      en: "Installing the app they send gives them control of your phone.",
      ta: "அவர்கள் அனுப்பும் செயலியை நிறுவினால் உங்கள் கைப்பேசியைக் கட்டுப்படுத்த அவர்களுக்கு வாய்ப்பு கிடைக்கும்.",
    },
  },
  {
    id: "kyc",
    w: 2,
    k: [
      "kyc",
      "கேஒய்சி",
      "லிங்க்",
      "link",
      "ஆதார்",
      "aadhaar",
      "aadhar",
      "pan card",
      "பான்",
      "அப்டேட்",
      "update",
    ],
    lab: {
      en: "KYC, Aadhaar or link request",
      ta: "KYC, ஆதார் அல்லது இணைப்பு கோரிக்கை",
    },
    desc: {
      en: "KYC or Aadhaar updates through a link are fake.",
      ta: "இணைப்பு மூலம் KYC அல்லது ஆதார் விவரங்களைப் புதுப்பிக்கச் சொல்வது போலியானதாக இருக்கலாம்.",
    },
  },
  {
    id: "urgent",
    w: 2,
    k: [
      "உடனே",
      "இப்பவே",
      "இன்னைக்கே",
      "urgent",
      "immediately",
      "block",
      "பிளாக்",
      "disconnect",
      "கட் ஆகும்",
      "last chance",
      "இல்லனா",
    ],
    lab: {
      en: "Pressure to act at once",
      ta: "உடனடியாகச் செயல்பட அழுத்தம் கொடுப்பது",
    },
    desc: {
      en: "Pushing you to act at once is a scammer’s trick.",
      ta: "உடனே செயல்பட வேண்டும் என்று அழுத்தம் கொடுப்பது மோசடியாளர்களின் தந்திரம்.",
    },
  },
  {
    id: "bait",
    w: 2,
    k: [
      "lottery",
      "லாட்டரி",
      "பரிசு",
      "prize",
      "gift",
      "task",
      "டாஸ்க்",
      "investment",
      "முதலீடு",
      "crypto",
      "telegram",
      "டெலிகிராம்",
      "work from home",
    ],
    lab: {
      en: "Prize, job or investment bait",
      ta: "பரிசு, வேலை அல்லது முதலீட்டு ஆசை காட்டுவது",
    },
    desc: {
      en: "Prizes, easy jobs and investment promises are common bait.",
      ta: "பரிசு, எளிதான வேலை, முதலீட்டு லாபம் ஆகியவை பொதுவான மோசடி வலைகள்.",
    },
  },
  {
    id: "secret",
    w: 3,
    k: [
      "யாருக்கும் சொல்லாத",
      "யார்கிட்டயும் சொல்லாத",
      "don't tell",
      "do not tell",
      "ரகசியம்",
      "secret",
    ],
    lab: {
      en: "Told to keep it secret",
      ta: "ரகசியமாக வைத்திருக்கச் சொல்வது",
    },
    desc: {
      en: "‘Don’t tell anyone’ is a scam sign.",
      ta: "‘யாரிடமும் சொல்லாதீர்கள்’ என்பது மோசடியின் அறிகுறி.",
    },
  },
  {
    id: "kin",
    w: 2,
    k: ["விபத்து", "accident", "ஜாமீன்", "bail", "அவசரம்", "relative", "family member"],
    lab: {
      en: "Relative ‘in trouble’ story",
      ta: "உறவினர் ஆபத்தில் இருப்பதாகக் கூறுவது",
    },
    desc: {
      en: "If a relative is ‘in trouble’, call them directly first.",
      ta: "உறவினர் ஆபத்தில் இருப்பதாகக் கூறினால், முதலில் அவர்களையே நேரடியாக அழைக்கவும்.",
    },
  },
  {
    id: "parcel",
    w: 2,
    k: ["parcel", "பார்சல்", "courier", "கூரியர்", "fedex", "dhl"],
    lab: {
      en: "Parcel or courier story",
      ta: "பார்சல் அல்லது கூரியர் பற்றிய கதை",
    },
    desc: {
      en: "Parcel-problem calls and links are often scams.",
      ta: "பார்சல் பிரச்சினை என்று வரும் அழைப்புகளும் இணைப்புகளும் பெரும்பாலும் மோசடியாக இருக்கலாம்.",
    },
  },
  {
    id: "loan",
    w: 2,
    k: ["loan", "லோன்", "கடன் ஆப்", "loan app", "morph"],
    lab: {
      en: "Loan-app threat",
      ta: "கடன் செயலி மிரட்டல்",
    },
    desc: {
      en: "Do not pay loan-app threats. Report them.",
      ta: "கடன் செயலி மிரட்டல்களுக்குப் பணம் செலுத்த வேண்டாம். புகாரளிக்கவும்.",
    },
  },
];
const PAID = [
  "அனுப்பிட்டேன்",
  "அனுப்பிவிட்டேன்",
  "அனுப்பினேன்",
  "போயிடுச்சு",
  "போச்சு",
  "டெபிட்",
  "debited",
  "already sent",
  "i sent",
  "paid",
];
const V = {
  scam: {
    en: ["Likely scam.", "The details match common scam warning signs."],
    ta: ["மோசடியாக இருக்கலாம்.", "கூறப்பட்ட விவரங்கள் பொதுவான மோசடி அறிகுறிகளுடன் பொருந்துகின்றன."],
  },
  careful: {
    en: ["Be careful.", "Some details need to be checked independently."],
    ta: ["கவனமாக இருங்கள்.", "சில விவரங்களைத் தனியாகச் சரிபார்க்க வேண்டும்."],
  },
  low: {
    en: ["No clear warning signs.", "No obvious signs of a scam were found."],
    ta: ["தெளிவான எச்சரிக்கை அறிகுறிகள் இல்லை.", "வெளிப்படையான மோசடி அறிகுறிகள் எதுவும் கண்டறியப்படவில்லை."],
  },
};
const S = [
  {
    label: { en: "Police and video-call threat", ta: "காவல்துறை மற்றும் வீடியோ அழைப்பு மிரட்டல்" },
    text: {
      en: "Someone claiming to be police says my Aadhaar was misused, tells me to stay on a video call, and demands that I send money immediately.",
      ta: "காவல்துறை என்று கூறிய ஒருவர், என் ஆதார் தவறாகப் பயன்படுத்தப்பட்டதாகச் சொல்லி, வீடியோ அழைப்பில் இருக்குமாறும் உடனே பணம் அனுப்புமாறும் மிரட்டுகிறார்.",
    },
  },
  {
    label: { en: "Bank KYC and OTP", ta: "வங்கி KYC மற்றும் OTP" },
    text: {
      en: "We are calling from your bank. Update your KYC and tell us the OTP sent to your phone.",
      ta: "உங்கள் வங்கியிலிருந்து பேசுகிறோம். KYC விவரங்களைப் புதுப்பித்து, உங்கள் கைப்பேசிக்கு வந்த OTP-ஐச் சொல்லுங்கள்.",
    },
  },
  {
    label: { en: "Ordinary call", ta: "சாதாரண அழைப்பு" },
    text: {
      en: "My friend is coming over tomorrow evening to visit.",
      ta: "என் நண்பர் நாளை மாலை என்னைப் பார்க்க வருகிறார்.",
    },
  },
];
