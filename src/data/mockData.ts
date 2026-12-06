/** Bilingual (Marathi + English) curated Maharashtrian matrimonial profiles, prompt bank, and seed data. */
import { Locale } from '../i18n/LocaleContext';
import { Conversation, InterestItem, Profile, UserAccount } from '../types';

export interface PromptBankEntry {
  category: 'Values' | 'Lifestyle' | 'Family' | 'Future';
  question: string;
  placeholder: string;
}

const PROMPT_BANK_MR: PromptBankEntry[] = [
  {
    category: 'Values',
    question: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
    placeholder:
      'उदा. एक अशी खंबीर साथ जिथे आपण एकमेकांच्या करिअरला बळ देतो आणि रविवारची सकाळ निवांत गप्पांत घालवतो...',
  },
  {
    category: 'Family',
    question: 'रविवारच्या दुपारी आमच्या घरच्या जेवणाचे पान असे दिसते',
    placeholder:
      'उदा. आईच्या हातची गरमागरम पुरणपोळी, बाबांचे जुने मराठी भावगीत, आणि सगळ्यांच्या हसण्या-खिदळण्याने भरलेले घर...',
  },
  {
    category: 'Lifestyle',
    question: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
    placeholder:
      'उदा. संध्याकाळी फोन बाजूला ठेवून फिरायला जाणे, किंवा आठवड्यातून दोनदा एकत्र स्वयंपाक करणे...',
  },
  {
    category: 'Future',
    question: 'पुढच्या तीन वर्षांत मला आमचे आयुष्य असे पहायला आवडेल',
    placeholder:
      'उदा. पुस्तकांनी आणि रोपांनी सजलेले हवेशीर घर, मित्रपरिवारासोबत गप्पा आणि वर्षातून एक शांत सहल...',
  },
  {
    category: 'Values',
    question: 'मतभेद किंवा तणाव आल्यास मी कसा मार्ग काढतो / काढते',
    placeholder:
      'उदा. थोडा वेळ शांत राहून विचार करतो, आणि त्याच दिवशी संध्याकाळी चहासोबत मोकळेपणाने बोलून विषय मिटवतो...',
  },
];

const PROMPT_BANK_EN: PromptBankEntry[] = [
  {
    category: 'Values',
    question: 'What marriage means to me in one honest paragraph',
    placeholder:
      'e.g. A steady partnership where we root for each other’s ambitions and keep Sunday mornings unhurried...',
  },
  {
    category: 'Family',
    question: 'Our family table on a Sunday afternoon looks like',
    placeholder:
      'e.g. Warm puran poli made by Aai, Baba’s Marathi classics playing, and lively family debates over tea...',
  },
  {
    category: 'Lifestyle',
    question: 'A non-negotiable ritual I want to share with my partner',
    placeholder:
      'e.g. Evening walks without phones, or cooking dinner together twice a week...',
  },
  {
    category: 'Future',
    question: 'Where I hope we are three years from now',
    placeholder:
      'e.g. Settled in a sunlit home with books and plants, hosting friends, and planning an annual family trip...',
  },
  {
    category: 'Values',
    question: 'How I handle disagreement and stress',
    placeholder:
      'e.g. I take 20 minutes to cool off, then prefer talking it out calmly over tea the same evening...',
  },
];

export function getPromptBank(locale: Locale): PromptBankEntry[] {
  return locale === 'mr' ? PROMPT_BANK_MR : PROMPT_BANK_EN;
}

export const PROMPT_BANK = PROMPT_BANK_MR;

