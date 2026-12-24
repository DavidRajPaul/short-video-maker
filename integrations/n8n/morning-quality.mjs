// Morning-only editorial gate. Original prayers; no external models or added services.
export const THEMES = [
  { title: "Making Room at the Table", alt: "A Seat for the Lonely", angle: "noticing someone who will be alone this season and inviting them in", terms: ["family dinner table", "friends sharing meal", "candle dinner"], season: true, off: { title: "Making Room at the Table", alt: "A Seat for the Lonely", angle: "noticing someone who will eat alone today and inviting them in", terms: ["family dinner table", "friends sharing meal", "kitchen table morning"] } },
  { title: "Behind Before Monday Begins", alt: "Grace for an Unready Week", angle: "the week has not started and you already feel behind, and God meets you there", terms: ["calendar planner desk", "morning coffee window", "person writing notebook"] },
  { title: "When Prayer Feels Dry", alt: "Praying Without Feelings", angle: "praying even when the words feel empty and God feels quiet", terms: ["woman praying quietly", "empty church pews", "hands folded prayer"] },
  { title: "Scrolling Into Comparison", alt: "Worth Beyond the Screen", angle: "the phone makes you feel behind everyone, but your worth is in Christ", terms: ["person scrolling phone", "woman looking out window", "putting phone down"] },
  { title: "Waiting Isn't Wasted", alt: "Advent Patience", angle: "waiting in Advent as making room for Christ", terms: ["advent candles", "lit candle dark", "window snow evening"], season: true, off: { title: "Waiting Isn't Wasted", alt: "God Works in the Waiting", angle: "a long wait that feels pointless and trusting God is still at work", terms: ["sunrise slow clouds", "woman waiting bench", "seedling growing soil"] } },
  { title: "The Word I Said Too Fast", alt: "Making a Sharp Word Right", angle: "a sharp word from yesterday and the grace to apologise", terms: ["two friends talking", "handshake reconciliation", "coffee conversation"] },
  { title: "Rest Without Guilt", alt: "A Slower Saturday", angle: "taking a slower day as a gift from God, not a failure", terms: ["reading book armchair", "slow morning tea", "relaxing by window"] },
  { title: "Joy That Isn't Pretending", alt: "Honest Joy in Hard Seasons", angle: "real joy in a hard season, without pretending everything is fine", terms: ["smiling woman sunlight", "children playing snow", "christmas lights bokeh"], season: true, off: { title: "Joy That Isn't Pretending", alt: "Honest Joy in Hard Seasons", angle: "real joy in a hard season, without pretending everything is fine", terms: ["smiling woman sunlight", "children playing park", "friends laughing outdoors"] } },
  { title: "A Bill You Can't Pay Yet", alt: "Trust Over the Budget", angle: "an unexpected expense and trusting God with provision, with no promise of wealth", terms: ["person reading letter", "calculator kitchen table", "thoughtful man window"] },
  { title: "Caring for an Aging Parent", alt: "Strength for the Caregiver", angle: "the tiredness and love of caring for an elderly parent", terms: ["elderly hands holding", "senior woman smiling", "caregiver helping elderly"] },
  { title: "Grief at Christmas", alt: "An Empty Chair This Season", angle: "missing someone who has died during a festive season", terms: ["candle memorial", "empty chair window", "christmas ornament close"], season: true, off: { title: "Missing Someone Today", alt: "An Empty Chair at Home", angle: "missing someone who has died and bringing that ache to God", terms: ["candle memorial", "empty chair window", "old family photo"] } },
  { title: "A Child Far From Home", alt: "Praying for an Absent Child", angle: "a parent praying for a son or daughter living far away", terms: ["airport goodbye hug", "video call family", "mother looking photo"] },
  { title: "Gratitude for Small Things", alt: "Thanks for Ordinary Gifts", angle: "thanking God for one small ordinary gift noticed today", terms: ["coffee steam morning", "flowers on table", "bread on kitchen counter"] },
  { title: "Serving When Tired", alt: "Love on an Empty Tank", angle: "serving others well when your own strength feels low", terms: ["volunteers serving meal", "nurse walking hallway", "hands helping"] },
  { title: "The Hospital Waiting Room", alt: "Near a Sick Loved One", angle: "sitting with a sick loved one and asking for peace, not promising healing", terms: ["hospital corridor", "holding hands bedside", "window light quiet"] },
  { title: "A Mistake at Work", alt: "After I Got It Wrong", angle: "owning a mistake at work with honesty and without shame", terms: ["office desk laptop", "colleagues meeting", "man thinking office"] },
  { title: "Parenting on Little Sleep", alt: "Patience for Tired Parents", angle: "a parent losing patience after a short night", terms: ["parent child morning", "baby sleeping crib", "mother hugging child"] },
  { title: "A Quiet Act of Kindness", alt: "Kindness No One Sees", angle: "doing one hidden good thing today without needing credit", terms: ["helping neighbor groceries", "holding door open", "volunteer giving food"] },
  { title: "Choosing Between Two Roads", alt: "Wisdom for a Decision", angle: "a decision with no clear answer and asking God for wisdom", terms: ["forest path fork", "person walking road", "map planning table"] },
  { title: "The Long Commute Alone", alt: "Company on the Road", angle: "a lonely commute turned into a quiet conversation with God", terms: ["train window travel", "bus city morning", "driving road sunrise"] },
  { title: "When the Answer Is Delayed", alt: "Still Waiting on God", angle: "a prayer that has not been answered yet", terms: ["clock ticking wall", "woman waiting bench", "sunrise slow clouds"] },
  { title: "Friendship Gone Quiet", alt: "Reaching Out First", angle: "a friendship that drifted and the courage to send the first message", terms: ["old friends photo", "writing letter desk", "two women walking"] },
  { title: "Studying for the Exam", alt: "Peace Before a Test", angle: "a student facing an exam and asking for a clear mind", terms: ["student studying books", "library study desk", "writing exam paper"] },
  { title: "Learning to Say No", alt: "Boundaries With Love", angle: "saying no kindly so you can say yes to what matters", terms: ["calm woman breathing", "closing laptop", "walking park alone"] },
  { title: "A Job Search That Drags On", alt: "Hope Between Jobs", angle: "searching for work and holding onto dignity and hope", terms: ["job interview handshake", "man typing laptop", "city morning street"] },
  { title: "Marriage Under Strain", alt: "Gentleness at Home", angle: "a tense season at home and asking for gentle words", terms: ["couple holding hands", "couple walking together", "home kitchen morning"] },
  { title: "Forgiving Yourself", alt: "Mercy for My Own Failure", angle: "accepting God's mercy for a failure you keep replaying", terms: ["sunrise over field", "person walking beach", "open bible light"] },
  { title: "Fear of the Doctor's Call", alt: "Peace While Waiting for News", angle: "waiting for test results and handing the fear to God", terms: ["phone on table", "woman praying window", "quiet morning light"] },
  { title: "Moving to a New Place", alt: "God in Unfamiliar Streets", angle: "starting over in a new city or home", terms: ["moving boxes home", "new city street", "unpacking boxes"] },
  { title: "Speaking Up for Someone", alt: "Courage to Defend Another", angle: "finding courage to speak up for someone treated unfairly", terms: ["group discussion office", "friends supporting", "community gathering"] },
];
export const BANK=[
  [
    "Welcome a Lonely Neighbor",
    "A Seat for One More",
    "table|meal|alone|lonely|chair|invite|seat",
    [
      "Who will sit alone at their table today?",
      "Lord, put one lonely neighbor on my heart. Give me the courage to make room at my table and offer welcome without expecting anything back. Amen."
    ],
    [
      "Is there room for one more chair at your table?",
      "Jesus, help me notice the person who eats alone. Make my home a place of welcome, and my invitation a small reflection of Your love. Amen."
    ]
  ],
  [
    "When You Feel Behind",
    "Grace Before the Week",
    "week|behind|planner|calendar|unfinished|tasks",
    [
      "The week has not begun, and your planner already feels full.",
      "Lord, help me face this week without measuring my worth by unfinished tasks. Give me wisdom to choose what matters and grace to leave the rest. Amen."
    ],
    [
      "Does your calendar make you feel behind before the week starts?",
      "Father, let me begin this week with honesty, not guilt. Help me make one thoughtful plan, accept my limits, and trust You with what remains. Amen."
    ]
  ],
  [
    "When Prayer Feels Dry",
    "Praying Through the Silence",
    "prayer|pray|praying|words|silent|silence|quiet",
    [
      "Have your prayers felt empty lately, even when you try?",
      "Jesus, when I cannot find the words to pray, receive my silence. Teach me to remain with You without demanding a feeling or an answer. Amen."
    ],
    [
      "You opened your Bible, but the words of prayer would not come.",
      "Lord, meet me in this quiet prayer. Help me stay faithful when I feel nothing, and remember that my love need not depend on emotion. Amen."
    ]
  ],
  [
    "Scrolling Into Comparison",
    "Worth Beyond the Screen",
    "scroll|phone|screen|compare|comparison|social|feed",
    [
      "Before you scroll, remember that someone's highlight is not your whole life.",
      "Lord, free me from comparing myself with every screen I see. Help me celebrate another person's gifts and receive my own life with gratitude. Amen."
    ],
    [
      "Did a photo on your phone leave you feeling smaller?",
      "Jesus, loosen the grip of comparison on my heart. When I see someone's success online, help me bless them without doubting the worth You give me. Amen."
    ]
  ],
  [
    "Waiting Isn't Wasted",
    "Hope in the Waiting",
    "wait|waiting|delay|time|patient|patience",
    [
      "Has waiting started to feel like time you are losing?",
      "Lord, help me stop treating every delay as failure. Teach me to wait with hope, use this time wisely, and welcome what I cannot yet see. Amen."
    ],
    [
      "Some waiting feels like a door that will never open.",
      "Father, in this long wait, keep my heart open to You. Let me practice patience without surrendering hope, and notice the good I can do today. Amen."
    ]
  ],
  [
    "The Word I Said Too Fast",
    "Grace to Say Sorry",
    "said|word|words|sorry|apolog|sharp|hurt",
    [
      "Are yesterday's sharp words still ringing in your mind?",
      "Lord, help me own the words that hurt someone. Give me humility to apologize without excuses, patience to listen, and gentleness when we speak again. Amen."
    ],
    [
      "The word you wish you could take back may still need an apology.",
      "Jesus, let me repair the hurt I caused. Help me say sorry sincerely, hear their feelings without defending myself, and choose kinder words today. Amen."
    ]
  ],
  [
    "Rest Without Guilt",
    "Permission to Rest",
    "rest|resting|pause|break|slower|stop|tired",
    [
      "When did resting start to feel like something you must earn?",
      "Father, teach me to receive rest without guilt. Help me put down the unfinished work for a while and remember that I am loved beyond productivity. Amen."
    ],
    [
      "If your body is asking for a break, listen for a moment.",
      "Lord, help me honor my need for rest. Give me wisdom to pause, courage to decline another demand, and peace when I cannot finish everything. Amen."
    ]
  ],
  [
    "Joy That Isn't Pretending",
    "Joy Beside the Sorrow",
    "joy|laugh|grief|sad|sorrow|smile|hard",
    [
      "Can joy and sadness sit together at the same table?",
      "Lord, help me welcome a genuine smile without pretending my sorrow is gone. Give me honest joy in this hard season and tenderness toward my own heart. Amen."
    ],
    [
      "You can laugh today without denying what has been hard.",
      "Jesus, teach me to receive small moments of joy while carrying sorrow. Let my smile be honest, my tears welcome, and my heart open to Your presence. Amen."
    ]
  ],
  [
    "A Bill You Can't Pay Yet",
    "Peace While Money Is Tight",
    "bill|expense|budget|money|pay|cost|rent",
    [
      "Is an unpaid bill the first thing on your mind this morning?",
      "Lord, steady me as I face this expense. Give me wisdom to seek help, courage to plan honestly, and peace that is not dependent on my balance. Amen."
    ],
    [
      "When the numbers in your budget simply do not add up, pause.",
      "Father, guide me through this financial strain. Help me make careful choices, ask for support when needed, and resist the shame that an unpaid bill can bring. Amen."
    ]
  ],
  [
    "Caring for an Aging Parent",
    "Strength for the Caregiver",
    "parent|mother|father|elder|caregiv|care for",
    [
      "Your aging parent's hands once cared for you; now they need your help.",
      "Lord, give me patient love as I care for my aging parent. Help me listen gently, honor their dignity, and accept help when my strength runs low. Amen."
    ],
    [
      "Caring for your elderly mother or father can be both love and exhaustion.",
      "Jesus, sustain me as a caregiver. Give me patience in repeated conversations, kindness in tired moments, and wisdom to ask others to share the care. Amen."
    ]
  ],
  [
    "Grief at Christmas",
    "A Place for Grief",
    "grief|grieving|miss|loss|died|gone|empty chair|memory",
    [
      "An empty chair can feel especially heavy when everyone else is celebrating.",
      "Lord, comfort me as I grieve someone I miss. Let their memory be held tenderly, and give me permission to feel sorrow without losing hope. Amen."
    ],
    [
      "Do you still reach for the phone to call someone who is gone?",
      "Jesus, be near me in my grief today. Help me remember the love we shared, accept the ache of loss, and receive comfort from those around me. Amen."
    ]
  ],
  [
    "A Child Far From Home",
    "Praying for a Distant Child",
    "child|son|daughter|far from|distance|distant|away|home",
    [
      "Does your child's empty chair remind you how far away they are?",
      "Lord, watch over my child far from home. Help me love them across the distance, trust them with their own journey, and find comfort in Your presence. Amen."
    ],
    [
      "Perhaps your son or daughter is beginning today in another city.",
      "Father, hold my distant child close as they make their way. Give them good companions and wisdom, and help me offer love without letting worry rule me. Amen."
    ]
  ],
  [
    "Gratitude for Small Things",
    "The Gifts We Overlook",
    "gratitude|thank|gift|small|ordinary|bread|warm|morning",
    [
      "What small gift would you miss if it were gone this morning?",
      "Lord, thank You for ordinary gifts: a warm meal, a familiar voice, a quiet moment. Open my eyes to the goodness I overlook and teach me gratitude. Amen."
    ],
    [
      "Pause over your morning cup and notice what you already have.",
      "Father, make my heart thankful for the small gifts today. Help me see the work, love, and kindness behind ordinary moments instead of taking them for granted. Amen."
    ]
  ],
  [
    "Serving When Tired",
    "Love With Little Strength",
    "serv|help|tired|strength|exhaust|energy",
    [
      "What if someone needs your help when your own strength feels thin?",
      "Lord, guide me as I serve while tired. Give me gentleness in small acts, wisdom to rest when needed, and humility to receive care as well. Amen."
    ],
    [
      "Serving with an empty tank does not make you less loving.",
      "Jesus, help me offer what strength I have today without resentment. Teach me to serve with a willing heart and accept that I cannot carry every burden. Amen."
    ]
  ],
  [
    "The Hospital Waiting Room",
    "Beside a Sick Loved One",
    "hospital|sick|bedside|ill|waiting room|loved one",
    [
      "The hospital waiting room can make even a minute feel long.",
      "Lord, be near my sick loved one and those caring for them. Give us patience while we wait, wisdom for decisions, and comfort in each other's presence. Amen."
    ],
    [
      "You may be sitting beside someone who is ill, with no words left.",
      "Jesus, give me strength at this bedside. Help me listen, be present, and support my loved one without promising what I cannot know. Amen."
    ]
  ],
  [
    "A Mistake at Work",
    "Grace After a Mistake",
    "mistake|work|error|wrong|colleague|honest",
    [
      "Did a mistake at work follow you home yesterday?",
      "Lord, give me courage to own my error without hiding or shaming myself. Help me make it right with honesty, learn what I can, and begin again. Amen."
    ],
    [
      "The work email you wish you had checked twice is already sent.",
      "Father, help me face my mistake at work calmly. Give me humility to correct what I can, apologize where needed, and remember one error cannot define me. Amen."
    ]
  ],
  [
    "Parenting on Little Sleep",
    "Patience for Tired Parents",
    "parent|child|baby|sleep|tired|patience",
    [
      "After a sleepless night, even a child's small request can feel enormous.",
      "Jesus, give me patience as a tired parent today. Help me respond to my child with warmth, notice when I need support, and repair my mistakes gently. Amen."
    ],
    [
      "If the baby kept you awake, your morning may feel impossible.",
      "Lord, help me parent with tenderness even on little sleep. Give me calm when the noise grows, wisdom to ask for a break, and grace after imperfect moments. Amen."
    ]
  ],
  [
    "A Quiet Act of Kindness",
    "Kindness No One Sees",
    "kind|help|neighbor|notice|quiet|credit|secret",
    [
      "What kindness could you offer today that no one else would see?",
      "Lord, make me attentive to a neighbor who needs help. Give me a generous heart that does not need praise, and let quiet kindness be my offering to You. Amen."
    ],
    [
      "You do not have to be noticed to make someone's day easier.",
      "Jesus, help me choose a small act of kindness in secret. Teach me to help without keeping score, to give without seeking credit, and to delight in another's good. Amen."
    ]
  ],
  [
    "Choosing Between Two Roads",
    "Wisdom for a Decision",
    "decision|choose|choice|road|path|options",
    [
      "Are you standing between two choices, neither clearly right?",
      "Father, guide this decision with wisdom rather than fear. Help me seek good counsel, consider those affected, and choose the road I can walk with a clear conscience. Amen."
    ],
    [
      "Two paths may both look possible, and that can be unsettling.",
      "Lord, give me patience to weigh this choice thoughtfully. Help me see what is honest and loving, and find courage to take the next step without demanding certainty. Amen."
    ]
  ],
  [
    "The Long Commute Alone",
    "Company on the Road",
    "commute|train|bus|road|journey|travel",
    [
      "Is your commute the only quiet time you get today?",
      "Jesus, travel with me on this long road. Let the journey become a moment of prayer, and help me arrive with patience rather than carrying the rush inside. Amen."
    ],
    [
      "On a crowded bus or train, you can still feel alone.",
      "Lord, meet me on my commute this morning. Help me notice the people around me with kindness and turn these passing minutes into a quiet conversation with You. Amen."
    ]
  ],
  [
    "When the Answer Is Delayed",
    "Faith Beyond the Delay",
    "answer|delay|wait|unanswered|prayer",
    [
      "Have you prayed for an answer that still has not come?",
      "Lord, teach me to remain faithful while my prayer seems unanswered. Give me honesty about my disappointment, patience for this delay, and hope that does not depend on a timetable. Amen."
    ],
    [
      "It is hard to keep praying when the answer is still delayed.",
      "Jesus, help me bring You my unanswered prayer again. Let me be honest about the waiting, attentive to the help already present, and open to a different way forward. Amen."
    ]
  ],
  [
    "Friendship Gone Quiet",
    "The First Message",
    "friend|friendship|message|reach|contact",
    [
      "Is there a friend's name you keep seeing but never message?",
      "Lord, give me courage to reach out to a friendship gone quiet. Help me send a kind message without demanding a reply and listen if they choose to reconnect. Amen."
    ],
    [
      "Sometimes a friendship fades without anyone deciding it should.",
      "Jesus, help me remember the friend I have not spoken to. Give me humility to reach out sincerely, patience with their response, and gratitude for the good we shared. Amen."
    ]
  ],
  [
    "Studying for the Exam",
    "Peace Before the Test",
    "exam|test|study|studying|student|revision",
    [
      "Is your exam approaching faster than you feel ready for?",
      "Lord, give me a clear mind as I study. Help me prepare honestly, remember what I have learned, and accept that my worth is greater than any exam result. Amen."
    ],
    [
      "Before you open your revision notes, take one calm breath.",
      "Father, help me study with focus rather than panic. Give me discipline for the exam, patience with what I do not understand, and courage to do my best. Amen."
    ]
  ],
  [
    "Learning to Say No",
    "Boundaries With Love",
    "no|boundar|decline|limit|say yes",
    [
      "Does saying no make you feel as if you have failed someone?",
      "Jesus, teach me to honor my limits with love. Give me courage to decline kindly, wisdom to know what matters, and freedom from the guilt of every no. Amen."
    ],
    [
      "A kind no can protect the promises you have already made.",
      "Lord, give me grace to set a boundary without anger or fear. Help me say no honestly, respect another person's needs, and remain faithful to my own responsibilities. Amen."
    ]
  ],
  [
    "A Job Search That Drags On",
    "Hope Between Jobs",
    "job|work|interview|application|employment|reject",
    [
      "Another job application sent, and still no reply?",
      "Lord, sustain me through this job search. Give me courage to try again, wisdom when I seek advice, and dignity that does not depend on an employer's answer. Amen."
    ],
    [
      "An interview rejection can feel personal even when it is not.",
      "Father, help me keep hope while looking for work. Give me strength to improve what I can, seek support, and remember my life has value beyond a job title. Amen."
    ]
  ],
  [
    "Marriage Under Strain",
    "Gentleness at Home",
    "marriage|spouse|husband|wife|partner|home|together",
    [
      "Has your spouse become the one you struggle to hear?",
      "Lord, bring gentleness into our marriage. Help me listen before defending myself, speak honestly without cruelty, seek support when needed, and make room for healing at home. Amen."
    ],
    [
      "When conversations with your spouse turn tense, pausing can be hard.",
      "Jesus, give me patience with my partner. Help us speak truth with kindness, respect each other's boundaries, and seek wise support instead of repeating hurtful words. Amen."
    ]
  ],
  [
    "Forgiving Yourself",
    "Mercy After Failure",
    "forgive|mercy|failure|mistake|regret|shame",
    [
      "Do you keep replaying a mistake you have already tried to repair?",
      "Lord, help me receive Your mercy after my failure. Teach me to make amends where I can, release the shame I keep carrying, and choose a different way today. Amen."
    ],
    [
      "When regret becomes the way you introduce yourself, take heart.",
      "Jesus, help me forgive myself without excusing the harm I caused. Give me courage to learn, humility to repair, and grace to believe change is still possible. Amen."
    ]
  ],
  [
    "Fear of the Doctor's Call",
    "Peace While Waiting for Results",
    "doctor|test result|results|call|health|appointment",
    [
      "Does every phone call make you wonder if the doctor has your results?",
      "Lord, steady me while I wait for the doctor's call. Give me courage to ask clear questions, support from those I love, and peace amid what I cannot yet know. Amen."
    ],
    [
      "Waiting for test results can make ordinary moments feel fragile.",
      "Father, help me face the doctor's call without living tomorrow's fear today. Give wisdom to my care team, courage to receive the news, and comfort in this waiting. Amen."
    ]
  ],
  [
    "Moving to a New Place",
    "God in Unfamiliar Streets",
    "new|move|moving|city|home|unfamiliar|boxes",
    [
      "Does the new neighborhood still feel like someone else's place?",
      "Lord, meet me in these unfamiliar streets. Help me be patient as I make a new home, find friendly faces, and carry the good of where I came from. Amen."
    ],
    [
      "Unpacking boxes in a new home can feel exciting and lonely at once.",
      "Jesus, guide me as I settle into this new place. Give me courage to greet a neighbor, patience with unfamiliar routines, and gratitude for each small beginning. Amen."
    ]
  ],
  [
    "Speaking Up for Someone",
    "Courage to Defend Another",
    "speak|unfair|stand up|defend|voice|treated",
    [
      "Did you see someone treated unfairly and wish you had spoken?",
      "Lord, give me courage to speak up for someone who is dismissed. Help me choose truthful words, act safely and wisely, and stand beside them without seeking attention. Amen."
    ],
    [
      "It is easy to stay quiet when someone is treated unfairly.",
      "Jesus, guide my voice when I witness unfairness. Give me wisdom to listen first, courage to defend another person's dignity, and humility to act with care rather than anger. Amen."
    ]
  ]
];
export const SEED=[
  {
    "date": "2026-11-24",
    "title": "Peace in Uncertainty",
    "hook": "Honestly, some mornings I wake up feeling really unsure about the day ahead, despite wanting peace.",
    "text": "Honestly, some mornings I wake up feeling really unsure about the day ahead, despite wanting peace. Dear God, grant me Your peace today. Help me trust You through all uncertainty. Amen."
  },
  {
    "date": "2026-11-25",
    "title": "Morning Kindness",
    "hook": "Honestly, dealing with that difficult person feels draining today.",
    "text": "Honestly, dealing with that difficult person feels draining today. Still, Christ taught us to love even our enemies. Let's ask for His grace to respond with kindness and peace. Merciful Father, guide my heart to show charity to those who challenge me. Amen."
  },
  {
    "date": "2026-11-26",
    "title": "Morning Mercy",
    "hook": "Waking up after a really tough night feels heavy.",
    "text": "Waking up after a really tough night feels heavy. But God's mercy is new each morning. Let that light guide your steps today. Lord, I trust in Your goodness. Renew my spirit. Amen."
  },
  {
    "date": "2026-11-27",
    "title": "Morning Patience",
    "hook": "Waking up, my mind races with everything I must do today.",
    "text": "Waking up, my mind races with everything I must do today. Instead of rushing, let's ask for quiet strength to be present in each moment. God, grant me Your peace and patience for this busy day. Amen."
  },
  {
    "date": "2026-11-28",
    "title": "Courage for Today",
    "hook": "It's easy to feel overwhelmed by today's demands.",
    "text": "It's easy to feel overwhelmed by today's demands. But Christ empowers us. Let's ask for grace to do the next right thing, however small. Lord, strengthen my will to follow you. Amen."
  },
  {
    "date": "2026-11-29",
    "title": "Gratitude for Work",
    "hook": "Sometimes, facing another day of errands or desk work feels a bit mundane.",
    "text": "Sometimes, facing another day of errands or desk work feels a bit mundane. God, thank You for the grace to do ordinary tasks today. May my simple efforts glorify You. Amen."
  },
  {
    "date": "2026-11-30",
    "title": "Peace in Uncertainty",
    "hook": "Honestly, some mornings I wake up feeling truly uncertain.",
    "text": "Honestly, some mornings I wake up feeling truly uncertain. But I remember peace isn't absence of trouble, it's trusting God's steady hand, guiding us through. Lord, grant me your peace and strength for this day. Amen."
  },
  {
    "date": "2026-12-02",
    "title": "Dawn of Hope",
    "hook": "Waking up after a truly rough night can feel heavy.",
    "text": "Waking up after a truly rough night can feel heavy. Lord, thank You for this new day. Fill me with Your hope and strength today. Amen."
  },
  {
    "date": "2026-12-06",
    "title": "Morning Peace in Uncertainty",
    "hook": "My head is spinning with what today might bring, and I feel completely overwhelmed.",
    "text": "My head is spinning with what today might bring, and I feel completely overwhelmed. Jesus whispers peace into our restless hearts, inviting us to surrender control. Lord, quiet my anxious thoughts and grant me your deep peace today, Amen."
  },
  {
    "date": "2026-12-07",
    "title": "Kindness To Difficult People",
    "hook": "That one coworker or relative is really hard to love today.",
    "text": "That one coworker or relative is really hard to love today. Choose patience over frustration and reflect Christ to them. Lord, give me your grace to show kindness to those who test my patience today. Amen."
  },
  {
    "date": "2026-12-08",
    "title": "Morning Hope After Hard Night",
    "hook": "Did the darkness feel endless last night? Even now, the weight of yesterday's exhaustion lingers.",
    "text": "Did the darkness feel endless last night? Even now, the weight of yesterday's exhaustion lingers. Lord, lift this heavy burden and grant me fresh grace for this new day. Amen."
  },
  {
    "date": "2026-12-09",
    "title": "Patience Before the Rush",
    "hook": "Already feeling overwhelmed before your feet even touch the floor?",
    "text": "Already feeling overwhelmed before your feet even touch the floor? Take a breath and offer your rush to Him. Lord, slow my rushing heart today. Help me pause, trust Your timing, and handle every task with Your quiet peace. Amen."
  },
  {
    "date": "2026-12-10",
    "title": "Courage for the Next Step",
    "hook": "Staring at that heavy email you are dreading to reply to?",
    "text": "Staring at that heavy email you are dreading to reply to? You do not need strength for the whole day, just the grace to handle this single task. Lord, give me the quiet courage to take just one faithful step forward right now. Amen."
  },
  {
    "date": "2026-12-12",
    "title": "Peace in Uncertainty",
    "hook": "Why does tomorrow feel so heavy when I do not even know what is coming?",
    "text": "Why does tomorrow feel so heavy when I do not even know what is coming? Lord, quiet my anxious heart and grant me your steady grace today, Amen."
  },
  {
    "date": "2026-12-13",
    "title": "Grace For Difficult People",
    "hook": "That one coworker keeps pushing every button you have. How do you respond with actual grace instead of returning their fire today?",
    "text": "That one coworker keeps pushing every button you have. How do you respond with actual grace instead of returning their fire today? God gives us the patience we lack on our own. Choose one gentle word instead of an argument. Lord, soften my heart toward the person who tests my patience today. Help me reflect your steady mercy instead of my own frustration. Amen."
  },
  {
    "date": "2026-12-14",
    "title": "Morning Light After Hard Night",
    "hook": "Did the heavy hours keep you awake",
    "text": "Did the heavy hours keep you awake Lord, thank you for bringing me through this dark night. Give me strength for today and steady my heart with your peace. Amen."
  },
  {
    "date": "2026-12-15",
    "title": "Steady Grace",
    "hook": "Already staring at the clock while your coffee spills and the kids misbehave.",
    "text": "Already staring at the clock while your coffee spills and the kids misbehave. Lord, quiet this rushing heart and grant me your steady grace to handle today without losing my peace. Amen."
  },
  {
    "date": "2026-12-16",
    "title": "Scrolling Into Comparison",
    "hook": "Staring down that tough conversation you are avoiding today?",
    "text": "Staring down that tough conversation you are avoiding today? You do not need to solve the whole road. Just take the single step in front of you. Lord, give me the quiet courage to do the next right thing for Your glory today, Amen."
  },
  {
    "date": "2026-12-17",
    "title": "Holy Ordinary Labor",
    "hook": "Ever feel like folding yet another basket of laundry or answering the same emails really doesn't matter much?",
    "text": "Ever feel like folding yet another basket of laundry or answering the same emails really doesn't matter much? Lord, thank you for the quiet dignity of my daily work. Help me offer every ordinary task today out of love for you. Amen."
  },
  {
    "date": "2026-12-18",
    "title": "Anchor in Uncertainty",
    "hook": "Why does tomorrow feel so heavy before your feet even hit the floor?",
    "text": "Why does tomorrow feel so heavy before your feet even hit the floor? Lord, steady my anxious heart today. When outcomes remain hidden, grant me the grace to rest in your providence and trust your quiet strength. Amen."
  },
  {
    "date": "2026-12-19",
    "title": "Daily Catholic Grace",
    "hook": "When dread hits because you have to face that one harsh coworker today, remember grace.",
    "text": "When dread hits because you have to face that one harsh coworker today, remember grace. Lord, soften my heart toward this difficult person and give me your patience today. Amen."
  },
  {
    "date": "2026-12-20",
    "title": "Joy That Isn't Pretending",
    "hook": "Did the darkness feel just too long last night?",
    "text": "Did the darkness feel just too long last night? Morning light breaks through the heaviest shadows. Step into this new day knowing you are never alone. Lord, thank you for carrying me through a sleepless night and giving me fresh strength today. Amen."
  },
  {
    "date": "2026-12-21",
    "title": "A Bill You Can't Pay Yet",
    "hook": "Already checking the clock and feeling your shoulders tighten before you even leave the kitchen?",
    "text": "Already checking the clock and feeling your shoulders tighten before you even leave the kitchen? Lord, slow my racing heart today. Give me steady patience for every demand, and let Your peace quiet my rush. Amen."
  },
  {
    "date": "2026-12-22",
    "title": "Caring for an Aging Parent",
    "hook": "Overwhelmed by what is waiting on your to-do list today? Take a breath. You only need the courage to do the next right thing.",
    "text": "Overwhelmed by what is waiting on your to-do list today? Take a breath. You only need the courage to do the next right thing. Lord, grant me the steadfast courage to handle today's tasks without fear, trusting your grace for every single step. Amen."
  },
  {
    "date": "2026-12-23",
    "title": "Grief at Christmas",
    "hook": "Ever feel like your endless daily tasks just do not matter?",
    "text": "Ever feel like your endless daily tasks just do not matter? Even the smallest chores become holy offerings when we do them with love for the Lord. Offer up your morning routine as a quiet gift to God right now. Lord, thank you for the gift of ordinary work. Help me do every simple task today with patience, love, and a joyful heart. Amen."
  },
  {
    "date": "2026-12-24",
    "title": "A Child Far From Home",
    "hook": "Why does tomorrow feel so heavy before your feet even hit the floor?",
    "text": "Why does tomorrow feel so heavy before your feet even hit the floor? When swirling doubts threaten your focus, turning your heart toward the altar anchors your spirit in quiet trust. Breathe out your anxious planning right now and let Christ steady your unsteady steps today. Lord Jesus, quiet my racing thoughts and grant me your deep peace amid the unknowns ahead. Amen."
  }
];
export const MARK="grace-morning-quality-v1";
export const FIELDS=["hook","curiosity_bridge","verse_intro","verse_display","verse_meaning","life_application","payoff_reveal","final_motivation"];
export function norm(s){return String(s??"").normalize("NFKD").toLowerCase().replace(/[^a-z0-9]+/g," ").trim();}
export function dateFor(value){const d=value?new Date(value):new Date();if(!Number.isFinite(d.getTime()))throw Error("Morning run date invalid");return new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(d);}
export function themeFor(date){const [y,m,d]=date.split("-").map(Number);const n=Math.round((Date.UTC(y,m-1,d)-Date.UTC(2026,11,13))/864e5);const i=((n%30)+30)%30;const raw=THEMES[i],season=m===12||(m===1&&d<=6)||(m===11&&d>=29);const t=raw.season&&!season&&raw.off?raw.off:raw;return {i,cycle:((Math.floor(n/30)%2)+2)%2,season,t};}
export function tokenSimilarity(a,b){const x=norm(a).split(" "),y=norm(b).split(" ");const grams=words=>new Set(words.slice(0,-2).map((_,i)=>words.slice(i,i+3).join(" ")));const A=grams(x), B=grams(y);let hits=0;for(const g of A)if(B.has(g))hits++;return hits/Math.max(1,Math.min(A.size,B.size));}
export function near(a,b){const x=norm(a),y=norm(b);if(!x||!y)return false;return x===y||(Math.min(x.length,y.length)>35&&(x.includes(y)||y.includes(x)))||tokenSimilarity(x,y)>=0.55;}
export function themeMatch(i,s){const a=BANK[i][2];const v=norm(s).replace(/^(?:lord jesus|dear lord|dear god|heavenly father|merciful father|lord|father|jesus|god)\s+/,"");if(!new RegExp(a,"i").test(v))return false;
 if(i===9)return /\b(parent|mother|father|elderly|elder|caregiver)\b/.test(v)&&/\b(care|caregiver|caring|aging|elderly|help|dignity|tired|exhaustion)\b/.test(v);
 if(i===11)return /\b(child|son|daughter)\b/.test(v)&&/\b(far|away|distance|distant|home|city|journey)\b/.test(v);
 if(i===10)return /\b(grief|grieve|grieving|loss|gone|died|miss|memory|empty chair|sorrow)\b/.test(v);
 if(i===8)return /\b(bill|expense|budget|money|pay|financial|balance|rent|cost)\b/.test(v);
 if(i===12)return /\b(gratitude|thank|thankful|gift|gifts|notice|cup)\b/.test(v)&&/\b(small|ordinary|gift|gifts|meal|cup|voice|moments|moment|kindness|already)\b/.test(v);
 if(i===14)return /\b(hospital|sick|bedside|ill|loved one|waiting room)\b/.test(v);
 if(i===27)return /\b(doctor|medical|test results|results|care team|appointment)\b/.test(v);
 return true;
}
export function prayerLike(s){return /^(?:lord(?: jesus)?|dear (?:lord|god)|father|jesus|god|heavenly father|merciful father)\b/i.test(String(s??"").trim())&&/\bamen[.!]?$/i.test(String(s??"").trim());}
export function safeText(s){return typeof s==="string"&&s.trim().length>0&&!/[<>\[\]{}]/.test(s)&&!/(?:guaranteed?|will certainly heal|will make you rich|share this to receive|comment amen to|you will be healed)/i.test(s);}
export function validateCandidate(i,hook,prayer,history){if(!safeText(hook)||!safeText(prayer)||!prayerLike(prayer))return false;
 const words=(hook+" "+prayer).trim().split(/\s+/).length;if(words<26||words>55)return false;
 if(/^(?:honestly|waking up|sometimes|ugh|it is easy to feel|it's easy to feel|why does tomorrow feel|overwhelmed by|already feeling overwhelmed)\b/i.test(hook.trim()))return false;
 if(!themeMatch(i,hook)||!themeMatch(i,prayer))return false;
 return !history.some(r=>near(hook,r.hook)||near(hook+" "+prayer,r.text));
}
export function getState(access){let s;try{s=access("global")}catch{};if(!s||typeof s!=="object")return null;if(!s.graceMorningQuality||typeof s.graceMorningQuality!=="object")s.graceMorningQuality={recent:[]};if(!Array.isArray(s.graceMorningQuality.recent))s.graceMorningQuality.recent=[];return s;}
export function choose(date,j,sd){const selected=themeFor(date),{i,cycle,t}=selected,row=BANK[i];const cutoff=new Date(Date.parse(date)-45*864e5).toISOString().slice(0,10);
 const stored=sd?.graceMorningQuality?.recent||[];const prev=stored.find(r=>r.date===date);const history=[...SEED,...stored].filter(r=>r.date!==date&&r.date>=cutoff);
 const used=new Set(history.map(r=>norm(r.title)));
 const titles=[row[0],row[1]];if(i===10&&!selected.season)titles[0]="Missing Someone Today";
 if(prev&&typeof prev.hook==="string"&&prayerLike(prev.prayer)&&prev.index===i&&themeMatch(i,prev.hook)&&themeMatch(i,prev.prayer)){return {...prev,terms:t.terms,angle:t.angle};}
 const candidateHook=String(j?.hook??"").trim();
 const candidatePrayer=[j?.final_motivation,j?.payoff_reveal,j?.life_application].map(x=>String(x??"").trim()).find(prayerLike)||"";
 let picked;
 // On a cold/missing history use vetted copy, not unvalidated generation.
 if(sd&&stored.length&&validateCandidate(i,candidateHook,candidatePrayer,history)){
  const k=[cycle,1-cycle].find(k=>!used.has(norm(titles[k])));
  if(k!==undefined)picked={title:titles[k],hook:candidateHook,prayer:candidatePrayer,source:"validated"};
 }
 if(!picked){
  for(const k of [cycle,1-cycle]){
   let [hook,prayer]=row[3+k];
   if(i===12&&date.endsWith("-12-25")&&k===0)hook="This Christmas morning, what small gift would you miss if it were gone?";
   if(!used.has(norm(titles[k]))&&safeText(hook)&&safeText(prayer)&&prayerLike(prayer)&&themeMatch(i,hook)&&themeMatch(i,prayer)&&!history.some(r=>near(hook,r.hook)||near(hook+" "+prayer,r.text))){picked={title:titles[k],hook,prayer,source:"reviewed"};break;}
  }
 }
 if(!picked)throw Error("Morning quality gate: no fresh theme-matched prayer; hold publication");
 const record={...picked,date,index:i,text:picked.hook+" "+picked.prayer,terms:t.terms,angle:t.angle};
 if(sd){sd.graceMorningQuality.recent=stored.filter(r=>r.date!==date&&r.date>=cutoff).concat([record]).slice(-90);if(sd.graceVariety&&Array.isArray(sd.graceVariety.recent)){sd.graceVariety.recent=sd.graceVariety.recent.filter(r=>r.date!==date).concat([{date,title:picked.title,theme:t.title}]).slice(-90);}}
 return record;
}
export function applyParsed(j,rec){for(const k of FIELDS)j[k]="";j.hook=rec.hook;j.payoff_reveal=rec.prayer;j.final_motivation=rec.prayer;
 j.short_title=rec.title;j.description="Morning Prayer · "+rec.title+"\n"+rec.hook+"\n\n"+rec.prayer+"\n\nA new prayer each morning with Grace in a Minute.";
 j.hashtags=["#MorningPrayer","#Jesus","#Faith","#ChristianPrayer", "#"+rec.title.replace(/[^A-Za-z0-9]/g,"")];j.life_situation=rec.angle;
 j.pexels_terms=Object.fromEntries(Array.from({length:7},(_,k)=>["scene"+(k+1),[rec.terms[k%3],rec.terms[(k+1)%3],"Christian prayer"]]));
 j.morningQuality=rec;delete j.fatal;return j;
}
export function applyMapped(j){const r=j.morningQuality;if(!r||!r.text)throw Error("Morning gate missing from mapped script");
 const title=r.title;const text=r.text;
 j.short_title=title;j.title=/^PRAYER:\s*/i.test(String(j.title??""))?"PRAYER: "+title:title;j.videotitle=/^PRAYER:\s*/i.test(String(j.videotitle??""))?"PRAYER: "+title:title;j.prayerText=text;
 if(!j.videoRequest?.config||!j.renderConfig)throw Error("Morning mapper contract drift");
 j.videoRequest.scenes=[{text:r.hook,searchTerms:[r.terms[0],r.terms[1],"Christian prayer"]},{text:r.prayer,searchTerms:[r.terms[2],"Christian prayer","church interior"]}];
 j.sceneSearchTerms={...(j.sceneSearchTerms||{}),prayer:[...r.terms,"Christian prayer","church interior"]};
 j.videoRequest.config.coverTitle=title;j.renderConfig.coverTitle=title;return j;
}
export function applyNarration(j){const r=j.morningQuality;if(!r||!r.text||!j.renderPayload?.config||!Array.isArray(j.renderPayload.scenes)||j.renderPayload.scenes.length!==1)throw Error("Morning narration contract drift");
 const sad=[8,9,10,11,14,27].includes(r.index);const scene=j.renderPayload.scenes[0];scene.text=r.text;scene.searchTerms=[...r.terms];scene.narration={segments:[{text:r.hook,delivery:sad?"gentle":"reflective",pauseAfterMs:sad?460:300},{text:r.prayer,delivery:sad?"gentle":"reverent",pauseAfterMs:sad?850:650}]};
 const c=j.renderPayload.config;c.coverTitle=r.title;c.speechSpeed=sad?0.84:0.88;c.narrationProfile={mood:sad?"reflective":"warm",intensity:65};return j;
}
export function verifyFinal(j){const r=j.morningQuality,p=j.videoRequest;if(!r||!p?.scenes?.length||!themeMatch(r.index,r.hook)||!themeMatch(r.index,r.prayer))throw Error("Morning final contract missing or off-theme");
 const spoken=p.scenes.map(s=>s.text).join(" ");if(norm(spoken)!==norm(r.text))throw Error("Morning final script differs from approved gate");
 const segments=p.scenes.flatMap(s=>s.narration?.segments||[]);if(segments.length!==2||norm(segments.map(s=>s.text).join(" "))!==norm(spoken))throw Error("Morning narration segments not preserved");
 if(p.config?.coverTitle!==r.title||p.config?.speechSpeed!==([8,9,10,11,14,27].includes(r.index)?0.84:0.88)||p.config?.narrationProfile?.intensity!==65)throw Error("Morning headline or delivery mismatch");return j;
}
const runtime=()=>[ "const THEMES="+JSON.stringify(THEMES)+";", "const BANK="+JSON.stringify(BANK)+";", "const SEED="+JSON.stringify(SEED)+";", "const FIELDS="+JSON.stringify(FIELDS)+";", ...[norm,dateFor,themeFor,tokenSimilarity,near,themeMatch,prayerLike,safeText,validateCandidate,getState,choose,applyParsed,applyMapped,applyNarration,verifyFinal].map(f=>f.toString())].join("\n");
const posts={
 prompt:`for(const it of out){const j=it.json;if(j?.format!=="morning_prayer")continue;const date=dateFor(j.run_date), {t,i}=themeFor(date);if(typeof j.gemini_prompt!=="string")throw Error("Morning prompt contract drift");j.life_situation=t.angle;j.gemini_prompt+="\\nFINAL MORNING EDITORIAL RULE (overrides conflicting generic topics): Today's exact topic is "+t.title+"; "+t.angle+". Write one fresh concrete hook directly naming that situation, then one direct prayer to God about that same situation, ending Amen. Both must visibly address it. Avoid recent generic uncertainty, rushing, chores, kindness or courage scripts unless this is today's precise situation. No stage directions. Total 26–42 spoken words. Preserve the existing JSON field names; put the hook in hook and the direct prayer in payoff_reveal and final_motivation (same exact prayer, not two prayers). Use a title and description aligned to the actual narration.";}return out;`,
 parse:`for(const it of out){let j=it.json;if(j?.fatal===true&&j?.format!=="morning_prayer"){let original;try{original=$(\'Build Gemini Prompt\').first().json;}catch{}if(original?.format==="morning_prayer")j=it.json={...original};}if(j?.format!=="morning_prayer")continue;if(!j.run_date||!j.run_id||!j.config)throw Error("Missing morning run context; hold");const date=dateFor(j.run_date),sd=getState($getWorkflowStaticData);applyParsed(j,choose(date,j,sd));}return out;`,
 map:`for(const it of out)if(it.json?.format==="morning_prayer")applyMapped(it.json);return out;`,
 adapter:`for(const it of out)if(it.json?.format==="morning_prayer")applyNarration(it.json);return out;`,
 validate:`for(const it of out)if(it.json?.format==="morning_prayer")verifyFinal(it.json);return out;`
};
export function wrap(code,stage){if(code.includes(MARK))throw Error("Already patched");if(!(stage in posts))throw Error("Unknown stage");const prefix="/* "+MARK+" "+stage+" */\\nconst out = await (async()=>{\\n".replaceAll("\\n","\n");return prefix+code+"\n})();\n"+runtime()+"\n"+posts[stage];}
