import { CalmSoundId, CategoryId, LanguageCode, SceneId } from '../types/app';

export interface LanguageMeta {
  code: LanguageCode;
  nativeLabel: string;
  englishLabel: string;
  speechLocale: string;
  primary: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeLabel: 'English', englishLabel: 'English', speechLocale: 'en-US', primary: true },
  { code: 'hi', nativeLabel: 'हिन्दी', englishLabel: 'Hindi', speechLocale: 'hi-IN', primary: true },
  { code: 'kn', nativeLabel: 'ಕನ್ನಡ', englishLabel: 'Kannada', speechLocale: 'kn-IN', primary: true },
  { code: 'ta', nativeLabel: 'தமிழ்', englishLabel: 'Tamil', speechLocale: 'ta-IN', primary: true },
  { code: 'te', nativeLabel: 'తెలుగు', englishLabel: 'Telugu', speechLocale: 'te-IN', primary: true },
  { code: 'mr', nativeLabel: 'मराठी', englishLabel: 'Marathi', speechLocale: 'mr-IN', primary: false },
  { code: 'es', nativeLabel: 'Español', englishLabel: 'Spanish', speechLocale: 'es-ES', primary: false },
];

export interface TranslationPack {
  appName: string;
  workingTag: string;
  nav: {
    studio: string;
    arena: string;
    calm: string;
    blueprint: string;
    privacy: string;
  };
  splash: {
    kicker: string;
    headline: string;
    subtext: string;
    ageConfirm: string;
    startBtn: string;
    privateBadge: string;
  };
  screen1: {
    headline: string;
    subtext: string;
    moreLanguages: string;
    fewerLanguages: string;
    suggestedSceneLabel: string;
    continueBtn: string;
    categories: Record<CategoryId, { title: string; desc: string }>;
  };
  screen2: {
    headline: string;
    subtext: string;
    galleryBtn: string;
    contactBtn: string;
    cameraBtn: string;
    originalLabel: string;
    caricatureLabel: string;
    aiConvertBtn: string;
    fallbackBtn: string;
    converting: string;
    nicknameLabel: string;
    nicknamePlaceholder: string;
    expressionLabel: string;
    exaggerationLabel: string;
    accessoriesLabel: string;
    savePrivatelyBtn: string;
    savedNotice: string;
    privacyNote: string;
    nextVoiceBtn: string;
    expressions: { angry: string; goofy: string; shocked: string; sheepish: string };
    accessories: {
      glasses: string;
      mustache: string;
      tie: string;
      party_hat: string;
      crown: string;
    };
  };
  screen3: {
    headline: string;
    subtext: string;
    consentTitle: string;
    consentBody: string;
    consentCheck: string;
    recordStart: string;
    recordStop: string;
    previewBtn: string;
    saveClipBtn: string;
    deleteClipBtn: string;
    presetTitle: string;
    customLineLabel: string;
    customLinePlaceholder: string;
    voiceFilterLabel: string;
    filters: { normal: string; chipmunk: string; booming: string; squeaky: string };
    enterArenaBtn: string;
    presetLines: string[];
  };
  scenes: Record<SceneId, { name: string; desc: string }>;
  arena: {
    sceneNotice: string;
    changeScene: string;
    mode2d: string;
    mode3d: string;
    stressMeter: string;
    actions: {
      slap: string;
      punch: string;
      squish: string;
      spin: string;
      sticker: string;
    };
    tapHint: string;
    captionsOn: string;
    hapticsOn: string;
    windDownBtn: string;
    resetMeterBtn: string;
    burstWords: string[];
    oneLiners: string[];
    phase2Title: string;
    phase2Desc: string;
    tvGestureTitle: string;
    tvGestureDesc: string;
  };
  calm: {
    headline: string;
    subtext: string;
    playBtn: string;
    pauseBtn: string;
    volumeLabel: string;
    durationLabel: string;
    skipBtn: string;
    replayBtn: string;
    savePrivateBtn: string;
    breathingCue: string;
    sounds: Record<CalmSoundId, { name: string; desc: string }>;
  };
  privacy: {
    title: string;
    summary: string;
    deleteAllBtn: string;
    deleteConfirm: string;
    deletedToast: string;
    savedListTitle: string;
    noSaved: string;
    loadCharacter: string;
  };
  wellbeing: {
    title: string;
    body: string;
    helplinesTitle: string;
    closeBtn: string;
  };
}