const CURATED_PROFILES_MR: Profile[] = [
  {
    id: 'p-ananya',
    name: 'अनाया देशमुख',
    age: 27,
    gender: 'Woman',
    height: '५\'५" (5\'5")',
    city: 'पुणे',
    hometown: 'कोल्हापूर',
    nativePlace: 'पन्हाळा, कोल्हापूर',
    mamakul: 'पाटील (सांगली)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'हिंदू',
    community: 'मराठा',
    subCommunity: '९६ कुळी मराठा',
    gotra: 'वसिष्ठ',
    rashi: 'कन्या',
    nakshatra: 'हस्त',
    manglik: 'No',
    motherTongue: 'मराठी',
    education: 'M.Des, NID अहमदाबाद',
    profession: 'वरिष्ठ प्रॉडक्ट डिझायनर',
    company: 'Razorpay',
    annualIncomeRange: '₹२८–३५ लाख',
    diet: 'Vegetarian',
    habits: 'निर्वेसनी • सकाळची फिल्टर कॉफी',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'आज सक्रिय',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'निवृत्त स्थापत्य अभियंता (कोल्हापूर)',
      motherOccupation: 'गृहिणी व समाजसेवा',
      siblings: '१ धाकटा भाऊ (सॉफ्टवेअर इंजिनिअर, पुणे)',
      familyValues: 'Moderate',
    },
    matchNote:
      'मला पुणे किंवा मुंबईमध्ये स्थायिक व्हायला आवडेल जेणेकरून दोन्हीकडील आई-वडिलांच्या जवळ राहता येईल. घरी शुद्ध शाकाहारी स्वयंपाकघर जपायची इच्छा आहे.',
    compatibilityScore: 95,
    sharedGround: ['पुणे / कोल्हापूर मुळे', 'शाकाहारी', 'डिझाइन व टेक क्षेत्र', '१ वर्षाचा कालावधी'],
    photos: [
      {
        id: 'an-1',
        url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
        caption: 'कोरेगाव पार्कमधील संध्याकाळची कॉफी',
      },
      {
        id: 'an-2',
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
        caption: 'कोथरूडमधील पॉटरी कार्यशाळा',
      },
      {
        id: 'an-3',
        url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
        caption: 'कोल्हापुरात दिवाळी फराळ आणि भाऊबीज',
      },
    ],
    prompts: [
      {
        id: 'an-p1',
        category: 'Values',
        question: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
        answer:
          'एक शांत, हसते-खेळते घर जिथे दोघांच्याही करिअरचा आदर केला जातो, दोन्ही कुटुंबांचे मनःपूर्वक स्वागत होते आणि वयाच्या साठीतही आपण एकमेकांची थट्टा-मस्करी करू शकतो.',
      },
      {
        id: 'an-p2',
        category: 'Family',
        question: 'रविवारच्या दुपारी आमच्या घरच्या जेवणाचे पान असे दिसते',
        answer:
          'आईने केलेली गरमागरम पुरणपोळी, बाबांचे शास्त्रीय रागांवरील किस्से आणि तीन पिढ्यांच्या रंगलेल्या गप्पा.',
      },
      {
        id: 'an-p3',
        category: 'Lifestyle',
        question: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
        answer:
          'काम सुरू करण्यापूर्वी एकत्र सकाळचा चहा-कॉफी घेणे आणि वर्षातून एकदा कोकण किंवा सह्याद्रीत निवांत भटकंती.',
      },
    ],
    familyTake: {
      authorName: 'रोहन देशमुख',
      relation: 'धाकटा भाऊ',
      quote:
        'अनाया आमच्या घराचा खरा आधार आहे—कोणत्याही अडचणीत शांत राहते, तिचा सेन्स ऑफ ह्युमर कमाल आहे आणि ती नाती मनापासून जपते.',
    },
    convoStarters: [
      'कोथरूडमधील तिच्या पॉटरी कार्यशाळेचा अनुभव विचारा',
      'पुण्यातील आवडत्या कॅफे आणि मिसळ ठिकाणांवर गप्पा मारा',
      'तिच्या बाबांना कोणते शास्त्रीय राग आवडतात ते विचारा',
    ],
  },
  {
    id: 'p-pranav',
    name: 'प्रणव जोशी',
    age: 30,
    gender: 'Man',
    height: '५\'११" (5\'11")',
    city: 'मुंबई',
    hometown: 'रत्नागिरी',
    nativePlace: 'गुहागर, रत्नागिरी',
    mamakul: 'गोखले (चिपळूण)',
    relocation: 'Flexible globally',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'हिंदू',
    community: 'मराठी',
    subCommunity: 'कोकणस्थ ब्राह्मण',
    gotra: 'भारद्वाज',
    rashi: 'मकर',
    nakshatra: 'श्रवण',
    manglik: 'Anshik',
    motherTongue: 'मराठी',
    education: 'MBA, IIM कोझिकोड',
    profession: 'उपाध्यक्ष, शाश्वत वित्त (Sustainable Finance)',
    company: 'Avendus Capital',
    annualIncomeRange: '₹४५–५५ लाख',
    diet: 'Vegetarian',
    habits: 'निर्वेसनी • मॅरेथॉन धावपटू',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: '२ तासांपूर्वी सक्रिय',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'सनदी लेखापाल (CA), दादर',
      motherOccupation: 'प्राध्यापिका (मराठी साहित्य)',
      siblings: '१ थोरली बहीण (विवाहित, मुंबई)',
      familyValues: 'Progressive',
    },
    matchNote:
      'कामानिमित्त महिन्यातून ४–५ दिवस प्रवास असतो, त्यामुळे समजूतदार, स्वतंत्र विचारांची आणि एकत्र असताना दर्जेदार वेळ देणारी जोडीदार मला आवडेल.',
    compatibilityScore: 91,
    sharedGround: ['समान कालावधी', 'शाकाहारी व निर्वेसनी', 'फिटनेस व वाचन', 'सत्यापित नोकरी'],
    photos: [
      {
        id: 'ka-1',
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
        caption: 'मुंबई हाफ मॅरेथॉननंतर मरीन ड्राइव्हवर',
      },
      {
        id: 'ka-2',
        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
        caption: 'दादरला रविवारचा कोकणी नाश्ता',
      },
    ],
    prompts: [
      {
        id: 'ka-p1',
        category: 'Values',
        question: 'मतभेद किंवा तणाव आल्यास मी कसा मार्ग काढतो / काढते',
        answer:
          'सकाळची धाव माझे मन शांत करते. कोणताही वाद रात्री झोपण्यापूर्वी किमान एकमेकांची बाजू ऐकून शांतपणे मिटवायचा माझा प्रयत्न असतो.',
      },
      {
        id: 'ka-p2',
        category: 'Future',
        question: 'पुढच्या तीन वर्षांत मला आमचे आयुष्य असे पहायला आवडेल',
        answer:
          'मुंबई किंवा पुण्यात मोकळ्या हवेच्या घरात राहणे, आठवड्याच्या शेवटी कोकण किंवा लोणावळ्याला जाणे आणि मित्रांना घरगुती उकडीच्या मोदकांची मेजवानी देणे.',
      },
    ],
    familyTake: {
      authorName: 'मीरा जोशी',
      relation: 'आई',
      quote:
        'प्रणव स्वयंपाक खूप छान करतो आणि कामाच्या कितीही गडबडीत असला तरी घरच्या प्रत्येक वाढदिवसाला आवर्जून हजर राहतो.',
    },
    convoStarters: [
      'त्याच्या मुंबई हाफ मॅरेथॉनच्या अनुभवाबद्दल विचारा',
      'उकडीच्या मोदकांची त्याची खास रेसिपी विचारा',
      'कोकणातील गुहागरच्या आवडत्या आठवणींबद्दल गप्पा मारा',
    ],
  },
  {
    id: 'p-sayali',
    name: 'सायली पाटील',
    age: 27,
    gender: 'Woman',
    height: '५\'४" (5\'4")',
    city: 'नाशिक',
    hometown: 'जळगाव',
    nativePlace: 'एरंडोल, जळगाव',
    mamakul: 'सूर्यवंशी (धुळे)',
    relocation: 'Open to relocate',
    managedBy: 'Parent / Guardian',
    timeline: 'Within 6 months',
    faith: 'हिंदू',
    community: 'मराठा',
    subCommunity: 'लेवा पाटील / मराठा',
    gotra: 'कश्यप',
    rashi: 'कर्क',
    nakshatra: 'पुष्य',
    manglik: 'No',
    motherTongue: 'मराठी',
    education: 'MD बालरोगतज्ज्ञ (Pediatrics), KEM मुंबई',
    profession: 'बालरोगतज्ज्ञ (Pediatrician)',
    company: 'सह्याद्री हॉस्पिटल, नाशिक',
    annualIncomeRange: '₹२४–३२ लाख',
    diet: 'Vegetarian',
    habits: 'निर्वेसनी • वाचन व स्केचिंग',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'आज सक्रिय',
    privacyMode: 'Blurred Until Interest',
    familyBackground: {
      fatherOccupation: 'जिल्हा शल्यचिकित्सक (निवृत्त), जळगाव',
      motherOccupation: 'प्राचार्य, ज्युनियर कॉलेज',
      siblings: '१ थोरला भाऊ (कार्डिओलॉजिस्ट, पुणे)',
      familyValues: 'Traditional',
    },
    matchNote:
      'हे प्रोफाइल सायली आणि तिचे आई-वडील मिळून पाहतात. स्वीकारलेल्या सर्व संवादांना सायली स्वतः उत्तर देते.',
    compatibilityScore: 90,
    sharedGround: ['शाकाहारी', 'निर्वेसनी', 'कौटुंबिक संस्कार', 'सत्यापित वैद्यकीय पदवी'],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80',
        caption: 'नाशिकमधील साहित्य संमेलनाची सकाळ',
      },
      {
        id: 'me-2',
        url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
        caption: 'ड्युटीनंतरची कॉफी व स्केचबुक',
      },
    ],
    prompts: [
      {
        id: 'me-p1',
        category: 'Values',
        question: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
        answer:
          'हॉस्पिटलच्या वेळा कधीकधी अनिश्चित असतात, त्यामुळे समजूतदारपणा, आपुलकी आणि साध्या-सोप्या संध्याकाळचा आनंद घेणारा जोडीदार मला मोलाचा वाटतो.',
      },
      {
        id: 'me-p2',
        category: 'Lifestyle',
        question: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
        answer:
          'कोणताही हिशोब न ठेवता दोन्हीकडील सण-समारंभ एकत्र साजरे करणे—एकत्र असल्यावर प्रत्येक सणाचा आनंद दुप्पट होतो.',
      },
    ],
    familyTake: {
      authorName: 'डॉ. अरविंद पाटील',
      relation: 'वडील',
      quote:
        'सायलीने वैद्यकीय शिक्षणासोबतच घरातील जिव्हाळा आणि सौम्य स्वभाव जपला आहे. आम्हाला सुसंस्कृत व मनमिळाऊ कुटुंबाची अपेक्षा आहे.',
    },
    convoStarters: [
      'नाशिकमधील तिच्या आवडत्या कॉफी किंवा वाचनाच्या जागेबद्दल विचारा',
      'रंगांशी आणि स्केचिंगशी तिची आवड कशी जुळली ते विचारा',
      'व्यस्त कामातून कुटुंबासाठी वेळ कसा काढता यावर गप्पा मारा',
    ],
  },
  {
    id: 'p-omkar',
    name: 'ओंकार कुलकर्णी',
    age: 31,
    gender: 'Man',
    height: '५\'१०" (5\'10")',
    city: 'पुणे',
    hometown: 'छत्रपती संभाजीनगर',
    nativePlace: 'पैठण, छत्रपती संभाजीनगर',
    mamakul: 'देशपांडे (बीड)',
    relocation: 'Prefer same city',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'हिंदू',
    community: 'मराठी',
    subCommunity: 'देशस्थ ब्राह्मण',
    gotra: 'अत्रि',
    rashi: 'मिथुन',
    nakshatra: 'मृगशिरा',
    manglik: 'Do not believe',
    motherTongue: 'मराठी',
    education: 'MS Computer Science, Georgia Tech',
    profession: 'स्टाफ एमएल इंजिनिअर (Staff ML Engineer)',
    company: 'Atlassian, पुणे',
    annualIncomeRange: '₹५५–७० लाख',
    diet: 'Vegetarian',
    habits: 'निर्वेसनी • बासरी वादक',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: '१ दिवसापूर्वी सक्रिय',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'सिव्हिल इंजिनिअर, छत्रपती संभाजीनगर',
      motherOccupation: 'शास्त्रीय संगीत शिक्षिका',
      siblings: '१ थोरली बहीण (पुण्यात आर्किटेक्ट)',
      familyValues: 'Moderate',
    },
    matchNote:
      'शांत, पुस्तकांनी भरलेले घर मला आवडते. जिज्ञासू, प्रेमळ आणि आयुष्याचा समतोल जपणारी जोडीदार शोधत आहे.',
    compatibilityScore: 96,
    sharedGround: ['पुणे', 'शाकाहारी', 'संगीत व वाचन', '१ वर्षाचा कालावधी'],
    photos: [
      {
        id: 'si-1',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
        caption: 'पुण्यातील प्रभात रोडवर संध्याकाळची फेरफटका',
      },
      {
        id: 'si-2',
        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80',
        caption: 'सवाई गंधर्व भीमसेन महोत्सवातील सकाळ',
      },
    ],
    prompts: [
      {
        id: 'si-p1',
        category: 'Family',
        question: 'रविवारच्या दुपारी आमच्या घरच्या जेवणाचे पान असे दिसते',
        answer:
          'वरणाचा भात, साजूक तूप, कुरकुरीत बटाट्याची भाजी, आणि आजीचे जुन्या पैठणचे किस्से.',
      },
      {
        id: 'si-p2',
        category: 'Values',
        question: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
        answer:
          'दररोज त्याच जोडीदाराची निवड करणे—छोटे आनंद साजरे करणे, एकमेकांच्या स्वातंत्र्याचा आदर करणे आणि सोबत अधिक समजूतदार होणे.',
      },
    ],
    familyTake: {
      authorName: 'अपूर्वा कुलकर्णी',
      relation: 'थोरली बहीण',
      quote:
        'ओंकार कोणत्याही परिस्थितीत शांत असतो आणि घरची मस्त अद्रक-वेलची चहा आणि कांदेपोहे सगळ्यांपेक्षा उत्तम बनवतो.',
    },
    convoStarters: [
      'सवाई गंधर्व महोत्सवातील त्याच्या आवडत्या मैफिलीबद्दल विचारा',
      'प्रभात रोड व कोथरूडमधील आवडत्या खाद्यपदार्थांवर गप्पा मारा',
      'तो किती वर्षांपासून बासरी शिकतो आहे ते विचारा',
    ],
  },
  {
    id: 'p-tanvi',
    name: 'तन्वी सावंत',
    age: 28,
    gender: 'Woman',
    height: '५\'५" (5\'5")',
    city: 'नागपूर',
    hometown: 'सिंधुदुर्ग',
    nativePlace: 'सावंतवाडी, सिंधुदुर्ग',
    mamakul: 'राणे (वेंगुर्ला)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: '1–2 years',
    faith: 'हिंदू',
    community: 'मराठा',
    subCommunity: 'कुणबी / मराठा',
    gotra: 'कौशिक',
    rashi: 'तूळ',
    nakshatra: 'स्वाती',
    manglik: 'No',
    motherTongue: 'मराठी',
    education: 'B.Arch, VNIT नागपूर',
    profession: 'पर्यावरणपूरक वास्तुविशारद (Sustainable Architect)',
    company: 'माती व मान्सून स्टुडिओ',
    annualIncomeRange: '₹१८–२४ लाख',
    diet: 'Eggetarian',
    habits: 'निर्वेसनी • सह्याद्री ट्रेकिंग',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'आज सक्रिय',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'वन विभाग अधिकारी (निवृत्त)',
      motherOccupation: 'शाळा मुख्याध्यापिका',
      siblings: 'एकुलती एक',
      familyValues: 'Progressive',
    },
    matchNote:
      'माझे काम नागपुरात असले तरी पुणे किंवा कोल्हापूरला स्थलांतर करण्यास मी तयार आहे. निसर्ग, वास्तुकला आणि साधेपणा आवडणारा जोडीदार हवा.',
    compatibilityScore: 88,
    sharedGround: ['स्थापत्य व कला', 'ट्रेकिंग आवड', 'स्थलांतरास तयार', 'सत्यापित प्रोफाइल'],
    photos: [
      {
        id: 'ta-1',
        url: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=80',
        caption: 'सावंतवाडीच्या लाकडी खेळण्यांच्या कारागिरांसोबत',
      },
      {
        id: 'ta-2',
        url: 'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?auto=format&fit=crop&w=900&q=80',
        caption: 'साइट व्हिजिटनंतर संध्याकाळचा चहा',
      },
    ],
    prompts: [
      {
        id: 'ta-p1',
        category: 'Lifestyle',
        question: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
        answer:
          'दर पावसाळ्यात सह्याद्रीतील एका किल्ल्यावर ट्रेक करणे आणि घरी परतल्यावर गरमागरम भजी व आल्याचा चहा.',
      },
      {
        id: 'ta-p2',
        category: 'Values',
        question: 'मतभेद किंवा तणाव आल्यास मी कसा मार्ग काढतो / काढते',
        answer:
          'मुद्दे बाजूला लिहून शांतपणे बोलणे—मला वरवरच्या गोड बोलण्यापेक्षा प्रामाणिक संवाद जास्त महत्त्वाचा वाटतो.',
      },
    ],
    familyTake: {
      authorName: 'सुनिता सावंत',
      relation: 'आई',
      quote:
        'तन्वी खूप संवेदनशील आहे; जुन्या वस्तू, पारंपरिक कला आणि घरची माणसे ती मनापासून जपते.',
    },
    convoStarters: [
      'सह्याद्रीतील तिच्या आवडत्या किल्ल्याबद्दल विचारा',
      'पर्यावरणपूरक घर डिझाइन करण्यामागची तिची कल्पना जाणून घ्या',
      'सावंतवाडीच्या खाऊ व संस्कृतीबद्दल गप्पा मारा',
    ],
  },
];

