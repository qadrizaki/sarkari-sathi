import type { Lang } from './checkEligibility';

export interface UiStrings {
  brandLatin: string;
  brandDevanagari: string;
  tagline: string;
  chooseLanguage: string;
  tapToSpeak: string;
  listening: string;
  stopListening: string;
  typeInstead: string;
  demoMenu: string;
  demoSubtitle: string;
  scanDoc: string;
  privacyNote: string;
  welcomeSubtext: string;
  back: string;
  home: string;
  navChat: string;
  navProfile: string;
  navResults: string;
  navChecklist: string;
  chatTitle: string;
  chatSubtitle: string;
  chatPlaceholder: string;
  send: string;
  thinking: string;
  reviewProfileBtn: string;
  checkSchemesBtn: string;
  voiceUnsupported: string;
  readAloudOn: string;
  readAloudOff: string;
  speakAgain: string;
  stopSpeaking: string;
  profileTitle: string;
  profileSubtitle: string;
  profileEditHint: string;
  profileMissing: string;
  yes: string;
  no: string;
  notSet: string;
  clear: string;
  editField: string;
  saveField: string;
  childrenAgesHint: string;
  resultsTitle: string;
  eligibleHeading: string;
  maybeHeading: string;
  noEligible: string;
  whyYouQualify: string;
  notMetLabel: string;
  documentsNeeded: string;
  officialWebsite: string;
  notesLabel: string;
  sourcesLabel: string;
  gentleReminder: string;
  toConfirmLabel: string;
  missingToAnswer: string;
  answerMoreBtn: string;
  spokenSummaryTitle: string;
  loadingSummary: string;
  retrySummary: string;
  openChecklistBtn: string;
  disclaimerLabel: string;
  scanModalTitle: string;
  scanModalSubtitle: string;
  scanPrivacyBanner: string;
  takePhotoBtn: string;
  uploadPhotoBtn: string;
  scanningText: string;
  scanNoResults: string;
  scanConfirmHint: string;
  applySelectedBtn: string;
  cancelBtn: string;
  checklistTitle: string;
  checklistSubtitle: string;
  printChecklistBtn: string;
  shareWhatsAppBtn: string;
  copySummaryBtn: string;
  copiedToast: string;
  yourProfileSummary: string;
  nextStepTitle: string;
  nextStepBody: string;
  docsCheckedCount: string;
  startOverBtn: string;
  perYear: string;
  perMonth: string;
  hectares: string;
  yearsOld: string;
  close: string;
  skipForNow: string;
  quickTapLabel: string;
  resetDemoNotice: string;
  emptySchemesHint: string;
}

