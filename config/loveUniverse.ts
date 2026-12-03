import type { LoveUniverseConfig } from '../src/types/universe';

/**
 * ============================================================================
 * CENTRAL CUSTOMIZATION FILE — MY LOVE UNIVERSE
 * ============================================================================
 * Edit this file to personalize:
 * - Nicknames & important dates
 * - Couple pictures & default memory Polaroids
 * - Reasons why you love her
 * - Jealous Boyfriend Zone scenarios
 * - Secret Love Locker letters & voice note transcripts
 * - Final love letter
 *
 * SECURITY NOTE:
 * This file is loaded ONLY on the server side (`api/universe.ts`) and is only
 * delivered to the browser AFTER the visitor enters the correct secret password.
 * Never store your secret password in this file — keep it in `.env.local` and
 * Vercel's `LOVE_SECRET_PASSWORD` environment variable.
 * ============================================================================
 */

function createRomanticPlaceholderSvg(
  title: string,
  subtitle: string,
  bgFrom: string,
  bgTo: string,
  accent: string,
  emoji: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 480">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="640" height="480" fill="url(#g)" rx="24"/>
    <circle cx="110" cy="95" r="46" fill="#ffffff" fill-opacity="0.35"/>
    <circle cx="540" cy="390" r="68" fill="#ffffff" fill-opacity="0.28"/>
    <circle cx="520" cy="110" r="24" fill="${accent}" fill-opacity="0.2"/>
    <path d="M320 278 C255 232 215 190 215 148 C215 117 240 94 270 94 C290 94 308 105 320 121 C332 105 350 94 370 94 C400 94 425 117 425 148 C425 190 385 232 320 278 Z" fill="${accent}" fill-opacity="0.22"/>
    <text x="320" y="198" text-anchor="middle" font-size="72">${emoji}</text>
    <text x="320" y="330" text-anchor="middle" font-family="Georgia, serif" font-size="28" font-weight="bold" fill="#4a1935">${title}</text>
    <text x="320" y="368" text-anchor="middle" font-family="sans-serif" font-size="18" fill="#7a3b5e">${subtitle}</text>
    <text x="320" y="422" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#9d5c82">Click + Add Memory to upload your real photos &amp; videos</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

function createCartoonBoyPlaceholderSvg(
  label: string,
  badge: string,
  bgFrom: string,
  bgTo: string,
  hatColor: string
): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 440">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bgFrom}"/>
        <stop offset="100%" stop-color="${bgTo}"/>
      </linearGradient>
    </defs>
    <rect width="560" height="440" rx="28" fill="url(#bg)"/>
    <circle cx="470" cy="80" r="38" fill="#ffffff" fill-opacity="0.35"/>
    <circle cx="95" cy="350" r="52" fill="#ffffff" fill-opacity="0.28"/>
    <!-- Cartoon Mystery Silhouette (not a real person) -->
    <path d="M180 390 C185 305 225 268 280 268 C335 268 375 305 380 390 Z" fill="${hatColor}" fill-opacity="0.24"/>
    <circle cx="280" cy="196" r="64" fill="#ffffff" fill-opacity="0.88" stroke="${hatColor}" stroke-width="5"/>
    <text x="280" y="218" text-anchor="middle" font-size="64">${badge}</text>
    <rect x="130" y="318" width="300" height="46" rx="23" fill="#ffffff" fill-opacity="0.88"/>
    <text x="280" y="348" text-anchor="middle" font-family="Georgia, serif" font-size="22" font-weight="bold" fill="#4a1935">${label}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

export const LOVE_UNIVERSE_CONFIG: LoveUniverseConfig = {
  profile: {
    girlfriendNickname: 'Princess',
    boyfriendNickname: 'Your Favourite Jealous Idiot',
    boyfriendShortName: 'Your Boyfriend',
    coupleTagline: 'Two goofy souls, one ridiculously cute universe.',
    importantDates: [
      {
        label: 'The Day Our Story Started',
        date: 'Our Special Day',
        note: 'When a simple hello turned into my favourite chapter.',
      },
      {
        label: 'First Endless Conversation',
        date: 'Late Night Magic',
        note: 'We forgot what time it was because talking to you felt like home.',
      },
      {
        label: 'Our Special Future Date',
        date: 'August 28',
        note: 'Marked in stars, hearts, and a secret password.',
      },
    ],
    couplePhotos: {
      heroImage: createRomanticPlaceholderSvg(
        'Us Together',
        'Our favourite couple snapshot',
        '#ffe0ec',
        '#f3d9fa',
        '#e11d48',
        '💑'
      ),
      herAvatar: createRomanticPlaceholderSvg(
        'My Princess',
        'Cutest smile in the universe',
        '#ffd6e7',
        '#fff0f6',
        '#ec4899',
        '🌸'
      ),
      hisAvatar: createRomanticPlaceholderSvg(
        'Jealous Idiot',
        'Full-time admirer of Princess',
        '#ede9fe',
        '#ffe4e6',
        '#be123c',
        '🧸'
      ),
    },
  },

  welcome: {
    heading: 'Welcome to My Little Universe, Princess ❤️',
    subtitle: 'A little world created by your favourite jealous idiot.',
    typingLines: [
      'Every sparkle in here belongs to you...',
      'Built with 100% love, 200% drama, and infinite hugs...',
      'Ready to see how obsessed I am with you, Princess?',
    ],
    ctaLabel: 'Enter My Love World 💗',
  },

  loveQuestion: {
    firstQuestion: 'Do you love me?',
    yesResponse: "I KNEW IT! You're my favourite person! 😭❤️",
    secondQuestion: "Don't you love me anymore? 🥺",
    noAgainHeadline: "Excuse me?! Who gave you permission to break my heart? 😭",
    noAgainSubline: "You're supposed to love me!",
    dodgingMessages: [
      'Nice try! That button is allergic to breaking my heart 🏃‍♂️💨',
      'Nope! The NO button just ran away for its own safety 😂',
      'Oops! Missed again! My jealousy defense shield is active 🛡️❤️',
      'Even the button knows you secretly love me 🥺✨',
      'Stop chasing NO and press the shiny YES right there 👉💗',
      'Okay, you are officially too cute to argue with, just click YES 😭❤️',
    ],
  },

  memories: [
    {
      id: 'mem-1',
      category: 'Our First Conversation',
      title: 'When Everything Quietly Began',
      date: '2026-01-12',
      description:
        'A simple message turned into hours of smiling at the screen. I still remember how effortless it felt talking to you.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'First Conversation',
        'Smiles behind the screen',
        '#ffe4e6',
        '#fae8ff',
        '#e11d48',
        '💬'
      ),
      sticker: '💌',
      rotation: -2,
      isDefault: true,
    },
    {
      id: 'mem-2',
      category: 'Our First Meeting',
      title: 'Time Slowed Down When I Saw You',
      date: '2026-02-14',
      description:
        'My heart was racing like crazy, pretending to be cool while internally screaming because you looked even prettier in person.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'Our First Meeting',
        'Heartbeats & butterflies',
        '#fce7f3',
        '#ede9fe',
        '#db2777',
        '🦋'
      ),
      sticker: '💖',
      rotation: 1.5,
      isDefault: true,
    },
    {
      id: 'mem-3',
      category: 'Favourite Pictures',
      title: 'My Favourite View in the World',
      date: '2026-04-05',
      description:
        'No sunset, mountain, or starlit sky has ever looked prettier than your genuine smile right here.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'Favourite Picture',
        'That golden smile',
        '#fff1f2',
        '#ffe4e6',
        '#f43f5e',
        '📸'
      ),
      sticker: '✨',
      rotation: -1.5,
      isDefault: true,
    },
    {
      id: 'mem-4',
      category: 'Funniest Moments',
      title: 'Laughing Until Our Stomachs Hurt',
      date: '2026-05-19',
      description:
        'Half of our best memories are just us laughing at the weirdest inside jokes that nobody else would ever understand.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'Funniest Moment',
        'Uncontrollable giggles',
        '#fdf2f8',
        '#f5d0fe',
        '#c026d3',
        '😂'
      ),
      sticker: '🌸',
      rotation: 2.5,
      isDefault: true,
    },
    {
      id: 'mem-5',
      category: 'Special Days',
      title: 'A Day Worth Framing Forever',
      date: '2026-07-08',
      description:
        'Everything felt softer, warmer, and brighter because I got to spend it next to my favourite person.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'Special Day',
        'Wrapped in warm memories',
        '#ffe4e6',
        '#fef3c7',
        '#e11d48',
        '🎂'
      ),
      sticker: '🎀',
      rotation: -2,
      isDefault: true,
    },
    {
      id: 'mem-6',
      category: 'Unforgettable Memories',
      title: 'The Little Moment I Never Forgot',
      date: '2026-08-28',
      description:
        'Even the tiniest ordinary afternoon with you turns into something I replay in my head when I miss you.',
      mediaType: 'image',
      mediaUrl: createRomanticPlaceholderSvg(
        'Unforgettable',
        'Saved in my heart',
        '#f3e8ff',
        '#ffe4e6',
        '#9333ea',
        '🌙'
      ),
      sticker: '💫',
      rotation: 1.5,
      isDefault: true,
    },
  ],

  reasons: [
    {
      id: 'r-1',
      shortText: 'Your smile makes my day.',
      fullText:
        'One smile from you can erase an entire bad day in half a second. It is honestly my favourite superpower.',
      emoji: '😊',
    },
    {
      id: 'r-2',
      shortText: 'Your voice is my favourite sound.',
      fullText:
        'Whether you are excited, sleepy, or rambling about random things, hearing your voice instantly calms my whole world.',
      emoji: '🎶',
    },
    {
      id: 'r-3',
      shortText: 'Your silly behaviour makes me laugh.',
      fullText:
        'Your goofy expressions, random jokes, and adorable chaos make every moment with you feel like my favourite movie.',
      emoji: '🤪',
    },
    {
      id: 'r-4',
      shortText: 'I love the way you care.',
      fullText:
        'The thoughtful little things you notice and the warmth you carry make me feel so lucky to be yours.',
      emoji: '🤍',
    },
    {
      id: 'r-5',
      shortText: 'You make ordinary days special.',
      fullText:
        'Even doing absolutely nothing becomes my favourite memory as long as I am doing it with you.',
      emoji: '✨',
    },
    {
      id: 'r-6',
      shortText: 'I love being myself around you.',
      fullText:
        'With you, I never have to pretend. I can be soft, dramatic, jealous, goofy, and completely myself.',
      emoji: '🫶',
    },
    {
      id: 'r-7',
      shortText: 'You make me want to be better.',
      fullText:
        'Loving you inspires me to grow, dream bigger, and build a gentle, happy future with you.',
      emoji: '🌷',
    },
    {
      id: 'r-8',
      shortText: 'You are simply my Princess.',
      fullText:
        'Out of billions of people on this planet, somehow my heart picked you and refuses to look anywhere else.',
      emoji: '👑',
    },
  ],

  jealousyZone: {
    title: 'Jealous Boyfriend Zone',
    introHeading: "Let's See Who Gets Your Attention Today",
    introSubtitle:
      "Don't worry, Princess. Your favourite jealous idiot has prepared a few questions for you.",
    introSpeech:
      'I promise I am 100% calm and totally mature about this... mostly. Ready when you are, Princess!',
    makeHappyMessage:
      "Okay, jealousy switched off. Come here, I just want to hug you. You're my favourite person.",
    randomReactions: [
      'Who invited this gentleman into our little universe?',
      'Okay, I admit he looks good. But have you seen your boyfriend’s dedication?',
      'One minute. Let me update my jealousy settings.',
      'I was happy five seconds ago. What happened? 😂',
      'Excuse me while I dramatically stare out a rainy window for 3 seconds.',
      'Spoiler alert: even on my silliest jealous day, you still own my whole heart ❤️',
    ],
    secretFinal: {
      teaserMessage: 'Princess, one last question before you leave...',
      openButtonLabel: 'Open Your Final Question',
      question:
        'Okay Princess, enough about other boys. Who is the one person who made this entire website just for you?',
      options: [
        {
          id: 'A',
          text: 'That handsome guy in the pictures 😂',
          reaction: 'WHAT?! AFTER ALL THIS EFFORT?! I NEED TO SIT DOWN! 😂',
          expression: 'betrayed',
        },
        {
          id: 'B',
          text: 'My favourite jealous idiot ❤️',
          reaction: 'CORRECT! MY HEART HAS OFFICIALLY RECOVERED! ❤️',
          expression: 'happy',
        },
        {
          id: 'C',
          text: 'Someone who loves annoying me.',
          reaction: 'I ADMIT IT. ANNOYING YOU IS MY SPECIAL TALENT! 😂',
          expression: 'confused',
        },
        {
          id: 'D',
          text: 'Obviously, my boyfriend!',
          reaction: 'I KNEW IT! COME HERE, PRINCESS. UNLIMITED HUGS FOR YOU! ❤️',
          expression: 'happy',
        },
      ],
    },
    finalSurprise: {
      heading: 'You Found the Answer!',
      subtitle: "It's me, your favourite jealous idiot.",
      paragraphs: [
        'All those boys were just part of my silly questions. The real reason behind this entire little universe is YOU.',
        'I made this website to make you smile, laugh and feel special.',
        "No matter how much I tease you, you're my favourite person.",
      ],
      closingLine: 'I LOVE YOU, PRINCESS! ❤️',
      hugButtonLabel: 'Give Your Boyfriend a Hug',
      hugReply: "Best hug ever! I'm never giving it back! 😂❤️",
      footer: 'Handcrafted with love by your favourite jealous idiot ❤️',
    },
    starterCards: [
      {
        id: 'sample-boy-1',
        sortOrder: 0,
        name: 'The Mystery Gentleman',
        caption: 'Starter cartoon challenge (replace in Owner Prep Mode)',
        description:
          'Wears sunglasses indoors and claims he makes great coffee.',
        imageUrl: createCartoonBoyPlaceholderSvg(
          'Mystery Gentleman',
          '🕶️',
          '#ffe4e6',
          '#f3e8ff',
          '#e11d48'
        ),
        question: 'Princess, who is this handsome gentleman?',
        isSample: true,
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'This guy.',
            reaction:
              'EXCUSE ME?! I NEED A MOMENT TO RECOVER FROM THIS BETRAYAL! 😂',
            expression: 'betrayed',
            jealousyDelta: 28,
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'My boyfriend.',
            reaction:
              "CORRECT ANSWER! Your boyfriend's happiness has increased by 1000%! ❤️",
            expression: 'happy',
            jealousyDelta: -25,
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'Both are cute.',
            reaction:
              'BOTH?! PRINCESS, I THOUGHT THIS WAS A COMPETITION! 😂',
            expression: 'confused',
            jealousyDelta: 12,
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'I refuse to answer!',
            reaction:
              'NICE ESCAPE STRATEGY. I AM WATCHING YOU, PRINCESS! 😂',
            expression: 'suspicious',
            jealousyDelta: 16,
          },
        ],
      },
      {
        id: 'sample-boy-2',
        sortOrder: 1,
        name: 'Coffee Shop Challenger',
        caption: 'Starter cartoon challenge (replace in Owner Prep Mode)',
        description:
          'Always orders iced caramel lattes and practices his dramatic hair flip.',
        imageUrl: createCartoonBoyPlaceholderSvg(
          'Coffee Challenger',
          '☕',
          '#fff1f2',
          '#fce7f3',
          '#be123c'
        ),
        question: 'Would you go for coffee with him?',
        isSample: true,
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'Only if he pays for my cake!',
            reaction:
              'Who invited this gentleman into our little universe?! I buy you ten cakes right now! 😂',
            expression: 'betrayed',
            jealousyDelta: 24,
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'Nope, coffee dates are reserved for my boyfriend ❤️',
            reaction:
              "CORRECT ANSWER! Your boyfriend's happiness has increased by 1000%! ❤️",
            expression: 'happy',
            jealousyDelta: -25,
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'Maybe if my boyfriend comes too!',
            reaction:
              'One minute. Let me update my jealousy settings... okay fine, only if I hold your hand the whole time 😂',
            expression: 'confused',
            jealousyDelta: 10,
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'I plead the fifth!',
            reaction:
              'NICE ESCAPE STRATEGY. I AM WATCHING YOU, PRINCESS! 😂',
            expression: 'suspicious',
            jealousyDelta: 15,
          },
        ],
      },
      {
        id: 'sample-boy-3',
        sortOrder: 2,
        name: 'The Midnight Comedian',
        caption: 'Starter cartoon challenge (replace in Owner Prep Mode)',
        description:
          'Thinks his jokes are funnier than your boyfriend’s legendary dad jokes.',
        imageUrl: createCartoonBoyPlaceholderSvg(
          'Midnight Comedian',
          '🎭',
          '#f3e8ff',
          '#ffe4e6',
          '#9333ea'
        ),
        question: 'Is he more handsome than your boyfriend?',
        isSample: true,
        options: [
          {
            id: 'opt-a',
            label: 'A',
            text: 'Hmm... maybe a little bit!',
            reaction: 'I was happy five seconds ago. What happened? 😂',
            expression: 'betrayed',
            jealousyDelta: 30,
          },
          {
            id: 'opt-b',
            label: 'B',
            text: 'Not even close — my boyfriend wins effortlessly ❤️',
            reaction:
              "CORRECT ANSWER! Your boyfriend's happiness has increased by 1000%! ❤️",
            expression: 'happy',
            jealousyDelta: -28,
          },
          {
            id: 'opt-c',
            label: 'C',
            text: 'Okay, I admit he looks good...',
            reaction:
              'Okay, I admit he looks good. But have you seen your boyfriend’s dedication?! 😂',
            expression: 'confused',
            jealousyDelta: 14,
          },
          {
            id: 'opt-d',
            label: 'D',
            text: 'No comment, Mister Detective!',
            reaction:
              'NICE ESCAPE STRATEGY. I AM WATCHING YOU, PRINCESS! 😂',
            expression: 'suspicious',
            jealousyDelta: 16,
          },
        ],
      },
    ],
  },

  secretLocker: [
    {
      id: 's-1',
      kind: 'letter',
      title: 'Open When You Miss Me',
      preview: 'A folded note for quiet nights...',
      date: 'Sealed with a Kiss',
      content:
        'My dearest Princess,\n\nWhenever you feel far from me for even a single second, close your eyes and remember that I am probably thinking about you right at that exact moment too.\n\nNo distance or busy day can ever shrink how much space you hold in my heart. You are always right here with me.',
      signature: 'Forever yours, your goofy boyfriend ❤️',
    },
    {
      id: 's-2',
      kind: 'message',
      title: 'A Tiny Secret Confession',
      preview: 'Something I smile about every day...',
      date: 'Private Note',
      content:
        'Every time my phone lights up with your name, I still get the same silly grin I had on day one. I pretend to be cool sometimes, but honestly? You completely have my whole heart wrapped around your little finger.',
      signature: 'Your #1 fan 🥺💗',
    },
    {
      id: 's-3',
      kind: 'surprise',
      title: 'Golden Hug & Kiss Coupon',
      preview: 'Redeemable anytime, zero expiry...',
      date: 'Lifetime Valid',
      content:
        'OFFICIAL LOVE VOUCHER ✨\n\nThis voucher entitles Princess to:\n• Unlimited tight hugs (no time limit)\n• Extra forehead kisses on demand\n• One dramatic apology whenever I act too goofy\n• Guaranteed cuddles and snack sharing.',
      signature: 'Signed by Management (Me) 🤗',
    },
    {
      id: 's-4',
      kind: 'anniversary',
      title: 'Our Special Milestone Note',
      preview: 'For all the days behind & ahead...',
      date: 'August 28 & Always',
      content:
        'Thank you for every laugh, every patient moment, every sweet message, and every memory we have built so far. If I had to choose all over again, in every lifetime, I would still find my way straight back to you.',
      signature: 'All my love, always ❤️',
    },
    {
      id: 's-5',
      kind: 'voice',
      title: 'Voice Note: Before You Sleep',
      preview: 'Press play to hear my heart...',
      date: 'Audio Memory',
      content:
        'A warm bedtime message recorded in heartbeats just for you. Click play to listen to the animated love waveform and read the spoken note.',
      signature: 'Goodnight, Princess 🌙',
      voiceDuration: '0:24',
      voiceTranscript:
        '"Hey Princess... just wanted to remind you before you sleep that you did amazing today, you are deeply loved, and tomorrow I get to adore you all over again. Sweet dreams, my favourite person."',
    },
  ],

  finalLetter: {
    paragraphs: [
      "Out of all the people in this world, I'm happy that I found you.",
      "I know I'm sometimes jealous, a little annoying, and sometimes a complete headache.",
      'But all I want is to see you smile, make beautiful memories with you, and be someone you can always count on.',
      'You are my favourite person, my happiness, and my little universe.',
    ],
    closingLine: 'I LOVE YOU, MY PRINCESS. ❤️',
    hugButtonText: 'One More Hug? 🤗',
    hugReplyText:
      'Sending the biggest, warmest, longest hug straight through the screen! Never letting go ❤️🫂',
    footerText: 'Handcrafted with love by your favourite jealous idiot ❤️',
  },
};
