// ─────────────────────────────────────────────────────────────
//  💗  ALL YOUR PERSONAL CONTENT LIVES HERE  💗
//  Edit any text below. Drop photos into /public/assets and set
//  the filenames in `photos` to use real pictures in the games.
// ─────────────────────────────────────────────────────────────

const STICKER_PAGE_DEFINITIONS = [
  { key: 'sheet1', source: 'assets/stickers/sheet.png', count: 15, title: 'Everyday Us', caption: 'the little moments 💗' },
  { key: 'sheet2', source: 'assets/stickers/sheet2.png', count: 6, title: 'Silly Little Days', caption: 'our goofy side 🥰' },
  { key: 'sheet3', source: 'assets/stickers/sheet3.png', count: 8, title: 'Us, Being Us', caption: 'just the two of us 💞' },
  { key: 'sheet4', source: 'assets/stickers/sheet4.png', count: 8, title: 'Pinch, Honk & Giggles', caption: 'endless teasing 😆' },
  { key: 'sheet5', source: 'assets/stickers/sheet5.png', count: 8, title: 'Your Daily Cuteness', caption: 'you, all day long ☕' },
  { key: 'sheet6', source: 'assets/stickers/sheet6.png', count: 4, title: 'More of Our Moments', caption: 'a few more of us 💫' },
  { key: 'sheet7', source: 'assets/stickers/sheet7.png', count: 8, title: 'Cozy Date Nights', caption: 'stay-in dates 🕯️' },
  { key: 'sheet8', source: 'assets/stickers/sheet8.png', count: 6, title: 'Boba Thefts & Teasing', caption: 'mine now! 🧋' },
  { key: 'sheet9', source: 'assets/stickers/sheet9.png', count: 8, title: 'Our LA Adventure', caption: 'city of angels 🌴' },
  { key: 'sheet10', source: 'assets/stickers/sheet10.png', count: 8, title: 'Our Seattle Trip', caption: 'rainy-day us ☔' },
  { key: 'sheet11', source: 'assets/stickers/sheet11.png', count: 13, title: 'Kimono Moods', caption: 'every mood of you 🎀' },
  { key: 'sheet12', source: 'assets/stickers/sheet12.png', count: 12, title: 'Japan Postcard Days', caption: 'your Japan adventure 🇯🇵' },
]

const PHOTO_STICKER_PAGES = [
  {
    key: 'photo-memories',
    title: 'Little Photo Keepsakes',
    caption: 'our memories, with a little paper border 🤍',
    photos: [
      ['amazon-first-day', 'Your first morning at Amazon'],
      ['amazon-spheres', 'Inside the Amazon Spheres'],
      ['face-masks', 'Face masks as a couple'],
      ['ferry-bainbridge', 'Ferry to Bainbridge Island'],
      ['birthday-weekend', 'Your birthday weekend'],
      ['seattle-date', 'Our full Seattle date'],
      ['caricature', 'Our Seattle caricature'],
      ['museum-of-illusions', 'Our Museum of Illusions adventure'],
      ['lake-union-kayaking', 'Moonlight on Lake Union'],
      ['beneath-the-streets', 'Beneath the Streets'],
      ['columbia-center-skydeck', 'Together above Seattle'],
      ['diorama', 'Our little paper world'],
      ['water-lantern-festival-picnic', 'Our Water Lantern Festival picnic'],
      ['water-lantern-festival-night', 'You, me, and our glowing lantern'],
      ['snoqualmie-falls', 'Snoqualmie Falls, pouring down'],
      ['snoqualmie-falls-selfie', 'Us at the falls'],
      ['snoqualmie-falls-rental-car', 'Our rental car adventure'],
      ['uw-fall-colors', 'Fall colors at UW'],
      ['halloween-orange-wig', 'Your Halloween orange wig'],
      ['japan-kimono-skytree-walk', 'Your kimono walk under the Skytree'],
      ['japan-kimono-skytree-pose', 'You in pink, Tokyo Skytree behind'],
      ['japan-kimono-skytree-front', 'Your kimono smile in Tokyo'],
      ['japan-fushimi-inari', 'Inside the Fushimi Inari gates'],
      ['japan-kiyomizu-selfie', 'Your Kiyomizu-dera selfie'],
      ['japan-kiyomizu-pagoda', 'Kiyomizu-dera in autumn'],
      ['japan-mochi-makers', 'Waving with the mochi makers'],
      ['japan-hanami-dango', 'Hanami dango, three colors'],
      ['japan-flower-ice-cream', 'A bouquet you can eat'],
      ['japan-hotel-mirror-red-jacket', 'Hotel mirror, red jacket'],
      ['japan-hotel-mirror-plaid-skirt', 'Hotel mirror, plaid skirt'],
      ['japan-calligraphy-scroll', 'Cherry blossom calligraphy'],
      ['japan-kyoto-goshuin-art', 'Your name in Kyoto'],
      ['japan-sensoji-gate', 'Beneath Senso-ji’s great lantern'],
      ['japan-sensoji-pagoda', 'You and the five-story pagoda'],
      ['japan-chopsticks', 'Our names, carved in Tokyo'],
      ['japan-sumo-poster', 'You vs. a real sumo wrestler'],
      ['tacoma-concert-selfie', 'Blue light, Matt Hansen, us'],
      ['tacoma-concert-stage', 'Matt Hansen, live on stage'],
      ['tacoma-mcmenamins-coasters', 'Coasters from Tacoma'],
      ['dough-dress-selfie', 'The famous dough dress'],
    ],
  },
]

