// All practice texts below are original, written in the style of the test.
// Question: { q, options, a: index, why } for choices, { q, a: ["accepted", "answers"], why } for typed answers.
const TFNG = ["True", "False", "Not given"];

const LISTENING = [
  {
    title: "Joining a sports centre", part: "Part 1: everyday conversation", hint: "Write no more than two words or a number for typed answers.",
    lines: [
      ["A", "Good morning, Riverside Sports Centre. How can I help you?"],
      ["B", "Hi. I'd like to become a member, please. I've just moved to the area."],
      ["A", "Of course. Can I take your surname first?"],
      ["B", "Yes, it's Harlow. That's H, A, R, L, O, W."],
      ["A", "Thank you. And which activity are you most interested in?"],
      ["B", "Well, I used to play tennis, but I hurt my shoulder last year, so now I mainly want to go swimming."],
      ["A", "No problem. The pool is open every day. We have two types of membership. The full one is forty-five pounds a month, and the off-peak one is twenty-eight pounds."],
      ["B", "What does off-peak mean, exactly?"],
      ["A", "It means you can come on weekdays before four o'clock in the afternoon."],
      ["B", "I work in the mornings, but I finish at one, so that suits me. I'll take the off-peak membership."],
      ["A", "Great. You'll need to bring a photograph and some proof of address. You don't need your passport."],
      ["B", "Okay. Can I start on Monday?"],
      ["A", "I'm afraid the pool is being cleaned on Monday, so the first day you could come is Tuesday."],
      ["B", "Tuesday is fine. Thank you very much."],
    ],
    questions: [
      { q: "The caller's surname is ____.", a: ["harlow"], why: "The surname is spelled out letter by letter: H-A-R-L-O-W." },
      { q: "Which activity does the caller want to do now?", options: ["Tennis", "Swimming", "Running"], a: 1, why: "Tennis is mentioned first, but the caller hurt a shoulder. The change comes after “but… now”." },
      { q: "The caller will pay £____ a month.", a: ["28", "twenty eight", "£28"], why: "Both prices are given. The caller picks off-peak, which costs £28." },
      { q: "Off-peak members must come on weekdays before ____ p.m.", a: ["4", "four", "4 00"], why: "“Weekdays before four o'clock in the afternoon.”" },
      { q: "What does the caller need to bring, as well as proof of address?", options: ["A passport", "A photograph", "A bank card"], a: 1, why: "A passport is mentioned, but only to say it is not needed." },
      { q: "The caller's first visit can be on ____.", a: ["tuesday"], why: "Monday is suggested first, then corrected because the pool is being cleaned." },
    ],
  },
  {
    title: "A walk around the botanic garden", part: "Part 2: one person giving information", hint: "Read the questions before you press play.",
    lines: [
      ["A", "Welcome, everyone, to the Northfield Botanic Garden. My name is Claire, and I'll tell you a little about the site before you explore."],
      ["A", "The garden was not always open to visitors. It was created in 1892 by a local doctor, who grew plants here to make medicines. The public were only allowed in from 1951."],
      ["A", "Most people head straight for the rose garden, and it is lovely. But at this time of year I'd recommend the glass house, because the orchids are in flower for just two more weeks."],
      ["A", "If you are here with children, they will enjoy the new treehouse. Please note that it closes at half past three, an hour and a half before the rest of the garden."],
      ["A", "The café by the lake is being repaired at the moment, so for food and drinks, please use the kiosk next to the main entrance."],
      ["A", "Finally, we are trying to run the garden in a more sustainable way. We collect rainwater for the plants, and from next month we will stop selling drinks in plastic bottles. You can bring your own bottle and fill it for free."],
    ],
    questions: [
      { q: "Why was the garden first created?", options: ["To grow plants for medicine", "To give the town a public park", "To study roses"], a: 0, why: "A doctor grew plants to make medicines. The public came much later." },
      { q: "The public were first allowed in during the year ____.", a: ["1951"], why: "1892 is when the garden was created, so it is the trap here." },
      { q: "What does the guide recommend at this time of year?", options: ["The rose garden", "The glass house", "The lake"], a: 1, why: "“But… I'd recommend the glass house.” The important information follows “but”." },
      { q: "When does the whole garden close?", options: ["3:30", "4:30", "5:00"], a: 2, why: "The treehouse closes at 3:30, which is an hour and a half before the garden: 5:00." },
      { q: "Where can visitors buy food today?", options: ["At the café by the lake", "At the kiosk by the entrance", "In the glass house"], a: 1, why: "The café is being repaired." },
      { q: "From next month, the garden will stop selling drinks in plastic ____.", a: ["bottles", "bottle"], why: "It is one of the changes that make the garden more sustainable." },
    ],
  },
  {
    title: "Sleep and memory", part: "Part 4: a short academic talk", hint: "The talk uses several words from your sets.",
    lines: [
      ["B", "Today I'd like to look at the link between sleep and memory, and at what it means for students."],
      ["B", "Many students believe that studying through the night is a good use of time. In fact, there is compelling evidence that it is detrimental to learning."],
      ["B", "While we sleep, the brain goes back over the events of the day. It strengthens some connections and lets others fade. Without this process, it is much harder to retain new information."],
      ["B", "In one classroom experiment, two groups learned the same list of words. The first group learned them in the evening and then slept. The second group learned them in the morning and stayed awake all day. Twelve hours later, the group that had slept remembered more."],
      ["B", "So what can students do? Firstly, spread your study over several days. Short sessions work better than one long one. Secondly, keep your phone out of the bedroom. The light from the screen is part of the problem, but the bigger issue is that messages keep the mind active."],
      ["B", "Finally, do not worry about one bad night. Anxiety about sleep can exacerbate the problem. What matters most is a regular routine."],
    ],
    questions: [
      { q: "According to the speaker, studying all night is ____ to learning.", a: ["detrimental", "harmful"], why: "Detrimental means harmful or damaging." },
      { q: "What does the brain do during sleep?", options: ["It stops all activity", "It strengthens some connections", "It learns completely new facts"], a: 1, why: "“It strengthens some connections and lets others fade.”" },
      { q: "When did the more successful group learn the words?", options: ["In the morning", "In the afternoon", "In the evening"], a: 2, why: "The evening group slept afterwards and remembered more." },
      { q: "The groups were tested after ____ hours.", a: ["12", "twelve"], why: "“Twelve hours later, the group that had slept remembered more.”" },
      { q: "What is the main problem with phones at night?", options: ["The light from the screen", "The noise they make", "Messages keep the mind active"], a: 2, why: "Light is “part of the problem, but the bigger issue” is messages." },
      { q: "What matters most is a regular ____.", a: ["routine"], why: "This is the last sentence of the talk." },
    ],
  },
];

