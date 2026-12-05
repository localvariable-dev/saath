/** Curated mock profiles, guided prompt bank, and starter conversations for demo mode. */
import { Conversation, InterestItem, Profile, UserAccount } from '../types';

export const PROMPT_BANK = [
  {
    category: 'Values' as const,
    question: 'What marriage means to me in one honest paragraph',
    placeholder: 'e.g. A steady partnership where we root for each other’s ambitions and keep Sunday mornings unhurried...',
  },
  {
    category: 'Family' as const,
    question: 'Our family table on a Sunday afternoon looks like',
    placeholder: 'e.g. Loud debates over filter coffee, my dad’s playlists, and someone sneaking extra gulab jamun...',
  },
  {
    category: 'Lifestyle' as const,
    question: 'A non-negotiable ritual I want to share with my partner',
    placeholder: 'e.g. Evening walks without phones, or cooking dinner together twice a week...',
  },
  {
    category: 'Future' as const,
    question: 'Where I hope we are three years from now',
    placeholder: 'e.g. Settled in a sunlit home with lots of books, hosting friends, and planning an annual family trip...',
  },
  {
    category: 'Values' as const,
    question: 'How I handle disagreement and stress',
    placeholder: 'e.g. I take 20 minutes to cool off, then prefer talking it out calmly the same evening...',
  },
];

