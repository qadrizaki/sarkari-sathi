import type { Lang, Profile, Scheme, Text } from './checkEligibility';

export interface SchemesDataFile {
  version?: string;
  disclaimer?: Text;
  profileFields: Record<string, string>;
  schemes: Array<Scheme & { sources?: string[]; ministry?: string; lastChecked?: string }>;
}

export type ExtendedScheme = Scheme & {
  sources?: string[];
  ministry?: string;
  lastChecked?: string;
};

export const CORE_FIELDS: string[] = [
  'state',
  'areaType',
  'age',
  'gender',
  'occupation',
  'annualHouseholdIncomeINR',
  'socialCategory',
  'rationCardType',
];

export interface FieldOption {
  value: string;
  label: Record<Lang, string>;
}

export interface FieldMeta {
  key: string;
  type: 'text' | 'number' | 'numberArray' | 'boolean' | 'select';
  label: Record<Lang, string>;
  options?: FieldOption[];
  isCore?: boolean;
}

export const FIELD_META: Record<string, FieldMeta> = {
  state: {
    key: 'state',
    type: 'select',
    isCore: true,
    label: { en: 'State', hi: 'राज्य', mr: 'राज्य' },
    options: [
      'Maharashtra',
      'Uttar Pradesh',
      'Bihar',
      'Madhya Pradesh',
      'Rajasthan',
      'Gujarat',
      'Karnataka',
      'Tamil Nadu',
      'West Bengal',
      'Odisha',
      'Telangana',
      'Andhra Pradesh',
      'Assam',
      'Punjab',
      'Haryana',
      'Jharkhand',
      'Chhattisgarh',
      'Kerala',
      'Uttarakhand',
      'Himachal Pradesh',
      'Delhi',
    ].map((s) => ({ value: s, label: { en: s, hi: s, mr: s } })),
  },
  district: {
    key: 'district',
    type: 'text',
    label: { en: 'District', hi: 'जिला', mr: 'जिल्हा' },
  },
  areaType: {
    key: 'areaType',
    type: 'select',
    isCore: true,
    label: { en: 'Area', hi: 'क्षेत्र', mr: 'भाग' },
    options: [
      { value: 'rural', label: { en: 'Village (Rural)', hi: 'गाँव (ग्रामीण)', mr: 'गाव (ग्रामीण)' } },
      { value: 'urban', label: { en: 'City / Town (Urban)', hi: 'शहर / कस्बा (शहरी)', mr: 'शहर (शहरी)' } },
    ],
  },
  age: {
    key: 'age',
    type: 'number',
    isCore: true,
    label: { en: 'Age (years)', hi: 'उम्र (वर्ष)', mr: 'वय (वर्षे)' },
  },
  gender: {
    key: 'gender',
    type: 'select',
    isCore: true,
    label: { en: 'Gender', hi: 'लिंग', mr: 'लिंग' },
    options: [
      { value: 'female', label: { en: 'Female', hi: 'महिला', mr: 'महिला' } },
      { value: 'male', label: { en: 'Male', hi: 'पुरुष', mr: 'पुरुष' } },
      { value: 'other', label: { en: 'Other', hi: 'अन्य', mr: 'इतर' } },
    ],
  },
  occupation: {
    key: 'occupation',
    type: 'text',
    isCore: true,
    label: { en: 'Work / Occupation', hi: 'काम / व्यवसाय', mr: 'काम / व्यवसाय' },
    options: [
      { value: 'farmer', label: { en: 'Farmer', hi: 'किसान', mr: 'शेतकरी' } },
      { value: 'street vendor', label: { en: 'Street Vendor', hi: 'रेहड़ी-पटरी', mr: 'फेरीवाला' } },
      { value: 'labourer', label: { en: 'Daily Labourer', hi: 'मज़दूर', mr: 'मजूर' } },
      { value: 'artisan', label: { en: 'Artisan', hi: 'कारीगर', mr: 'कारागीर' } },
      { value: 'homemaker', label: { en: 'Homemaker', hi: 'गृहिणी', mr: 'गृहिणी' } },
      { value: 'shopkeeper', label: { en: 'Small Shop', hi: 'छोटी दुकान', mr: 'लहान दुकान' } },
    ],
  },
  isFarmer: {
    key: 'isFarmer',
    type: 'boolean',
    label: { en: 'Are you a farmer?', hi: 'क्या आप किसान हैं?', mr: 'तुम्ही शेतकरी आहात का?' },
  },
  landHoldingHectares: {
    key: 'landHoldingHectares',
    type: 'number',
    label: { en: 'Farm Land (hectares)', hi: 'खेती की ज़मीन (हेक्टेयर)', mr: 'शेतजमीन (हेक्टर)' },
  },
  annualHouseholdIncomeINR: {
    key: 'annualHouseholdIncomeINR',
    type: 'number',
    isCore: true,
    label: { en: 'Annual Household Income (₹)', hi: 'परिवार की सालाना आय (₹)', mr: 'कुटुंबाचे वार्षिक उत्पन्न (₹)' },
  },
  monthlyIncomeINR: {
    key: 'monthlyIncomeINR',
    type: 'number',
    label: { en: 'Your Monthly Income (₹)', hi: 'आपकी मासिक आय (₹)', mr: 'तुमचे मासिक उत्पन्न (₹)' },
  },
  socialCategory: {
    key: 'socialCategory',
    type: 'select',
    isCore: true,
    label: { en: 'Social Category', hi: 'सामाजिक वर्ग', mr: 'सामाजिक प्रवर्ग' },
    options: [
      { value: 'General', label: { en: 'General', hi: 'सामान्य (General)', mr: 'खुला (General)' } },
      { value: 'OBC', label: { en: 'OBC', hi: 'OBC (अन्य पिछड़ा वर्ग)', mr: 'OBC (इतर मागासवर्गीय)' } },
      { value: 'SC', label: { en: 'SC', hi: 'SC (अनुसूचित जाति)', mr: 'SC (अनुसूचित जाती)' } },
      { value: 'ST', label: { en: 'ST', hi: 'ST (अनुसूचित जनजाति)', mr: 'ST (अनुसूचित जमाती)' } },
    ],
  },
  isWidow: {
    key: 'isWidow',
    type: 'boolean',
    label: { en: 'Are you a widow?', hi: 'क्या आप विधवा हैं?', mr: 'तुम्ही विधवा आहात का?' },
  },
  hasDisability: {
    key: 'hasDisability',
    type: 'boolean',
    label: { en: 'Person with disability?', hi: 'क्या कोई दिव्यांगता है?', mr: 'दिव्यांगत्व आहे का?' },
  },
  disabilityPercent: {
    key: 'disabilityPercent',
    type: 'number',
    label: { en: 'Disability Percentage (%)', hi: 'दिव्यांगता प्रतिशत (%)', mr: 'दिव्यांगत्व टक्केवारी (%)' },
  },
  rationCardType: {
    key: 'rationCardType',
    type: 'select',
    isCore: true,
    label: { en: 'Ration Card Type', hi: 'राशन कार्ड प्रकार', mr: 'रेशन कार्ड प्रकार' },
    options: [
      { value: 'none', label: { en: 'No Ration Card', hi: 'राशन कार्ड नहीं', mr: 'रेशन कार्ड नाही' } },
      { value: 'APL', label: { en: 'APL / White', hi: 'APL / सफ़ेद', mr: 'APL / पांढरे' } },
      { value: 'PHH', label: { en: 'PHH (Priority)', hi: 'PHH (प्राथमिकता)', mr: 'PHH (प्राधान्य)' } },
      { value: 'BPL', label: { en: 'BPL', hi: 'BPL (गरीबी रेखा)', mr: 'BPL (दारिद्र्यरेषेखालील)' } },
      { value: 'AAY', label: { en: 'AAY (Antyodaya)', hi: 'AAY (अंत्योदय)', mr: 'AAY (अंत्योदय)' } },
    ],
  },
  numberOfChildren: {
    key: 'numberOfChildren',
    type: 'number',
    label: { en: 'Number of Children', hi: 'बच्चों की संख्या', mr: 'मुलांची संख्या' },
  },
  childrenAges: {
    key: 'childrenAges',
    type: 'numberArray',
    label: { en: 'Children’s Ages', hi: 'बच्चों की उम्र', mr: 'मुलांचे वय' },
  },
  numberOfDaughtersUnder10: {
    key: 'numberOfDaughtersUnder10',
    type: 'number',
    label: { en: 'Daughters under 10 yrs', hi: '10 साल से कम उम्र की बेटियां', mr: '10 वर्षांखालील मुलींची संख्या' },
  },
  isPregnantOrLactating: {
    key: 'isPregnantOrLactating',
    type: 'boolean',
    label: { en: 'Pregnant or breastfeeding mother?', hi: 'गर्भवती या धात्री माता हैं?', mr: 'गर्भवती किंवा स्तनपान करणारी माता आहात का?' },
  },
  hasPuccaHouse: {
    key: 'hasPuccaHouse',
    type: 'boolean',
    label: { en: 'Own a pucca house?', hi: 'क्या पक्का घर है?', mr: 'पक्के घर आहे का?' },
  },
  hasLPGConnection: {
    key: 'hasLPGConnection',
    type: 'boolean',
    label: { en: 'Have LPG gas connection?', hi: 'क्या गैस कनेक्शन (LPG) है?', mr: 'गॅस कनेक्शन (LPG) आहे का?' },
  },
  hasBankAccount: {
    key: 'hasBankAccount',
    type: 'boolean',
    label: { en: 'Have a bank account?', hi: 'क्या बैंक खाता है?', mr: 'बँक खाते आहे का?' },
  },
  isIncomeTaxPayer: {
    key: 'isIncomeTaxPayer',
    type: 'boolean',
    label: { en: 'Pay income tax?', hi: 'क्या आयकर देते हैं?', mr: 'आयकर भरता का?' },
  },
  isGovernmentEmployee: {
    key: 'isGovernmentEmployee',
    type: 'boolean',
    label: { en: 'Govt. employee (self or family)?', hi: 'सरकारी कर्मचारी (स्वयं या परिवार)?', mr: 'सरकारी कर्मचारी (स्वतः किंवा कुटुंब)?' },
  },
  isEPFOorESICorNPSMember: {
    key: 'isEPFOorESICorNPSMember',
    type: 'boolean',
    label: { en: 'Member of EPFO, ESIC, or NPS?', hi: 'EPFO, ESIC या NPS के सदस्य?', mr: 'EPFO, ESIC किंवा NPS सदस्य?' },
  },
  isStreetVendor: {
    key: 'isStreetVendor',
    type: 'boolean',
    label: { en: 'Work as street vendor?', hi: 'क्या रेहड़ी-पटरी विक्रेता हैं?', mr: 'फेरीवाला व्यवसाय आहे का?' },
  },
  isTraditionalArtisan: {
    key: 'isTraditionalArtisan',
    type: 'boolean',
    label: { en: 'Traditional artisan / craftsperson?', hi: 'क्या पारंपरिक कारीगर हैं?', mr: 'पारंपरिक कारागीर आहात का?' },
  },
  householdBreadwinnerDiedRecently: {
    key: 'householdBreadwinnerDiedRecently',
    type: 'boolean',
    label: { en: 'Main earner passed away recently?', hi: 'क्या हाल ही में मुख्य कमाने वाले का निधन हुआ?', mr: 'अलीकडे कुटुंबातील मुख्य कमावत्या व्यक्तीचे निधन झाले का?' },
  },
  wantsToStartBusiness: {
    key: 'wantsToStartBusiness',
    type: 'boolean',
    label: { en: 'Want to start a new business?', hi: 'क्या नया व्यवसाय शुरू करना चाहते हैं?', mr: 'नवीन व्यवसाय सुरू करायचा आहे का?' },
  },
};