export const UI_COPY: Record<Lang, UiStrings> = {
  en: {
    brandLatin: 'Sarkari Saathi',
    brandDevanagari: 'सरकारी साथी',
    tagline: 'Simple guide to government welfare schemes',
    chooseLanguage: 'Choose your language',
    tapToSpeak: 'Tap and speak',
    listening: 'Listening… speak now',
    stopListening: 'Stop listening',
    typeInstead: 'Type instead',
    demoMenu: 'Try Demo',
    demoSubtitle: 'Instant example profiles to see how it works',
    scanDoc: 'Scan a certificate photo',
    privacyNote: 'We never ask for Aadhaar, bank account, or phone numbers.',
    welcomeSubtext: 'Tell us about your work and family in simple words. We will check which schemes match your details.',
    back: 'Back',
    home: 'Home',
    navChat: 'Talk',
    navProfile: 'Profile',
    navResults: 'Schemes',
    navChecklist: 'Checklist',
    chatTitle: 'Tell us about yourself',
    chatSubtitle: 'Speak or type one short answer at a time',
    chatPlaceholder: 'Type your answer here…',
    send: 'Send',
    thinking: 'Thinking…',
    reviewProfileBtn: 'Review Profile',
    checkSchemesBtn: 'Check My Schemes',
    voiceUnsupported: 'Voice typing is not available in this browser. Please type your answer below.',
    readAloudOn: 'Voice ON',
    readAloudOff: 'Voice OFF',
    speakAgain: 'Listen',
    stopSpeaking: 'Stop audio',
    profileTitle: 'Check your details',
    profileSubtitle: 'Tap any line to confirm or change it before checking schemes.',
    profileEditHint: 'Only simple facts are used. No Aadhaar, bank, or phone number needed.',
    profileMissing: 'Not filled yet',
    yes: 'Yes',
    no: 'No',
    notSet: 'Not set',
    clear: 'Clear',
    editField: 'Edit',
    saveField: 'Save',
    childrenAgesHint: 'Type ages separated by commas, e.g. 6, 9',
    resultsTitle: 'Schemes for you',
    eligibleHeading: 'Schemes you match',
    maybeHeading: 'Tell us a bit more',
    noEligible: 'No full matches yet. Add a few more details to see more schemes.',
    whyYouQualify: 'Why you qualify',
    notMetLabel: 'Needs attention',
    documentsNeeded: 'Documents needed',
    officialWebsite: 'Open official website',
    notesLabel: 'Good to know',
    sourcesLabel: 'Official sources',
    gentleReminder: 'List to check',
    toConfirmLabel: 'To confirm',
    missingToAnswer: 'Still needed',
    answerMoreBtn: 'Answer missing questions',
    spokenSummaryTitle: 'Simple spoken summary',
    loadingSummary: 'Preparing a simple explanation…',
    retrySummary: 'Try again',
    openChecklistBtn: 'Prepare Checklist',
    disclaimerLabel: 'Important note',
    scanModalTitle: 'Scan a certificate',
    scanModalSubtitle: 'Income, caste, or land record photo (optional)',
    scanPrivacyBanner: 'If the photo shows an Aadhaar, bank account, or phone number, we ignore it. You confirm every value before it is saved.',
    takePhotoBtn: 'Take Photo',
    uploadPhotoBtn: 'Choose from Phone',
    scanningText: 'Reading certificate carefully…',
    scanNoResults: 'No clear details found. Try a brighter, flat photo or enter details manually.',
    scanConfirmHint: 'Tick the details that look correct:',
    applySelectedBtn: 'Use selected details',
    cancelBtn: 'Cancel',
    checklistTitle: 'Your application checklist',
    checklistSubtitle: 'Keep this ready when you apply',
    printChecklistBtn: 'Print / Save PDF',
    shareWhatsAppBtn: 'Share on WhatsApp',
    copySummaryBtn: 'Copy text',
    copiedToast: 'Checklist copied!',
    yourProfileSummary: 'Your profile summary',
    nextStepTitle: 'Next step: Visit your nearest CSC centre',
    nextStepBody: 'Take your original documents and this checklist to your nearest Common Service Centre (CSC), Gram Panchayat helpdesk, or Tehsil office. Official staff will verify your eligibility and help you apply.',
    docsCheckedCount: 'documents ticked',
    startOverBtn: 'Start over',
    perYear: '/ year',
    perMonth: '/ month',
    hectares: 'hectares',
    yearsOld: 'years',
    close: 'Close',
    skipForNow: 'Skip',
    quickTapLabel: 'Quick tap',
    resetDemoNotice: 'Demo profile loaded',
    emptySchemesHint: 'Please complete your profile to see matching schemes.',
  },
  hi: {
    brandLatin: 'Sarkari Saathi',
    brandDevanagari: 'सरकारी साथी',
    tagline: 'सरकारी योजनाओं की आसान मार्गदर्शिका',
    chooseLanguage: 'अपनी भाषा चुनें',
    tapToSpeak: 'बोलने के लिए दबाएं',
    listening: 'सुन रहा हूँ… अब बोलिए',
    stopListening: 'सुनना रोकें',
    typeInstead: 'लिखकर बताएं',
    demoMenu: 'डेमो देखें',
    demoSubtitle: 'ऐप कैसे काम करता है देखने के लिए उदाहरण चुनें',
    scanDoc: 'प्रमाण पत्र की फोटो लगाएं',
    privacyNote: 'हम कभी आधार, बैंक खाता या फ़ोन नंबर नहीं पूछते।',
    welcomeSubtext: 'सरल भाषा में अपने काम और परिवार के बारे में बताएं। हम जांचेंगे कि कौन सी योजनाएं आपसे मेल खाती हैं।',
    back: 'पीछे',
    home: 'होम',
    navChat: 'बात करें',
    navProfile: 'प्रोफ़ाइल',
    navResults: 'योजनाएं',
    navChecklist: 'सूची',
    chatTitle: 'अपने बारे में बताएं',
    chatSubtitle: 'एक-एक करके बोलकर या लिखकर आसान जवाब दें',
    chatPlaceholder: 'यहाँ अपना जवाब लिखें…',
    send: 'भेजें',
    thinking: 'समझ रहा हूँ…',
    reviewProfileBtn: 'प्रोफ़ाइल जांचें',
    checkSchemesBtn: 'योजनाएं देखें',
    voiceUnsupported: 'इस ब्राउज़र में बोलकर लिखने की सुविधा नहीं है। कृपया नीचे टाइप करें।',
    readAloudOn: 'आवाज़ चालू',
    readAloudOff: 'आवाज़ बंद',
    speakAgain: 'सुनें',
    stopSpeaking: 'आवाज़ रोकें',
    profileTitle: 'अपनी जानकारी जांचें',
    profileSubtitle: 'योजनाएं देखने से पहले किसी भी लाइन को दबाकर सुधारें या पक्का करें।',
    profileEditHint: 'केवल सामान्य जानकारी उपयोग होती है। आधार, बैंक या फ़ोन नंबर नहीं चाहिए।',
    profileMissing: 'अभी नहीं भरा है',
    yes: 'हाँ',
    no: 'नहीं',
    notSet: 'चयन नहीं',
    clear: 'हटाएं',
    editField: 'बदलें',
    saveField: 'सहेजें',
    childrenAgesHint: 'उम्र कॉमा लगाकर लिखें, जैसे 6, 9',
    resultsTitle: 'आपके लिए योजनाएं',
    eligibleHeading: 'पात्र योजनाएं',
    maybeHeading: 'थोड़ा और बताएं',
    noEligible: 'अभी कोई पूरी तरह मिलने वाली योजना नहीं दिखी। थोड़ी और जानकारी जोड़ें।',
    whyYouQualify: 'आप क्यों पात्र हैं',
    notMetLabel: 'ध्यान देने योग्य बात',
    documentsNeeded: 'ज़रूरी कागज़ात',
    officialWebsite: 'सरकारी वेबसाइट खोलें',
    notesLabel: 'ध्यान दें',
    sourcesLabel: 'आधिकारिक स्रोत',
    gentleReminder: 'सूची जांचें',
    toConfirmLabel: 'पुष्टि करें',
    missingToAnswer: 'छूटी जानकारी',
    answerMoreBtn: 'बाकी सवालों के जवाब दें',
    spokenSummaryTitle: 'सरल शब्दों में सार',
    loadingSummary: 'आसान भाषा में समझा रहे हैं…',
    retrySummary: 'फिर कोशिश करें',
    openChecklistBtn: 'कागज़ात की सूची बनाएं',
    disclaimerLabel: 'जरूरी सूचना',
    scanModalTitle: 'प्रमाण पत्र स्कैन करें',
    scanModalSubtitle: 'आय, जाति या जमीन के कागज़ की फोटो (ऐच्छिक)',
    scanPrivacyBanner: 'अगर फोटो में आधार, बैंक खाता या फ़ोन नंबर दिखे, तो हम उसे अनदेखा कर देते हैं। हर जानकारी आपकी मंजूरी के बाद ही जुड़ेगी।',
    takePhotoBtn: 'फोटो खींचें',
    uploadPhotoBtn: 'फोन से चुनें',
    scanningText: 'कागज़ ध्यान से पढ़ रहे हैं…',
    scanNoResults: 'कोई साफ जानकारी नहीं मिली। उजाले में सीधी फोटो लें या हाथ से भरें।',
    scanConfirmHint: 'जो जानकारी सही है, उसे चुनें:',
    applySelectedBtn: 'चुनी जानकारी जोड़ें',
    cancelBtn: 'रद्द करें',
    checklistTitle: 'आवेदन की तैयारी सूची',
    checklistSubtitle: 'आवेदन करते समय ये सूची साथ रखें',
    printChecklistBtn: 'प्रिंट / PDF सहेजें',
    shareWhatsAppBtn: 'WhatsApp पर भेजें',
    copySummaryBtn: 'टेक्स्ट कॉपी करें',
    copiedToast: 'सूची कॉपी हो गई!',
    yourProfileSummary: 'आपकी जानकारी का सार',
    nextStepTitle: 'अगला कदम: अपने नजदीकी CSC केंद्र जाएं',
    nextStepBody: 'ये सूची और अपने असली कागज़ात लेकर नजदीकी कॉमन सर्विस सेंटर (CSC), ग्राम पंचायत सहायता केंद्र या तहसील कार्यालय जाएं। अधिकारी आपकी पात्रता जांचकर आवेदन में मदद करेंगे।',
    docsCheckedCount: 'कागज़ चुने गए',
    startOverBtn: 'फिर से शुरू करें',
    perYear: '/ साल',
    perMonth: '/ माह',
    hectares: 'हेक्टेयर',
    yearsOld: 'वर्ष',
    close: 'बंद करें',
    skipForNow: 'आगे बढ़ें',
    quickTapLabel: 'जल्दी चुनें',
    resetDemoNotice: 'डेमो प्रोफ़ाइल भर दी गई',
    emptySchemesHint: 'योजनाएं देखने के लिए कृपया अपनी प्रोफ़ाइल पूरी करें।',
  },
  mr: {
    brandLatin: 'Sarkari Saathi',
    brandDevanagari: 'सरकारी साथी',
    tagline: 'सरकारी योजनांची सोपी मार्गदर्शिका',
    chooseLanguage: 'तुमची भाषा निवडा',
    tapToSpeak: 'बोलण्यासाठी दाबा',
    listening: 'ऐकत आहे… आता बोला',
    stopListening: 'ऐकणे थांबवा',
    typeInstead: 'लिहून सांगा',
    demoMenu: 'डेमो पहा',
    demoSubtitle: 'उदाहरण प्रोफाइल निवडून लगेच तपासा',
    scanDoc: 'प्रमाणपत्राचा फोटो जोडा',
    privacyNote: 'आम्ही आधार, बँक खाते किंवा फोन नंबर कधीही विचारत नाही.',
    welcomeSubtext: 'सोप्या शब्दांत तुमच्या कामाबद्दल व कुटुंबाबद्दल सांगा. कोणत्या योजना जुळतात ते आम्ही तपासू.',
    back: 'मागे',
    home: 'होम',
    navChat: 'बोला',
    navProfile: 'प्रोफाइल',
    navResults: 'योजना',
    navChecklist: 'यादी',
    chatTitle: 'तुमच्याबद्दल सांगा',
    chatSubtitle: 'एक-एक करून बोलून किंवा लिहून उत्तर द्या',
    chatPlaceholder: 'इथे तुमचे उत्तर लिहा…',
    send: 'पाठवा',
    thinking: 'समजून घेत आहे…',
    reviewProfileBtn: 'प्रोफाइल तपासा',
    checkSchemesBtn: 'योजना पहा',
    voiceUnsupported: 'या ब्राउझरमध्ये बोलून लिहिण्याची सोय नाही. कृपया खाली टाईप करा.',
    readAloudOn: 'आवाज सुरू',
    readAloudOff: 'आवाज बंद',
    speakAgain: 'ऐका',
    stopSpeaking: 'आवाज थांबवा',
    profileTitle: 'तुमची माहिती तपासा',
    profileSubtitle: 'योजना तपासण्यापूर्वी कोणत्याही ओळीवर दाबून बदल करा किंवा खात्री करा.',
    profileEditHint: 'फक्त साधी माहिती वापरली जाते. आधार, बँक किंवा फोन नंबर लागत नाही.',
    profileMissing: 'अद्याप भरलेले नाही',
    yes: 'होय',
    no: 'नाही',
    notSet: 'निवड नाही',
    clear: 'काढा',
    editField: 'बदला',
    saveField: 'जतन करा',
    childrenAgesHint: 'वय स्वल्पविरामाने लिहा, उदा. 6, 9',
    resultsTitle: 'तुमच्यासाठी योजना',
    eligibleHeading: 'जुळणाऱ्या योजना',
    maybeHeading: 'अजून थोडी माहिती सांगा',
    noEligible: 'सध्या पूर्णपणे जुळणारी योजना दिसली नाही. अजून थोडी माहिती भरा.',
    whyYouQualify: 'तुम्ही का पात्र आहात',
    notMetLabel: 'लक्षात ठेवण्यासारखी बाब',
    documentsNeeded: 'लागणारी कागदपत्रे',
    officialWebsite: 'अधिकृत वेबसाइट उघडा',
    notesLabel: 'महत्त्वाची नोंद',
    sourcesLabel: 'अधिकृत स्रोत',
    gentleReminder: 'यादी तपासा',
    toConfirmLabel: 'खात्री करा',
    missingToAnswer: 'राहिलेली माहिती',
    answerMoreBtn: 'राहिलेल्या प्रश्नांची उत्तरे द्या',
    spokenSummaryTitle: 'सोप्या भाषेत सारांश',
    loadingSummary: 'सोपे स्पष्टीकरण तयार करत आहे…',
    retrySummary: 'पुन्हा प्रयत्न करा',
    openChecklistBtn: 'कागदपत्रांची यादी करा',
    disclaimerLabel: 'महत्त्वाची सूचना',
    scanModalTitle: 'प्रमाणपत्र स्कॅन करा',
    scanModalSubtitle: 'उत्पन्न, जात किंवा 7/12 फोटो (ऐच्छिक)',
    scanPrivacyBanner: 'फोटोमध्ये आधार, बँक खाते किंवा फोन नंबर दिसला तरी आम्ही तो दुर्लक्षित करतो. प्रत्येक माहिती तुम्ही मंजूर केल्यावरच घेतली जाते.',
    takePhotoBtn: 'फोटो काढा',
    uploadPhotoBtn: 'फोनमधून निवडा',
    scanningText: 'कागदपत्र काळजीपूर्वक वाचत आहे…',
    scanNoResults: 'स्पष्ट माहिती सापडली नाही. उजेडात सरळ फोटो घ्या किंवा स्वतः भरा.',
    scanConfirmHint: 'बरोबर असलेली माहिती निवडा:',
    applySelectedBtn: 'निवडलेली माहिती जोडा',
    cancelBtn: 'रद्द करा',
    checklistTitle: 'तुमची अर्ज यादी',
    checklistSubtitle: 'अर्ज करताना ही यादी सोबत ठेवा',
    printChecklistBtn: 'प्रिंट / PDF जतन करा',
    shareWhatsAppBtn: 'WhatsApp वर पाठवा',
    copySummaryBtn: 'मजकूर कॉपी करा',
    copiedToast: 'यादी कॉपी झाली!',
    yourProfileSummary: 'तुमच्या माहितीचा सारांश',
    nextStepTitle: 'पुढचे पाऊल: जवळच्या CSC केंद्राला भेट द्या',
    nextStepBody: 'ही यादी आणि मूळ कागदपत्रे घेऊन जवळच्या कॉमन सर्व्हिस सेंटर (CSC), ग्रामपंचायत किंवा तहसील कार्यालयात जा. कर्मचारी पात्रता तपासून अर्जात मदत करतील.',
    docsCheckedCount: 'कागदपत्रे निवडली',
    startOverBtn: 'पुन्हा सुरू करा',
    perYear: '/ वर्ष',
    perMonth: '/ महिना',
    hectares: 'हेक्टर',
    yearsOld: 'वर्षे',
    close: 'बंद करा',
    skipForNow: 'पुढे जा',
    quickTapLabel: 'लवकर निवडा',
    resetDemoNotice: 'डेमो प्रोफाइल भरली आहे',
    emptySchemesHint: 'योजना पाहण्यासाठी कृपया तुमची प्रोफाइल पूर्ण करा.',
  },
};

export function getSpeechLocale(lang: Lang): string {
  if (lang === 'hi') return 'hi-IN';
  if (lang === 'mr') return 'mr-IN';
  return 'en-IN';
}