const en: TranslationPack = {
  appName: 'Punch the Boss',
  workingTag: 'Working title · name to be finalised',
  nav: {
    studio: 'Studio',
    arena: '3D Game Arena',
    calm: 'Calm Break',
    blueprint: 'Spec & Roadmap',
    privacy: 'Privacy & Data',
  },
  splash: {
    kicker: 'Playful · Cartoon · 100% Private',
    headline: 'Turn annoying moments into silly comic relief.',
    subtext:
      'Build a goofy cartoon caricature, add a funny voice line, tap through comic slapstick animations, and reset your mood with a gentle calming sound.',
    ageConfirm: 'I confirm I am 13+ (or have parental consent) and understand this is a playful, private, non-violent cartoon experience.',
    startBtn: 'Start Venting Playfully',
    privateBadge: 'Everything stays private on your device. Photos are never stored or shared.',
  },
  screen1: {
    headline: 'Who do you want to vent about?',
    subtext: 'Start by choosing a category. The experience is playful, personal and private.',
    moreLanguages: 'More languages',
    fewerLanguages: 'Fewer languages',
    suggestedSceneLabel: 'Auto-suggested scene',
    continueBtn: 'Create Caricature',
    categories: {
      friends: { title: 'FRIENDS', desc: 'A friend or someone in your circle' },
      family: { title: 'FAMILY', desc: 'A family member at home' },
      colleagues: { title: 'COLLEAGUES', desc: 'A work-related frustration' },
      relatives: { title: 'RELATIVES', desc: 'Extended family or relatives' },
    },
  },
  screen2: {
    headline: 'Turn a photo into a caricature.',
    subtext: 'Pick any source below, or jump right in with a pre-made cartoon avatar.',
    galleryBtn: 'Choose from Gallery',
    contactBtn: 'Choose a Contact Photo',
    cameraBtn: 'Take a New Photo',
    originalLabel: 'Selected Photo',
    caricatureLabel: 'Custom Caricature',
    aiConvertBtn: 'Cartoonize Photo',
    fallbackBtn: 'Use Cartoon Avatar',
    converting: 'Drawing goofy features...',
    nicknameLabel: 'Nickname',
    nicknamePlaceholder: 'e.g., Captain Meetings',
    expressionLabel: 'Expression',
    exaggerationLabel: 'Cartoon Exaggeration',
    accessoriesLabel: 'Comic Accessories',
    savePrivatelyBtn: 'Save Privately',
    savedNotice: 'Saved privately on this device only.',
    privacyNote: 'Selected images stay private and are used only as the user chooses.',
    nextVoiceBtn: 'Next: Add Voice',
    expressions: {
      angry: 'Grumpy',
      goofy: 'Goofy',
      shocked: 'Shocked',
      sheepish: 'Sheepish',
    },
    accessories: {
      glasses: 'Big Glasses',
      mustache: 'Mega Stache',
      tie: 'Boss Tie',
      party_hat: 'Party Hat',
      crown: 'Paper Crown',
    },
  },
  screen3: {
    headline: 'Give your character a voice.',
    subtext: 'Record an authorised clip or pick a silly cartoon voice line.',
    consentTitle: 'Voice Permission & Ethics Check',
    consentBody:
      'Only record voices you have clear permission to use. No secret recording, no voice cloning, and no impersonation of real people.',
    consentCheck: 'I have permission for any clip I record or upload.',
    recordStart: 'Record Clip',
    recordStop: 'Stop Recording',
    previewBtn: 'Preview',
    saveClipBtn: 'Save Clip',
    deleteClipBtn: 'Delete',
    presetTitle: 'Or pick a funny cartoon line',
    customLineLabel: 'Write a custom playful line',
    customLinePlaceholder: 'e.g., Fine! No more Friday 5pm meetings!',
    voiceFilterLabel: 'Cartoon Voice Filter',
    filters: {
      normal: 'Natural',
      chipmunk: 'Chipmunk',
      booming: 'Booming',
      squeaky: 'Squeaky Toy',
    },
    enterArenaBtn: 'Enter 2D Comic Arena',
    presetLines: [
      'Sorry! I won’t do that again!',
      'Okay, okay… I get the message!',
      'Wait—was my reply-all really that bad?',
      'Point taken! Putting the coffee mug down now!',
    ],
  },
  scenes: {
    home: { name: 'Home Scene', desc: 'Warm living room, sofa, framed photos & cozy details' },
    workplace: { name: 'Workplace Scene', desc: 'Desk, laptop, caffeine mug & swivel chair' },
    social: { name: 'Social Scene', desc: 'Sunny cafe patio, park bench & trees' },
  },
  arena: {
    sceneNotice: 'The user chooses the relationship; the game suggests a matching scene. The setting can be changed anytime.',
    changeScene: 'Change Scene',
    mode2d: '2D Mode (MVP)',
    mode3d: '3D & TV Gesture (Phase 2)',
    stressMeter: 'Stress-o-Meter',
    actions: {
      slap: 'Comic Slap',
      punch: 'Padded Punch',
      squish: 'Boing Squish',
      spin: 'Dizzy Spin',
      sticker: 'Pop Sticker',
    },
    tapHint: 'Tap, swipe across the character, or use the comic buttons below!',
    captionsOn: 'Captions',
    hapticsOn: 'Haptics',
    windDownBtn: 'Return to Calm',
    resetMeterBtn: 'Replay Session',
    burstWords: ['BOING!', 'WHOOSH!', 'POP!', 'POW!', 'SPLAT!', 'ZONK!'],
    oneLiners: [
      'Okay, okay… I get the message!',
      'Sorry! I won’t do that again!',
      'Whoa! My cartoon glasses nearly flew off!',
      'Message received loud and squeaky clear!',
      'Alright, alright, peace treaty accepted!',
      'Hey! That tickled my oversized cartoon nose!',
    ],
    phase2Title: '3D Caricature Mode · Phase 2 Preview',
    phase2Desc: 'Multi-angle depth view with interactive drag rotation and spring-physics reactions.',
    tvGestureTitle: 'Optional TV Hand-Gesture Mode',
    tvGestureDesc:
      'Pair with a camera or depth sensor (MediaPipe / Kinect-compatible) to trigger cartoon air-slaps from your couch — zero physical contact needed.',
  },
  calm: {
    headline: 'Choose a sound to reset your mood.',
    subtext: 'Take a slow breath. Everything can wait for a few peaceful minutes.',
    playBtn: 'Play Calming Sound',
    pauseBtn: 'Pause Sound',
    volumeLabel: 'Volume',
    durationLabel: 'Duration',
    skipBtn: 'Skip to Replay',
    replayBtn: 'Play Again',
    savePrivateBtn: 'Save Character Privately',
    breathingCue: 'Breathe in gently… and let it go.',
    sounds: {
      singing_bowl: { name: 'Tibetan Singing Bowl', desc: 'Warm resonant bronze overtones' },
      temple_bells: { name: 'Temple & Church Bells', desc: 'Soft echoing harmonic chimes' },
      ocean: { name: 'Ocean & Seashore', desc: 'Slow rolling surf & coastal air' },
      birdsong: { name: 'Birdsong & Nature', desc: 'Morning breeze & forest melodies' },
      instrumental: { name: 'Calming Instrumental', desc: 'Gentle ambient chord drift' },
    },
  },
  privacy: {
    title: 'Your Privacy & Device Data',
    summary:
      'No account needed. Uploaded photos are never saved to any server and are discarded immediately after generating cartoon traits. Saved characters and voice clips live strictly in your browser.',
    deleteAllBtn: 'Delete All My Data',
    deleteConfirm: 'Remove all saved caricatures, voice clips, and session settings from this device?',
    deletedToast: 'All local data deleted cleanly.',
    savedListTitle: 'Saved Privately on This Device',
    noSaved: 'No saved characters yet.',
    loadCharacter: 'Play',
  },
  wellbeing: {
    title: 'Pause for a Gentle Moment',
    body: 'This app is built for light, silly cartoon relief. If you are feeling overwhelmed, deeply distressed, or unsafe, please consider talking with someone you trust or reaching out to free, confidential support.',
    helplinesTitle: 'Free Confidential Support',
    closeBtn: 'I Understand',
  },
};