export const CURATED_PROFILES: Profile[] = [
  {
    id: 'p-ananya',
    name: 'Ananya Deshmukh',
    age: 28,
    gender: 'Woman',
    height: '5\'5"',
    city: 'Bengaluru',
    hometown: 'Pune',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Marathi',
    motherTongue: 'Marathi',
    education: 'M.Des, NID Ahmedabad',
    profession: 'Senior Product Designer',
    company: 'Razorpay',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Social tea drinker',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active today',
    privacyMode: 'Open to Verified',
    matchNote:
      'I care deeply about living near aging parents eventually—either in Pune or Bengaluru—and keeping a vegetarian kitchen at home.',
    compatibilityScore: 94,
    sharedGround: ['Same city (Bengaluru)', 'Vegetarian', 'Design & Tech', 'Within 1 year'],
    photos: [
      {
        id: 'an-1',
        url: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=900&q=80',
        caption: 'Post-talk coffee at Cubbon Park',
      },
      {
        id: 'an-2',
        url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=900&q=80',
        caption: 'Weekend pottery workshop in Indiranagar',
      },
      {
        id: 'an-3',
        url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?auto=format&fit=crop&w=900&q=80',
        caption: 'Diwali dinner with cousins in Pune',
      },
    ],
    prompts: [
      {
        id: 'an-p1',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Building a calm, humorous home where both careers are taken seriously, families feel welcomed without pressure, and we still tease each other at 60.',
      },
      {
        id: 'an-p2',
        category: 'Family',
        question: 'Our family table on a Sunday afternoon looks like',
        answer:
          'Puran poli made by my Aai, my father quizzing everyone on classical ragas, and three generations arguing affectionately over cricket.',
      },
      {
        id: 'an-p3',
        category: 'Lifestyle',
        question: 'A non-negotiable ritual I want to share with my partner',
        answer:
          'Morning filter coffee together before the workday starts, and an annual quiet trip to the mountains.',
      },
    ],
    familyTake: {
      authorName: 'Rohan Deshmukh',
      relation: 'Younger Brother',
      quote:
        'Ananya is the person everyone in our family calls during a crisis—zero drama, sharp wit, and fiercely loyal.',
    },
    convoStarters: [
      'Ask about her pottery workshop in Indiranagar',
      'Compare favorite Cubbon Park coffee spots',
      'Ask which classical raga her dad quizzes everyone on',
    ],
  },
  {
    id: 'p-kabir',
    name: 'Kabir Malhotra',
    age: 30,
    gender: 'Man',
    height: '5\'11"',
    city: 'Mumbai',
    hometown: 'Chandigarh',
    relocation: 'Flexible globally',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Sikh / Hindu',
    community: 'Punjabi',
    motherTongue: 'Punjabi / Hindi',
    education: 'MBA, IIM Kozhikode',
    profession: 'VP, Sustainable Finance',
    company: 'Avendus Capital',
    diet: 'Eggetarian',
    habits: 'Non-smoker • Marathon runner',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active 2h ago',
    privacyMode: 'Open to Verified',
    matchNote:
      'I travel 4–5 days a month for work, so I’m looking for someone independent who values quality time when we’re both in town.',
    compatibilityScore: 91,
    sharedGround: ['Same timeline', 'Non-smoker', 'Outdoors & Running', 'Verified ID & Work'],
    photos: [
      {
        id: 'ka-1',
        url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=900&q=80',
        caption: 'After the Mumbai Half Marathon',
      },
      {
        id: 'ka-2',
        url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=900&q=80',
        caption: 'Sunday brunch in Bandra',
      },
    ],
    prompts: [
      {
        id: 'ka-p1',
        category: 'Values',
        question: 'How I handle disagreement and stress',
        answer:
          'A long run clears my head. I never let an argument drag past bedtime without at least acknowledging each other’s side.',
      },
      {
        id: 'ka-p2',
        category: 'Future',
        question: 'Where I hope we are three years from now',
        answer:
          'Living in a bright apartment by the sea or in Bengaluru, hosting friends for homemade rajma chawal, and still chasing personal bests.',
      },
    ],
    familyTake: {
      authorName: 'Meera Malhotra',
      relation: 'Mother',
      quote:
        'Kabir cooks better than he admits and never forgets a family birthday, even when he is on a work flight.',
    },
    convoStarters: [
      'Ask about his Mumbai Half Marathon timing',
      'Challenge him on the secret to great rajma chawal',
      'Ask what sustainable finance projects excite him most',
    ],
  },
  {
    id: 'p-mehak',
    name: 'Mehak Verma',
    age: 27,
    gender: 'Woman',
    height: '5\'4"',
    city: 'Delhi NCR',
    hometown: 'Jaipur',
    relocation: 'Open to relocate',
    managedBy: 'Parent / Guardian',
    timeline: 'Within 6 months',
    faith: 'Hindu',
    community: 'Kayastha',
    motherTongue: 'Hindi',
    education: 'MD Pediatrics, AIIMS',
    profession: 'Pediatric Resident',
    company: 'Max Healthcare',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Teetotaler',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active today',
    privacyMode: 'Blurred Until Interest',
    matchNote:
      'Profile is co-managed by Mehak and her parents. Mehak responds personally to all accepted chats.',
    compatibilityScore: 89,
    sharedGround: ['Vegetarian', 'Teetotaler', 'Family-oriented', 'Verified Medical License'],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=900&q=80',
        caption: 'Jaipur Literature Festival morning',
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
          'Visiting our families in Jaipur & your hometown without keeping score—every festival feels richer together.',
      },
    ],
    familyTake: {
      authorName: 'Dr. Arvind Verma',
      relation: 'Father',
      quote:
        'Mehak has balanced demanding medical training with remarkable gentleness. We’re looking for a kind, grounded family.',
    },
    convoStarters: [
      'Ask which Jaipur Lit Fest session stood out to her',
      'Ask what she loves sketching on off-duty afternoons',
      'Share how you balance busy workweeks with family time',
    ],
  },
  {
    id: 'p-siddharth',
    name: 'Siddharth Iyer',
    age: 31,
    gender: 'Man',
    height: '5\'10"',
    city: 'Bengaluru',
    hometown: 'Chennai',
    relocation: 'Prefer same city',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Tamil Iyer',
    motherTongue: 'Tamil',
    education: 'MS Computer Science, Georgia Tech',
    profession: 'Staff ML Engineer',
    company: 'Atlassian',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Carnatic flute player',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Active 1d ago',
    privacyMode: 'Open to Verified',
    matchNote:
      'I’m happiest in a quiet, book-filled home. Looking for someone curious, kind, and open to a calm pace of life.',
    compatibilityScore: 96,
    sharedGround: ['Bengaluru', 'Vegetarian', 'Music & Arts', 'Within 1 year'],
    photos: [
      {
        id: 'si-1',
        url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=900&q=80',
        caption: 'Evening walk in Jayanagar',
      },
      {
        id: 'si-2',
        url: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=900&q=80',
        caption: 'December music season in Chennai',
      },
    ],
    prompts: [
      {
        id: 'si-p1',
        category: 'Family',
        question: 'Our family table on a Sunday afternoon looks like',
        answer:
          'Bisi bele bath or rasam rice, crisp papadam, and my grandmother’s stories from Mylapore.',
      },
      {
        id: 'si-p2',
        category: 'Values',
        question: 'What marriage means to me in one honest paragraph',
        answer:
          'Choosing the same teammate every day—celebrating quiet wins, respecting each other’s space, and growing kinder together.',
      },
    ],
    familyTake: {
      authorName: 'Lakshmi Iyer',
      relation: 'Sister',
      quote:
        'Siddharth is the calmest person in any room and makes genuinely incredible South Indian filter coffee.',
    },
    convoStarters: [
      'Ask about his favorite sabha during Chennai’s December season',
      'Swap Jayanagar dosa recommendations',
      'Ask how long he has been playing the Carnatic flute',
    ],
  },
];

