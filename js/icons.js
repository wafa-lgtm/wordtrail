// Line icons on a 24 by 24 grid, drawn for this app. They sit next to words, so they are hidden from screen readers.
// "|" separates the parts that move on their own. How each one moves is in style.css, under "icons that move".
const ICONS = {
  trail: "M3 19l6-11 4 6 2-3 6 8zM16 4v5|M16 4l4 1.5L16 7",
  words: "M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2M6 8c1.500 0 2.500.3 3.500.7|M12 6c2-1.500 5-2 9-2v14c-4 0-7 .5-9 2M18 8c-1.500 0-2.500.3-3.500.7|M12 6v14",
  games: "M7 8h10a5 5 0 0 1 5 5v1a3.5 3.5 0 0 1-6 2.4L15 15H9l-1 1.4A3.5 3.5 0 0 1 2 14v-1a5 5 0 0 1 5-5zM8 10v4M6 12h4|M16 11h.01M18 13h.01",
  practice: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z|M12 7.5a4.5 4.5 0 1 0 0 9a4.5 4.5 0 0 0 0-9z|M12 12h.01",
  progress: "M4 20h16|M6 16v-4|M11 16V8|M16 16V4",
  apply: "M8 4h8v3H8zM8 5H5v16h14V5h-3|M9 12h6|M9 16h4",
  next: "M5 12h14M13 6l6 6-6 6", back: "M19 12H5M11 6l-6 6 6 6", check: "M5 13l4.5 4.5L19 7", close: "M6 6l12 12M18 6L6 18",
  help: "M9 9a3 3 0 1 1 4.5 2.6c-1 .6-1.5 1.2-1.5 2.4M12 18h.01", again: "M19 12a7 7 0 1 1-2-5M19 3v5h-5", play: "M8 5l11 7-11 7z", stop: "M7 7h10v10H7z",
  headphones: "M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H5.500a1.500 1.500 0 0 1-1.500-1.500zM20 14h-3v6h1.500a1.500 1.500 0 0 0 1.500-1.500z",
  book: "M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2|M12 6c2-1.500 5-2 9-2v14c-4 0-7 .5-9 2|M12 6v14",
  pencil: "M4 20l1-5L16 4l4 4L9 19zM14 6l4 4", mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3zM6 11a6 6 0 0 0 12 0M12 17v4",
  pairs: "M4 5h8v8H4z|M12 11h8v8h-8z", cards: "M4 7h9v12H4zM8.500 11v4M6.500 13h4|M9 7V4h11v12h-7", bolt: "M13 3L5 14h6l-1 7 8-11h-6z",
  quiz: "M12 6h8M12 13h8M12 20h8|M4 6l1.500 1.500L8 5|M4 13l1.500 1.500L8 12|M4 20l1.500 1.500L8 19", letters: "M3 18L7.500 6 12 18M4.500 14h6|M20 11v7M20 14.500a3 3 0 1 1-6 0a3 3 0 0 1 6 0",
  order: "M4 6h9M4 12h16M4 18h6M16 4v4M18 6l-2 2-2-2", ear: "M7 10a5 5 0 1 1 10 0c0 4-4 4.500-4 8a2.500 2.500 0 0 1-5 0M10 10a2 2 0 1 1 3.500 1.300",
  gap: "M3 8v8M21 8v8|M7 16h10|M10 8h4", search: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5M8.500 11l2 2 3.500-4", swap: "M4 8h14M14 4l4 4-4 4|M20 16H6M10 12l-4 4 4 4",
  blocks: "M4 13h7v7H4z|M13 13h7v7h-7z|M8.500 4h7v7h-7z", flag: "M6 21V4|M6 5h12l-3 4 3 4H6", sprout: "M12 21v-9|M12 12C12 7 8 5 4 5c0 5 3 7 8 7z|M12 14c0-4 3-6 8-6 0 4-3 6-8 6z",
  compass: "M12 3a9 9 0 1 0 0 18a9 9 0 0 0 0-18z|M15.500 8.500l-2 5-5 2 2-5z", link: "M3 17c3-9 15-9 18 0M3 17h18M8 17v-5M12 17v-6.500M16 17v-5",
  flame: "M12 3c1 4 6 6 6 11a6 6 0 0 1-12 0c0-2 1-3.500 2.500-4.500C9 11 10 12 11 12c1-3-1-5 1-9z", clock: "M12 4a8 8 0 1 0 0 16a8 8 0 0 0 0-16z|M12 8v4l3 2",
  copy: "M8 8h12v12H8zM4 16V4h12", chimes: "M9 18V6l10-2v12M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M19 16a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0", mute: "M9 18V9M9 6l10-2v9M9 18a2.500 2.500 0 1 1-5 0a2.500 2.500 0 0 1 5 0M3 3l18 18",
  lock: "M6 11h12v9H6z|M8 11V8a4 4 0 0 1 8 0v3", paw: "M12 12c-3 0-5 3-5 5s2 3 5 3 5-1 5-3-2-5-5-5zM5 11h.01M9.500 6h.01M14.500 6h.01M19 11h.01", brush: "M20 4L10 14M9 13c-3 0-4 2-4 4s-1 3-2 3c5 1 9 0 9-4z",
  calendar: "M4 6h16v14H4zM4 11h16M8 3v5M16 3v5", medal: "M12 9a6 6 0 1 0 0 12a6 6 0 0 0 0-12zM8 10L5 3h4l3 6 3-6h4l-3 7", star: "M12 3l2.800 5.700 6.200.9-4.500 4.400 1 6.200L12 17.300 6.500 20.200l1-6.200L3 9.600l6.200-.9z",
  eye: "M2 12c3-5 6-7 10-7s7 2 10 7c-3 5-6 7-10 7s-7-2-10-7z|M12 9a3 3 0 1 0 0 6a3 3 0 0 0 0-6z", brain: "M12 5a3 3 0 0 0-6 1 3.500 3.500 0 0 0-1 6 3.500 3.500 0 0 0 3 6 2.500 2.500 0 0 0 4 1zM12 5a3 3 0 0 1 6 1 3.500 3.500 0 0 1 1 6 3.500 3.500 0 0 1-3 6 2.500 2.500 0 0 1-4 1z",
  snail: "M2 19h15c2.500 0 4-1.500 4-4V9M21 9l1-4M21 9l-3-3|M9 5.500a6.500 6.500 0 1 0 0 13a6.500 6.500 0 0 0 0-13zM9 12h.01M9 9a3 3 0 1 0 3 3", heart: "M12 20C5 15 3 11 4.500 7.500C6 4.500 10 4.500 12 8c2-3.500 6-3.500 7.500-.5C21 11 19 15 12 20z", down: "M12 4v11M7 10l5 5 5-5M5 20h14", up: "M12 16V5M7 10l5-5 5 5M5 20h14", plus: "M12 5v14M5 12h14",
  find: "M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14zM16 16l5 5",
  talk: "M4 5h16v11h-9l-5 4v-4H4z|M8 10.500h.01|M12 10.500h.01|M16 10.500h.01",
  phone: "M7 3h10v18H7zM11 18h2",
  outside: "M14 4h6v6M20 4l-9 9M18 14v6H4V6h6",
};
const icon = name => `<svg class="ico i-${name}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name].split("|").map(d => `<path pathLength="1" d="${d}"/>`).join("")}</svg>`;
// [icon, colour] for every kind of level and game.
const LOOK = {
  meet: ["sprout", "green"], match: ["pairs", "coral"], listening: ["headphones", "sky"], letters: ["letters", "honey"], order: ["order", "lilac"], reading: ["book", "sky"], choice: ["compass", "green"], exam: ["flag", "honey"],
  links: ["link", "green"], gaps: ["gap", "coral"], fix: ["search", "lilac"], halves: ["pairs", "sky"], rewrite: ["swap", "honey"], linkTest: ["flag", "honey"],
  talk: ["talk", "coral"], missing: ["gap", "honey"], situation: ["compass", "lilac"], talkBuild: ["blocks", "green"], talkListen: ["ear", "sky"], talkTest: ["flag", "honey"],
  memory: ["cards", "sky"], quick: ["bolt", "honey"], quiz: ["quiz", "green"], dictation: ["ear", "coral"], build: ["blocks", "coral"], spell: ["pencil", "honey"], family: ["sprout", "green"], say: ["mic", "coral"], writing: ["pencil", "honey"], speaking: ["mic", "coral"],
};