const hi: TranslationPack = {
  ...en,
  workingTag: 'कार्यकारी शीर्षक · अंतिम नाम तय होना बाकी',
  nav: {
    studio: 'स्टूडियो',
    arena: '2D अरीना',
    calm: 'शांत ब्रेक',
    blueprint: 'योजना',
    privacy: 'गोपनीयता',
  },
  splash: {
    kicker: 'मज़ेदार · कार्टून · 100% निजी',
    headline: 'तनाव भरे पलों को मज़ेदार कार्टून कॉमेडी में बदलें।',
    subtext:
      'एक मज़ेदार कैरिकेचर बनाएं, कॉमेडी आवाज़ जोड़ें, कार्टून एनीमेशन से मन हल्का करें और शांत ध्वनि के साथ सुकून पाएं।',
    ageConfirm: 'मैं पुष्टि करता/करती हूँ कि मेरी उम्र 13+ है और यह एक मज़ेदार, निजी और अहिंसक कार्टून अनुभव है।',
    startBtn: 'मज़ेदार शुरुआत करें',
    privateBadge: 'सब कुछ आपके डिवाइस पर निजी रहता है। फ़ोटो कभी सेव या शेयर नहीं होती।',
  },
  screen1: {
    ...en.screen1,
    headline: 'आप किसके बारे में तनाव हल्का करना चाहते हैं?',
    subtext: 'श्रेणी चुनकर शुरू करें। यह अनुभव मज़ेदार, व्यक्तिगत और निजी है।',
    moreLanguages: 'और भाषाएं',
    fewerLanguages: 'कम भाषाएं',
    suggestedSceneLabel: 'सुझाया गया दृश्य',
    continueBtn: 'कैरिकेचर बनाएं',
    categories: {
      friends: { title: 'दोस्त (FRIENDS)', desc: 'कोई दोस्त या आपके सर्कल का व्यक्ति' },
      family: { title: 'परिवार (FAMILY)', desc: 'घर का कोई सदस्य' },
      colleagues: { title: 'सहकर्मी (COLLEAGUES)', desc: 'ऑफिस या काम से जुड़ा तनाव' },
      relatives: { title: 'रिश्तेदार (RELATIVES)', desc: 'रिश्तेदार या दूर के परिजन' },
    },
  },
  screen2: {
    ...en.screen2,
    headline: 'फ़ोटो को कार्टून कैरिकेचर में बदलें।',
    subtext: 'नीचे से कोई विकल्प चुनें या तुरंत कार्टून अवतार उपयोग करें।',
    galleryBtn: 'गैलरी से चुनें',
    contactBtn: 'कॉन्टैक्ट फ़ोटो चुनें',
    cameraBtn: 'नई फ़ोटो लें',
    originalLabel: 'चुनी गई फ़ोटो',
    caricatureLabel: 'कस्टम कैरिकेचर',
    aiConvertBtn: 'कार्टून बनाएं',
    fallbackBtn: 'कार्टून अवतार चुनें',
    converting: 'मज़ेदार रूप बन रहा है...',
    nicknameLabel: 'प्यारा उपनाम',
    expressionLabel: 'भाव',
    exaggerationLabel: 'कार्टून अतिशयोक्ति',
    accessoriesLabel: 'एक्सेसरीज़',
    savePrivatelyBtn: 'निजी रूप से सहेजें',
    savedNotice: 'केवल आपके डिवाइस पर सहेजा गया।',
    privacyNote: 'चुनी गई तस्वीरें निजी रहती हैं और केवल आपकी अनुमति से उपयोग होती हैं।',
    nextVoiceBtn: 'आगे: आवाज़ जोड़ें',
  },
  screen3: {
    ...en.screen3,
    headline: 'अपने कैरेक्टर को आवाज़ दें।',
    subtext: 'अनुमति वाली आवाज़ रिकॉर्ड करें या मज़ेदार कार्टून लाइन चुनें।',
    consentTitle: 'आवाज़ अनुमति और नियम',
    consentBody: 'केवल वही आवाज़ रिकॉर्ड करें जिसकी अनुमति हो। गुप्त रिकॉर्डिंग या नकल सख्त मना है।',
    consentCheck: 'मेरे पास इस रिकॉर्डिंग की पूरी अनुमति है।',
    recordStart: 'रिकॉर्ड करें',
    recordStop: 'रोकें',
    previewBtn: 'सुनें',
    saveClipBtn: 'क्लिप सहेजें',
    deleteClipBtn: 'हटाएं',
    presetTitle: 'या मज़ेदार डायलॉग चुनें',
    customLineLabel: 'अपनी मज़ेदार लाइन लिखें',
    voiceFilterLabel: 'कार्टून वॉइस फ़िल्टर',
    enterArenaBtn: '2D अरीना में प्रवेश करें',
    presetLines: [
      'माफ़ करो! अब ऐसा फिर नहीं करूँगा!',
      'ठीक है, ठीक है… मैं समझ गया!',
      'अरे, मेरी मीटिंग इतनी भी बुरी नहीं थी!',
      'चाय पीकर शांत हो जाओ, बॉस मान गए!',
    ],
  },
  scenes: {
    home: { name: 'घर का दृश्य', desc: 'लिविंग रूम, सोफ़ा और पारिवारिक माहौल' },
    workplace: { name: 'ऑफिस दृश्य', desc: 'डेस्क, लैपटॉप, कॉफ़ी मग और चेयर' },
    social: { name: 'कैफ़े और पार्क', desc: 'दोस्ताना कैफ़े टेबल और हरा-भरा पार्क' },
  },
  arena: {
    ...en.arena,
    sceneNotice: 'आप रिश्ता चुनते हैं; गेम सही दृश्य सुझाता है। आप इसे कभी भी बदल सकते हैं।',
    changeScene: 'दृश्य बदलें',
    stressMeter: 'तनाव मीटर',
    actions: {
      slap: 'कॉमिक थप्पड़',
      punch: 'गद्देदार मुक्का',
      squish: 'बोइंग पिचकाव',
      spin: 'चक्कर घुमाव',
      sticker: 'पॉप स्टिकर',
    },
    tapHint: 'कैरेक्टर पर टैप करें, स्वाइप करें या नीचे के बटन दबाएं!',
    windDownBtn: 'शांत ब्रेक लें',
    resetMeterBtn: 'फिर से खेलें',
    burstWords: ['बोइंग!', 'धड़ाम!', 'पॉप!', 'वूश!', 'टोंक!'],
    oneLiners: [
      'ठीक है, ठीक है… मैं समझ गया!',
      'माफ़ करो! अब दोबारा ऐसा नहीं होगा!',
      'अरे बाप रे! मेरा कार्टून चश्मा उड़ते-उड़ते बचा!',
      'संदेश बिल्कुल साफ मिल गया!',
    ],
  },
  calm: {
    ...en.calm,
    headline: 'मन शांत करने के लिए एक ध्वनि चुनें।',
    subtext: 'गहरी सांस लें। कुछ पल सुकून के नाम करें।',
    playBtn: 'शांत ध्वनि चलाएं',
    pauseBtn: 'रोकें',
    volumeLabel: 'आवाज़',
    durationLabel: 'अवधि',
    skipBtn: 'रीप्ले पर जाएं',
    replayBtn: 'फिर खेलें',
    savePrivateBtn: 'निजी रूप से सहेजें',
    breathingCue: 'धीरे से सांस लें… और तनाव छोड़ दें।',
    sounds: {
      singing_bowl: { name: 'तिब्बती सिंगिंग बाउल', desc: 'मधुर गूंजती शांति ध्वनि' },
      temple_bells: { name: 'मंदिर और चर्च की घंटियाँ', desc: 'सुकून भरी घंटियों की गूंज' },
      ocean: { name: 'समुद्र की लहरें', desc: 'शांत तट और लहरों का संगीत' },
      birdsong: { name: 'पक्षियों की चहचहाहट', desc: 'सुबह की ताज़ी हवा और प्रकृति' },
      instrumental: { name: 'शांत वाद्य संगीत', desc: 'धीमी मधुर धुन' },
    },
  },
};