const READING = [
  {
    title: "Why cities are planting trees again", minutes: 10,
    text: [
      "For much of the twentieth century, trees were treated as an obstacle to the modern city. They were removed to widen roads, and those that remained were seen as decoration. Today that view is changing, and the main reason is heat.",
      "Concrete and asphalt absorb warmth during the day and release it slowly after sunset. As a result, the centre of a large city can be several degrees warmer than the countryside around it. Trees mitigate this effect in two ways. Their leaves shade the ground, and they release water vapour, which cools the air.",
      "The benefits are not shared equally, however. In many cities, wealthier districts have far more trees than poorer ones. Planners who want to tackle this gap must first decide where to allocate new trees, and the streets that need them most often have the least space for planting.",
      "Planting is also the easy part. A young street tree needs regular watering for its first few years, and many die because no money was set aside for their care. For this reason, some planners argue that success should be measured by the number of trees still alive after five years, and not by the number planted.",
    ],
    questions: [
      { q: "In the twentieth century, trees were often removed to make roads wider.", options: TFNG, a: 0, why: "Paragraph 1: “They were removed to widen roads.”" },
      { q: "Cities lose all the day's heat as soon as the sun sets.", options: TFNG, a: 1, why: "Paragraph 2 says the heat is released slowly after sunset." },
      { q: "Trees in wealthy districts are older than trees in poor districts.", options: TFNG, a: 2, why: "The text compares the number of trees, but says nothing about their age." },
      { q: "Trees cool the air by releasing water ____.", a: ["vapour", "vapor"], why: "Paragraph 2: “they release water vapour, which cools the air.”" },
      { q: "Why do many young street trees die?", options: ["They are planted too close together", "There is no budget to look after them", "The air is too polluted"], a: 1, why: "Paragraph 4: “no money was set aside for their care.”" },
      { q: "What is the writer's main point in the final paragraph?", options: ["Cities should plant fewer trees", "Planting trees is too expensive", "Keeping trees alive matters more than planting them"], a: 2, why: "Success should be measured by the trees still alive after five years." },
    ],
  },
  {
    title: "The four-day week", minutes: 10,
    text: [
      "The idea of working four days for the same pay once sounded unrealistic. Over the last decade, however, companies in several countries have tested it, and many have chosen to keep it.",
      "Supporters make a simple argument. Much of the working week, they say, is lost to unnecessary meetings and interruptions. When time is limited, teams are forced to decide what really matters. Workers also return on Monday better rested, which can reduce mistakes and sick leave.",
      "Critics reply that the results are less clear than they seem. Firms that volunteer for a trial are usually already interested in the idea, so they may not represent companies in general. Moreover, some jobs cannot simply be done faster. A nurse cannot care for patients in fewer hours without another nurse taking the remaining shift, and that costs money.",
      "There is also a question of intensity. If five days of work are squeezed into four, the extra day off may come at the price of greater stress on the others. Whether the advantages outweigh the disadvantages seems to depend less on the number of days than on whether managers are willing to remove work, and not only compress it.",
    ],
    questions: [
      { q: "Every company that tested the four-day week decided to keep it.", options: TFNG, a: 1, why: "The text says “many”, not all. Watch for words like every, all and only." },
      { q: "Supporters believe meetings waste some of the working week.", options: TFNG, a: 0, why: "Paragraph 2 mentions time lost to “unnecessary meetings”." },
      { q: "Employees prefer to have Friday as their free day.", options: TFNG, a: 2, why: "The text never says which day workers prefer." },
      { q: "Why might trial results be unreliable?", options: ["The trials are too short", "The companies chose to take part", "Workers did not answer honestly"], a: 1, why: "Firms that volunteer are already interested, so they may not represent others." },
      { q: "The writer uses the example of a ____ to show that some jobs cannot be done faster.", a: ["nurse"], why: "Paragraph 3 gives this example." },
      { q: "According to the writer, what matters most for success?", options: ["Removing some of the work", "Choosing the right day off", "Paying workers more"], a: 0, why: "Last sentence: managers must “remove work, and not only compress it”." },
    ],
  },
  {
    title: "How languages disappear", minutes: 10,
    text: [
      "There are roughly seven thousand languages in the world, and linguists expect a substantial number of them to fall silent during this century. The loss rarely happens because people are forbidden to speak. More often, parents decide that another language will give their children a better future.",
      "This decision is easy to understand. A language used in schools, offices and online opens doors that a small local language may not. Yet the change can be remarkably quick. In many families, grandparents speak the old language fluently, parents understand it but reply in the new one, and children know only a few words.",
      "Is the process inevitable? Not necessarily. Māori in New Zealand and Welsh in Wales were both in decline, and both have gained new speakers through schools, broadcasting and public support. In New Zealand, “language nests” were set up in the 1980s, where older speakers cared for young children entirely in Māori.",
      "Technology can play either role. The internet is dominated by a small number of languages, which can hinder the others. At the same time, it enables speakers who live far apart to meet, record and teach. A language does not survive in an archive, however. It survives when people use it to argue, joke and tell their children to go to bed.",
    ],
    questions: [
      { q: "Most languages disappear because governments ban them.", options: TFNG, a: 1, why: "Paragraph 1: the loss “rarely happens because people are forbidden to speak”." },
      { q: "In many families, a language can weaken within three generations.", options: TFNG, a: 0, why: "Paragraph 2 describes grandparents, parents and children." },
      { q: "Welsh now has more speakers than Māori.", options: TFNG, a: 2, why: "Both gained speakers, but the text does not compare the totals." },
      { q: "Older speakers cared for young children in Māori in places called language ____.", a: ["nests", "nest"], why: "Paragraph 3: “language nests” were set up in the 1980s." },
      { q: "What does the writer say about the internet?", options: ["It only harms small languages", "It can both harm and help small languages", "It has no real effect"], a: 1, why: "“Technology can play either role.”" },
      { q: "What does the last sentence suggest?", options: ["Languages live through everyday use", "Parents should be stricter", "Recordings are the best protection"], a: 0, why: "A language survives when people use it in ordinary life, not in an archive." },
    ],
  },
];