const CURATED_PROFILES_EN: Profile[] = [
  {
    id: 'p-ananya',
    name: 'Ananya Deshmukh',
    age: 27,
    gender: 'Woman',
    height: '5\'5"',
    city: 'Pune',
    hometown: 'Kolhapur',
    nativePlace: 'Panhala, Kolhapur',
    mamakul: 'Patil (Sangli)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: '96 Kuli Maratha',
    gotra: 'Vasishtha',
    rashi: 'Kanya',
    nakshatra: 'Hasta',
    manglik: 'No',
    motherTongue: 'Marathi',
    education: 'M.Des, NID Ahmedabad',
    profession: 'Senior Product Designer',
    company: 'Razorpay',
    annualIncomeRange: '₹28–35 LPA',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Morning filter coffee',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active today',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'Retired Civil Engineer (Kolhapur)',
      motherOccupation: 'Homemaker & Community Volunteer',
      siblings: '1 younger brother (Software Engineer, Pune)',
      familyValues: 'Moderate',
    },
    matchNote:
      'I care deeply about staying close to both sets of parents in Pune or Mumbai and keeping a vegetarian kitchen at home.',
    compatibilityScore: 95,
    sharedGround: ['Pune / Kolhapur roots', 'Vegetarian', 'Design & Tech', 'Within 1 year'],
    photos: [
      {
        id: 'an-1',
        url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
        caption: 'Evening coffee in Koregaon Park, Pune',
      },
      {
        id: 'an-2',
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
        caption: 'Weekend pottery workshop in Kothrud',
      },
      {
        id: 'an-3',
        url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
        caption: 'Diwali faral with cousins in Kolhapur',
      },
    ],
    prompts: [
      {
        id: 'an-p1',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Building a calm, humorous home where both careers are taken seriously, both families feel welcomed without pressure, and we still tease each other at 60.',
      },
      {
        id: 'an-p2',
        category: 'Family',
        question: 'Our family table on a Sunday afternoon looks like',
        answer:
          'Warm puran poli made by Aai, my father quizzing everyone on classical ragas, and three generations laughing together.',
      },
      {
        id: 'an-p3',
        category: 'Lifestyle',
        question: 'A non-negotiable ritual I want to share with my partner',
        answer:
          'Morning chai or filter coffee together before the workday starts, and an annual quiet trip to Konkan or the Sahyadris.',
      },
    ],
    familyTake: {
      authorName: 'Rohan Deshmukh',
      relation: 'Younger Brother',
      quote:
        'Ananya is the person everyone in our family calls during a crisis—zero drama, sharp wit, and fiercely loyal.',
    },
    convoStarters: [
      'Ask about her pottery workshop in Kothrud',
      'Swap favorite Pune café and misal spots',
      'Ask which classical raga her father quizzes everyone on',
    ],
  },
  {
    id: 'p-pranav',
    name: 'Pranav Joshi',
    age: 30,
    gender: 'Man',
    height: '5\'11"',
    city: 'Mumbai',
    hometown: 'Ratnagiri',
    nativePlace: 'Guhagar, Ratnagiri',
    mamakul: 'Gokhale (Chiplun)',
    relocation: 'Flexible globally',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: 'Kokanastha Brahmin',
    gotra: 'Bharadwaj',
    rashi: 'Makar',
    nakshatra: 'Shravan',
    manglik: 'Anshik',
    motherTongue: 'Marathi',
    education: 'MBA, IIM Kozhikode',
    profession: 'VP, Sustainable Finance',
    company: 'Avendus Capital',
    annualIncomeRange: '₹45–55 LPA',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Marathon runner',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active 2h ago',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'Chartered Accountant (Dadar, Mumbai)',
      motherOccupation: 'Marathi Literature Professor',
      siblings: '1 elder sister (married, Mumbai)',
      familyValues: 'Progressive',
    },
    matchNote:
      'I travel 4–5 days a month for work, so I’m looking for someone independent who values quality time when we’re in town.',
    compatibilityScore: 91,
    sharedGround: ['Same timeline', 'Vegetarian & Non-smoker', 'Fitness & Reading', 'Verified Work'],
    photos: [
      {
        id: 'ka-1',
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
        caption: 'After the Mumbai Half Marathon at Marine Drive',
      },
      {
        id: 'ka-2',
        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
        caption: 'Sunday Konkani breakfast in Dadar',
      },
    ],
    prompts: [
      {
        id: 'ka-p1',
        category: 'Values',
        question: 'How I handle disagreement and stress',
        answer:
          'A morning run clears my head. I never let an argument drag past bedtime without at least hearing each other out calmly.',
      },
      {
        id: 'ka-p2',
        category: 'Future',
        question: 'Where I hope we are three years from now',
        answer:
          'Living in an airy apartment in Mumbai or Pune, weekend drives to Konkan or Lonavala, and hosting friends for homemade ukdiche modak.',
      },
    ],
    familyTake: {
      authorName: 'Meera Joshi',
      relation: 'Mother',
      quote:
        'Pranav cooks better than he admits and never misses a family birthday, even during busy work travel.',
    },
    convoStarters: [
      'Ask about his Mumbai Half Marathon experience',
      'Ask for his secret ukdiche modak recipe',
      'Talk about favorite beaches and memories from Guhagar',
    ],
  },
  {
    id: 'p-sayali',
    name: 'Sayali Patil',
    age: 27,
    gender: 'Woman',
    height: '5\'4"',
    city: 'Nashik',
    hometown: 'Jalgaon',
    nativePlace: 'Erandol, Jalgaon',
    mamakul: 'Suryawanshi (Dhule)',
    relocation: 'Open to relocate',
    managedBy: 'Parent / Guardian',
    timeline: 'Within 6 months',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: 'Leva Patil / Maratha',
    gotra: 'Kashyap',
    rashi: 'Karka',
    nakshatra: 'Pushya',
    manglik: 'No',
    motherTongue: 'Marathi',
    education: 'MD Pediatrics, KEM Mumbai',
    profession: 'Pediatrician',
    company: 'Sahyadri Hospital, Nashik',
    annualIncomeRange: '₹24–32 LPA',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Reading & Sketching',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active today',
    privacyMode: 'Blurred Until Interest',
    familyBackground: {
      fatherOccupation: 'Retired Civil Surgeon, Jalgaon',
      motherOccupation: 'Junior College Principal',
      siblings: '1 elder brother (Cardiologist, Pune)',
      familyValues: 'Traditional',
    },
    matchNote:
      'Profile is co-managed by Sayali and her parents. Sayali responds personally to all accepted chats.',
    compatibilityScore: 90,
    sharedGround: ['Vegetarian', 'Non-smoker', 'Family-oriented', 'Verified Medical Degree'],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80',
        caption: 'Morning at Nashik Literature Festival',
      },
      {
        id: 'me-2',
        url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=900&q=80',
        caption: 'Off-duty coffee & sketchbook',
      },
    ],
    prompts: [
      {
        id: 'me-p1',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Hospital shifts can be unpredictable, so I value patience, warmth, and a partner who finds joy in small, ordinary evenings.',
      },
      {
        id: 'me-p2',
        category: 'Lifestyle',
        question: 'A non-negotiable ritual I want to share with my partner',
        answer:
          'Celebrating festivals with both families without keeping score—every occasion feels richer together.',
      },
    ],
    familyTake: {
      authorName: 'Dr. Arvind Patil',
      relation: 'Father',
      quote:
        'Sayali has balanced demanding medical training with remarkable gentleness. We are looking for a warm, grounded family.',
    },
    convoStarters: [
      'Ask about her favorite reading spot or café in Nashik',
      'Ask how she got into sketching alongside medicine',
      'Share how you balance demanding workweeks with family time',
    ],
  },
  {
    id: 'p-omkar',
    name: 'Omkar Kulkarni',
    age: 31,
    gender: 'Man',
    height: '5\'10"',
    city: 'Pune',
    hometown: 'Chhatrapati Sambhajinagar',
    nativePlace: 'Paithan, Chhatrapati Sambhajinagar',
    mamakul: 'Deshpande (Beed)',
    relocation: 'Prefer same city',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: 'Deshastha Brahmin',
    gotra: 'Atri',
    rashi: 'Mithun',
    nakshatra: 'Mrigashira',
    manglik: 'Do not believe',
    motherTongue: 'Marathi',
    education: 'MS Computer Science, Georgia Tech',
    profession: 'Staff ML Engineer',
    company: 'Atlassian, Pune',
    annualIncomeRange: '₹55–70 LPA',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Classical flute player',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active 1d ago',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'Civil Engineer, Chhatrapati Sambhajinagar',
      motherOccupation: 'Classical Music Teacher',
      siblings: '1 elder sister (Architect, Pune)',
      familyValues: 'Moderate',
    },
    matchNote:
      'I’m happiest in a quiet, book-filled home. Looking for someone curious, kind, and balanced.',
    compatibilityScore: 96,
    sharedGround: ['Pune', 'Vegetarian', 'Music & Reading', 'Within 1 year'],
    photos: [
      {
        id: 'si-1',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
        caption: 'Evening walk on Prabhat Road, Pune',
      },
      {
        id: 'si-2',
        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80',
        caption: 'Morning session at Sawai Gandharva festival',
      },
    ],
    prompts: [
      {
        id: 'si-p1',
        category: 'Family',
        question: 'Our family table on a Sunday afternoon looks like',
        answer:
          'Varan bhaat with pure ghee, crispy batata bhaji, and my grandmother’s stories from old Paithan.',
      },
      {
        id: 'si-p2',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Choosing the same teammate every day—celebrating small wins, respecting each other’s space, and growing kinder together.',
      },
    ],
    familyTake: {
      authorName: 'Apurva Kulkarni',
      relation: 'Elder Sister',
      quote:
        'Omkar stays calm in every situation and makes the best ginger-cardamom chai and kande pohe in the family.',
    },
    convoStarters: [
      'Ask about his favorite Sawai Gandharva performance',
      'Swap Prabhat Road and Kothrud food recommendations',
      'Ask how long he has been playing the bansuri flute',
    ],
  },
  {
    id: 'p-tanvi',
    name: 'Tanvi Sawant',
    age: 28,
    gender: 'Woman',
    height: '5\'5"',
    city: 'Nagpur',
    hometown: 'Sindhudurg',
    nativePlace: 'Sawantwadi, Sindhudurg',
    mamakul: 'Rane (Vengurla)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: '1–2 years',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: 'Kunbi / Maratha',
    gotra: 'Kaushik',
    rashi: 'Tula',
    nakshatra: 'Swati',
    manglik: 'No',
    motherTongue: 'Marathi',
    education: 'B.Arch, VNIT Nagpur',
    profession: 'Sustainable Architect',
    company: 'Mati & Monsoon Studio',
    annualIncomeRange: '₹18–24 LPA',
    diet: 'Eggetarian',
    habits: 'Non-smoker • Sahyadri Trekker',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active today',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'Retired Forest Department Officer',
      motherOccupation: 'School Principal',
      siblings: 'Only child',
      familyValues: 'Progressive',
    },
    matchNote:
      'Though my studio is in Nagpur, I am open to relocating to Pune or Kolhapur. Looking for someone grounded who loves nature and craft.',
    compatibilityScore: 88,
    sharedGround: ['Architecture & Craft', 'Trekking', 'Open to relocate', 'Verified Profile'],
    photos: [
      {
        id: 'ta-1',
        url: 'https://images.unsplash.com/photo-1524250502761-1ac6f2e30d43?auto=format&fit=crop&w=900&q=80',
        caption: 'With wooden toy artisans in Sawantwadi',
      },
      {
        id: 'ta-2',
        url: 'https://images.unsplash.com/photo-1517365830460-955ce3ccd263?auto=format&fit=crop&w=900&q=80',
        caption: 'Post-site-visit evening chai',
      },
    ],
    prompts: [
      {
        id: 'ta-p1',
        category: 'Lifestyle',
        question: 'A non-negotiable ritual I want to share with my partner',
        answer:
          'At least one Sahyadri fort trek every monsoon followed by hot bhajiya and ginger tea back home.',
      },
      {
        id: 'ta-p2',
        category: 'Values',
        question: 'How I handle disagreement and stress',
        answer:
          'Writing down what actually matters and talking openly—I value honest dialogue over polite avoidance.',
      },
    ],
    familyTake: {
      authorName: 'Sunita Sawant',
      relation: 'Mother',
      quote:
        'Tanvi is deeply empathetic and cherishes traditional crafts, family bonds, and simple living.',
    },
    convoStarters: [
      'Ask about her favorite Sahyadri fort trek',
      'Ask what inspires her sustainable architecture projects',
      'Chat about Sawantwadi culture and Konkani cuisine',
    ],
  },
];

