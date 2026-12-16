"""The checked story bank for daily miracle carousels.

Every story here was checked against named sources (see "sources") on Dec 13-16, 2026.
Wording rule: documented, reported, recognised by the Church, doctors could not explain.
Never "proven". Doubts are kept with each story and the caption says where people disagree.

Each slide: (scene, label, line, small)
  scene  = key in the scene library (scenes_lib.py)
  label  = small gold label above the line, or None
  line   = the on-image line; {gold}word / {red}word colour the rest of that line
  small  = small line under the main line (last slide only), or None
"""

HASHTAGS_BASE = ["#faith", "#truestory", "#miracle", "#christian"]
NOTE = "Images are illustrations, not photos of the real people or places."

STORIES = [
 dict(slug="fatima-1917", title="The day the sun danced", place="PORTUGAL, 1917",
  sources=["Wikipedia: Miracle of the Sun", "University of Sheffield (skeptic view)"],
  doubts="Scientists suggest eye effects from staring at the sun or a halo in thin cloud; accounts differ and many saw nothing.",
  prebuilt="fatima-1917-illustrated",
  slides=[], caption="", tag="#fatima"),
 dict(slug="beatrice-choir-1950", title="The choir that was late", place="NEBRASKA, 1950",
  sources=["Snopes", "Grunge", "The Vintage News"],
  doubts="Nobody disputes the facts. The only debate is coincidence or providence.",
  prebuilt="choir-1950-illustrated",
  slides=[], caption="", tag="#godsplan"),
 dict(slug="sheen-baby-61-minutes", title="The baby with no pulse for 61 minutes", place="ILLINOIS, 2010",
  sources=["National Catholic Register", "EWTN News"],
  doubts="Much of the timeline comes from the parents, and the medical report is not public.",
  slides=[
   ("monitor_flat", "ILLINOIS, 2010", "No heartbeat.\nFor {gold}61 minutes.", None),
   ("cradle_night", None, "He was born without a pulse.", None),
   ("hands_cpr", None, "They did CPR. Nothing.", None),
   ("hospital_corridor", None, "Two shots of medicine. Nothing.", None),
   ("candles", None, "His parents kept praying.", None),
   ("clock_late", None, "Doctors were about to call it.", None),
   ("monitor_beat", None, "Then, at 61 minutes…", None),
   ("cradle_dawn", None, "His heart {gold}started beating.", None),
   ("open_bible", "LUKE 1:37", "“For with God nothing\nshall be impossible.”", None),
   ("dawn_field", None, "Do you believe in miracles?", "Tell us below."),
  ],
  caption="""A newborn had no pulse for 61 minutes. Then his heart started. 👇

In 2010 in Illinois, James Fulton Engstrom was born at home without a heartbeat. He was given CPR and two shots of epinephrine. Nothing worked.

His parents kept praying to Archbishop Fulton Sheen. At 61 minutes, as a doctor was about to record the time of death, his heart began to beat.

A seven-member Vatican medical panel reported in 2014 that it found no natural explanation, and in 2019 Pope Francis approved it as the miracle for Sheen's beatification. Much of the timeline comes from the family, and the full medical file is not public.

"For with God nothing shall be impossible." Luke 1:37

Do you believe in miracles? Tell us below.""",
  tag="#fultonsheen"),
 dict(slug="boy-under-the-ice-2015", title="The boy under the ice", place="MISSOURI, 2015",
  sources=["NBC News", "Catholic Health Association", "Friendly Atheist (skeptic view)"],
  doubts="Skeptics say very cold water can protect a child's brain, so survival is rare but possible.",
  slides=[
   ("ice_lake", "MISSOURI, 2015", "He was underwater\n{gold}15 minutes.", None),
   ("ice_hole", None, "The ice broke under him.", None),
   ("ambulance_night", None, "Rescuers pulled him out.", None),
   ("monitor_flat", None, "No pulse for 45 minutes.", None),
   ("hospital_corridor", None, "His mother walked in.", None),
   ("candles", None, "She prayed out loud.", None),
   ("monitor_beat", None, "Within a minute…", None),
   ("sunrise_window", None, "His heart {gold}started again.", None),
   ("open_bible", "ISAIAH 43:2", "“When thou passest through\nthe waters, I will be with thee.”", None),
   ("dawn_field", None, "Has a prayer ever been answered?", "Tell us below."),
  ],
  caption="""A 14-year-old was underwater for 15 minutes. His mother prayed out loud, and his heart started again. 👇

On January 19, 2015, John Smith fell through the ice on Lake St. Louise in Missouri. Rescuers pulled him out after more than 15 minutes underwater. For about 45 minutes, doctors at SSM St. Joseph Hospital West could find no pulse.

His mother came into the room and prayed aloud. Within a minute or two, his heart began to beat. Named doctors spoke on record, and one called it "a bonafide miracle". His story became the film Breakthrough (2019).

Some skeptics say very cold water can protect a child's brain, so survival is rare but possible.

"When thou passest through the waters, I will be with thee." Isaiah 43:2

Has a prayer of yours ever been answered? Tell us below.""",
  tag="#breakthrough"),
 dict(slug="dunkirk-1940", title="A nation prayed, then the sea went calm", place="ENGLAND, 1940",
  sources=["Church Society", "History Hit", "The National Archives blog"],
  doubts="Historians also point to Hitler's halt order and the work of the RAF and navy.",
  slides=[
   ("beach_soldiers", "DUNKIRK, 1940", "An army was trapped.\n{gold}A nation prayed.", None),
   ("storm_clouds", None, "The enemy was closing in.", None),
   ("church_night", None, "The King called a day of prayer.", None),
   ("candles", None, "Churches filled across the land.", None),
   ("storm_rain", None, "A storm grounded enemy planes.", None),
   ("sea_calm", None, "The Channel went {gold}calm.", None),
   ("sea_boats", None, "Hundreds of small boats crossed.", None),
   ("sea_boats_dawn", None, "335,000 men came home.", None),
   ("open_bible", "PSALM 107:29", "“He maketh the storm a calm.”", None),
   ("dawn_field", None, "Have you seen prayer change things?", "Tell us below."),
  ],
  caption="""In 1940 a trapped army faced disaster. A nation prayed, and the sea went calm. 👇

In May 1940, the British army and its allies were trapped on the beaches of Dunkirk in France. Leaders expected to save only a small part of them.

On Sunday, May 26, 1940, King George VI called a National Day of Prayer, and churches across the country filled. In the days that followed, a storm over the Dunkirk area kept many enemy planes on the ground, and a calm settled over the Channel. Hundreds of small boats, from fishing boats to pleasure cruisers, crossed again and again.

About 335,000 soldiers were brought home, far more than anyone expected. People called it "the miracle of Dunkirk", and a day of thanksgiving followed on June 9. Historians also point to Hitler's order to halt his tanks and the work of the RAF and navy.

"He maketh the storm a calm." Psalm 107:29

Have you seen prayer change things? Tell us below.""",
  tag="#dunkirk"),
 dict(slug="villalobos-rose-2013", title="The bleeding stopped, and she smelled roses", place="CHICAGO, 2013",
  sources=["America Magazine"],
  doubts="No public dispute found.",
  slides=[
   ("hospital_room", "CHICAGO, 2013", "She was bleeding.\nHer baby was {red}at risk.", None),
   ("rain_window", None, "Her placenta had torn away.", None),
   ("bath_dark", None, "The bleeding wouldn't stop.", None),
   ("candles", None, "She whispered one prayer.", None),
   ("rose", None, "“Please, make the bleeding stop.”", None),
   ("rose_light", None, "It stopped. She smelled {gold}roses.", None),
   ("cradle_dawn", None, "Her baby girl was born healthy.", None),
   ("vatican_dome", None, "Rome called it a miracle.", None),
   ("open_bible", "2 KINGS 20:5", "“I have heard thy prayer,\nI have seen thy tears.”", None),
   ("dawn_field", None, "What would you pray for?", "Tell us below."),
  ],
  caption="""She was bleeding and her unborn baby was at risk. She prayed one line, and it stopped. 👇

In 2013 in Chicago, Melissa Villalobos was pregnant and bleeding heavily: her placenta had partly torn away. She prayed, "Please, Cardinal Newman, make the bleeding stop."

She says the bleeding stopped at once and the room filled with the smell of roses. Her daughter Gemma was born healthy on December 27, 2013.

After medical and theological review, the Church approved the healing in February 2019 as the miracle for John Henry Newman's canonisation, and he was declared a saint on October 13, 2019.

"I have heard thy prayer, I have seen thy tears." 2 Kings 20:5

What would you pray for today? Tell us below.""",
  tag="#johnhenrynewman"),
 dict(slug="moriau-lourdes-2008", title="The nun who walked again", place="LOURDES, 2008",
  sources=["America Magazine", "Lourdes Sanctuary"],
  doubts="No public dispute found.",
  slides=[
   ("grotto", "FRANCE, 2008", "Paralysed for 20 years.\nThen she {gold}stood up.", None),
   ("operating_lamp", None, "Four back surgeries failed.", None),
   ("hospital_room", None, "Pain every single day.", None),
   ("grotto", None, "She went to Lourdes.", None),
   ("candles", None, "Days later, she prayed.", None),
   ("light_column", None, "She felt a {gold}warmth.", None),
   ("road_dawn", None, "She took off her brace. And walked.", None),
   ("committee_table", None, "Doctors studied it for 9 years.", None),
   ("open_bible", "ISAIAH 40:31", "“They shall walk,\nand not faint.”", None),
   ("dawn_field", None, "Who needs this hope today?", "Tell us below."),
  ],
  caption="""She was partly paralysed for more than 20 years. Then she took off her brace and walked. 👇

Sister Bernadette Moriau, a French nun, had four back surgeries that failed. For years she lived in pain, partly paralysed, wearing a back brace.

In 2008 she went on pilgrimage to Lourdes. A few days after coming home, during prayer, she felt a warmth through her body. She took off her brace and walked without pain.

Lourdes medical committees reviewed her case in 2009, 2013 and 2016. On February 11, 2018, it was declared the 70th recognised miracle of Lourdes.

"They shall walk, and not faint." Isaiah 40:31

Who needs this hope today? Tell us below.""",
  tag="#lourdes"),
 dict(slug="chile-miners-2010", title="33 men, 700 metres down, 69 days", place="CHILE, 2010",
  sources=["Wikipedia: 2010 Copiapó mining accident", "Christianity Today"],
  doubts="Not a Church-recognised miracle; it was a huge rescue effort. Many miners and families called it a miracle.",
  slides=[
   ("mine_tunnel", "CHILE, 2010", "33 men trapped\n{gold}700 metres down.", None),
   ("rock_dust", None, "The mine collapsed above them.", None),
   ("mine_lamps", None, "17 days. No contact.", None),
   ("candles_camp", None, "Above, families prayed day and night.", None),
   ("open_bible_dark", None, "Below, the men prayed daily.", None),
   ("drill_note", None, "A drill came back with a note…", None),
   ("note_paper", None, "“We are well. All {gold}33.”", None),
   ("shaft_light", None, "After 69 days, all came up.", None),
   ("open_bible", "PSALM 40:2", "“He brought me up also\nout of an horrible pit.”", None),
   ("dawn_field", None, "What keeps your hope alive?", "Tell us below."),
  ],
  caption="""33 men were trapped 700 metres underground for 69 days. Every one of them came home. 👇

On August 5, 2010, the San José mine near Copiapó, Chile, collapsed. 33 miners were trapped about 700 metres below the surface. For 17 days no one knew if they were alive.

Above ground, families set up "Camp Hope" and prayed almost without stopping. Below, miner José Henríquez led daily prayers. On August 22 a drill came back up with a note: "Estamos bien en el refugio los 33", "We are well in the shelter, the 33".

On October 13, 2010, after 69 days, the last of the 33 rode up in the Fénix capsule. It was a huge rescue effort, and many of the miners and their families called it a miracle.

"He brought me up also out of an horrible pit." Psalm 40:2

What keeps your hope alive? Tell us below.""",
  tag="#chileanminers"),
 dict(slug="andrino-woke-on-table-2008", title="The man who woke before surgery", place="BRAZIL, 2008",
  sources=["Inquirer / AP", "EWTN News"],
  doubts="No public dispute found.",
  slides=[
   ("scan_brain", "BRAZIL, 2008", "In a coma.\nThen he {gold}sat up.", None),
   ("hospital_room", None, "Abscesses filled his brain.", None),
   ("operating_lamp", None, "He was wheeled into surgery.", None),
   ("candles", None, "His wife was praying.", None),
   ("operating_lamp_soft", None, "He woke on the table.", None),
   ("light_column", None, "“What am I doing here?”", None),
   ("scan_clear", None, "The abscesses were {gold}shrinking.", None),
   ("cradle_dawn", None, "Later: two children.", None),
   ("open_bible", "PSALM 30:2", "“I cried unto thee, and\nthou hast healed me.”", None),
   ("dawn_field", None, "Do you pray for someone ill?", "Tell us below."),
  ],
  caption="""He was in a coma, about to have brain surgery. He woke on the operating table and asked why he was there. 👇

In December 2008 in Brazil, Marcilio Andrino lay in a coma with abscesses in his brain. On December 9 he was taken in for surgery while his wife prayed to Mother Teresa.

He woke on the operating table and asked, "What am I doing here?" Scans showed the abscesses shrinking. Doctors had said he would be sterile, yet the couple later had two children.

The Church approved it in 2016 as the miracle for Mother Teresa's canonisation.

"O LORD my God, I cried unto thee, and thou hast healed me." Psalm 30:2

Do you pray for someone who is ill? Tell us below.""",
  tag="#motherteresa"),
 dict(slug="finkbonner-2006", title="The boy and the flesh-eating bacteria", place="WASHINGTON, 2006",
  sources=["NPR"],
  doubts="He also had expert medical care and many surgeries.",
  slides=[
   ("basketball_hoop", "WASHINGTON, 2006", "A small cut.\nThen he was {red}dying.", None),
   ("hospital_room", None, "He was 5. It was a game.", None),
   ("scan_brain", None, "Flesh-eating bacteria spread.", None),
   ("candles", None, "He was given last rites.", None),
   ("relic_glow", None, "A relic was placed on his pillow.", None),
   ("light_column", None, "The infection {gold}stopped.", None),
   ("sunrise_window", None, "He lived.", None),
   ("vatican_dome", None, "A saint was named in 2012.", None),
   ("open_bible", "PSALM 118:17", "“I shall not die,\nbut live.”", None),
   ("dawn_field", None, "What would you tell Jake?", "Tell us below."),
  ],
  caption="""A 5-year-old cut his lip in a basketball game. Days later he was given last rites. 👇

In February 2006 in Washington State, Jake Finkbonner hit his face on a basketball hoop post during a game. Flesh-eating strep bacteria got into the cut and spread across his face. He was given last rites.

A relic of Kateri Tekakwitha was placed on his pillow while people prayed. The infection stopped. Jake lived, after more than 25 surgeries.

Pope Benedict XVI declared it a miracle in December 2011, and Kateri was named a saint on October 21, 2012. Jake also had expert doctors and many surgeries.

"I shall not die, but live, and declare the works of the LORD." Psalm 118:17

What would you say to Jake today? Tell us below.""",
  tag="#saintkateri"),
 dict(slug="traynor-gallipoli-1923", title="The soldier from Gallipoli", place="LOURDES, 1923",
  sources=["EWTN News", "America Magazine"],
  doubts="The records are a century old.",
  slides=[
   ("war_smoke", "GALLIPOLI, 1915", "Shot three times.\nHe {gold}walked again.", None),
   ("hospital_room", None, "His arm was paralysed.", None),
   ("storm_rain", None, "Seizures came every day.", None),
   ("train_night", None, "In 1923 he went to Lourdes.", None),
   ("spring_water", None, "He was bathed in the water.", None),
   ("light_column", None, "His seizures {gold}stopped.", None),
   ("road_dawn", None, "His arm and legs moved again.", None),
   ("committee_table", None, "Recognised 101 years later.", None),
   ("open_bible", "EXODUS 15:26", "“I am the LORD that healeth thee.”", None),
   ("dawn_field", None, "Is anything too late for God?", "Tell us below."),
  ],
  caption="""Shot three times in the war, he was given up on. At Lourdes, he walked again. 👇

John Traynor, a soldier from Liverpool, was shot in the head, chest and arm at Gallipoli in 1915. His arm was paralysed and he had epileptic seizures.

In 1923 he went on pilgrimage to Lourdes. There his seizures stopped and his arm and legs began to move again. Three doctors certified the cure in July 1923. He later had three children.

On December 8, 2024, the Archbishop of Liverpool declared it the 71st recognised miracle of Lourdes. The records are a century old.

"I am the LORD that healeth thee." Exodus 15:26

Is anything too late for God? Tell us below.""",
  tag="#lourdes"),
 dict(slug="cokeville-1986", title="The school where every child lived", place="WYOMING, 1986",
  sources=["WyoHistory.org"],
  doubts="The children's reports of angels are their own accounts; nobody can check them.",
  slides=[
   ("schoolhouse", "WYOMING, 1986", "A bomb in a classroom.\n{gold}Every child lived.", None),
   ("classroom", None, "154 people held hostage.", None),
   ("clock_late", None, "They waited, afraid.", None),
   ("candles", None, "The children prayed together.", None),
   ("fire_glow", None, "Then the bomb went off.", None),
   ("light_column", None, "Children said they saw {gold}angels.", None),
   ("dawn_field_kids", None, "Every hostage got out alive.", None),
   ("schoolhouse_dawn", None, "Only the attackers died.", None),
   ("open_bible", "PSALM 91:11", "“For he shall give his angels\ncharge over thee.”", None),
   ("dawn_field", None, "Do you believe in angels?", "Tell us below."),
  ],
  caption="""A bomb went off in a crowded classroom. Every child and teacher lived. 👇

On May 16, 1986, a man and his wife took 154 people hostage at the elementary school in Cokeville, Wyoming, with a gasoline bomb. The children and teachers were crowded into one classroom. Many of the children prayed together.

The bomb went off by accident. Every hostage escaped. About 79 children were treated in hospital for burns or smoke, and the only people who died were the two who took them hostage.

Afterwards, many of the children said they had seen angels in the room. These are their own accounts, and the town still calls it a miracle.

"For he shall give his angels charge over thee." Psalm 91:11

Do you believe in angels? Tell us below.""",
  tag="#cokeville"),
 dict(slug="valverde-acutis-2022", title="The student in Florence", place="ITALY, 2022",
  sources=["National Catholic Register", "The Tablet"],
  doubts="No public dispute found.",
  slides=[
   ("city_night", "FLORENCE, 2022", "Doctors said she\ncould die {red}any moment.", None),
   ("bike_wheel", None, "A bike accident. A head injury.", None),
   ("monitor_flat", None, "She couldn't breathe alone.", None),
   ("church_night", None, "Her mother went to Assisi.", None),
   ("candles", None, "She prayed at a young man's tomb.", None),
   ("monitor_beat", None, "That day, she {gold}breathed.", None),
   ("scan_clear", None, "Her brain injury vanished.", None),
   ("vatican_dome", None, "It made Carlo a saint.", None),
   ("open_bible", "MARK 5:34", "“Daughter, thy faith\nhath made thee whole.”", None),
   ("dawn_field", None, "Have you heard of Carlo Acutis?", "Tell us below."),
  ],
  caption="""Doctors said the student could die at any moment. Her mother prayed at a tomb in Assisi. 👇

In 2022, Valeria Valverde, 21, from Costa Rica, was studying in Florence when a bike accident left her with a severe head injury. Doctors said she could die at any moment.

Her mother travelled to Assisi and prayed at the tomb of Carlo Acutis, a teenager who died in 2006. That same day Valeria began breathing on her own, and the bruising in her brain later disappeared.

It was approved by papal decree on May 23, 2024, as the miracle that made Carlo Acutis a saint.

"Daughter, thy faith hath made thee whole." Mark 5:34

Have you heard of Carlo Acutis? Tell us below.""",
  tag="#carloacutis"),
 dict(slug="colella-padre-pio-2000", title="The boy doctors thought was gone", place="ITALY, 2000",
  sources=["Catholic World Report"],
  doubts="No public dispute found.",
  slides=[
   ("hospital_room", "ITALY, 2000", "Doctors thought\nhe was {red}gone.", None),
   ("monitor_flat", None, "Meningitis. A coma. He was 7.", None),
   ("hospital_corridor", None, "His organs began to fail.", None),
   ("church_night", None, "His mother went to a tomb.", None),
   ("candles", None, "She prayed to Padre Pio.", None),
   ("monitor_beat", None, "He {gold}woke up.", None),
   ("light_column", None, "He said he saw Padre Pio.", None),
   ("sunrise_window", None, "He recovered fully.", None),
   ("open_bible", "JOHN 11:25", "“I am the resurrection,\nand the life.”", None),
   ("dawn_field", None, "Who taught you to pray?", "Tell us below."),
  ],
  caption="""A 7-year-old was thought clinically dead. His mother prayed, and he woke up. 👇

On January 20, 2000, in San Giovanni Rotondo, Italy, Matteo Pio Colella fell ill with meningitis. He went into a coma and his organs began to fail, and doctors thought he was gone.

His mother prayed at the tomb of Padre Pio. Matteo recovered fully. When he woke, he said he had seen Padre Pio and angels.

The Church accepted it as the miracle for Padre Pio's canonisation, and he was declared a saint on June 16, 2002.

"I am the resurrection, and the life." John 11:25

Who taught you to pray? Tell us below.""",
  tag="#padrepio"),
 dict(slug="micheli-hip-1963", title="The soldier whose hip grew back", place="LOURDES, 1963",
  sources=["The Linacre Quarterly (2013)", "EWTN News"],
  doubts="The journal paper is by a Catholic doctor.",
  slides=[
   ("xray_pelvis", "ITALY, 1963", "Cancer ate his hip.\nThen it {gold}grew back.", None),
   ("hospital_room", None, "He was 23, a soldier.", None),
   ("xray_dark", None, "Part of his pelvis was gone.", None),
   ("train_night", None, "In 1963 he went to Lourdes.", None),
   ("spring_water", None, "He was bathed in the water.", None),
   ("road_dawn", None, "Weeks later, he walked.", None),
   ("xray_pelvis_bright", None, "X-rays showed new {gold}bone.", None),
   ("committee_table", None, "Doctors had no explanation.", None),
   ("open_bible", "JEREMIAH 30:17", "“For I will restore\nhealth unto thee.”", None),
   ("dawn_field", None, "Do you believe God still heals?", "Tell us below."),
  ],
  caption="""A tumour destroyed part of a young soldier's hip. After Lourdes, X-rays showed the bone growing back. 👇

Vittorio Micheli, a 23-year-old Italian soldier, had a cancer that destroyed part of his pelvis. He had no chemotherapy or radiation.

In 1963 he went to Lourdes and was bathed in the spring water. Soon after, he walked again, and later X-rays showed the bone rebuilding.

The Lourdes international medical committee found it unexplained in 1969 and 1971, and it was declared the 63rd recognised miracle of Lourdes in 1976. A doctor wrote it up in The Linacre Quarterly in 2013.

"For I will restore health unto thee." Jeremiah 30:17

Do you believe God still heals? Tell us below.""",
  tag="#lourdes"),
 dict(slug="toguchi-damien-1998", title="The grave on the island", place="HAWAII, 1998",
  sources=["EWTN News"],
  doubts="No public dispute found.",
  slides=[
   ("island_cliffs", "HAWAII, 1998", "Told nothing more\ncould be done.", None),
   ("xray_lungs", None, "Cancer had reached her lungs.", None),
   ("hospital_room", None, "Doctors had no more options.", None),
   ("island_cliffs_dusk", None, "She went to a lonely island.", None),
   ("grave_cross", None, "She prayed at a priest's grave.", None),
   ("candles", None, "She kept praying.", None),
   ("xray_lungs_clear", None, "Months later, the cancer was {gold}gone.", None),
   ("vatican_dome", None, "Father Damien became a saint.", None),
   ("open_bible", "PSALM 103:3", "“Who healeth all thy diseases.”", None),
   ("dawn_field", None, "Who are you praying for?", "Tell us below."),
  ],
  caption="""Doctors told her nothing more could be done. She prayed at a grave on a remote island. 👇

In the late 1990s, Audrey Toguchi of Hawaii had a rare cancer, liposarcoma, that had spread to both lungs. She was told there was nothing more doctors could do.

She went to Kalaupapa on the island of Molokai and prayed at the grave of Father Damien, the priest who cared for people with leprosy there. About four months later, the cancer was gone.

The Church ruled it a miracle in 2008, and Father Damien was declared a saint on October 11, 2009.

"Who healeth all thy diseases." Psalm 103:3

Who are you praying for today? Tell us below.""",
  tag="#fatherdamien"),
 dict(slug="bely-ms-1987", title="He came in a stretcher, went home walking", place="LOURDES, 1987",
  sources=["EWTN News"],
  doubts="Some doctors note MS can go into remission, though the review found this cure complete and lasting.",
  slides=[
   ("wheelchair", "LOURDES, 1987", "Bedridden with MS.\nHe {gold}walked home.", None),
   ("hospital_room", None, "15 years of multiple sclerosis.", None),
   ("train_night", None, "He came to Lourdes on a stretcher.", None),
   ("grotto", None, "He prayed at the grotto.", None),
   ("snow_cold", None, "First, he felt cold.", None),
   ("light_column", None, "Then, {gold}warmth.", None),
   ("road_dawn", None, "The next night, he walked.", None),
   ("wheelchair_empty", None, "He left without a wheelchair.", None),
   ("open_bible", "ACTS 3:8", "“Walking, and leaping,\nand praising God.”", None),
   ("dawn_field", None, "What would you do first?", "Tell us below."),
  ],
  caption="""He arrived at Lourdes bedridden with MS. He went home without a wheelchair. 👇

Jean-Pierre Bély, a Frenchman, had severe multiple sclerosis from 1972 and was bedridden by 1985. In October 1987 he went to Lourdes.

On October 9 he felt cold, then a strong warmth, and he sat up. The next night he walked. He went home without a wheelchair.

On February 11, 1999, the Church recognised it as the 66th miracle of Lourdes. Some doctors note that MS can go into remission, but the review found this cure complete and lasting.

"Walking, and leaping, and praising God." Acts 3:8

If you were healed, what would you do first? Tell us below.""",
  tag="#lourdes"),
 dict(slug="molla-brazil-2000", title="The baby with no chance", place="BRAZIL, 2000",
  sources=["National Catholic Register", "Catholic News Agency"],
  doubts="No public dispute found.",
  slides=[
   ("cradle_night", "BRAZIL, 2000", "Doctors said her baby\nhad {red}no chance.", None),
   ("rain_window", None, "16 weeks. The placenta tore.", None),
   ("hospital_room", None, "The fluid around her baby was gone.", None),
   ("candles", None, "A bishop prayed for her.", None),
   ("rose", None, "To a mother who gave her life.", None),
   ("clock_late", None, "Weeks passed. The baby lived.", None),
   ("cradle_dawn", None, "A {gold}healthy girl was born.", None),
   ("vatican_dome", None, "Her name: Gianna Maria.", None),
   ("open_bible", "PSALM 127:3", "“Lo, children are\nan heritage of the LORD.”", None),
   ("dawn_field", None, "Tag a mother who inspires you.", "Tell us below."),
  ],
  caption="""At 16 weeks, doctors said her baby had no chance. She was born healthy. 👇

In 2000 in Brazil, Elisabeth Comparini Arcolino, a mother of three, was 16 weeks pregnant when a tear in the placenta drained the fluid around her baby. Doctors said the baby's chances were nil.

Her bishop prayed to Gianna Beretta Molla, an Italian doctor and mother who in 1962 refused treatment that would have ended her own pregnancy, and died a week after her daughter was born.

On May 31, 2000, a healthy baby girl was born by Caesarean section. Her parents named her Gianna Maria. The Church accepted it as the miracle for Gianna Molla's canonisation in 2004.

"Lo, children are an heritage of the LORD." Psalm 127:3

Tag a mother who inspires you. Tell us below.""",
  tag="#prolife"),
 dict(slug="flores-romero-2015", title="He prayed for the first time", place="EL SALVADOR, 2015",
  sources=["America Magazine"],
  doubts="No public dispute found.",
  slides=[
   ("hospital_room", "EL SALVADOR, 2015", "She was dying.\nHe {gold}finally prayed.", None),
   ("cradle_night", None, "She had just given birth.", None),
   ("monitor_flat", None, "Her liver and kidneys failed.", None),
   ("rain_window", None, "She slipped into a coma.", None),
   ("open_bible_dark", None, "Her husband opened her Bible.", None),
   ("relic_glow", None, "Inside: a picture of a bishop.", None),
   ("candles", None, "He prayed to him.", None),
   ("sunrise_window", None, "She {gold}woke up.", None),
   ("open_bible", "JEREMIAH 33:3", "“Call unto me, and\nI will answer thee.”", None),
   ("dawn_field", None, "Who first taught you to pray?", "Tell us below."),
  ],
  caption="""His wife was dying after childbirth. He opened her Bible and prayed. 👇

In August 2015 in El Salvador, a 35-year-old mother named Cecilia developed a dangerous complication after giving birth. Her liver and kidneys were failing, and she fell into a coma.

Her husband had never cared much for prayer. In her Bible he found a picture of Archbishop Óscar Romero, and he prayed to him. Cecilia woke up and recovered.

The Church approved the healing on March 6, 2018, and Óscar Romero was declared a saint on October 14, 2018.

"Call unto me, and I will answer thee." Jeremiah 33:3

Who first taught you to pray? Tell us below.""",
  tag="#oscarromero"),
 dict(slug="capitani-john-xxiii-1966", title="The nun and the hand on her wound", place="ITALY, 1966",
  sources=["Messenger of St Anthony"],
  doubts="The vision is her own account.",
  slides=[
   ("hospital_room", "ITALY, 1966", "She was dying.\nThen she felt {gold}a hand.", None),
   ("operating_lamp", None, "Most of her stomach was removed.", None),
   ("monitor_flat", None, "Infection set in. She was 22.", None),
   ("candles", None, "Her sisters prayed.", None),
   ("light_column", None, "She saw a visitor by her bed.", None),
   ("relic_glow", None, "A hand on her wound.", None),
   ("sunrise_window", None, "“You are {gold}healed.”", None),
   ("road_dawn", None, "The wound was closed.", None),
   ("open_bible", "PSALM 147:3", "“He healeth the broken in heart,\nand bindeth up their wounds.”", None),
   ("dawn_field", None, "Have you felt God close?", "Tell us below."),
  ],
  caption="""A young nun lay dying. She said a visitor put his hand on her wound and told her she was healed. 👇

In 1966 in Italy, Sister Caterina Capitani, 22, had most of her stomach removed, along with her pancreas and spleen. An open wound and a severe infection followed.

On May 25, 1966, she said she saw Pope John XXIII, who had died three years before, standing by her bed with his hand on her wound, telling her she was healed. The wound was found closed.

The Church accepted it as the miracle for John XXIII's beatification in 2000. The vision is her own account.

"He healeth the broken in heart, and bindeth up their wounds." Psalm 147:3

Have you felt God close in a hard time? Tell us below.""",
  tag="#johnxxiii"),
 dict(slug="raco-lourdes-2009", title="The woman who rose from the bath", place="LOURDES, 2009",
  sources=["EWTN News"],
  doubts="No public dispute found.",
  slides=[
   ("wheelchair", "LOURDES, 2009", "She couldn't move.\nThen she {gold}stood.", None),
   ("hospital_room", None, "A rare nerve disease.", None),
   ("train_night", None, "She went to Lourdes.", None),
   ("grotto", None, "She prayed at the grotto.", None),
   ("spring_water", None, "She was bathed in the water.", None),
   ("light_column", None, "She began to {gold}move.", None),
   ("road_dawn", None, "The illness left her.", None),
   ("committee_table", None, "The 72nd recognised miracle.", None),
   ("open_bible", "MATTHEW 9:22", "“Thy faith hath made thee whole.”", None),
   ("dawn_field", None, "Would you go to Lourdes?", "Tell us below."),
  ],
  caption="""A rare disease had taken her movement. After the Lourdes bath, she began to move again. 👇

Antonietta Raco had primary lateral sclerosis, a rare disease of the nerves that control movement. In 2009 she went to Lourdes and was bathed in the spring water.

Afterwards she began to move on her own, and the illness left her.

On April 16, 2025, it was announced as the 72nd recognised miracle of Lourdes.

"Thy faith hath made thee whole." Matthew 9:22

Would you go to Lourdes? Tell us below.""",
  tag="#lourdes"),
 dict(slug="vianna-acutis-2013", title="The boy who couldn't stop vomiting", place="BRAZIL, 2013",
  sources=["National Catholic Register"],
  doubts="No public dispute found.",
  slides=[
   ("cradle_night", "BRAZIL, 2013", "A 4-year-old\nwho {red}couldn't eat.", None),
   ("scan_brain", None, "A rare problem with his pancreas.", None),
   ("hospital_room", None, "He vomited constantly.", None),
   ("church_night", None, "A prayer service for a young man.", None),
   ("relic_glow", None, "He touched a relic.", None),
   ("candles", None, "“I wish I could stop vomiting.”", None),
   ("sunrise_window", None, "He {gold}stopped.", None),
   ("vatican_dome", None, "Carlo Acutis was beatified.", None),
   ("open_bible", "MATTHEW 19:14", "“Suffer little children…\nto come unto me.”", None),
   ("dawn_field", None, "Pray for a sick child today?", "Tell us below."),
  ],
  caption="""A 4-year-old couldn't keep food down. He touched a relic and made one wish. 👇

In Brazil, Matheus Vianna was born with an annular pancreas, a rare condition that squeezed his gut. He vomited constantly and could barely eat.

In October 2013, at a prayer service, he touched a relic of Carlo Acutis and said, "I wish I could stop vomiting so much." He stopped. Doctors said they could not explain his recovery.

The Church accepted it as the miracle for Carlo Acutis's beatification on October 10, 2020.

"Suffer little children... to come unto me." Matthew 19:14

Will you pray for a sick child today? Tell us below.""",
  tag="#carloacutis"),
 dict(slug="sullivan-newman-2001", title="The man with the crushed spine", place="BOSTON, 2001",
  sources=["WBUR"],
  doubts="He also had surgery; the Church review found the recovery beyond it.",
  slides=[
   ("xray_spine", "BOSTON, 2001", "His spine was crushed.\nThe pain {gold}vanished.", None),
   ("hospital_room", None, "Bones pressed on his spinal cord.", None),
   ("open_bible_dark", None, "He turned to prayer.", None),
   ("candles", None, "He prayed to him.", None),
   ("operating_lamp", None, "After surgery, he couldn't walk.", None),
   ("light_column", None, "Then a {gold}warmth.", None),
   ("road_dawn", None, "He stood up. No pain.", None),
   ("vatican_dome", None, "Newman was beatified in 2010.", None),
   ("open_bible", "ISAIAH 41:10", "“Fear thou not;\nfor I am with thee.”", None),
   ("dawn_field", None, "Do you live with pain?", "Tell us below."),
  ],
  caption="""Bones were pressing on his spinal cord. He prayed, and the pain left. 👇

Jack Sullivan, a man from the Boston area, had a spinal condition: bones were pressing on his spinal cord. In 2000 he began praying to Cardinal John Henry Newman.

In August 2001, after surgery, he was in great pain and could barely move. He prayed again, felt a strong warmth and found the pain was gone. He walked.

The Church accepted it as the miracle for Newman's beatification, which Pope Benedict XVI led in 2010.

"Fear thou not; for I am with thee." Isaiah 41:10

Do you live with pain? We are praying with you. Tell us below.""",
  tag="#johnhenrynewman"),
 dict(slug="serge-francois-2002", title="He walked 975 miles to say thank you", place="LOURDES, 2002",
  sources=["UCA News", "Crisis Magazine"],
  doubts="No public dispute found.",
  slides=[
   ("road_dawn", "LOURDES, 2002", "His leg barely worked.\nHe walked {gold}975 miles.", None),
   ("operating_lamp", None, "Two failed back operations.", None),
   ("hospital_room", None, "His left leg was almost useless.", None),
   ("grotto", None, "He prayed at the grotto.", None),
   ("spring_water", None, "He washed in the spring.", None),
   ("light_column", None, "His leg felt {gold}warm.", None),
   ("road_walk", None, "It worked again.", None),
   ("road_long", None, "He walked to Spain to say thanks.", None),
   ("open_bible", "PSALM 116:12", "“What shall I render\nunto the LORD?”", None),
   ("dawn_field", None, "How do you thank God?", "Tell us below."),
  ],
  caption="""His leg barely worked. After Lourdes, he walked 975 miles to say thank you. 👇

Serge François, a Frenchman, could hardly use his left leg after operations for a herniated disc. In 2002, at 56, he went to Lourdes, prayed at the grotto and washed in the spring.

His leg felt warm, and it worked again. In thanks, he walked about 975 miles (1,570 km) on pilgrimage to Santiago de Compostela in Spain.

In 2011 the Church recognised it as the 68th miracle of Lourdes.

"What shall I render unto the LORD?" Psalm 116:12

How do you say thank you to God? Tell us below.""",
  tag="#lourdes"),
 dict(slug="bailly-carrel-1902", title="The doctor who didn't believe", place="LOURDES, 1902",
  sources=["Catholic Culture", "EWTN"],
  doubts="The Church's Lourdes committee did NOT declare it a miracle (1964). Some suggest other diagnoses.",
  slides=[
   ("train_night", "LOURDES, 1902", "A doctor said she\nwould die. He {gold}watched.", None),
   ("hospital_room", None, "She was dying of TB.", None),
   ("train_window", None, "A skeptical doctor rode with her.", None),
   ("notebook", None, "He said she wouldn't arrive alive.", None),
   ("grotto", None, "At the grotto, they poured water.", None),
   ("light_column", None, "Her swollen belly {gold}flattened.", None),
   ("sunrise_window", None, "That night, she ate.", None),
   ("nobel_medal", None, "The doctor later won a Nobel.", None),
   ("open_bible", "JOHN 9:25", "“Whereas I was blind,\nnow I see.”", None),
   ("dawn_field", None, "What would make you believe?", "Tell us below."),
  ],
  caption="""A doctor who didn't believe in miracles watched a dying woman recover at Lourdes. 👇

In 1902, Marie Bailly, 24, was dying of tuberculous peritonitis. Doctors in Lyon refused to operate. On the train to Lourdes, a young doctor named Alexis Carrel examined her and said she would not arrive alive.

At the grotto, Lourdes water was poured on her swollen abdomen. Carrel, standing beside her with a notepad, wrote that it flattened within about half an hour. That evening she ate without vomiting. She later became a nun and lived until 1937.

Carrel went on to win the Nobel Prize in Medicine in 1912. The Lourdes committee did not declare her cure a miracle, and some doctors have suggested other diagnoses.

"Whereas I was blind, now I see." John 9:25

What would it take for you to believe? Tell us below.""",
  tag="#lourdes"),
 dict(slug="mora-diaz-2011", title="The aneurysm that was gone", place="COSTA RICA, 2011",
  sources=["NBC News", "Wikipedia"],
  doubts="The Telegraph questioned it; her neurosurgeon is Catholic.",
  slides=[
   ("scan_brain", "COSTA RICA, 2011", "Doctors said they\n{red}couldn't operate.", None),
   ("hospital_room", None, "A brain aneurysm.", None),
   ("rain_window", None, "She was sent home.", None),
   ("relic_glow", None, "She looked at a pope's photo.", None),
   ("light_column", None, "She says she heard a voice.", None),
   ("sunrise_window", None, "“Rise, do not be {gold}afraid.”", None),
   ("scan_clear", None, "The aneurysm was gone.", None),
   ("vatican_dome", None, "It made John Paul II a saint.", None),
   ("open_bible", "ISAIAH 41:10", "“Fear thou not;\nfor I am with thee.”", None),
   ("dawn_field", None, "What are you afraid of today?", "Tell us below."),
  ],
  caption="""Doctors told her the aneurysm in her brain couldn't be operated on. Later, it was gone. 👇

In 2011 in Costa Rica, Floribeth Mora Díaz was told she had an inoperable brain aneurysm. She was sent home.

Looking at a photo of Pope John Paul II, she says she heard the words, "Rise, do not be afraid." Her doctors and the Church say the aneurysm was later gone.

It was accepted as the miracle for John Paul II's canonisation on April 27, 2014. The Telegraph questioned the case, and her neurosurgeon is Catholic.

"Fear thou not; for I am with thee." Isaiah 41:10

What are you afraid of today? Tell us below.""",
  tag="#johnpaulii"),
 dict(slug="castelli-lourdes-1989", title="Cured in a complete and lasting way", place="LOURDES, 1989",
  sources=["The Local (Italy)"],
  doubts="No public dispute found.",
  slides=[
   ("monitor_beat", "LOURDES, 1989", "Years of surgeries.\nOne bath. {gold}Healed.", None),
   ("hospital_room", None, "Dangerous blood pressure at 34.", None),
   ("operating_lamp", None, "A tumour. Surgery after surgery.", None),
   ("train_night", None, "In 1989 she went to Lourdes.", None),
   ("spring_water", None, "She went into the baths.", None),
   ("light_column", None, "She was {gold}cured.", None),
   ("committee_table", None, "Doctors studied it for years.", None),
   ("sunrise_window", None, "“Complete and lasting.”", None),
   ("open_bible", "PSALM 30:2", "“I cried unto thee, and\nthou hast healed me.”", None),
   ("dawn_field", None, "Have you ever been healed?", "Tell us below."),
  ],
  caption="""After years of surgeries, one visit to the Lourdes baths changed everything. 👇

Danila Castelli had dangerously high blood pressure from the age of 34, caused by a tumour that was operated on again and again.

In May 1989 she went to Lourdes and into the baths. She was cured. Doctors followed her case for years and described the cure as "complete and lasting".

In June 2013 the Bishop of Pavia recognised it as the 69th miracle of Lourdes.

"O LORD my God, I cried unto thee, and thou hast healed me." Psalm 30:2

Have you or someone you love been healed? Tell us below.""",
  tag="#lourdes"),
 dict(slug="sharon-smith-cope-2005", title="“You are cured”", place="NEW YORK, 2005",
  sources=["National Catholic Reporter"],
  doubts="No public dispute found.",
  slides=[
   ("hospital_room", "NEW YORK, 2005", "A year in hospital.\nThen: “You are {gold}cured.”", None),
   ("scan_brain", None, "Her pancreas attacked her body.", None),
   ("monitor_flat", None, "A hole tore through her stomach.", None),
   ("hospital_corridor", None, "Month after month in hospital.", None),
   ("relic_glow", None, "Sisters pinned a relic to her gown.", None),
   ("candles", None, "They prayed to a nun from Hawaii.", None),
   ("sunrise_window", None, "Her doctor: “You are {gold}cured.”", None),
   ("vatican_dome", None, "A saint was named in 2012.", None),
   ("open_bible", "JAMES 5:15", "“And the prayer of faith\nshall save the sick.”", None),
   ("dawn_field", None, "Who prays for you?", "Tell us below."),
  ],
  caption="""She spent nearly a year in hospital. Then her doctor said, "You are cured." 👇

In 2005 in Syracuse, New York, Sharon Smith had severe pancreatitis that tore a hole between her intestine and stomach. She was in hospital for close to a year.

Sisters pinned a relic of Mother Marianne Cope, who cared for people with leprosy in Hawaii, to her gown and prayed. Her doctor later told her, "You are cured."

The Church accepted it as the miracle for Marianne Cope's canonisation, and she was declared a saint on October 21, 2012.

"And the prayer of faith shall save the sick." James 5:15

Who prays for you? Tell us below.""",
  tag="#saintmarianne"),
 dict(slug="santaniello-lourdes-1952", title="The heart that healed", place="LOURDES, 1952",
  sources=["The Miracle Hunter", "Lourdes Sanctuary"],
  doubts="Recognised 53 years later; the records are old.",
  slides=[
   ("monitor_beat", "LOURDES, 1952", "Her heart was failing.\nShe came home {gold}well.", None),
   ("hospital_room", None, "Rheumatic fever scarred her heart.", None),
   ("rain_window", None, "She could barely breathe.", None),
   ("train_night", None, "In 1952 she went to Lourdes.", None),
   ("spring_water", None, "She was bathed in the water.", None),
   ("light_column", None, "Her heart {gold}recovered.", None),
   ("road_dawn", None, "She lived a long life after.", None),
   ("committee_table", None, "Recognised in 2005.", None),
   ("open_bible", "EZEKIEL 36:26", "“A new heart also\nwill I give you.”", None),
   ("dawn_field", None, "Who are you praying for?", "Tell us below."),
  ],
  caption="""Her heart was failing. After Lourdes, she was well. 👇

Anna Santaniello, born in 1910 in Italy, had rheumatic heart disease, damage left by rheumatic fever. In 1952 she went to Lourdes and was bathed in the spring water, and she was cured.

On September 21, 2005, the Church recognised it as the 67th miracle of Lourdes, more than 50 years later.

"A new heart also will I give you." Ezekiel 36:26

Who are you praying for today? Tell us below.""",
  tag="#lourdes"),
 dict(slug="simon-pierre-2005", title="The nurse with Parkinson's", place="FRANCE, 2005",
  sources=["CBS News", "National Catholic Register"],
  doubts="A Polish paper questioned the diagnosis; a 2010 relapse rumour was denied by her diocese.",
  slides=[
   ("hands_shaking", "FRANCE, 2005", "She couldn't write\nher own name.", None),
   ("hospital_room", None, "A nurse with Parkinson's disease.", None),
   ("candles", None, "Her sisters prayed for her.", None),
   ("relic_glow", None, "To a pope with the same illness.", None),
   ("night_window", None, "That night she slept.", None),
   ("sunrise_window", None, "She woke up {gold}well.", None),
   ("notebook", None, "Her handwriting came back.", None),
   ("vatican_dome", None, "Rome accepted it in 2011.", None),
   ("open_bible", "LAMENTATIONS 3:22-23", "“His compassions fail not.\nThey are new every morning.”", None),
   ("dawn_field", None, "What do you pray for at night?", "Tell us below."),
  ],
  caption="""A nun with Parkinson's couldn't write her own name. She says she woke up well. 👇

Sister Marie Simon-Pierre, a French nun and nurse, had Parkinson's disease. Her community prayed for her to Pope John Paul II, who had the same illness.

She says that on the night of June 2 to 3, 2005, she slept well for the first time in a long while and woke up cured. Her handwriting came back.

The Church accepted it as the miracle for John Paul II's beatification in 2011. A Polish newspaper questioned the diagnosis, and her diocese denied a later report that she had relapsed.

"His compassions fail not. They are new every morning." Lamentations 3:22-23

What do you pray for at night? Tell us below.""",
  tag="#johnpaulii"),
]