const WRITING = [
  { id: "t2-ai", task: 2, title: "Artificial intelligence at work", prompt: "Some people believe that artificial intelligence will create more jobs than it destroys. Others think it will cause serious unemployment. Discuss both views and give your own opinion.", use: ["prevalent", "inevitable", "tackle", "outweigh"] },
  { id: "t2-uni", task: 2, title: "Free university", prompt: "University education should be free for all students, whatever their financial situation. To what extent do you agree or disagree?", use: ["allocate", "substantial", "hinder", "justify"] },
  { id: "t2-phones", task: 2, title: "Children and smartphones", prompt: "In many countries, children are using smartphones from a younger age. Do the advantages of this development outweigh the disadvantages?", use: ["detrimental", "mitigate", "outweigh", "enable"] },
  { id: "t1-academic", task: 1, title: "Academic: describe a table", prompt: "The table shows how students at one university travelled to campus in three different years. Summarise the information by selecting and reporting the main features, and make comparisons where relevant.", use: ["substantial", "prevalent"],
    table: [["Transport", "2005", "2015", "2025"], ["Car", "46%", "35%", "18%"], ["Bus", "28%", "30%", "31%"], ["Bicycle", "9%", "17%", "34%"], ["On foot", "17%", "18%", "17%"]] },
  { id: "t1-letter", task: 1, title: "General Training: write a letter", prompt: "You recently took an evening course, but it was not what you expected. Write a letter to the course director. In your letter, say which course you took, explain what was wrong with it, and suggest what the school should do. Begin your letter: Dear Sir or Madam,", use: ["encounter", "justify"] },
];

