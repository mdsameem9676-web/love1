import type { LoveUniverseConfig } from '../src/types/universe';
import { GIRLFRIEND_PERSONALIZATION } from '../src/config/personalization.js';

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
    girlfriendNickname: GIRLFRIEND_PERSONALIZATION.name,
    boyfriendNickname: 'Your Favourite Jealous Idiot',
    boyfriendShortName: 'Your Boyfriend',
    coupleTagline: 'Of all the people in this world, my heart chose you, Chinnu.',
    importantDates: [
      {
        label: 'The Day Our Story Started',
        date: 'Our Special Day',
        note: 'When a simple hello with Chinnu turned into my favourite chapter.',
      },
      {
        label: 'First Endless Conversation',
        date: 'Late Night Magic',
        note: 'We forgot what time it was because talking to My Love felt like home.',
      },
      {
        label: 'Our Special Future Date',
        date: 'October 28',
        note: 'Marked in stars, hearts, and a secret password just for Princess.',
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
        'My Chinnu',
        'Cutest smile in the universe',
        '#ffd6e7',
        '#fff0f6',
        '#ec4899',
        '🌸'
      ),
      hisAvatar: createRomanticPlaceholderSvg(
        'Jealous Idiot',
        'Full-time admirer of Chinnu',
        '#ede9fe',
        '#ffe4e6',
        '#be123c',
        '🧸'
      ),
    },
  },

  welcome: {
    heading: GIRLFRIEND_PERSONALIZATION.welcome.heading,
    subtitle: GIRLFRIEND_PERSONALIZATION.welcome.subtitle,
    typingLines: [...GIRLFRIEND_PERSONALIZATION.welcome.typingLines],
    ctaLabel: GIRLFRIEND_PERSONALIZATION.welcome.ctaLabel,
  },

  loveQuestion: {
    firstQuestion: 'Do you love me, Chinnu?',
    yesResponse: "I KNEW IT! You're My Favourite Person, Chinnu! 😭❤️",
    secondQuestion: "Don't you love me anymore, My Chinnu? 🥺",
    noAgainHeadline: "Excuse me, Princess?! Who gave you permission to break my heart? 😭",
    noAgainSubline: "You're supposed to love me!",
    dodgingMessages: [
      'Nice try, Chinnu! That button is allergic to breaking my heart 🏃‍♂️💨',
      'Nope! The NO button just ran away for its own safety 😂',
      'Oops! Missed again! My jealousy defense shield is active 🛡️❤️',
      'Even the button knows My Love secretly adores me 🥺✨',
      'Stop chasing NO and press the shiny YES right there 👉💗',
      'Okay Chinnu, you are officially too cute to argue with — click YES 😭❤️',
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
      shortText: 'You are my favourite person.',
      fullText:
        'You are my favourite notification, my favourite smile and my favourite person.',
      emoji: '🌷',
    },
    {
      id: 'r-8',
      shortText: 'You are simply My Chinnu.',
      fullText:
        'Of all the people in this world, my heart chose you, Chinnu — and if I had to choose again, I would still choose you, every single time.',
      emoji: '👑',
    },
  ],

  jealousyZone: {
    title: 'Jealous Boyfriend Zone',
    introHeading: GIRLFRIEND_PERSONALIZATION.jealousyZone.introHeading,
    introSubtitle: GIRLFRIEND_PERSONALIZATION.jealousyZone.introSubtitle,
    introSpeech: GIRLFRIEND_PERSONALIZATION.jealousyZone.introSpeech,
    makeHappyMessage:
      "Okay, jealousy switched off, Chinnu. Come here, I just want to hug you. You're my favourite person.",
    randomReactions: [
      'Who invited this gentleman into Chinnu’s little universe?',
      'Okay, I admit he looks good. But has he adored My Chinnu the way I do?',
      'One minute. Let me update my jealousy settings, My Love.',
      'I was happy five seconds ago, Chinnu. What happened? 😂',
      'Excuse me while I dramatically stare out a rainy window for 3 seconds.',
      'Spoiler alert: even on my silliest jealous day, Chinnu still owns my whole heart ❤️',
    ],
    secretFinal: {
      teaserMessage: 'Chinnu, one last question before you leave...',
      openButtonLabel: 'Open Your Final Question',
      question:
        'Okay My Chinnu, enough about other boys. Who is the one person who built this entire universe just for you?',
      options: [
        {
          id: 'A',
          text: 'That handsome guy in the pictures 😂',
          reaction: 'WHAT?! AFTER ALL THIS EFFORT, CHINNU?! I NEED TO SIT DOWN! 😂',
          expression: 'betrayed',
        },
        {
          id: 'B',
          text: 'My favourite jealous idiot ❤️',
          reaction: 'CORRECT! MY HEART HAS OFFICIALLY RECOVERED, MY LOVE! ❤️',
          expression: 'happy',
        },
        {
          id: 'C',
          text: 'Someone who loves teasing me.',
          reaction: 'I ADMIT IT. TEASING MY CHINNU IS MY SPECIAL TALENT! 😂',
          expression: 'confused',
        },
        {
          id: 'D',
          text: 'Obviously, my boyfriend!',
          reaction: 'I KNEW IT! COME HERE, CHINNU. UNLIMITED HUGS FOR YOU! ❤️',
          expression: 'happy',
        },
      ],
    },
    finalSurprise: {
      heading: 'You Found the Answer, Chinnu!',
      subtitle: "It's me, your favourite jealous idiot.",
      paragraphs: [
        'All those boys were just part of my silly questions. This little universe belongs to you, Chinnu.',
        'I made this website to make My Chinnu smile, laugh and feel deeply loved every single day.',
        'If I had to choose again, I would still choose you, every single time.',
      ],
      closingLine: GIRLFRIEND_PERSONALIZATION.finalPage.closingLine,
      hugButtonLabel: 'Give Your Boyfriend a Hug',
      hugReply: "Best hug ever, Chinnu! I'm never letting go! 😂❤️",
      footer: GIRLFRIEND_PERSONALIZATION.finalPage.footerText,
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
      title: 'Open When You Miss Me, Chinnu',
      preview: 'A folded note for quiet nights...',
      date: 'Sealed with a Kiss',
      content:
        'My Dearest Chinnu,\n\nWhenever you feel far from me for even a single second, close your eyes and remember that I am probably thinking about you right at that exact moment too.\n\nOf all the people in this world, my heart chose you, Chinnu. You are always right here with me.',
      signature: 'Forever yours, your goofy boyfriend ❤️',
    },
    {
      id: 's-2',
      kind: 'message',
      title: 'A Tiny Confession For My Love',
      preview: 'Something I smile about every day...',
      date: 'Private Note',
      content:
        'My Dearest Chinnu,\n\nEvery time my phone lights up with your name, I still get the same silly grin I had on day one. You are my favourite notification, my favourite smile and my favourite person.',
      signature: 'Your #1 fan 🥺💗',
    },
    {
      id: 's-3',
      kind: 'surprise',
      title: "Chinnu's Golden Hug & Kiss Coupon",
      preview: 'Redeemable anytime, zero expiry...',
      date: 'Lifetime Valid',
      content:
        'OFFICIAL LOVE VOUCHER ✨\n\nThis surprise voucher entitles Chinnu (Princess) to:\n• Unlimited tight hugs whenever she wants\n• Extra forehead kisses on demand\n• One dramatic apology whenever I act too goofy\n• Guaranteed cuddles and snack sharing for My Chinnu.',
      signature: 'Signed by Management (Me) 🤗',
    },
    {
      id: 's-4',
      kind: 'anniversary',
      title: 'For All Our Days Ahead, Chinnu',
      preview: 'A promise tucked inside your vault...',
      date: 'October 28 & Always',
      content:
        'My Dearest Chinnu,\n\nThank you for every laugh, every patient moment, every sweet message, and every memory we have built so far. If I had to choose again, I would still choose you, every single time.',
      signature: 'All my love, always ❤️',
    },
    {
      id: 's-5',
      kind: 'voice',
      title: 'Voice Note: Goodnight, Chinnu',
      preview: 'Press play to hear my heart...',
      date: 'Audio Memory',
      content:
        'A warm bedtime surprise recorded in heartbeats just for My Chinnu. Click play to listen to the animated love waveform and read the spoken note.',
      signature: 'Goodnight, Princess 🌙',
      voiceDuration: '0:24',
      voiceTranscript:
        '"Hey Chinnu... just wanted to remind you before you sleep that you did amazing today, this little universe belongs to you, and tomorrow I get to adore you all over again. Sweet dreams, My Favourite Person."',
    },
  ],

  finalLetter: {
    paragraphs: [
      'Of all the people in this world, my heart chose you, Chinnu.',
      'You are my favourite notification, my favourite smile and my favourite person.',
      "I know I'm sometimes jealous, a little annoying, and sometimes a complete headache — but this little universe belongs to you, Chinnu.",
      'If I had to choose again, I would still choose you, every single time.',
    ],
    closingLine: GIRLFRIEND_PERSONALIZATION.finalPage.closingLine,
    hugButtonText: 'One More Hug? 🤗',
    hugReplyText:
      'Sending the biggest, warmest, longest hug straight through the screen to My Chinnu! Never letting go ❤️🫂',
    footerText: GIRLFRIEND_PERSONALIZATION.finalPage.footerText,
  },
};