export const stickerPages = [...STICKER_PAGE_DEFINITIONS.map((page) => ({
  ...page,
  stickers: Array.from({ length: page.count }, (_, index) => {
    const number = String(index + 1).padStart(2, '0')
    const id = `${page.key}-${number}`
    return {
      id,
      file: `assets/stickers/individual/${id}.png`,
      label: `${page.title}, sticker ${index + 1}`,
      notificationFile: `assets/stickers/notification/${id}.jpg`,
      page: page.key,
    }
  }),
})), ...PHOTO_STICKER_PAGES.map(({ photos, ...page }) => ({
  ...page,
  count: photos.length,
  stickers: photos.map(([name, label]) => ({
    id: `photo-${name}`,
    file: `assets/stickers/individual/photo-${name}.png`,
    notificationFile: `assets/stickers/notification/photo-${name}.jpg`,
    label,
    page: page.key,
  })),
}))]

export const stickerCollection = stickerPages.flatMap((page) => page.stickers)

const handwrittenLetter = {
  date: 'October 21, 2026 · 11:47 AM PDT (added)',
  title: 'Hi Player 2,',
  body: '',
  image: 'assets/letters/hi-neha-october-21.png',
  imageAlt: 'A handwritten love letter to Player 2, promising love through her darkest times and a silly, loving, caring person by her side. It ends with “I love you.”',
  preview: 'a little handwritten love, kept here for you.',
  signoff: '',
}