const SPEAKING = [
  { title: "A skill you learned", part1: ["Do you work or are you a student?", "What do you like most about your studies or your job?", "Do you prefer to learn alone or with other people?"],
    card: "Describe a skill that took you a long time to learn.", points: ["what the skill is", "why you wanted to learn it", "what difficulties you encountered", "and explain how you felt when you finally learned it"],
    part3: ["Why do some people give up when they learn something new?", "Should schools teach more practical skills?", "How has technology changed the way people learn?"] },
  { title: "A place you would like to visit", part1: ["Where is your home town?", "What is the best thing about living there?", "Do you often travel to other places?"],
    card: "Describe a place you would like to visit in the future.", points: ["where it is", "how you heard about it", "what you would do there", "and explain why you want to go there"],
    part3: ["How can travelling broaden a person's perspective?", "What detrimental effects can tourism have on a place?", "Do you think people will travel more or less in the future?"] },
  { title: "Someone who encouraged you", part1: ["Do you have a large family or a small family?", "How do you usually spend time with friends?", "Is it easy for you to meet new people?"],
    card: "Describe a person who encouraged you to pursue a goal.", points: ["who this person is", "what your goal was", "what they said or did", "and explain how they influenced you"],
    part3: ["What qualities does a good teacher need?", "Is competition or support better for young people?", "How can schools foster confidence in children?"] },
];

// Checked against the official pages on 19 December 2026.
const OFFICIAL = {
  book: [
    ["British Council: register for IELTS", "https://ieltsregistration.britishcouncil.org/", "Choose a test, a country and a date, then pay."],
    ["IDP: book your IELTS test", "https://ielts.idp.com/book", "The other official organiser. It may have different dates near you."],
    ["IELTS.org: find a test centre", "https://ielts.org/test-centres", "See every official centre in your country."],
    ["British Council: booking guide", "https://takeielts.britishcouncil.org/book-ielts-test/how-to-book", "The booking steps explained, with common questions."],
  ],
  prepare: [
    ["IELTS.org: free sample questions", "https://ielts.org/take-a-test/preparation-resources/sample-test-questions", "Official examples for every section."],
    ["British Council: free practice tests", "https://takeielts.britishcouncil.org/prepare/ielts-free-practice-mock-tests", "Full practice tests on a screen like the real one."],
    ["British Council: IELTS Ready", "https://takeielts.britishcouncil.org/prepare/ielts-ready", "Free preparation package. You need an account."],
    ["IDP: preparation", "https://ielts.idp.com/prepare", "Articles, videos and practice material."],
  ],
  know: [
    ["How IELTS is scored", "https://ielts.org/take-a-test/your-results/ielts-scoring-in-detail", "Bands, marks and the examiners' criteria."],
    ["IELTS bands and CEFR levels", "https://ielts.org/organisations/ielts-for-organisations/compare-ielts/ielts-and-the-cefr", "Where B2 and C1 sit on the band scale."],
    ["One Skill Retake", "https://ielts.org/take-a-test/booking-your-test/one-skill-retake", "Retake one section without repeating the whole test."],
    ["Change, cancel or get a refund", "https://ielts.org/take-a-test/booking-your-test/cancellations-refunds-remarks-transfers", "Read this before you pay."],
    ["The end of the paper test", "https://ielts.org/news-and-insights/updates-to-ielts-test-delivery", "The official announcement from March 2026."],
  ],
};