const kn: TranslationPack = {
  ...en,
  nav: {
    studio: 'ಸ್ಟುಡಿಯೋ',
    arena: '2D ಅರೀನಾ',
    calm: 'ಶಾಂತ ವಿರಾಮ',
    blueprint: 'ಯೋಜನೆ',
    privacy: 'ಗೌಪ್ಯತೆ',
  },
  splash: {
    ...en.splash,
    headline: 'ಒತ್ತಡದ ಕ್ಷಣಗಳನ್ನು ತಮಾಷೆಯ ಕಾರ್ಟೂನ್ ಆಗಿಸಿ.',
    startBtn: 'ತಮಾಷೆಯಾಗಿ ಪ್ರಾರಂಭಿಸಿ',
  },
  screen1: {
    ...en.screen1,
    headline: 'ನೀವು ಯಾರ ಬಗ್ಗೆ ಮನಸ್ಸು ಹಗುರ ಮಾಡಿಕೊಳ್ಳಲು ಬಯಸುತ್ತೀರಿ?',
    subtext: 'ವರ್ಗವನ್ನು ಆರಿಸಿ. ಇದು ಸಂಪೂರ್ಣವಾಗಿ ತಮಾಷೆ, ವೈಯಕ್ತಿಕ ಮತ್ತು ಖಾಸಗಿ.',
    continueBtn: 'ಕ್ಯಾರಿಕೇಚರ್ ರಚಿಸಿ',
    categories: {
      friends: { title: 'ಸ್ನೇಹಿತರು (FRIENDS)', desc: 'ಸ್ನೇಹಿತ ಅಥವಾ ನಿಮ್ಮ ಬಳಗದವರು' },
      family: { title: 'ಕುಟುಂಬ (FAMILY)', desc: 'ಕುಟುಂಬದ ಸದಸ್ಯರು' },
      colleagues: { title: 'ಸಹೋದ್ಯೋಗಿಗಳು (COLLEAGUES)', desc: 'ಕೆಲಸದ ಸ್ಥಳದ ಒತ್ತಡ' },
      relatives: { title: 'ಸಂಬಂಧಿಕರು (RELATIVES)', desc: 'ಹತ್ತಿರದ ಅಥವಾ ದೂರದ ಸಂಬಂಧಿಕರು' },
    },
  },
  screen2: {
    ...en.screen2,
    headline: 'ಫೋಟೋವನ್ನು ಕ್ಯಾರಿಕೇಚರ್ ಆಗಿ ಬದಲಾಯಿಸಿ.',
    privacyNote: 'ಆಯ್ಕೆ ಮಾಡಿದ ಚಿತ್ರಗಳು ಖಾಸಗಿಯಾಗಿರುತ್ತವೆ ಮತ್ತು ನಿಮ್ಮ ಆಯ್ಕೆಯಂತೆ ಮಾತ್ರ ಬಳಸಲಾಗುತ್ತದೆ.',
    nextVoiceBtn: 'ಮುಂದೆ: ಧ್ವನಿ ಸೇರಿಸಿ',
  },
  screen3: {
    ...en.screen3,
    headline: 'ನಿಮ್ಮ ಪಾತ್ರಕ್ಕೆ ಧ್ವನಿ ನೀಡಿ.',
    enterArenaBtn: '2D ಕಾಮಿಕ್ ಅರೀನಾಗೆ ಹೋಗಿ',
    presetLines: [
      'ಕ್ಷಮಿಸಿ! ಇನ್ನು ಮುಂದೆ ಹಾಗೆ ಮಾಡುವುದಿಲ್ಲ!',
      'ಸರಿ ಸರಿ… ವಿಷಯ ಅರ್ಥವಾಯಿತು!',
    ],
  },
  calm: {
    ...en.calm,
    headline: 'ಮನಸ್ಸನ್ನು ಶಾಂತಗೊಳಿಸಲು ಧ್ವನಿಯನ್ನು ಆರಿಸಿ.',
    playBtn: 'ಶಾಂತ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಿ',
  },
};