const INITIAL_USER_MR: UserAccount = {
  emailOrPhone: 'aditya.kulkarni@example.com',
  membership: 'Free',
  billingCycle: 'monthly',
  dailyIntrosRemaining: 6,
  priorityNotesRemaining: 1,
  shortlistedByCount: 4,
  preferences: {
    ageRange: [25, 31],
    cities: ['पुणे', 'मुंबई', 'नाशिक', 'नागपूर'],
    faiths: ['हिंदू'],
    subCommunities: ['कोणतीही'],
    diets: ['Vegetarian', 'Eggetarian'],
    manglikPreference: 'Any',
    familyValues: ['Moderate', 'Progressive'],
    verifiedOnly: true,
    timeline: 'Within 1 year',
  },
  profile: {
    id: 'me-aditya',
    name: 'आदित्य कुलकर्णी',
    age: 29,
    gender: 'Man',
    height: '५\'१०" (5\'10")',
    city: 'पुणे',
    hometown: 'सातारा',
    nativePlace: 'वाई, सातारा',
    mamakul: 'जोशी (कराड)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'हिंदू',
    community: 'मराठी',
    subCommunity: 'देशस्थ ब्राह्मण',
    gotra: 'कश्यप',
    rashi: 'वृषभ',
    nakshatra: 'रोहिणी',
    manglik: 'No',
    motherTongue: 'मराठी',
    education: 'B.Tech, COEP पुणे / IIM बंगळुरू',
    profession: 'प्रमुख प्रॉडक्ट मॅनेजर (Principal PM)',
    company: 'Swiggy',
    annualIncomeRange: '₹४२–५५ लाख',
    diet: 'Vegetarian',
    habits: 'निर्वेसनी • सिंहगड ट्रेकिंग व सायकलिंग',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'ऑनलाइन',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'निवृत्त बँक व्यवस्थापक (सातारा)',
      motherOccupation: 'मराठी प्राध्यापिका',
      siblings: '१ धाकटी बहीण (विवाहित, मुंबई)',
      familyValues: 'Moderate',
    },
    matchNote:
      'मला पुण्यातील कामाचा वेग आवडतो तसेच साताऱ्यातील कौटुंबिक ओलावा तितकाच प्रिय आहे. समजूतदारपणा, विनोदबुद्धी आणि प्रामाणिक संवादावर आधारलेली बरोबरीची साथ मला हवी आहे.',
    compatibilityScore: 100,
    sharedGround: [],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
        caption: 'रविवारी सकाळी सिंहगड रोडवर सायकलिंग',
      },
      {
        id: 'me-2',
        url: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=900&q=80',
        caption: 'बहिणीच्या लग्नातील कौटुंबिक सोहळा, सातारा',
      },
    ],
    prompts: [
      {
        id: 'me-p1',
        category: 'Values',
        question: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
        answer:
          'अशी खंबीर साथ जी सामान्य मंगळवारही आल्हाददायक बनवते, समान मूल्ये जपते आणि चूक झाल्यास प्रेमाने समजावून सांगायला मागेपुढे पाहत नाही.',
      },
      {
        id: 'me-p2',
        category: 'Lifestyle',
        question: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
        answer:
          'शुक्रवारी संध्याकाळी छान गाणी लावून एकत्र स्वयंपाक करणे आणि रोज संध्याकाळी फोनशिवाय फिरायला जाणे.',
      },
    ],
    familyTake: {
      authorName: 'कविता कुलकर्णी',
      relation: 'बहीण',
      quote:
        'आदित्य अत्यंत समजूतदार आणि विश्वासू आहे—सगळ्यांचा चहा गरम आहे का हे तो स्वतःच्या आधी पाहतो.',
    },
    convoStarters: [],
  },
};

