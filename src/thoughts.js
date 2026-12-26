/**
 * What the last page says. One thought and one joke a viewing, dealt from a
 * shuffled pack kept on the viewer's own device: nothing comes round again
 * until everything has been seen.
 */
export const THOUGHTS = [
  'Good health, work that means something, and time with the people you love.',
  'Small steps every day still reach the top of the hill.',
  'You have survived every hard day so far. That is a perfect record.',
  'Be as kind to yourself this year as you are to others.',
  'The best view comes after the climb, and it is better with friends.',
  'Start before you feel ready. Ready arrives on the way.',
  'One good habit can quietly change a whole year.',
  'Rest is part of the work, not a break from it.',
  'Call the people you love. They are waiting for it more than you think.',
  'What you water will grow. Choose what you water.',
  'A slow year is still a year of growing.',
  'Let this be the year you stop saying "someday".',
  'Your pace is fine. You are not late for your own life.',
  'Say thank you more often. It costs nothing and changes the room.',
  'Every expert you admire was once confused on day one.',
  'Make space for joy. It does not need a reason.',
  'Mistakes are proof that you are trying something new.',
  'Someone is braver today because they saw you try.',
  'Keep the promises you make to yourself.',
  'A clear mind begins with one deep breath.',
  'Do one thing this year that scares you a little.',
  'The sun rises every morning without checking who is watching. So can you.',
  'Good things are being built, even on days that look empty.',
  'Choose people who feel like home.',
  'Learning something small every day adds up to something big.',
  'Your smile is somebody else\'s good news.',
  'Forgive last year. It was learning too.',
  'You do not need a new you. The present one is doing rather well.',
  'Ask for help early. Strong people do.',
  'Laugh loudly, sleep well, begin again tomorrow.',
  'The seed does not see the tree, but it grows anyway.',
  'Be curious before you are critical.',
  'Give your family your time. It is the gift that never needs returning.',
  'Finish one thing. Then celebrate it properly.',
  'Difficult roads have the best stories.',
  'Hope is a habit. Practise it.',
  'Do the right thing, then sleep peacefully.',
  'There is always more light than you can see from here.',
  'Let your work speak, and let your weekends sing.',
  'You are somebody\'s favourite person. Remember that.',
  'Every sunset is proof that endings can be beautiful.',
  'Begin with what you have. It is more than you think.',
  'Good friends turn an ordinary evening into a memory.',
  'Patience is progress you cannot see yet.',
  'Drink water, take walks, trust the process.',
  'The kindest word you say today may be remembered for years.',
  'Dream big, start small, stay steady.',
  'You are allowed to be proud of how far you have come.',
  'May your worries be few and your chai always hot.',
  'This year has 365 fresh pages. Write something you will enjoy reading.'
]

export const JOKES = [
  'If you did not smile, your Claude tokens will be over for the whole year 😂',
  'New year, same me. The update failed at 99% 😅',
  'My resolution is 1080p. Same as last year 📺',
  'Gym membership renewed. Now only the going part is left 🏋️',
  'May your Wi-Fi be strong and your Monday meetings weak 📶',
  'This year I will be on time. Starting from next year ⏰',
  'May your code run the first time, and may you never know why 💻',
  'Diet starts tomorrow. Tomorrow is also a very flexible date 🍕',
  'I told my alarm we should see other people. It keeps waking me up 😴',
  'May your salary grow faster than your screen time 💸',
  'I asked for a sign to work harder. The sign said "Under Construction" 🚧',
  'Pune traffic wishes you too. It will reach you by February 🛵',
  'May your phone battery last longer than your resolutions 🔋',
  'I saved a lot of money this year. In my dreams 😌',
  'Keep calm and blame the cache 🤓',
  'May all your meetings be emails, and all your emails be short 📧',
  'My savings account and I are both on a diet 🥲',
  'I am not lazy. I am in power-saving mode 🔌',
  'May nobody say "quick call?" to you this whole year 📞',
  'Last year I learnt patience. The page is still loading ⏳',
  'It is not a bug, it is a New Year feature 🐞',
  'May your parking spot always be waiting for you. Yes, even on FC Road 🅿️',
  'I will exercise daily. Jumping to conclusions counts, right? 🏃',
  'May your chai be strong and your Mondays be short ☕',
  'My brain has too many tabs open, and one of them is playing music 🎵',
  'Puneri rule: Happy New Year is valid from 9 to 1 and 4 to 8 only 😄',
  'Congratulations! You have won 365 days. Terms and conditions apply 🎁',
  'May your password work on the first try 🔐',
  'I finished my book this year. The cheque book 📖',
  'I have decided to be more decisive. Maybe 🤔',
  'May your relatives forget to ask, "So, what is the plan now?" 🙈',
  'I wanted to become a morning person. The morning refused 🌞',
  'The AI wrote its own resolution: fewer hallucinations, more holidays 🤖',
  'May your laundry fold itself. We can dream 🧺',
  'My wallet is like an onion. Opening it makes me cry 🧅',
  'I walked 10,000 steps this year. Mostly to the fridge 🧊',
  'May your online order arrive before you forget what it was 📦',
  'I started a course on procrastination. I will watch it later 🎬',
  'May your phone always fall screen side up 📱',
  'Warning: excessive happiness detected. Please do not restart 😁',
  'I am great at multitasking. I can waste time and worry about it together 🙃',
  'May your deploys be green, especially the ones on Friday 🚀',
  'Two things are never on time: resolutions and the "5 minutes away" friend 🕗',
  'My plants survived the year. That is my biggest achievement 🪴',
  'May you find the lid that fits the dabba 🍱',
  'I have a photographic memory. The film was never developed 📷',
  'This film was tested on one lazy boy. He slept through it 😪',
  'I gave up sweets for the new year. It was the longest hour of my life 🍩',
  'May your jokes land better than this one 🎤',
  'You watched till the end! Your certificate is stuck in traffic 📜'
]

/**
 * The next card from a pack. `seen` lives in storage as a list of indexes;
 * once all have been dealt the pack is reshuffled, holding back the last one
 * so it cannot come straight round again.
 */
export function deal (pack, key, storage, random = Math.random) {
  let seen = []
  try {
    const kept = JSON.parse(storage.getItem(key) || '[]')
    if (Array.isArray(kept)) seen = kept.filter(i => Number.isInteger(i) && i >= 0 && i < pack.length)
  } catch { /* private window, or something else wrote there */ }
  if (new Set(seen).size >= pack.length) seen = seen.slice(-1)
  const left = pack.map((_, i) => i).filter(i => !seen.includes(i))
  const pick = left[Math.min(left.length - 1, Math.floor(random() * left.length))]
  try { storage.setItem(key, JSON.stringify([...seen, pick])) } catch { /* ditto */ }
  return pack[pick]
}