const ta: TranslationPack = {
  ...en,
  nav: {
    studio: 'ஸ்டுடியோ',
    arena: '2D அரங்கம்',
    calm: 'அமைதி',
    blueprint: 'திட்டம்',
    privacy: 'தனியுரிமை',
  },
  splash: {
    ...en.splash,
    headline: 'மன அழுத்தத்தை வேடிக்கையான கார்ட்டூனாக மாற்றுங்கள்.',
    startBtn: 'வேடிக்கையாக தொடங்கு',
  },
  screen1: {
    ...en.screen1,
    headline: 'யாரைப் பற்றி மன அழுத்தத்தைக் குறைக்க விரும்புகிறீர்கள்?',
    subtext: 'ஒரு வகையைத் தேர்ந்தெடுக்கவும். இது வேடிக்கையானது மற்றும் தனிப்பட்டது.',
    continueBtn: 'கேலிச்சித்திரம் உருவாக்கு',
    categories: {
      friends: { title: 'நண்பர்கள் (FRIENDS)', desc: 'நண்பர் அல்லது உங்கள் வட்டத்தில் உள்ளவர்' },
      family: { title: 'குடும்பம் (FAMILY)', desc: 'குடும்ப உறுப்பினர்' },
      colleagues: { title: 'சக ஊழியர்கள் (COLLEAGUES)', desc: 'வேலை தொடர்பான மன அழுத்தம்' },
      relatives: { title: 'உறவினர்கள் (RELATIVES)', desc: 'உறவினர்கள்' },
    },
  },
  screen2: {
    ...en.screen2,
    headline: 'புகைப்படத்தை கேலிச்சித்திரமாக மாற்றவும்.',
    privacyNote: 'தேர்ந்தெடுக்கப்பட்ட படங்கள் தனிப்பட்டவை மற்றும் உங்கள் விருப்பப்படி மட்டுமே பயன்படுத்தப்படும்.',
    nextVoiceBtn: 'அடுத்து: குரல் சேர்க்கவும்',
  },
  screen3: {
    ...en.screen3,
    headline: 'உங்கள் கதாபாத்திரத்திற்கு குரல் கொடுங்கள்.',
    enterArenaBtn: '2D அரங்கிற்குச் செல்லவும்',
    presetLines: [
      'மன்னிக்கவும்! இனி அப்படிச் செய்ய மாட்டேன்!',
      'சரி சரி… புரிந்துவிட்டது!',
    ],
  },
  calm: {
    ...en.calm,
    headline: 'மனநிலையை அமைதிப்படுத்த ஒரு ஒலியைத் தேர்ந்தெடுக்கவும்.',
    playBtn: 'அமைதி ஒலியை இயக்கு',
  },
};