const INITIAL_USER_EN: UserAccount = {
  emailOrPhone: 'aditya.kulkarni@example.com',
  membership: 'Free',
  billingCycle: 'monthly',
  dailyIntrosRemaining: 6,
  priorityNotesRemaining: 1,
  shortlistedByCount: 4,
  preferences: {
    ageRange: [25, 31],
    cities: ['Pune', 'Mumbai', 'Nashik', 'Nagpur'],
    faiths: ['Hindu'],
    subCommunities: ['Any'],
    diets: ['Vegetarian', 'Eggetarian'],
    manglikPreference: 'Any',
    familyValues: ['Moderate', 'Progressive'],
    verifiedOnly: true,
    timeline: 'Within 1 year',
  },
  profile: {
    id: 'me-aditya',
    name: 'Aditya Kulkarni',
    age: 29,
    gender: 'Man',
    height: '5\'10"',
    city: 'Pune',
    hometown: 'Satara',
    nativePlace: 'Wai, Satara',
    mamakul: 'Joshi (Karad)',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Marathi',
    subCommunity: 'Deshastha Brahmin',
    gotra: 'Kashyap',
    rashi: 'Vrishabh',
    nakshatra: 'Rohini',
    manglik: 'No',
    motherTongue: 'Marathi',
    education: 'B.Tech, COEP Pune / IIM Bangalore',
    profession: 'Principal Product Manager',
    company: 'Swiggy',
    annualIncomeRange: '₹42–55 LPA',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Sinhagad trekker & cyclist',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Online',
    privacyMode: 'Open to Verified',
    familyBackground: {
      fatherOccupation: 'Retired Bank Manager (Satara)',
      motherOccupation: 'Marathi Professor',
      siblings: '1 younger sister (married, Mumbai)',
      familyValues: 'Moderate',
    },
    matchNote:
      'I love my work in Pune, value deep family warmth in Satara, and am looking for an equal partnership built on humor and honesty.',
    compatibilityScore: 100,
    sharedGround: [],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
        caption: 'Sunday morning ride near Sinhagad Road, Pune',
      },
      {
        id: 'me-2',
        url: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=900&q=80',
        caption: 'Sister’s wedding celebration in Satara',
      },
    ],
    prompts: [
      {
        id: 'me-p1',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Having someone in your corner who makes ordinary Tuesdays feel warm, shares your core values, and isn’t afraid to tell you when you’re wrong.',
      },
      {
        id: 'me-p2',
        category: 'Lifestyle',
        question: 'A non-negotiable ritual I want to share with my partner',
        answer:
          'Cooking dinner together with good music on Fridays and taking an unplugged walk every evening.',
      },
    ],
    familyTake: {
      authorName: 'Kavita Kulkarni',
      relation: 'Sister',
      quote:
        'Aditya is thoughtful, fiercely reliable, and always checks that everyone else’s chai is hot before sitting down.',
    },
    convoStarters: [],
  },
};