export const INITIAL_USER: UserAccount = {
  emailOrPhone: 'aarav.sharma@example.com',
  membership: 'Free',
  dailyIntrosRemaining: 6,
  priorityNotesRemaining: 2,
  preferences: {
    ageRange: [25, 32],
    cities: ['Bengaluru', 'Mumbai', 'Pune', 'Delhi NCR'],
    faiths: ['Any'],
    diets: ['Vegetarian', 'Eggetarian'],
    verifiedOnly: true,
    timeline: 'Within 1 year',
  },
  profile: {
    id: 'me-aarav',
    name: 'Aarav Sharma',
    age: 29,
    gender: 'Man',
    height: '5\'10"',
    city: 'Bengaluru',
    hometown: 'Jaipur',
    relocation: 'Open to relocate',
    managedBy: 'Self',
    timeline: 'Within 1 year',
    faith: 'Hindu',
    community: 'Brahmin',
    motherTongue: 'Hindi',
    education: 'B.Tech, IIT Delhi',
    profession: 'Principal Product Manager',
    company: 'Swiggy',
    diet: 'Vegetarian',
    habits: 'Non-smoker • Weekend cyclist',
    verifiedId: true,
    verifiedWork: true,
    activeLabel: 'Online',
    privacyMode: 'Open to Verified',
    matchNote:
      'I love my work in Bengaluru, value deep family ties in Jaipur, and am looking for an equal partnership built on humor and honesty.',
    compatibilityScore: 100,
    sharedGround: [],
    photos: [
      {
        id: 'me-1',
        url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=900&q=80',
        caption: 'Sunday morning ride to Nandi Hills',
      },
      {
        id: 'me-2',
        url: 'https://images.unsplash.com/photo-1504257432389-52343af06ae3?auto=format&fit=crop&w=900&q=80',
        caption: 'Sister’s wedding in Jaipur',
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
      authorName: 'Kavita Sharma',
      relation: 'Sister',
      quote:
        'Aarav is thoughtful, fiercely reliable, and will always make sure your tea is hot before he sits down.',
    },
    convoStarters: [],
  },
};

export const INITIAL_INTERESTS: InterestItem[] = [
  {
    id: 'int-1',
    profile: CURATED_PROFILES[0],
    direction: 'received',
    anchoredTarget: 'Prompt: "A non-negotiable ritual I want to share with my partner"',
    note: 'Friday evening cooking + unplugged walks sounds like my exact idea of peace. Would love to swap favorite Bengaluru walk routes!',
    timestamp: '2 hours ago',
    status: 'pending',
    isPriority: true,
  },
  {
    id: 'int-2',
    profile: CURATED_PROFILES[2],
    direction: 'received',
    anchoredTarget: 'Photo: "Sister’s wedding in Jaipur"',
    note: 'Hello Aarav! We’re also from Jaipur—noticed your family connection and your vegetarian lifestyle. Would be glad to connect.',
    timestamp: 'Yesterday',
    status: 'pending',
  },
];

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    id: 'conv-1',
    profile: CURATED_PROFILES[3],
    turn: 'yours',
    lastActive: '14m ago',
    anchoredContext: 'Liked: "Our family table on a Sunday afternoon looks like"',
    weMetStatus: 'not_yet',
    messages: [
      {
        id: 'm-1',
        sender: 'system',
        text: 'You and Siddharth connected over shared values & Bengaluru life.',
        timestamp: 'Yesterday, 6:10 PM',
      },
      {
        id: 'm-2',
        sender: 'them',
        text: 'Hey Aarav! Saw you’re also in Bengaluru and ride out to Nandi Hills. Have you tried the new filter coffee place near Jayanagar 4th Block?',
        timestamp: 'Yesterday, 6:15 PM',
        anchoredTo: 'Photo: Sunday morning ride to Nandi Hills',
      },
      {
        id: 'm-3',
        sender: 'me',
        text: 'Not yet! Usually stop at Indian Coffee House, but always open to upgrading my post-ride coffee.',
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