export function getFieldLabel(field: string, lang: Lang): string {
  const meta = FIELD_META[field];
  if (meta) return meta.label[lang];
  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase())
    .trim();
}

export function getFieldMeta(field: string): FieldMeta {
  if (FIELD_META[field]) return FIELD_META[field];
  const looksBoolean = /^(is|has|wants)/i.test(field);
  const looksNumber = /(age|income|land|hectare|percent|number)/i.test(field);
  return {
    key: field,
    type: looksBoolean ? 'boolean' : looksNumber ? 'number' : 'text',
    label: {
      en: getFieldLabel(field, 'en'),
      hi: getFieldLabel(field, 'hi'),
      mr: getFieldLabel(field, 'mr'),
    },
  };
}

export function localizeText(value: Text | string | undefined, lang: Lang): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  return value[lang] || value.en || value.hi || value.mr || '';
}

export function localizeList(value: Record<Lang, string[]> | string[] | undefined, lang: Lang): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value.filter((x): x is string => typeof x === 'string');
  const picked = value[lang] || value.en || value.hi || value.mr || [];
  return Array.isArray(picked) ? picked.filter((x): x is string => typeof x === 'string') : [];
}

export function sanitizeUrl(raw: string | undefined): string {
  if (!raw || typeof raw !== 'string') return '';
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function getOfficialUrl(scheme: Scheme): string {
  return sanitizeUrl(scheme?.officialUrl);
}

export function getSafeSources(scheme: ExtendedScheme): string[] {
  if (!Array.isArray(scheme?.sources)) return [];
  return scheme.sources.map(sanitizeUrl).filter(Boolean);
}

export function getDisclaimerText(schemesData: SchemesDataFile, lang: Lang): string {
  return localizeText(schemesData?.disclaimer, lang);
}

const BLOCKED_FIELD_RE = /aadha?r|uid\b|pan\b|ifsc|account.?no|account.?num|bank.?num|phone|mobile|email|password|otp/i;

export function getProfileFieldDescriptions(schemesData: SchemesDataFile): Record<string, string> {
  const raw = schemesData?.profileFields;
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const cleaned: Record<string, string> = {};
  for (const [key, desc] of Object.entries(raw)) {
    if (!BLOCKED_FIELD_RE.test(key)) {
      cleaned[key] = typeof desc === 'string' ? desc : '';
    }
  }
  return cleaned;
}

export function getProfileFieldsFromData(schemesData: SchemesDataFile): string[] {
  const keys = Object.keys(getProfileFieldDescriptions(schemesData));
  return keys.length > 0 ? keys : CORE_FIELDS;
}

export function formatProfileValue(
  field: string,
  val: unknown,
  lang: Lang,
  yesText: string,
  noText: string
): string {
  if (val === undefined || val === null || val === '') return '';
  if (typeof val === 'boolean') return val ? yesText : noText;
  if (Array.isArray(val)) {
    const joined = val.filter((v) => v !== null && v !== undefined && v !== '').join(', ');
    if (!joined) return '';
    if (field === 'childrenAges') {
      const suffix = lang === 'hi' ? 'वर्ष' : lang === 'mr' ? 'वर्षे' : 'yrs';
      return `${joined} ${suffix}`;
    }
    return joined;
  }
  const meta = FIELD_META[field];
  if (meta?.options) {
    const match = meta.options.find((o) => o.value.toLowerCase() === String(val).toLowerCase());
    if (match) return match.label[lang];
  }
  if (field === 'annualHouseholdIncomeINR' && typeof val === 'number') {
    const suffix = lang === 'hi' ? '/साल' : lang === 'mr' ? '/वर्ष' : '/year';
    return `₹${val.toLocaleString('en-IN')} ${suffix}`;
  }
  if (field === 'monthlyIncomeINR' && typeof val === 'number') {
    const suffix = lang === 'hi' ? '/माह' : lang === 'mr' ? '/महिना' : '/month';
    return `₹${val.toLocaleString('en-IN')} ${suffix}`;
  }
  if (field === 'landHoldingHectares' && typeof val === 'number') {
    const suffix = lang === 'hi' ? 'हेक्टेयर' : lang === 'mr' ? 'हेक्टर' : 'ha';
    return `${val} ${suffix}`;
  }
  if (field === 'disabilityPercent' && typeof val === 'number') {
    return `${val}%`;
  }
  if (field === 'age' && typeof val === 'number') {
    const suffix = lang === 'hi' ? 'वर्ष' : lang === 'mr' ? 'वर्षे' : 'yrs';
    return `${val} ${suffix}`;
  }
  return String(val);
}

export function coerceFieldValue(field: string, raw: unknown): unknown {
  if (raw === undefined || raw === null || raw === '') return undefined;
  const meta = getFieldMeta(field);
  if (meta.type === 'boolean') {
    if (typeof raw === 'boolean') return raw;
    if (typeof raw === 'string') {
      const low = raw.trim().toLowerCase();
      if (low === 'true' || low === 'yes') return true;
      if (low === 'false' || low === 'no') return false;
    }
    return undefined;
  }
  if (meta.type === 'number') {
    const n = Number(raw);
    return Number.isFinite(n) ? n : undefined;
  }
  if (meta.type === 'numberArray') {
    if (Array.isArray(raw)) {
      const nums = raw.map((x) => Number(x)).filter((n) => Number.isFinite(n) && n >= 0);
      return nums.length > 0 ? nums : undefined;
    }
    if (typeof raw === 'string') {
      const nums = raw
        .split(/[,\s]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => Number(s))
        .filter((n) => Number.isFinite(n) && n >= 0);
      return nums.length > 0 ? nums : undefined;
    }
    return undefined;
  }
  return String(raw).trim();
}

export interface DemoPersona {
  id: string;
  name: Record<Lang, string>;
  summary: Record<Lang, string>;
  preferredLang: Lang;
  profile: Profile;
}

export const DEMO_PERSONAS: DemoPersona[] = [
  {
    id: 'meena',
    preferredLang: 'mr',
    name: {
      en: 'Meena (Maharashtra)',
      hi: 'मीना (महाराष्ट्र)',
      mr: 'मीना (महाराष्ट्र)',
    },
    summary: {
      en: '52 yr widow farmer · 0.8 ha · ₹72,000/yr · OBC · PHH card · No pucca house',
      hi: '52 वर्ष विधवा किसान · 0.8 हेक्टेयर · ₹72,000/साल · OBC · PHH कार्ड',
      mr: '52 वर्षे विधवा शेतकरी · 0.8 हेक्टर · ₹72,000/वर्ष · OBC · PHH कार्ड',
    },
    profile: {
      state: 'Maharashtra',
      areaType: 'rural',
      age: 52,
      gender: 'female',
      occupation: 'farmer',
      isFarmer: true,
      landHoldingHectares: 0.8,
      annualHouseholdIncomeINR: 72000,
      monthlyIncomeINR: 6000,
      socialCategory: 'OBC',
      isWidow: true,
      rationCardType: 'PHH',
      hasBankAccount: true,
      hasPuccaHouse: false,
      hasLPGConnection: true,
      isStreetVendor: false,
      isTraditionalArtisan: false,
      hasDisability: false,
      wantsToStartBusiness: false,
      isPregnantOrLactating: false,
      isIncomeTaxPayer: false,
      isGovernmentEmployee: false,
      isEPFOorESICorNPSMember: false,
      householdBreadwinnerDiedRecently: false,
    },
  },
  {
    id: 'ramesh',
    preferredLang: 'hi',
    name: {
      en: 'Ramesh (Uttar Pradesh)',
      hi: 'रमेश (उत्तर प्रदेश)',
      mr: 'रमेश (उत्तर प्रदेश)',
    },
    summary: {
      en: '28 yr male street vendor · Urban · ₹12,000/mo · PHH card',
      hi: '28 वर्ष पुरुष रेहड़ी-पटरी विक्रेता · शहरी · ₹12,000/माह · PHH कार्ड',
      mr: '28 वर्षे पुरुष फेरीवाला · शहरी · ₹12,000/महिना · PHH कार्ड',
    },
    profile: {
      state: 'Uttar Pradesh',
      areaType: 'urban',
      age: 28,
      gender: 'male',
      occupation: 'street vendor',
      isFarmer: false,
      monthlyIncomeINR: 12000,
      annualHouseholdIncomeINR: 144000,
      socialCategory: 'OBC',
      isWidow: false,
      rationCardType: 'PHH',
      hasBankAccount: true,
      hasPuccaHouse: false,
      hasLPGConnection: true,
      isStreetVendor: true,
      isTraditionalArtisan: false,
      hasDisability: false,
      wantsToStartBusiness: false,
      isPregnantOrLactating: false,
      isIncomeTaxPayer: false,
      isGovernmentEmployee: false,
      isEPFOorESICorNPSMember: false,
      householdBreadwinnerDiedRecently: false,
    },
  },
  {
    id: 'sunita',
    preferredLang: 'hi',
    name: {
      en: 'Sunita (Bihar)',
      hi: 'सुनीता (बिहार)',
      mr: 'सुनीता (बिहार)',
    },
    summary: {
      en: '24 yr pregnant SC woman · Rural · No LPG · AAY card',
      hi: '24 वर्ष गर्भवती SC महिला · ग्रामीण · गैस नहीं · AAY कार्ड',
      mr: '24 वर्षे गर्भवती SC महिला · ग्रामीण · गॅस नाही · AAY कार्ड',
    },
    profile: {
      state: 'Bihar',
      areaType: 'rural',
      age: 24,
      gender: 'female',
      occupation: 'homemaker',
      isFarmer: false,
      annualHouseholdIncomeINR: 60000,
      monthlyIncomeINR: 5000,
      socialCategory: 'SC',
      isWidow: false,
      rationCardType: 'AAY',
      hasBankAccount: true,
      hasPuccaHouse: false,
      hasLPGConnection: false,
      isStreetVendor: false,
      isTraditionalArtisan: false,
      hasDisability: false,
      wantsToStartBusiness: false,
      isPregnantOrLactating: true,
      isIncomeTaxPayer: false,
      isGovernmentEmployee: false,
      isEPFOorESICorNPSMember: false,
      householdBreadwinnerDiedRecently: false,
    },
  },
];
