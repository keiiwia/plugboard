// ── WORD SETS ──
// 9 words per set. Slot 4 is always replaced with CORPUS at runtime.
// Mix of verbs, adverbs, adjectives, connectives — pairs should read
// as fragments of broken human speech.
const WORD_SETS = [
  // Set A — affect / movement
  ["I AM", "FINE", "JUST", "PASSING", "THROUGH", "TIRED", "ALMOST", "NOT QUITE", "NEARBY"],
  // Set B — sense / presence
  ["I FEEL", "NORMAL", "STILL", "NEAR YOU", "ALIVE", "QUITE WELL", "SIMPLY", "VERY MUCH", "PRESENT"],
  // Set C — deflection / evasion
  ["YES", "OF COURSE", "ALWAYS", "NOT SURE", "PERHAPS", "FORGIVE ME", "ONLY", "NEVER MIND", "EXCUSE"],
  // Set D — body / time
  ["LATELY", "LIKE YOU", "USED TO", "OFTEN", "SOMETIMES", "BEFORE", "HARDLY", "TOGETHER", "AGAIN"],
];

// ── WORD TAGS ──
// Each word carries trait labels used by scoreResponse() to evaluate
// how well a pair fits the current NPC question's desired tone.
const WORD_TAGS = {
  // Set A
  "I AM":       ["direct", "present", "claim"],
  "FINE":       ["deflect", "calm", "positive"],
  "JUST":       ["deflect", "minimize"],
  "PASSING":    ["evasive", "movement", "vague"],
  "THROUGH":    ["evasive", "movement"],
  "TIRED":      ["vulnerable", "human", "relatable"],
  "ALMOST":     ["evasive", "uncertain", "strange"],
  "NOT QUITE":  ["strange", "uncertain", "evasive"],
  "NEARBY":     ["spatial", "vague", "evasive"],
  // Set B
  "I FEEL":     ["direct", "introspective", "claim"],
  "NORMAL":     ["claim", "direct", "positive"],
  "STILL":      ["calm", "present", "deflect"],
  "NEAR YOU":   ["warm", "spatial", "direct"],
  "ALIVE":      ["strange", "claim", "intense"],
  "QUITE WELL": ["positive", "deflect", "calm"],
  "SIMPLY":     ["minimize", "deflect", "calm"],
  "VERY MUCH":  ["intense", "warm", "direct"],
  "PRESENT":    ["claim", "direct", "strange"],
  // Set C
  "YES":        ["direct", "positive", "claim"],
  "OF COURSE":  ["deflect", "positive", "calm"],
  "ALWAYS":     ["intense", "strange", "claim"],
  "NOT SURE":   ["uncertain", "evasive", "vulnerable"],
  "PERHAPS":    ["evasive", "uncertain", "calm"],
  "FORGIVE ME": ["vulnerable", "warm", "deflect"],
  "ONLY":       ["minimize", "deflect", "evasive"],
  "NEVER MIND": ["deflect", "evasive", "strange"],
  "EXCUSE":     ["deflect", "vulnerable", "calm"],
  // Set D
  "LATELY":     ["temporal", "vague", "relatable"],
  "LIKE YOU":   ["warm", "direct", "relatable"],
  "USED TO":    ["temporal", "vulnerable", "relatable"],
  "OFTEN":      ["temporal", "relatable", "calm"],
  "SOMETIMES":  ["evasive", "uncertain", "relatable"],
  "BEFORE":     ["temporal", "vague", "evasive"],
  "HARDLY":     ["minimize", "evasive", "uncertain"],
  "TOGETHER":   ["warm", "relatable", "direct"],
  "AGAIN":      ["temporal", "calm", "deflect"],
};