export const content = {
  her: { name: 'Player 2', nickname: 'Player 2' },

  site: {
    title: 'For My Player 2',
    tagline: 'a tiny universe I built, just for you 💗',
  },

  // The entry gate — she must enter the passcode to open the site.
  gate: {
    question: 'Before you come in… enter our six-digit passcode.',
    passcode: '081974',
    success: 'That’s it. Come in, my love… 💕',
  },

  // Photos: drop files into /public/assets and list them here.
  // Leave the array as-is to use cute emoji placeholders instead.
  photos: [
    // 'assets/us-1.jpg',
    // 'assets/us-2.jpg',
  ],

  // The jigsaw puzzle uses this picture. Save the paper-diorama photo as
  // public/assets/diorama.jpg (or set to null to fall back to gradient tiles).
  puzzleImage: 'assets/diorama.jpg',

  // Individual stickers are generated from every source sheet with
  // scripts/extract-stickers.ps1.
  stickerPages,
  stickerCollection,

  // Memory-match uses these pairs (emoji fallback if no photos)
  memoryEmojis: ['💖', '🥐', '📺', '🐕', '🎀', '⭐'],

  favorites: [
    { emoji: '🥐', label: 'Raspberry croissant' },
    { emoji: '📺', label: 'Shin-chan cartoon' },
    { emoji: '🐕', label: 'Golden retriever' },
    { emoji: '🥞', label: 'Masala dosa' },
    { emoji: '💜', label: 'Purple' },
    { emoji: '🥭', label: 'Mango mochi' },
    { emoji: '🍝', label: 'Pasta' },
  ],

  // Reasons revealed by the Love Meter game
  reasons: [
    'Your smile that fixes my whole day 🥰',
    'Your eyes I keep getting lost in ✨',
    'Your endless, gentle kindness 💞',
    'How considerate you always are 🌷',
    'How deeply and fully you love 💗',
    'Just… you. Every single part of you. 💫',
  ],

  // "A Secret For You" (Scratch card) — the reveal changes with WHEN she opens it.
  // Buckets: morning (5–11), afternoon (12–16), evening (17–20), night (21–4),
  // plus a special weekend set and a `default` fallback. One is picked at random
  // from the matching bucket, so it feels fresh each time.
  secrets: {
    morning: [
      { title: 'good morning, num num ☀️', body: 'i hope your coffee’s warm and your day is soft. you’re my favorite thought to wake up to. 💗' },
      { title: 'morning, sleepyhead 🌅', body: 'somewhere out here i’m already smiling because you exist. go be wonderful today. ☕' },
    ],
    afternoon: [
      { title: 'hi, mid-day you 🌤️', body: 'a little reminder in the middle of your busy day — you’re loved, deeply, exactly as you are. 💕' },
      { title: 'afternoon pick-me-up ☕', body: 'whatever the day’s throwing at you, i’m in your corner. take a breath, my love. 💫' },
    ],
    evening: [
      { title: 'good evening, my love 🌇', body: 'the day’s winding down and i’m thinking of you, like always. you made today better just by being in it. 💗' },
      { title: 'evening, gorgeous 🌆', body: 'come rest — you did so much today. i’m so proud of you, and so lucky it’s you. 🕯️' },
    ],
    night: [
      { title: 'sweet dreams, num num 🌙', body: 'if you’re reading this late, put the phone down soon, okay? dream of us. i’ll be right here. 💤' },
      { title: 'late-night secret ✨', body: 'the world’s quiet now, but my heart’s still loud about you. goodnight, my whole heart. 🌛' },
    ],
    weekend: [
      { title: 'happy weekend, my love 🥞', body: 'no rushing today. slow mornings, your laugh, maybe boba later — i just want the whole day with you. 💗' },
      { title: 'weekend mode: us 🧋', body: 'two days of you-and-me energy. cuddles, cooking chaos, zero plans required. you + me is the plan. 💞' },
    ],
    default: [
      { title: 'a little secret ✨', body: 'no matter what kind of day it is, you are the best part of mine.' },
      { title: 'just because 💌', body: 'no reason, no occasion — i just love you. that’s the whole secret. 💗' },
    ],
  },

  // Relationship quiz — placeholder questions, edit freely!
  // `answer` is the index (0-based) of the correct option.
  quiz: [
    {
      question: 'What do I love most the moment I see you?',
      options: ['Your smile', 'Your outfit', 'Your phone'],
      answer: 0,
    },
    {
      question: 'Where did our story officially begin?',
      options: ['Din Tai Fung', 'Hinge', 'The movies'],
      answer: 1,
    },
    {
      question: 'What am I always down to do with you?',
      options: ['Argue', 'Anything, as long as it’s together', 'Nothing'],
      answer: 1,
    },
    {
      question: 'How long do I want this to last?',
      options: ['A while', 'Forever and then some', 'Undecided'],
      answer: 1,
    },
    {
      question: 'What was the first movie we watched in a theatre?',
      options: ['Spider-Man: Brand New Day', 'Barbie', 'Inside Out 2'],
      answer: 0,
    },
  ],

  // Pinpoint (LinkedIn-style): guess what connects the clues, revealed one by one.
  pinpoint: {
    intro: 'Five little clues, revealed one at a time. Guess what connects them 💭',
    rounds: [
      {
        clues: [
          'Soup dumplings 🥟',
          'String beans 🫛',
          'Fried rice 🍚',
          'A whole lot of nervous smiles 😊',
          'Din Tai Fung 🍜',
        ],
        options: ['A random Tuesday', 'Our first date', 'Your birthday', 'Movie night'],
        answer: 1,
      },
      {
        clues: [
          'It fixes my whole day 🥰',
          'I see it and forget my words',
          'It shows up in every photo 📸',
          'The first thing I look for',
          'The last thing I think about at night',
        ],
        options: ['Your laugh', 'Your smile', 'Your cooking', 'Your playlist'],
        answer: 1,
      },
      {
        clues: [
          'Raspberry croissants 🥐',
          'Shin-chan 📺',
          'Golden retrievers 🐕',
          'Something flaky, something funny, something furry',
          'All three make your eyes light up ✨',
        ],
        options: ['My shopping list', 'Player 2’s favorite things', 'Date ideas', 'Birthday gifts'],
        answer: 1,
      },
      {
        clues: [
          'Big screen, dim lights 🎬',
          'A shared tub of popcorn 🍿',
          'Our very first theatre date',
          'A friendly neighborhood hero 🕷️',
          'Spider-Man: Brand New Day',
        ],
        options: ['A cozy night in', 'Our first movie in a theatre', 'A concert', 'A road trip'],
        answer: 1,
      },
    ],
  },

  // Wend (word-search): trace these sweet words hidden in the letter grid.
  wend: {
    words: ['LOVE', 'KISS', 'HUG', 'CUTE', 'BOBA', 'SMILE', 'NEHA', 'FOREVER'],
  },

  // The dates that shaped our story, shown in the History of Us timeline.
  history: [
    {
      date: 'August 17th, 1999',
      emoji: '🎂',
      title: 'Player 1 was born',
    },
    {
      date: 'February 23rd, 2001',
      emoji: '💗',
      title: 'Player 2, my Player 2, was born',
    },
    {
      date: 'April 3rd, 2026',
      emoji: '💞',
      title: 'We matched on Hinge',
      since: '2026-04-03',
      countLabel: 'since we matched',
    },
    {
      date: 'April 11th, 2026',
      emoji: '🎲',
      title: 'Our first call and a game of Catan',
      detail: 'We talked for 3 hours, 11 minutes, and 39 seconds.',
    },
    {
      date: 'April 16th, 2026',
      emoji: '📞',
      title: 'Our second call',
      detail: 'We talked for 4 hours, 7 minutes, and 1 second.',
    },
    { date: 'May 15th, 2026', emoji: '🎓', title: 'You graduated from USC' },
    {
      date: 'May 16th, 2026',
      emoji: '😁',
      title: 'Someone proposed to someone',
      detail: 'Hint: one someone is you, and the other is me.',
      since: '2026-05-16',
      countLabel: 'since the proposal',
    },
    { date: 'May 17th, 2026', emoji: '📱', title: 'Our first video call on WhatsApp' },
    {
      date: 'July 15th, 2026',
      emoji: '🍽️',
      title: 'We met in person and shared our first meal',
      since: '2026-07-15',
      countLabel: 'since we first met',
    },
    {
      date: 'August 2nd, 2026',
      emoji: '🎬',
      title: 'Our first movie together',
      detail: 'Spider-Man: Brand New Day.',
    },
    {
      date: 'August 3rd, 2026',
      emoji: '😘',
      title: 'Your first day at Amazon',
      detail: 'We walked to the office together.',
      image: 'assets/amazon-first-day.jpg',
      imageAlt: 'Player 1 kissing Player 2 on the cheek on the walkway outside Amazon on her first morning, her backpack on',
      imageLabel: 'View first day photo',
    },
    {
      date: 'August 7th, 2026',
      emoji: '🍌',
      title: 'Our first visit to the Amazon Spheres and Banana Stand',
      image: 'assets/amazon-spheres.jpg',
      imageAlt: 'Player 2 and Player 1 smiling inside the Amazon Spheres, the green living wall behind them and her blue Amazon lanyard on',
      imageLabel: 'View Spheres photo',
    },
    {
      date: 'August 8th, 2026',
      emoji: '🧖‍♀️',
      title: 'Face masks as a couple and the Rahul Subramanian show',
      image: 'assets/face-masks.jpg',
      imageAlt: 'Player 1 wearing a white sheet face mask, lying back with Player 2 smiling behind him',
      imageLabel: 'View face mask photo',
    },
    {
      date: 'August 15th, 2026',
      emoji: '⛵',
      title: 'Our first ferry ride to Bainbridge Island',
      image: 'assets/ferry-bainbridge.jpg',
      imageAlt: 'Player 1 and Player 2 in sunglasses on the ferry deck, the water and Bainbridge Island behind them',
      imageLabel: 'View ferry photo',
    },
    {
      date: 'August 16th & 17th, 2026',
      emoji: '🎂',
      title: 'You celebrated my birthday',
      detail: 'With a Minion sticker on a pineapple-flavor eggless cake.',
      image: 'assets/birthday-weekend.jpg',
      imageAlt: 'A birthday-weekend selfie of Player 2 and Player 1 at the grocery store',
      imageLabel: 'View birthday photo',
      since: '2026-08-16',
      countLabel: 'since my birthday celebration',
    },
    {
      date: 'August 22nd, 2026',
      emoji: '🥐',
      title: 'A full Seattle date with my Player 2',
      detail: 'Raspberry croissants at the farmers market, the Gum Wall and Pike Place Market, Cheesecake Factory, and Irumudi.',
      image: 'assets/seattle-date.jpg',
      imageAlt: 'Player 1 and Player 2 at the restaurant table on their full Seattle date day, his arm around her',
      imageLabel: 'View date photo',
    },
    {
      date: 'August 23rd, 2026',
      emoji: '🐕',
      title: 'Player 2’s half birthday',
      detail: 'A little celebration for my favorite girl. 💗',
    },
    {
      date: 'August 27th, 2026',
      emoji: '♟️',
      title: 'We played chess on a big public board',
      detail: 'A playful match in South Lake Union.',
    },
    {
      date: 'August 30th, 2026',
      emoji: '🎨',
      title: 'We had our couple caricature drawn',
      detail: 'Then we spent the day together in the U-District.',
      image: 'assets/caricature.png',
      imageAlt: 'Couple caricature of Player 1 and Player 2 with the Seattle skyline and Space Needle',
      imageLabel: 'View caricature',
    },
    {
      date: 'September 1st, 2026',
      emoji: '🚗',
      title: 'You passed your driving knowledge test',
      detail: 'And you skipped your shower 😛',
    },
    {
      date: 'September 3rd, 2026',
      emoji: '🛕',
      title: 'We visited the Redmond Sai Baba Temple',
    },
    {
      date: 'September 6th, 2026',
      emoji: '👗',
      title: 'Nordstrom Rack dress trials',
    },
    {
      date: 'September 17th, 2026',
      emoji: '🪞',
      title: 'We visited the Museum of Illusions Seattle',
      image: 'assets/museum-of-illusions.jpg',
      imageAlt: 'Player 1 and Player 2 posing at a pin wall in the Museum of Illusions Seattle',
      imageLabel: 'View museum photo',
    },
    {
      date: 'September 18th, 2026',
      emoji: '🛶',
      title: 'Moonlight kayaking on Lake Union',
      detail: 'A night on the water with Sergio.',
      image: 'assets/lake-union-kayaking.jpg',
      imageAlt: 'Player 2, Player 1, and Sergio kayaking under moonlight on Lake Union',
      imageLabel: 'View kayaking photo',
    },
    {
      date: 'September 19th, 2026',
      emoji: '🕯️',
      title: 'Beneath the Streets and a movie date',
      detail: 'We explored Seattle underground, then watched Happy Journey together.',
      image: 'assets/beneath-the-streets.jpg',
      imageAlt: 'Player 2 standing in the dim brick tunnels of Beneath the Streets, an arched doorway behind her',
      imageLabel: 'View underground photo',
    },
    {
      date: 'September 20th, 2026',
      emoji: '🚗',
      title: 'Your first driving class',
    },
    {
      date: 'September 24th, 2026',
      emoji: '🎬',
      title: 'The Paradise with your work friends',
      detail: 'A movie night together with your work friends.',
    },
    {
      date: 'September 26th, 2026',
      emoji: '🌃',
      title: 'Columbia Center Skydeck',
      detail: 'Seattle shining below us from high above the city.',
      image: 'assets/columbia-center-skydeck.png',
      imageAlt: 'Player 1 and Player 2 together at the Columbia Center Skydeck in Seattle',
      imageLabel: 'View Skydeck photo',
    },
    {
      date: 'October 1st, 2026',
      emoji: '🎬',
      title: 'Digger with your friends, again',
      detail: 'Another movie night with your friends.',
    },
    {
      date: 'October 3rd, 2026',
      emoji: '🍽️',
      title: 'Dinner at Kanak, then Heart of the Beast',
      detail: 'Dinner together at Kanak Restaurant, followed by a movie date.',
    },
    {
      date: 'October 5th, 2026',
      emoji: '😂',
      title: 'The day your phone stayed in the car',
      detail: 'You forgot your phone in the driving-school car during practice. 😂😂',
    },
    {
      date: 'October 17th, 2026',
      emoji: '🕯️',
      title: 'You passed your driving test, and we lit a lantern',
      detail: 'You passed your behind-the-wheel test! Then we celebrated at the Water Lantern Festival — a little picnic, a glowing lantern, and us.',
      images: [
        {
          image: 'assets/water-lantern-festival-picnic.jpg',
          imageAlt: 'Player 2 and Player 1 having a picnic at the Water Lantern Festival, surrounded by autumn trees.',
        },
        {
          image: 'assets/water-lantern-festival-night.jpg',
          imageAlt: 'Player 2 and Player 1 together after dark beside their glowing decorated water lantern.',
        },
      ],
      imageLabel: 'View festival photos',
    },
    {
      date: 'October 24th, 2026',
      emoji: '🌊',
      title: 'Snoqualmie Falls, Twin Falls — and your first drive',
      detail: 'Your first time driving after passing your test! We rented a Hertz car — a Buick Encore — drove to Snoqualmie Falls, then took the trail to Twin Falls. And then… you scratched the bumper of Carlos’s car with it — your first accident 😂😂 And your first interaction with a police officer, I guess 😁.',
      images: [
        {
          image: 'assets/snoqualmie-falls.jpg',
          imageAlt: 'Snoqualmie Falls pouring down into the river below, surrounded by autumn trees.',
        },
        {
          image: 'assets/snoqualmie-falls-selfie.jpg',
          imageAlt: 'Player 2 and Player 1 smiling together at the falls, with the river rushing behind them.',
        },
        {
          image: 'assets/snoqualmie-falls-rental-car.jpg',
          imageAlt: 'Our white Hertz Buick Encore rental parked beside Carlos’s gray Honda in the parking lot.',
        },
      ],
      imageLabel: 'View falls photos',
    },
    {
      date: 'October 25th, 2026',
      emoji: '🍂',
      title: 'Lunch at Jewel of India and a fall walk around UW',
      detail: 'We had lunch at Jewel of India, then roamed around UW and clicked some photos with the fall colors.',
      image: 'assets/uw-fall-colors.jpg',
      imageAlt: 'Player 1 and Player 2 taking a wide-angle selfie at UW, surrounded by red, orange, and gold fall leaves.',
      imageLabel: 'View UW photo',
    },
    {
      date: 'October 30th, 2026',
      emoji: '🎬',
      title: 'Adarsha Kutumbham 47 at the movies',
      detail: 'We went to watch Adarsha Kutumbham 47 — a movie date, just us and the big screen.',
    },
    {
      date: 'October 31st, 2026',
      emoji: '🎃',
      title: 'Jewel of India buffet and a Halloween wig',
      detail: 'Buffet at Jewel of India, then Halloween fun — you tried on a bright orange wig at the hat shop and looked adorable. 🧡',
      image: 'assets/halloween-orange-wig.jpg',
      imageAlt: 'Player 2 trying on a bright orange Halloween wig at a hat shop, taking a mirror selfie with Player 1 smiling behind her.',
      imageLabel: 'View Halloween photo',
    },
    {
      date: 'November 4th, 2026',
      emoji: '🏹',
      title: 'Ramayana in 3D, in 4DX',
      detail: 'We watched Ramayana in 3D at a 4DX theater — moving seats and all, the epic felt larger than life.',
    },
    {
      date: 'November 12th, 2026',
      emoji: '💻',
      title: 'The day Outlook went down',
      detail: 'A huge Microsoft 365 outage took Outlook down for hours — work paused, and we just watched the internet melt down together.',
    },
    {
      date: 'November 15th, 2026',
      emoji: '🛍️',
      title: 'Scene, then shopping',
      detail: 'We went to watch Scene, then went shopping after — a slow, happy day out together.',
    },
    {
      date: 'November 21st, 2026',
      emoji: '🛴',
      title: 'The day you fell off a Lime scooter',
      detail: 'You took a Lime scooter to get mochi from the Saturday Market and took a fall and got hurt. My brave girl — heal fast, papa. The mochi can wait. ❤️‍🩹',
    },
    {
      date: 'November 24th, 2026',
      emoji: '✈️',
      title: 'The day you flew to Japan',
      detail: 'You flew out of Sea-Tac to Tokyo — ANA flight 117, a Boeing 787-9, wheels up at 3:40 PM from gate S8, landing at Haneda on November 25th at 7:15 PM. Counting the days till you’re back, papa. 🇯🇵',
    },
    {
      date: 'November 25th, 2026',
      emoji: '🇯🇵',
      title: 'Your Japan trip',
      detail: 'Nov 25th to 30th — you in Japan, papa. A pink kimono under the Tokyo Skytree, the thousand torii gates of Fushimi Inari, Kiyomizu-dera in Kyoto, mochi in Nara and dango everywhere. Senso-ji’s great lantern in Asakusa, chopsticks carved with our names — Rugved under the wave, Player 2 under Fuji — and you, in an inflatable suit, taking on a real sumo wrestler. You lived the postcard. ❤️',
      images: [
        { image: 'assets/japan-kimono-skytree-walk.jpg', imageAlt: 'You in a pink kimono walking a Tokyo street with the Skytree behind you' },
        { image: 'assets/japan-kimono-skytree-pose.jpg', imageAlt: 'You in your pink kimono holding your bag, Tokyo Skytree in the distance' },
        { image: 'assets/japan-kimono-skytree-front.jpg', imageAlt: 'You smiling in your pink kimono on a Tokyo street' },
        { image: 'assets/japan-sensoji-gate.jpg', imageAlt: 'You in your pink kimono beneath the great red lantern at Senso-ji in Asakusa' },
        { image: 'assets/japan-sensoji-pagoda.jpg', imageAlt: 'You smiling in your pink kimono before Senso-ji’s five-story pagoda' },
        { image: 'assets/japan-fushimi-inari.jpg', imageAlt: 'You inside the thousand torii gates of Fushimi Inari' },
        { image: 'assets/japan-kiyomizu-selfie.jpg', imageAlt: 'Your selfie at Kiyomizu-dera in Kyoto' },
        { image: 'assets/japan-kiyomizu-pagoda.jpg', imageAlt: 'The Kiyomizu-dera pagoda framed by autumn maples' },
        { image: 'assets/japan-mochi-makers.jpg', imageAlt: 'You waving with the mochi makers in Nara' },
        { image: 'assets/japan-hanami-dango.jpg', imageAlt: 'A hanami dango skewer — pink, white and green mochi' },
        { image: 'assets/japan-flower-ice-cream.jpg', imageAlt: 'A flower bouquet ice cream cone' },
        { image: 'assets/japan-hotel-mirror-red-jacket.jpg', imageAlt: 'Mirror selfie at your Tokyo hotel in your red jacket' },
        { image: 'assets/japan-hotel-mirror-plaid-skirt.jpg', imageAlt: 'Mirror selfie in your plaid skirt at the hotel' },
        { image: 'assets/japan-calligraphy-scroll.jpg', imageAlt: 'A calligraphy scroll with cherry blossoms and Mt Fuji' },
        { image: 'assets/japan-kyoto-goshuin-art.jpg', imageAlt: 'Kyoto temple art with your name written in Japanese' },
        { image: 'assets/japan-chopsticks.jpg', imageAlt: 'Chopsticks carved with our names in Tokyo — Rugved under the great wave, Player 2 under Mt Fuji' },
        { image: 'assets/japan-sumo-poster.jpg', imageAlt: 'You in an inflatable sumo suit, posing with the wrestlers after your bout in Tokyo', video: 'assets/japan-sumo-challenge.mp4' },
      ],
    },
    {
      date: 'November 30th, 2026',
      emoji: '😂',
      title: 'You came back to Seattle',
      detail: 'And just like that, the postcards stopped — ANA 118 touched down at Sea-Tac this afternoon and you were home. Five days of Japan, and the best souvenir is you, back in Seattle. Welcome home, papa. ❤️',
    },
    {
      date: 'December 1st, 2026',
      emoji: '🎂',
      title: 'Ashish’s birthday at Saiteja’s',
      detail: 'We went over to Saiteja’s flat to celebrate Ashish’s birthday a day early — his big day is the 2nd, but the party couldn’t wait. Cake cutting and dinner, all of us together. 🎉',
    },
    {
      date: 'December 2nd, 2026',
      emoji: '🎤',
      title: 'Matt Hansen in Tacoma',
      detail: 'We drove down to Tacoma for the Matt Hansen concert — his songs, live, and you beside me for every one of them. And a McMenamins stop, because of course — the coasters came home with us. 🎶',
      images: [
        { image: 'assets/tacoma-concert-selfie.jpg', imageAlt: 'Us at the Matt Hansen concert, washed in blue stage light' },
        { image: 'assets/tacoma-concert-stage.jpg', imageAlt: 'Matt Hansen on stage with his guitar, seen from the crowd in Tacoma' },
        { image: 'assets/tacoma-mcmenamins-coasters.jpg', imageAlt: 'The McMenamins coasters we kept from our Tacoma night' },
      ],
    },
    {
      date: 'December 5th, 2026',
      emoji: '😂',
      title: 'The dough dress',
      detail: 'The day your dress looked like a costume made of pisikina godhuma pindi — kneaded wheat dough. I said it out loud, you tried to bite me for it, and this photo is the evidence. 😂',
      image: 'assets/dough-dress-selfie.jpg',
      imageAlt: 'You sneaking up behind me for a bite, wearing the famous dough dress',
    },
  ],

  // Places we've been — x/y are pin positions (percent) on the illustrated
  // story map; `date` links each place to its History of Us moment.
  historyChapters: [
    { id: 'prologue', label: 'Prologue', title: 'Before We Met', line: 'Two separate stories, quietly heading toward each other.', from: '0001-01-01' },
    { id: 'how-we-met', label: 'Chapter One', title: 'How We Met', line: 'A match, a few calls, and then — finally — the same city.', from: '2026-04-03' },
    { id: 'seattle-summer', label: 'Chapter Two', title: 'Seattle Summer', line: 'First work days, ferry rides, face masks and one very big chess board.', from: '2026-08-01' },
    { id: 'fall-together', label: 'Chapter Three', title: 'Fall Together', line: 'Driving lessons, lantern light, waterfalls and a bright orange wig.', from: '2026-09-01' },
    { id: 'november-japan', label: 'Chapter Four', title: 'November, and Japan', line: 'Movies, one brave scooter story, and a journey across the ocean.', from: '2026-11-01' },
    { id: 'december-together', label: 'Chapter Five', title: 'December Together', line: 'She came home, and the year began to glow — birthdays, concerts, and us.', from: '2026-12-01' },
  ],
  places: [
    { name: 'Bainbridge Island', area: 'Across the Sound', lat: 47.62359, lng: -122.51178, date: 'August 15th, 2026' },
    { name: 'Amazon Spheres & Banana Stand', area: 'Downtown Seattle', lat: 47.61591, lng: -122.33938, date: 'August 7th, 2026' },
    { name: 'Beneath the Streets', area: 'Pioneer Square, Seattle', lat: 47.60274, lng: -122.33417, date: 'September 19th, 2026' },
    { name: 'Columbia Center Skydeck', area: 'Downtown Seattle', lat: 47.60485, lng: -122.33038, date: 'September 26th, 2026' },
    { name: 'Museum of Illusions', area: 'Seattle', lat: 47.60969, lng: -122.33432, date: 'September 17th, 2026' },
    { name: 'Lake Union', area: 'Seattle', lat: 47.62216, lng: -122.33719, date: 'September 18th, 2026' },
    { name: 'University of Washington', area: 'U District, Seattle', lat: 47.6664, lng: -122.30862, date: 'October 25th, 2026' },
    { name: 'Jewel of India', area: 'Near UW, Seattle', lat: 47.6641, lng: -122.31347, date: 'October 31st, 2026' },
    { name: 'Redmond Sai Baba Temple', area: 'Redmond', lat: 47.67151, lng: -122.09838, date: 'September 3rd, 2026' },
    { name: 'Snoqualmie Falls', area: 'Snoqualmie', lat: 47.54575, lng: -121.81071, date: 'October 24th, 2026' },
    { name: 'Twin Falls', area: 'North Bend', lat: 47.45303, lng: -121.70525, date: 'October 24th, 2026' },
    { name: 'USC', area: 'Los Angeles — far away', lat: 34.0224, lng: -118.2851, date: 'May 15th, 2026', far: true },
    { name: 'Tokyo Haneda', area: 'Tokyo, Japan — far away', lat: 35.5494, lng: 139.7798, date: 'November 24th, 2026', far: true },
  ],

  // Short sweet notes revealed after each mini-game
  notes: {
    memory: {
      title: 'You remembered 💞',
      body: 'You always remember the little things — and that’s one of a hundred reasons I adore you.',
    },
    quiz: {
      title: 'You know us so well 🥹',
      body: 'Every answer, every memory — proof that we’re the real thing. My favorite person, always.',
    },
    scratch: {
      title: 'A little secret ✨',
      body: 'No matter what kind of day it is, you are the best part of mine.',
    },
    puzzle: {
      title: 'Piece by piece 🧩',
      body: 'You’re the piece I didn’t know my life was missing. Now everything fits.',
    },
    lovemeter: {
      title: 'It overflowed 💗',
      body: 'Turns out there’s no number big enough. I just love you — endlessly.',
    },
    pinpoint: {
      title: 'You pinpointed us 🎯',
      body: 'A few tiny clues and you saw the whole picture — because you just get us.',
    },
    tango: {
      title: 'Perfectly balanced 💗⭐',
      body: 'Hearts and stars, all in their right place — kind of like how we fit together.',
    },
    sudoku: {
      title: 'Everything in its place 🔢',
      body: 'You sorted every little piece into place — steady and patient, just like you love me.',
    },
    zip: {
      title: 'One perfect path 🧵',
      body: 'One line, touching everything, in just the right order — that’s the path that led me to you.',
    },
    wend: {
      title: 'You found every word 💌',
      body: 'Little words hidden everywhere — and you found them all, the way you always find the good in everything.',
    },
    patches: {
      title: 'You colored us in 🎨',
      body: 'Every little patch in its own happy color — you make my whole world brighter, my love.',
    },
    arrowtrail: {
      title: 'Every arrow found you ↪️',
      body: 'No matter how the path twists and turns, every little direction still leads me back to you.',
    },
    sweetmatch: {
      title: 'The sweetest match 🍬',
      body: 'Of all the possible matches in the whole wide world, I still can’t believe I got the sweetest one.',
    },
    pocketblocks: {
      title: 'We fit perfectly 🧱',
      body: 'Somehow all our odd little edges fit together into something steady, bright, and completely ours.',
    },
    duckhunt: {
      title: 'You caught every moment 🦆',
      body: 'The best moments can fly by so quickly — I love that we keep finding and holding onto ours.',
    },
  },

  // Past love letters — every current and future entry uses the shared typing animation.
  // To add a new letter, drop an object at the TOP of this list and set `date`
  // to the moment you wrote it, e.g. 'August 12, 2026 · 10:30 AM'.
  previousLetters: [
    handwrittenLetter,
    {
      date: 'August 20, 2026 · 11:13 AM',
      title: 'Thank You, My Player 2 💗',
      body: `thank you for making me feel comfortable when i was at my lowest. thank you for taking care of me when i was at my worst. thank you for making my 27th birthday so memorable, for the gifts, and for all the time you’ve given me. 🥹🎂🎁

i’m sorry for hurting your feelings and for not making you feel safe in this relationship. i promise to be a better boyfriend. i’ll try to be more honest and truthful with you, always. 🤍🫂

i love you, yaar. please be my pandhi forever. 🐷💞`,
      signoff: 'yours, trying to be better every day. i love you. 💗',
    },
    {
      date: 'August 7, 2026 · 10:30 AM',
      title: 'My Love,',
      body: `i never trusted my life to give me another chance to fall in love and take it all in. but when we texted for the first time i knew we had something.

even when we have our odds, we have a cute way of blending them — a cute way of liking each other, loving each other, compromising for each other.`,
      signoff: 'my best, my love. i love you. 💗',
    },
    // The last letter, kept again at the end of the archive at Player 1's request.
    { ...handwrittenLetter },
  ],

  // The Love Letter (finale). Change `version` whenever a new letter is added;
  // this resets progress and creates a fresh set of five required games.
  finale: {
    awaiting: true,
    version: '2026-10-21T11:47-07:00',
    title: 'The Love Letter',
    body: 'Awaiting a new letter…',
  },
}