export function getCuratedProfiles(locale: Locale): Profile[] {
  return locale === 'mr' ? CURATED_PROFILES_MR : CURATED_PROFILES_EN;
}

export function getInitialUser(locale: Locale): UserAccount {
  return locale === 'mr' ? INITIAL_USER_MR : INITIAL_USER_EN;
}

export function getInitialInterests(locale: Locale): InterestItem[] {
  const profiles = getCuratedProfiles(locale);
  if (locale === 'mr') {
    return [
      {
        id: 'int-1',
        profile: profiles[0],
        direction: 'received',
        anchoredTarget: 'प्रश्न: "जोडीदारासोबत जपायची माझी एक आवडती सवय"',
        note: 'शुक्रवारी संध्याकाळी एकत्र स्वयंपाक आणि फोनशिवाय फिरायला जाणे—हे तर माझ्याही मनासारखे आहे! पुण्यातील आवडत्या वॉकिंग रूट्सबद्दल गप्पा मारायला आवडेल.',
        timestamp: '२ तासांपूर्वी',
        status: 'pending',
        isPriority: true,
      },
      {
        id: 'int-2',
        profile: profiles[2],
        direction: 'received',
        anchoredTarget: 'फोटो: "बहिणीच्या लग्नातील कौटुंबिक सोहळा, सातारा"',
        note: 'नमस्कार आदित्य! आमचे कुटुंबही मूळचे महाराष्ट्रातील आणि शाकाहारी जीवनशैली मानणारे आहे. तुमच्या प्रोफाइलमधील पारदर्शकता खूप आवडली.',
        timestamp: 'काल',
        status: 'pending',
      },
    ];
  }

  return [
    {
      id: 'int-1',
      profile: profiles[0],
      direction: 'received',
      anchoredTarget: 'Prompt: "A non-negotiable ritual I want to share with my partner"',
      note: 'Friday evening cooking + unplugged walks sounds like my exact idea of peace. Would love to swap favorite Pune walk routes!',
      timestamp: '2 hours ago',
      status: 'pending',
      isPriority: true,
    },
    {
      id: 'int-2',
      profile: profiles[2],
      direction: 'received',
      anchoredTarget: 'Photo: "Sister’s wedding celebration in Satara"',
      note: 'Hello Aditya! We appreciate your grounded family values and vegetarian lifestyle. Would be glad to connect.',
      timestamp: 'Yesterday',
      status: 'pending',
    },
  ];
}