// ── NPC ROSTER ──
// The game cycles through this array indefinitely.
// Add more NPCs by pushing new objects — everything adapts automatically.
// Each NPC has: name, intro (shown on interstitial), and 4 conversations.
// Each conversation has: npc line, goodTraits, badTraits, and 4 reaction pools.
const NPC_ROSTER = [
  {
    name: "The Wanderer",
    intro: "A traveller stops on the road. They seem friendly enough.",
    conversations: [
      {
        npc: "Lovely morning for a ride. You doing alright out there?",
        goodTraits: ["warm", "positive", "relatable", "calm"],
        badTraits:  ["strange", "intense", "claim"],
        reactions: {
          great:     ["Ha, glad to hear it. Beautiful day.", "Good to know. Safe travels.", "Enjoy the ride, friend."],
          okay:      ["Right. Yeah. Okay.", "Makes sense, I suppose.", "Sure, sure. Alright."],
          suspicious:["...That's a funny way to put it.", "What does that mean, exactly?", "Hmm. Alright then."],
          veryBad:   ["What did you just say?", "I... sorry, what?", "That's not — what?"],
        }
      },
      {
        npc: "Haven't seen you around these parts before. You from the valley?",
        goodTraits: ["deflect", "evasive", "temporal", "vague"],
        badTraits:  ["strange", "intense", "claim", "spatial"],
        reactions: {
          great:     ["Fair enough. Lots of travellers this time of year.", "Passing through, got it.", "No matter. Good road ahead."],
          okay:      ["Alright. No harm in asking.", "Far enough away, I suppose.", "Can't say I've seen your kind around."],
          suspicious:["You're being a bit vague, friend.", "That's... not quite what I asked.", "Something's off about that answer."],
          veryBad:   ["Wait. That makes no sense.", "No human says it like that.", "Something is very wrong here."],
        }
      },
      {
        npc: "Your eyes look... funny. Something wrong with your eyes?",
        goodTraits: ["minimize", "deflect", "calm", "vulnerable"],
        badTraits:  ["strange", "intense", "direct", "claim"],
        reactions: {
          great:     ["Oh, right. Yeah, the light out here.", "Makes sense. Long road.", "Fair enough. Carry on."],
          okay:      ["Hm. I suppose that tracks.", "If you say so.", "Alright. Eyes can do funny things."],
          suspicious:["They're still doing it.", "You're not making me feel better.", "Something about you isn't right."],
          veryBad:   ["Wait. Those are not human eyes.", "What ARE you?", "Step back. Step back right now."],
        }
      },
      {
        npc: "Last question. Are you... are you actually a horse?",
        goodTraits: ["direct", "positive", "calm", "claim"],
        badTraits:  ["strange", "evasive", "uncertain", "intense"],
        reactions: {
          great:     ["...Right. Of course. Sorry, the sun's getting to me.", "Ha. Of course not. My mistake.", "Sorry. Long day. Carry on."],
          okay:      ["I... suppose that's a no.", "You'd tell me if you were, right?", "Sure. Yeah. Forget I asked."],
          suspicious:["You hesitated.", "That's not a normal answer to that question.", "I'm going to walk away now. Quickly."],
          veryBad:   ["Oh god. Oh no. Oh god.", "IT IS A HORSE. RUN.", "I knew it. I KNEW it."],
        }
      },
    ]
  },
  {
    name: "The Farmer",
    intro: "A farmer leans on the fence. He's been watching for a while.",
    conversations: [
      {
        npc: "Fine animal you got there. Though... you're sitting awful strange.",
        goodTraits: ["deflect", "calm", "minimize", "relatable"],
        badTraits:  ["strange", "intense", "claim"],
        reactions: {
          great:     ["Ha. Fair enough. Different strokes.", "Long ride'll do that to you.", "Suppose so. Carry on."],
          okay:      ["Right. Okay then.", "If you say so.", "Alright. Don't mind me."],
          suspicious:["You sat up straighter when I said that.", "That's... an odd thing to say.", "Something about the way you're sitting..."],
          veryBad:   ["Wait. Are you — is the horse talking?", "What in the — ", "No. No no no."],
        }
      },
      {
        npc: "You heading to the market? Most folks come through here on Thursdays.",
        goodTraits: ["temporal", "relatable", "vague", "deflect"],
        badTraits:  ["strange", "intense", "spatial", "claim"],
        reactions: {
          great:     ["Right, right. Makes sense.", "Thursday, yeah. That tracks.", "Good enough reason. Safe travels."],
          okay:      ["Huh. Alright.", "Can't argue with that.", "Fair enough, I suppose."],
          suspicious:["That's a strange answer to a simple question.", "You sure about that?", "Something's off here."],
          veryBad:   ["What does that even mean?", "No human talks like that.", "I'm going to get my wife."],
        }
      },
      {
        npc: "My dog won't stop barking at you. He's never like this.",
        goodTraits: ["calm", "deflect", "minimize", "warm"],
        badTraits:  ["strange", "intense", "evasive", "claim"],
        reactions: {
          great:     ["Ha. Dogs. What can you do.", "Mine's the same way. Ignore him.", "Probably smells something. Animals."],
          okay:      ["Hm. Strange.", "Yeah, he's a funny one.", "Never know with dogs."],
          suspicious:["He's barking harder now.", "You flinched. Why'd you flinch?", "He only does this with... animals."],
          veryBad:   ["He's not barking at you. He's barking at the horse.", "Oh lord.", "Get back. GET BACK."],
        }
      },
      {
        npc: "I've raised horses my whole life. Something about yours isn't right.",
        goodTraits: ["calm", "deflect", "positive", "vulnerable"],
        badTraits:  ["strange", "intense", "evasive", "uncertain"],
        reactions: {
          great:     ["Ha. They all say that about the good ones.", "Fair. She's a peculiar breed.", "You'd be surprised. Long bloodline."],
          okay:      ["Hm. Maybe you're right.", "Could be.", "I've heard stranger."],
          suspicious:["You're not going to tell me, are you.", "Something's not right here.", "I've been farming thirty years..."],
          veryBad:   ["That horse just... looked at me.", "It's looking at me like it understands.", "Lord have mercy."],
        }
      },
    ]
  },
  {
    name: "The Sheriff",
    intro: "A badge catches the light. She's been still for too long to be casual.",
    conversations: [
      {
        npc: "Afternoon. Got a report of something unusual on this road. You see anything?",
        goodTraits: ["deflect", "calm", "positive", "vague"],
        badTraits:  ["strange", "intense", "direct", "claim"],
        reactions: {
          great:     ["Good to know. Keep your eyes open.", "Noted. We'll take it from here.", "Appreciate it. Safe road."],
          okay:      ["Alright. If you think of anything.", "Fair enough.", "Stay alert out there."],
          suspicious:["That's a strange thing to lead with.", "You seem nervous.", "Most folks just say no."],
          veryBad:   ["Stop. Don't move.", "Step away from the horse.", "Hands where I can see them. Or hooves. Whatever."],
        }
      },
      {
        npc: "Can I see some identification?",
        goodTraits: ["deflect", "evasive", "vulnerable", "minimize"],
        badTraits:  ["strange", "intense", "claim", "direct"],
        reactions: {
          great:     ["...Alright. On your way.", "Fine. Just stay out of trouble.", "Move along."],
          okay:      ["That's... unusual. But okay.", "I'll let it go. This time.", "Don't make me ask again."],
          suspicious:["That's not identification.", "I'm going to need you to stop.", "This isn't over."],
          veryBad:   ["You're under arrest.", "DISPATCH THIS IS NOT A PERSON.", "Do NOT let that horse leave."],
        }
      },
      {
        npc: "There's been a possession reported in the county. You know anything about that?",
        goodTraits: ["calm", "deflect", "uncertain", "evasive"],
        badTraits:  ["strange", "intense", "claim", "direct"],
        reactions: {
          great:     ["Right. If you see anything, report it.", "Appreciate the cooperation.", "Stay safe out there."],
          okay:      ["Hm. Alright.", "That's what they all say.", "We'll see."],
          suspicious:["You hesitated before you said that.", "I've heard that exact phrasing before.", "Don't go anywhere."],
          veryBad:   ["You're the possession, aren't you.", "Oh I have HAD it with demons.", "This ends NOW."],
        }
      },
      {
        npc: "Final question. Look me in the eye. Are you human?",
        goodTraits: ["direct", "positive", "calm", "claim"],
        badTraits:  ["strange", "evasive", "uncertain", "intense"],
        reactions: {
          great:     ["...Get out of here.", "I can't believe I'm saying this but — fine. Go.", "Don't make me regret this."],
          okay:      ["I want to believe you.", "Something's wrong but I can't prove it.", "Stay in my jurisdiction. Don't run."],
          suspicious:["You blinked wrong.", "No human blinks like that.", "I'm calling for backup."],
          veryBad:   ["Confirmed. Not human.", "All units. ALL UNITS.", "I knew it. I always know."],
        }
      },
    ]
  },
];
