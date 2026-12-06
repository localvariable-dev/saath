import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Saath Marathi & English database...');

  // 1. Bilingual Prompt Templates
  const templates = [
    {
      id: 'tpl-values',
      category: 'VALUES' as const,
      questionMr: 'माझ्या दृष्टीने लग्न म्हणजे काय — एका प्रामाणिक परिच्छेदात',
      questionEn: 'What marriage means to me in one honest paragraph',
      placeholderMr: 'उदा. एक अशी खंबीर साथ जिथे आपण एकमेकांच्या करिअरला बळ देतो...',
      placeholderEn: 'e.g. A steady partnership where we root for each other’s ambitions...',
      sortOrder: 1,
    },
    {
      id: 'tpl-family',
      category: 'FAMILY' as const,
      questionMr: 'रविवारच्या दुपारी आमच्या घरच्या जेवणाचे पान असे दिसते',
      questionEn: 'Our family table on a Sunday afternoon looks like',
      placeholderMr: 'उदा. आईच्या हातची गरमागरम पुरणपोळी, बाबांचे जुने मराठी भावगीत...',
      placeholderEn: 'e.g. Warm puran poli made by Aai, Baba’s Marathi classics playing...',
      sortOrder: 2,
    },
    {
      id: 'tpl-lifestyle',
      category: 'LIFESTYLE' as const,
      questionMr: 'जोडीदारासोबत जपायची माझी एक आवडती सवय',
      questionEn: 'A non-negotiable ritual I want to share with my partner',
      placeholderMr: 'उदा. संध्याकाळी फोन बाजूला ठेवून फिरायला जाणे...',
      placeholderEn: 'e.g. Evening walks without phones, or cooking dinner together...',
      sortOrder: 3,
    },
    {
      id: 'tpl-future',
      category: 'FUTURE' as const,
      questionMr: 'पुढच्या तीन वर्षांत मला आमचे आयुष्य असे पहायला आवडेल',
      questionEn: 'Where I hope we are three years from now',
      placeholderMr: 'उदा. पुस्तकांनी आणि रोपांनी सजलेले हवेशीर घर...',
      placeholderEn: 'e.g. Settled in a sunlit home with books and plants...',
      sortOrder: 4,
    },
  ];

  for (const tpl of templates) {
    await prisma.promptTemplate.upsert({
      where: { id: tpl.id },
      update: tpl,
      create: tpl,
    });
  }

  // 2. Demo Users & Maharashtrian Profiles
  const seedUsers = [
    {
      id: 'user-aditya',
      email: 'aditya.kulkarni@example.com',
      phone: '+919876543210',
      preferredLocale: 'mr' as const,
      profile: {
        name: 'आदित्य कुलकर्णी',
        nameEn: 'Aditya Kulkarni',
        age: 29,
        gender: 'Man',
        height: '5\'10"',
        city: 'पुणे',
        cityEn: 'Pune',
        hometown: 'सातारा',
        hometownEn: 'Satara',
        nativePlace: 'वाई, सातारा',
        mamakul: 'जोशी (कराड)',
        subCommunity: 'देशस्थ ब्राह्मण',
        gotra: 'कश्यप',
        rashi: 'वृषभ',
        nakshatra: 'रोहिणी',
        manglik: 'NO' as const,
        annualIncomeRange: '₹42–55 LPA',
        familyBackground: {
          fatherOccupation: 'निवृत्त बँक व्यवस्थापक (सातारा)',
          motherOccupation: 'मराठी प्राध्यापिका',
          siblings: '१ धाकटी बहीण (विवाहित, मुंबई)',
          familyValues: 'MODERATE',
        },
        faith: 'हिंदू',
        community: 'मराठी',
        motherTongue: 'मराठी',
        education: 'B.Tech, COEP पुणे / IIM बंगळुरू',
        profession: 'प्रमुख प्रॉडक्ट मॅनेजर',
        company: 'Swiggy',
        diet: 'VEGETARIAN' as const,
        habits: 'निर्वेसनी • सिंहगड ट्रेकिंग व सायकलिंग',
        verifiedId: true,
        verifiedWork: true,
        verifiedSelfie: true,
        privacyMode: 'OPEN_TO_VERIFIED' as const,
        matchNote:
          'पुण्यातील कामाचा वेग आणि साताऱ्यातील कौटुंबिक ओलावा दोन्ही माझ्यासाठी महत्त्वाचे आहेत.',
        matchNoteEn:
          'I love my work in Pune, value deep family warmth in Satara, and am looking for an equal partnership.',
        convoStarters: [],
        convoStartersEn: [],
      },
    },
    {
      id: 'user-ananya',
      email: 'ananya.deshmukh@example.com',
      phone: '+919822001122',
      preferredLocale: 'mr' as const,
      profile: {
        name: 'अनाया देशमुख',
        nameEn: 'Ananya Deshmukh',
        age: 27,
        gender: 'Woman',
        height: '5\'5"',
        city: 'पुणे',
        cityEn: 'Pune',
        hometown: 'कोल्हापूर',
        hometownEn: 'Kolhapur',
        nativePlace: 'पन्हाळा, कोल्हापूर',
        mamakul: 'पाटील (सांगली)',
        subCommunity: '९६ कुळी मराठा',
        gotra: 'वसिष्ठ',
        rashi: 'कन्या',
        nakshatra: 'हस्त',
        manglik: 'NO' as const,
        annualIncomeRange: '₹28–35 LPA',
        familyBackground: {
          fatherOccupation: 'निवृत्त स्थापत्य अभियंता (कोल्हापूर)',
          motherOccupation: 'गृहिणी व समाजसेवा',
          siblings: '१ धाकटा भाऊ (सॉफ्टवेअर इंजिनिअर, पुणे)',
          familyValues: 'MODERATE',
        },
        faith: 'हिंदू',
        community: 'मराठा',
        motherTongue: 'मराठी',
        education: 'M.Des, NID अहमदाबाद',
        profession: 'वरिष्ठ प्रॉडक्ट डिझायनर',
        company: 'Razorpay',
        diet: 'VEGETARIAN' as const,
        habits: 'निर्वेसनी • सकाळची फिल्टर कॉफी',
        verifiedId: true,
        verifiedWork: true,
        verifiedSelfie: true,
        privacyMode: 'OPEN_TO_VERIFIED' as const,
        matchNote:
          'मला पुणे किंवा मुंबईमध्ये स्थायिक व्हायला आवडेल जेणेकरून दोन्हीकडील आई-वडिलांच्या जवळ राहता येईल.',
        matchNoteEn:
          'I care deeply about living close to both sets of parents in Pune or Mumbai.',
        convoStarters: [
          'कोथरूडमधील तिच्या पॉटरी कार्यशाळेचा अनुभव विचारा',
          'पुण्यातील आवडत्या कॅफेबद्दल गप्पा मारा',
        ],
        convoStartersEn: [
          'Ask about her pottery workshop in Kothrud',
          'Swap favorite Pune café spots',
        ],
      },
    },
    {
      id: 'user-sayali',
      email: 'sayali.patil@example.com',
      phone: '+919823003344',
      preferredLocale: 'mr' as const,
      profile: {
        name: 'सायली पाटील',
        nameEn: 'Sayali Patil',
        age: 27,
        gender: 'Woman',
        height: '5\'4"',
        city: 'नाशिक',
        cityEn: 'Nashik',
        hometown: 'जळगाव',
        hometownEn: 'Jalgaon',
        nativePlace: 'एरंडोल, जळगाव',
        mamakul: 'सूर्यवंशी (धुळे)',
        subCommunity: 'लेवा पाटील / मराठा',
        gotra: 'कश्यप',
        rashi: 'कर्क',
        nakshatra: 'पुष्य',
        manglik: 'NO' as const,
        managedBy: 'PARENT_GUARDIAN' as const,
        timeline: 'WITHIN_6_MONTHS' as const,
        annualIncomeRange: '₹24–32 LPA',
        familyBackground: {
          fatherOccupation: 'जिल्हा शल्यचिकित्सक (निवृत्त)',
          motherOccupation: 'प्राचार्य, ज्युनियर कॉलेज',
          siblings: '१ थोरला भाऊ (कार्डिओलॉजिस्ट, पुणे)',
          familyValues: 'TRADITIONAL',
        },
        faith: 'हिंदू',
        community: 'मराठा',
        motherTongue: 'मराठी',
        education: 'MD बालरोगतज्ज्ञ, KEM मुंबई',
        profession: 'बालरोगतज्ज्ञ',
        company: 'सह्याद्री हॉस्पिटल, नाशिक',
        diet: 'VEGETARIAN' as const,
        habits: 'निर्वेसनी • वाचन व स्केचिंग',
        verifiedId: true,
        verifiedWork: true,
        verifiedSelfie: true,
        privacyMode: 'BLURRED_UNTIL_INTEREST' as const,
        matchNote: 'हे प्रोफाइल सायली आणि तिचे आई-वडील मिळून पाहतात.',
        matchNoteEn: 'Profile is co-managed by Sayali and her parents.',
        convoStarters: ['नाशिकमधील तिच्या आवडत्या कॉफी ठिकाणाबद्दल विचारा'],
        convoStartersEn: ['Ask about her favorite café in Nashik'],
      },
    },
    {
      id: 'user-omkar',
      email: 'omkar.kulkarni@example.com',
      phone: '+919824005566',
      preferredLocale: 'mr' as const,
      profile: {
        name: 'ओंकार कुलकर्णी',
        nameEn: 'Omkar Kulkarni',
        age: 31,
        gender: 'Man',
        height: '5\'10"',
        city: 'पुणे',
        cityEn: 'Pune',
        hometown: 'छत्रपती संभाजीनगर',
        hometownEn: 'Chhatrapati Sambhajinagar',
        nativePlace: 'पैठण, छत्रपती संभाजीनगर',
        mamakul: 'देशपांडे (बीड)',
        subCommunity: 'देशस्थ ब्राह्मण',
        gotra: 'अत्रि',
        rashi: 'मिथुन',
        nakshatra: 'मृगशिरा',
        manglik: 'DO_NOT_BELIEVE' as const,
        annualIncomeRange: '₹55–70 LPA',
        familyBackground: {
          fatherOccupation: 'सिव्हिल इंजिनिअर',
          motherOccupation: 'शास्त्रीय संगीत शिक्षिका',
          siblings: '१ थोरली बहीण (आर्किटेक्ट, पुणे)',
          familyValues: 'MODERATE',
        },
        faith: 'हिंदू',
        community: 'मराठी',
        motherTongue: 'मराठी',
        education: 'MS Computer Science, Georgia Tech',
        profession: 'Staff ML Engineer',
        company: 'Atlassian, पुणे',
        diet: 'VEGETARIAN' as const,
        habits: 'निर्वेसनी • बासरी वादक',
        verifiedId: true,
        verifiedWork: true,
        verifiedSelfie: true,
        privacyMode: 'OPEN_TO_VERIFIED' as const,
        matchNote: 'शांत, पुस्तकांनी भरलेले घर मला आवडते.',
        matchNoteEn: 'I am happiest in a quiet, book-filled home.',
        convoStarters: ['सवाई गंधर्व महोत्सवातील आवडत्या मैफिलीबद्दल विचारा'],
        convoStartersEn: ['Ask about his favorite Sawai Gandharva session'],
      },
    },
  ];

  for (const u of seedUsers) {
    await prisma.user.upsert({
      where: { id: u.id },
      update: {
        email: u.email,
        phone: u.phone,
        preferredLocale: u.preferredLocale,
        phoneVerified: true,
        emailVerified: true,
      },
      create: {
        id: u.id,
        email: u.email,
        phone: u.phone,
        preferredLocale: u.preferredLocale,
        phoneVerified: true,
        emailVerified: true,
        subscription: {
          create: {
            tier: 'FREE',
            dailyIntroLimit: 6,
            priorityNotesLimit: 2,
          },
        },
        preferences: {
          create: {
            ageMin: 24,
            ageMax: 33,
            cities: ['पुणे', 'मुंबई', 'नाशिक', 'नागपूर'],
            faiths: ['हिंदू'],
            subCommunities: [],
            diets: ['VEGETARIAN', 'EGGETARIAN'],
            manglikPreference: 'Any',
            familyValues: ['MODERATE', 'PROGRESSIVE'],
            verifiedOnly: true,
            timeline: 'Within 1 year',
          },
        },
        profile: {
          create: {
            ...u.profile,
            photos: {
              create: [
                {
                  objectKey: `profiles/${u.id}/photo-1.jpg`,
                  blurredKey: `profiles/${u.id}/photo-1-blur.jpg`,
                  publicUrl:
                    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
                  caption: 'पुण्यातील रविवारची सकाळ',
                  captionEn: 'Sunday morning in Pune',
                  sortOrder: 0,
                },
              ],
            },
            prompts: {
              create: [
                {
                  templateId: 'tpl-values',
                  category: 'VALUES',
                  question: templates[0].questionMr,
                  questionEn: templates[0].questionEn,
                  answer: 'समान मूल्ये, संवाद आणि एकमेकांच्या स्वप्नांना साथ.',
                  answerEn: 'Shared values, open dialogue, and supporting each other’s dreams.',
                  sortOrder: 0,
                },
              ],
            },
          },
        },
      },
    });
  }

  console.log('Seed completed cleanly.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