export function getInitialConversations(locale: Locale): Conversation[] {
  const profiles = getCuratedProfiles(locale);
  if (locale === 'mr') {
    return [
      {
        id: 'conv-1',
        profile: profiles[3],
        turn: 'yours',
        lastActive: '१४ मिनिटांपूर्वी',
        anchoredContext: 'पसंती: "रविवारच्या दुपारी आमच्या घरच्या जेवणाचे पान असे दिसते"',
        weMetStatus: 'not_yet',
        messages: [
          {
            id: 'm-1',
            sender: 'system',
            text: 'तुम्ही आणि ओंकार समान मूल्ये व पुण्यातील जीवनावर जोडले गेलात.',
            timestamp: 'काल, संध्या. ६:१०',
          },
          {
            id: 'm-2',
            sender: 'them',
            text: 'नमस्कार आदित्य! तुम्हीही पुण्यात आहात आणि सिंहगड रोडला सायकलिंग करता हे वाचले. तुम्ही प्रभात रोडजवळचे नवीन फिल्टर कॉफीचे ठिकाण पाहिले आहे का?',
            timestamp: 'काल, संध्या. ६:१५',
            anchoredTo: 'फोटो: रविवारी सकाळी सिंहगड रोडवर सायकलिंग',
          },
          {
            id: 'm-3',
            sender: 'me',
            text: 'अद्याप नाही! मी सहसा वैशालीला जातो, पण राइडनंतरच्या कॉफीसाठी नक्कीच नवीन ठिकाण पाहायला आवडेल.',
            timestamp: 'काल, संध्या. ७:०२',
          },
          {
            id: 'm-4',
            sender: 'them',
            text: 'या शनिवारी सकाळी वेळ असल्यास नक्की भेटूयात!',
            timestamp: 'आज, सकाळी ९:४०',
          },
        ],
      },
    ];
  }

  return [
    {
      id: 'conv-1',
      profile: profiles[3],
      turn: 'yours',
      lastActive: '14m ago',
      anchoredContext: 'Liked: "Our family table on a Sunday afternoon looks like"',
      weMetStatus: 'not_yet',
      messages: [
        {
          id: 'm-1',
          sender: 'system',
          text: 'You and Omkar connected over shared values & Pune life.',
          timestamp: 'Yesterday, 6:10 PM',
        },
        {
          id: 'm-2',
          sender: 'them',
          text: 'Hey Aditya! Saw you’re also in Pune and ride near Sinhagad Road. Have you tried the new filter coffee spot near Prabhat Road?',
          timestamp: 'Yesterday, 6:15 PM',
          anchoredTo: 'Photo: Sunday morning ride near Sinhagad Road, Pune',
        },
        {
          id: 'm-3',
          sender: 'me',
          text: 'Not yet! Usually stop at Vaishali, but always open to upgrading my post-ride coffee.',
          timestamp: 'Yesterday, 7:02 PM',
        },
        {
          id: 'm-4',
          sender: 'them',
          text: 'Definitely worth a visit this weekend if you’re free Saturday morning!',
          timestamp: 'Today, 9:40 AM',
        },
      ],
    },
  ];
}

