"""Hook layer for the 30 stories (Dec 16 review: "the hook must be strong all through").

For each slug:
  lines  - slide number -> new main line (replaces stories.py / prebuilt text). Facts only from each story's caption.
  tease  - 9 short pulls shown on slides 1-9 (footer of the carousel, bottom of the Short).
  turn   - slide where the story turns (music moves from the opening mood to the hopeful one here).
  mood   - opening mood: "danger" (tense), "illness" (sad, tender) or "child" (tender).
"""

S8 = ["Save this verse", "Keep this one", "Hold on to this", "Read this slowly", "Remember this"]
S9 = ["Your turn", "One question for you", "Tell us below", "Your turn"]


def _t(n, *seven):
    """Teases for slides 1-7, then rotating ones for 8 and 9."""
    return [*seven, S8[n % len(S8)], S9[n % len(S9)]]


H = {
    "fatima-1917": dict(mood="danger", turn=5, lines={
        1: "Thousands said\nthe sun {gold}danced.",
        2: "3 shepherd kids had named the day: October 13.",
    }, tease=_t(1, "What did they see?", "Even skeptics came", "Then the day came", "Then it changed", "Look up", "It got stranger", "And then this")),

    "beatrice-choir-1950": dict(mood="danger", turn=7, lines={}, tease=_t(
        2, "Here's why", "No one was on time", "Then another", "And there's more", "Watch the clock", "What happened", "But the choir?")),

    "sheen-baby-61-minutes": dict(mood="child", turn=7, lines={
        2: "He was born at home, with no pulse.",
        5: "His parents kept praying to Fulton Sheen.",
        6: "A doctor was about to record the time of death.",
    }, tease=_t(3, "Count the minutes", "They tried everything", "Then medicine", "Minutes kept passing", "Time was running out", "At minute 61", "Don't stop now")),

    "boy-under-the-ice-2015": dict(mood="danger", turn=7, lines={
        1: "15 minutes underwater.\nThen his mother {gold}prayed.",
        2: "He was 14. The ice broke under him.",
        3: "Rescuers pulled him out after 15 minutes.",
        4: "Doctors found no pulse for 45 minutes.",
        5: "His mother walked into the room.",
        7: "Within a minute or two…",
    }, tease=_t(4, "Here's what happened", "He went under", "His heart had stopped", "Then his mother came", "She did one thing", "Watch what happened", "Look")),

    "dunkirk-1940": dict(mood="danger", turn=6, lines={
        2: "Trapped on a beach. The enemy closing in.",
        3: "Leaders hoped to save only a few.",
        4: "So the King called a day of prayer.",
        6: "A storm grounded enemy planes.",
        7: "And the Channel went {gold}calm.",
        8: "Small boats brought {gold}335,000 men home.",
    }, tease=_t(5, "What happened next", "Leaders feared the worst", "So the King did this", "The nation answered", "Then the weather turned", "And the sea?", "Then the little boats")),

    "villalobos-rose-2013": dict(mood="child", turn=6, lines={
        2: "Her placenta had partly torn away.",
        8: "It made Newman a saint.",
    }, tease=_t(6, "She had one prayer", "It wouldn't stop", "Then she prayed", "These words", "Then she noticed something", "And the baby?", "Then Rome looked into it")),

    "moriau-lourdes-2008": dict(mood="illness", turn=6, lines={
        1: "Years in a back brace.\nThen she {gold}took it off.",
        5: "Days after coming home, she prayed.",
        8: "Declared the {gold}70th Lourdes miracle.",
    }, tease=_t(7, "Here's how", "The pain stayed", "She tried one more thing", "Then she came home", "Then she felt it", "She did something bold", "Doctors checked")),

    "chile-miners-2010": dict(mood="danger", turn=6, lines={
        4: "Above, families prayed at “Camp Hope”.",
        5: "Below, the men prayed every day.",
        6: "On day 17, a drill came up with a note…",
        8: "After 69 days, all 33 came up.",
    }, tease=_t(8, "No one knew if they lived", "Then, silence", "Above ground", "Below ground", "Then, on day 17", "It said", "But could they get out?")),

    "andrino-woke-on-table-2008": dict(mood="illness", turn=5, lines={
        1: "About to have brain surgery.\nHe {gold}woke up.",
        4: "His wife prayed to Mother Teresa.",
        5: "He woke on the operating table.",
        8: "Doctors said no children. They had two.",
    }, tease=_t(9, "Here's what happened", "Then came surgery", "Outside, his wife", "Then, on the table", "He asked one question", "Then the scans", "And one more thing")),

    "finkbonner-2006": dict(mood="child", turn=6, lines={
        2: "He was 5. He cut his lip playing basketball.",
        3: "Flesh-eating bacteria spread across his face.",
        6: "People prayed. The infection {gold}stopped.",
        7: "He lived, after more than 25 surgeries.",
        8: "It made Kateri a saint in 2012.",
    }, tease=_t(10, "It started with a game", "Then the infection", "Then the priest came", "Then, on his pillow", "Then", "Did he live?", "And Rome said")),

    "traynor-gallipoli-1923": dict(mood="illness", turn=6, lines={
        2: "Gallipoli, 1915. Shot in the head, chest and arm.",
        3: "His arm was paralysed. Seizures came every day.",
        8: "In 2024, the Church declared it a miracle.",
    }, tease=_t(11, "It took 8 years", "The damage stayed", "Then, 1923", "Into the water", "Then the seizures", "And his arm?", "Then, 101 years later")),

    "cokeville-1986": dict(mood="danger", turn=6, lines={
        2: "154 people held hostage with a bomb.",
        3: "Crowded into one classroom, afraid.",
        8: "Only the hostage-takers died.",
    }, tease=_t(12, "154 hostages", "Then they waited", "So the children", "Then", "Inside the smoke", "And the hostages?", "Who didn't make it?")),

    "valverde-acutis-2022": dict(mood="illness", turn=6, lines={
        2: "A bike accident. A severe head injury.",
        3: "She couldn't breathe on her own.",
        5: "She prayed at a teenager's tomb.",
        6: "That day, Valeria {gold}breathed alone.",
        7: "The bruising in her brain vanished.",
        8: "The teenager: Carlo Acutis. Now a saint.",
    }, tease=_t(13, "Her mother had one hope", "It got worse", "Her mother left", "To one tomb", "That same day", "Then the scans", "Whose tomb was it?")),

    "colella-padre-pio-2000": dict(mood="child", turn=6, lines={
        7: "He said he saw Padre Pio, and angels.",
    }, tease=_t(14, "He was only 7", "Then his organs", "His mother made a choice", "Whose tomb?", "Then", "He said he saw someone", "Was he OK?")),

    "micheli-hip-1963": dict(mood="illness", turn=7, lines={
        3: "Cancer destroyed part of his pelvis.",
        4: "No chemo. No radiation. He went to Lourdes.",
        6: "Soon after, he walked.",
        8: "Doctors found it unexplained. Twice.",
    }, tease=_t(15, "Here's how", "Then the cancer", "What did he do?", "Into the water", "Soon after", "Then the X-rays", "Doctors checked twice")),

    "toguchi-damien-1998": dict(mood="illness", turn=7, lines={
        2: "Cancer had reached both lungs.",
        4: "She went to a remote island.",
        5: "She prayed at Father Damien's grave.",
        7: "Four months later, the cancer was {gold}gone.",
        8: "It made Father Damien a saint.",
    }, tease=_t(16, "She went to an island", "Then doctors said", "So she travelled", "To a priest's grave", "Then she waited", "4 months later", "And Rome said")),

    "bely-ms-1987": dict(mood="illness", turn=6, lines={
        6: "Then {gold}warmth. He sat up.",
    }, tease=_t(17, "He came on a stretcher", "By 1985, bedridden", "Then, October 9", "He felt something", "Then", "The next night", "And going home?")),

    "molla-brazil-2000": dict(mood="child", turn=6, lines={}, tease=_t(
        18, "16 weeks pregnant", "Then the fluid drained", "So her bishop", "To a very special mother", "Weeks passed", "Then, May 31", "Her name?")),

    "flores-romero-2015": dict(mood="illness", turn=8, lines={
        5: "He had never cared for prayer. He opened her Bible.",
    }, tease=_t(19, "He never prayed", "Then her body failed", "Then a coma", "Then her husband", "Inside, a picture", "So he prayed", "Then")),

    "capitani-john-xxiii-1966": dict(mood="illness", turn=7, lines={
        5: "She said a visitor stood by her bed.",
        6: "Pope John XXIII. Dead three years.",
        7: "His hand on her wound: “You are {gold}healed.”",
        8: "The wound was found closed.",
    }, tease=_t(20, "She was 22", "Then infection", "Her sisters prayed", "Then a visitor", "Who was it?", "He touched the wound", "And the wound?")),

    "raco-lourdes-2009": dict(mood="illness", turn=6, lines={
        2: "A rare disease of the nerves.",
        3: "It took away her movement.",
        4: "She went to Lourdes in 2009.",
        8: "In 2025: the 72nd Lourdes miracle.",
    }, tease=_t(21, "A rare disease", "It took her movement", "So she went to Lourdes", "Into the water", "Then", "On her own", "16 years later")),

    "vianna-acutis-2013": dict(mood="child", turn=7, lines={
        8: "Doctors couldn't explain it.",
    }, tease=_t(22, "He was only 4", "He vomited constantly", "Then, a prayer service", "He touched a relic", "And made one wish", "And", "Doctors looked")),

    "sullivan-newman-2001": dict(mood="illness", turn=6, lines={
        3: "He prayed to Cardinal Newman.",
        4: "Then surgery. Great pain.",
        5: "He could barely move.",
        6: "He prayed again. Then a {gold}warmth.",
    }, tease=_t(23, "He prayed to one man", "He turned to prayer", "Then surgery", "It got worse", "He prayed again", "And the pain?", "Rome took notice")),

    "serge-francois-2002": dict(mood="illness", turn=6, lines={
        4: "At Lourdes, he prayed at the grotto.",
        8: "He walked 975 miles to say thanks.",
    }, tease=_t(24, "Why so far?", "His leg gave up", "Then Lourdes", "Then the spring", "He felt it", "Then", "So he said thanks")),

    "bailly-carrel-1902": dict(mood="illness", turn=6, lines={
        7: "That evening, she ate.",
        8: "The doctor later won a Nobel Prize.",
    }, tease=_t(25, "He took notes", "A doctor came along", "He made a prediction", "She did arrive", "He watched", "That evening", "Who was the doctor?")),

    "mora-diaz-2011": dict(mood="illness", turn=6, lines={
        2: "A brain aneurysm. Inoperable.",
        7: "Later, the aneurysm was gone.",
    }, tease=_t(26, "Here's what happened", "What next?", "She looked at a photo", "Then she heard", "It said", "Then the scans", "Whose photo?")),

    "castelli-lourdes-1989": dict(mood="illness", turn=6, lines={
        7: "Doctors followed her for years.",
    }, tease=_t(27, "Years of pain", "The cause?", "Then, May 1989", "Into the baths", "Then", "Doctors watched for years", "Their verdict")),

    "sharon-smith-cope-2005": dict(mood="illness", turn=7, lines={
        8: "Marianne Cope became a saint in 2012.",
    }, tease=_t(28, "Nearly a year", "Then it tore", "Months passed", "Then the sisters came", "And prayed", "Then her doctor said", "And the nun?")),

    "santaniello-lourdes-1952": dict(mood="illness", turn=6, lines={
        8: "Recognised in 2005. 53 years later.",
    }, tease=_t(29, "Her heart was scarred", "She could barely breathe", "In 1952", "Into the water", "Then", "And after?", "53 years later")),

    "simon-pierre-2005": dict(mood="illness", turn=6, lines={
        5: "One night, she slept.",
    }, tease=_t(30, "She was a nurse", "Her sisters prayed", "To someone who knew", "Then one night", "In the morning", "She picked up a pen", "Rome checked")),
}

for _slug, _h in H.items():
    assert len(_h["tease"]) == 9, _slug
    assert all(len(t) <= 28 for t in _h["tease"]), (_slug, [t for t in _h["tease"] if len(t) > 28])


def line(slug, i, default):
    return H.get(slug, {}).get("lines", {}).get(i, default)


def tease(slug, i):
    if i >= 10 or slug not in H:
        return None
    return H[slug]["tease"][i - 1] + "  →"