const te: TranslationPack = {
  ...en,
  nav: {
    studio: 'స్టూడియో',
    arena: '2D అరేనా',
    calm: 'ప్రశాంతత',
    blueprint: 'ప్రణాళిక',
    privacy: 'గోప్యత',
  },
  splash: {
    ...en.splash,
    headline: 'ఒత్తిడిని సరదా కార్టూన్ కామెడీగా మార్చుకోండి.',
    startBtn: 'సరదాగా ప్రారంభించండి',
  },
  screen1: {
    ...en.screen1,
    headline: 'మీరు ఎవరి గురించి ఒత్తిడిని తగ్గించుకోవాలనుకుంటున్నారు?',
    subtext: 'ఒక వర్గాన్ని ఎంచుకోండి. ఇది సరదాగా, వ్యక్తిగతంగా మరియు ప్రైవేట్‌గా ఉంటుంది.',
    continueBtn: 'క్యారికేచర్ చేయండి',
    categories: {
      friends: { title: 'స్నేహితులు (FRIENDS)', desc: 'స్నేహితుడు లేదా మీ సర్కిల్‌లోని వ్యక్తి' },
      family: { title: 'కుటుంబం (FAMILY)', desc: 'కుటుంబ సభ్యుడు' },
      colleagues: { title: 'సహోద్యోగులు (COLLEAGUES)', desc: 'పనికి సంబంధించిన ఒత్తిడి' },
      relatives: { title: 'బంధువులు (RELATIVES)', desc: 'బంధువులు' },
    },
  },
  screen2: {
    ...en.screen2,
    headline: 'ఫోటోను క్యారికేచర్‌గా మార్చండి.',
    privacyNote: 'ఎంచుకున్న చిత్రాలు ప్రైవేట్‌గా ఉంటాయి మరియు మీరు ఎంచుకున్న విధంగా మాత్రమే ఉపయోగించబడతాయి.',
    nextVoiceBtn: 'తర్వాత: వాయిస్ జోడించండి',
  },
  screen3: {
    ...en.screen3,
    headline: 'మీ పాత్రకు వాయిస్ ఇవ్వండి.',
    enterArenaBtn: '2D కామిక్ అరేనాలోకి వెళ్ళండి',
    presetLines: [
      'క్షమించండి! మళ్ళీ అలా చేయను!',
      'సరే సరే… నాకు అర్థమైంది!',
    ],
  },
  calm: {
    ...en.calm,
    headline: 'మీ మనసును ప్రశాంతపరచడానికి ఒక శబ్దాన్ని ఎంచుకోండి.',
    playBtn: 'ప్రశాంత శబ్దాన్ని ప్లే చేయండి',
  },
};

const mr: TranslationPack = {
  ...en,
  screen1: {
    ...en.screen1,
    headline: 'तुम्हाला कोणाबद्दलचा ताण हलका करायचा आहे?',
    subtext: 'श्रेणी निवडा. हा अनुभव मजेशीर आणि पूर्णपणे खाजगी आहे.',
  },
};

const es: TranslationPack = {
  ...en,
  screen1: {
    ...en.screen1,
    headline: '¿Sobre quién quieres desahogarte?',
    subtext: 'Elige una categoría. La experiencia es divertida, personal y privada.',
    continueBtn: 'Crear Caricatura',
  },
  calm: {
    ...en.calm,
    headline: 'Elige un sonido para relajar tu mente.',
  },
};

export const TRANSLATIONS: Record<LanguageCode, TranslationPack> = {
  en,
  hi,
  kn,
  ta,
  te,
  mr,
  es,
};

export function getSuggestedScene(category: CategoryId): SceneId {
  if (category === 'colleagues') return 'workplace';
  if (category === 'friends') return 'social';
  return 'home';
}