/** Localize a seed profile smoothly when language toggles without losing user-edited fields. */
export function localizeProfile(profile: Profile, locale: Locale): Profile {
  const seedList = getCuratedProfiles(locale);
  const seedMatch = seedList.find((p) => p.id === profile.id);
  if (seedMatch) return seedMatch;
  const userSeed = getInitialUser(locale).profile;
  if (profile.id === userSeed.id) {
    return {
      ...userSeed,
      ...profile,
      name: profile.name === INITIAL_USER_MR.profile.name || profile.name === INITIAL_USER_EN.profile.name
        ? userSeed.name
        : profile.name,
      city: profile.city === INITIAL_USER_MR.profile.city || profile.city === INITIAL_USER_EN.profile.city
        ? userSeed.city
        : profile.city,
      hometown:
        profile.hometown === INITIAL_USER_MR.profile.hometown ||
        profile.hometown === INITIAL_USER_EN.profile.hometown
          ? userSeed.hometown
          : profile.hometown,
      profession:
        profile.profession === INITIAL_USER_MR.profile.profession ||
        profile.profession === INITIAL_USER_EN.profile.profession
          ? userSeed.profession
          : profile.profession,
      education:
        profile.education === INITIAL_USER_MR.profile.education ||
        profile.education === INITIAL_USER_EN.profile.education
          ? userSeed.education
          : profile.education,
      faith: profile.faith === INITIAL_USER_MR.profile.faith || profile.faith === INITIAL_USER_EN.profile.faith
        ? userSeed.faith
        : profile.faith,
      community:
        profile.community === INITIAL_USER_MR.profile.community ||
        profile.community === INITIAL_USER_EN.profile.community
          ? userSeed.community
          : profile.community,
      subCommunity:
        profile.subCommunity === INITIAL_USER_MR.profile.subCommunity ||
        profile.subCommunity === INITIAL_USER_EN.profile.subCommunity
          ? userSeed.subCommunity
          : profile.subCommunity,
      nativePlace:
        profile.nativePlace === INITIAL_USER_MR.profile.nativePlace ||
        profile.nativePlace === INITIAL_USER_EN.profile.nativePlace
          ? userSeed.nativePlace
          : profile.nativePlace,
      mamakul:
        profile.mamakul === INITIAL_USER_MR.profile.mamakul ||
        profile.mamakul === INITIAL_USER_EN.profile.mamakul
          ? userSeed.mamakul
          : profile.mamakul,
      gotra: profile.gotra === INITIAL_USER_MR.profile.gotra || profile.gotra === INITIAL_USER_EN.profile.gotra
        ? userSeed.gotra
        : profile.gotra,
      rashi: profile.rashi === INITIAL_USER_MR.profile.rashi || profile.rashi === INITIAL_USER_EN.profile.rashi
        ? userSeed.rashi
        : profile.rashi,
      nakshatra:
        profile.nakshatra === INITIAL_USER_MR.profile.nakshatra ||
        profile.nakshatra === INITIAL_USER_EN.profile.nakshatra
          ? userSeed.nakshatra
          : profile.nakshatra,
      annualIncomeRange:
        profile.annualIncomeRange === INITIAL_USER_MR.profile.annualIncomeRange ||
        profile.annualIncomeRange === INITIAL_USER_EN.profile.annualIncomeRange
          ? userSeed.annualIncomeRange
          : profile.annualIncomeRange,
      familyBackground:
        profile.familyBackground?.fatherOccupation === INITIAL_USER_MR.profile.familyBackground?.fatherOccupation ||
        profile.familyBackground?.fatherOccupation === INITIAL_USER_EN.profile.familyBackground?.fatherOccupation
          ? userSeed.familyBackground
          : profile.familyBackground,
      familyTake: userSeed.familyTake,
      matchNote:
        profile.matchNote === INITIAL_USER_MR.profile.matchNote ||
        profile.matchNote === INITIAL_USER_EN.profile.matchNote
          ? userSeed.matchNote
          : profile.matchNote,
    };
  }
  return profile;
}

export function localizeInterest(item: InterestItem, locale: Locale): InterestItem {
  const seed = getInitialInterests(locale).find((s) => s.id === item.id);
  if (seed) {
    return { ...seed, status: item.status };
  }
  return {
    ...item,
    profile: localizeProfile(item.profile, locale),
  };
}

export function localizeConversation(conv: Conversation, locale: Locale): Conversation {
  const seed = getInitialConversations(locale).find((s) => s.id === conv.id);
  if (seed) {
    const extraMessages = conv.messages.filter((m) => !seed.messages.some((sm) => sm.id === m.id));
    return {
      ...seed,
      turn: conv.turn,
      lastActive: extraMessages.length > 0 ? conv.lastActive : seed.lastActive,
      weMetStatus: conv.weMetStatus,
      messages: [...seed.messages, ...extraMessages],
    };
  }
  return {
    ...conv,
    profile: localizeProfile(conv.profile, locale),
  };
}

export const CURATED_PROFILES = CURATED_PROFILES_MR;
export const INITIAL_USER = INITIAL_USER_MR;
export const INITIAL_INTERESTS = getInitialInterests('mr');
export const INITIAL_CONVERSATIONS = getInitialConversations('mr');
