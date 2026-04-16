export interface Page {
  id: string;
  text: string;
  prompt: string;
  interaction?: {
    type: 'tap' | 'drag' | 'blow' | 'rub' | 'action';
    target?: string;
    effect?: string;
    actionLabel?: string;
  };
}

export interface Day {
  day: number;
  title: string;
  pages: Page[];
}

export const VISUAL_BASELINE = `Style: High-definition professional watercolor, soft-wash edges, warm cinematic lighting. Lumi: 6-year-old girl, kind eyes, wearing a simple sage-green dress. Sparkle Fox: Thick burnt-orange fur, cream underbelly, bushy tail with glowing golden ember particles drifting from the fur.`;

export const storyData: Day[] = [
  {
    day: 1,
    title: "Finding the Sparkle",
    pages: [
      {
        id: "d1p1",
        text: "Lumi woke up feeling small today. Her own sparkle felt dim.",
        prompt: `${VISUAL_BASELINE} Lumi sitting on the edge of a bed in a sun-drenched watercolor bedroom, looking contemplative.`,
        interaction: { type: 'tap', target: 'Lumi', effect: 'sigh' }
      },
      {
        id: "d1p2",
        text: "But then, she saw a trail of gold in the grass. A tail like a campfire!",
        prompt: `${VISUAL_BASELINE} Lumi in a misty forest, looking down at a glowing trail of golden stardust in the green grass.`,
        interaction: { type: 'drag', effect: 'trace' }
      },
      {
        id: "d1p3",
        text: "It was the Sparkle Fox. He helped her remember: \"Your sparkle is already inside you.\"",
        prompt: `${VISUAL_BASELINE} Lumi kneeling in front of the Sparkle Fox in a forest clearing. The Fox’s tail is glowing brightly with golden embers.`,
        interaction: { type: 'tap', target: 'Fox', effect: 'embers' }
      },
      {
        id: "d1p4",
        text: "Breathe in sparkle... breathe out doubt.",
        prompt: `${VISUAL_BASELINE} Lumi hugging the Sparkle Fox. Golden light surrounds them both.`,
        interaction: { type: 'action', actionLabel: 'Inhale/Exhale' }
      }
    ]
  },
  {
    day: 2,
    title: "Sharing the Happy",
    pages: [
      {
        id: "d2p1",
        text: "Fox had a bag of Happy Jellybeans. \"The more you sprinkle, the more you sparkle,\" he yipped.",
        prompt: `${VISUAL_BASELINE} The Sparkle Fox holding a small pouch with glowing colorful beans spilling out.`,
        interaction: { type: 'tap', target: 'bag', effect: 'spill' }
      },
      {
        id: "d2p2",
        text: "They shared a blue jellybean with a grumpy squirrel. Suddenly, everyone was bouncing!",
        prompt: `${VISUAL_BASELINE} Lumi handing a glowing bean to a squirrel. The Sparkle Fox is in the background, mid-hop.`,
        interaction: { type: 'tap', target: 'squirrel', effect: 'backflip' }
      },
      {
        id: "d2p3",
        text: "Share your happy. It’s like glitter.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox throwing golden glitter into the air, laughing.`,
        interaction: { type: 'action', actionLabel: 'Confetti' }
      }
    ]
  },
  {
    day: 3,
    title: "Listening with Your Heart",
    pages: [
      {
        id: "d3p1",
        text: "Fox was listening to everything that wasn't loud.",
        prompt: `${VISUAL_BASELINE} Sparkle Fox sitting perfectly still by a bubbling watercolor brook, ears tilted forward.`,
        interaction: { type: 'rub', effect: 'clear-mist' }
      },
      {
        id: "d3p2",
        text: "A grumpy toad croaked, \"Nobody ever listens to me.\" Lumi knelt down. \"We’re listening now.\"",
        prompt: `${VISUAL_BASELINE} Lumi kneeling by a large, bumpy green toad. The Sparkle Fox is watching with glowing embers from his tail.`,
        interaction: { type: 'tap', target: 'toad', effect: 'croak' }
      },
      {
        id: "d3p3",
        text: "When you really listen, you give the best gift of all.",
        prompt: `${VISUAL_BASELINE} Lumi, Fox, and the Toad sitting together peacefully. A golden light connects them.`
      }
    ]
  },
  {
    day: 4,
    title: "Thanking the Little Things",
    pages: [
      {
        id: "d4p1",
        text: "\"Thank you, little seed-head, for being so fluffy,\" Fox said to a dandelion.",
        prompt: `${VISUAL_BASELINE} The Sparkle Fox bowing his head to a white dandelion. Golden embers mingle with the white seeds.`,
        interaction: { type: 'blow', effect: 'seeds-fly' }
      },
      {
        id: "d4p2",
        text: "They thanked the oak for shade and the pebble for being smooth.",
        prompt: `${VISUAL_BASELINE} Lumi touching a large oak tree; Fox is looking at a smooth river stone.`
      },
      {
        id: "d4p3",
        text: "Gratitude turns ordinary moments into magic.",
        prompt: `${VISUAL_BASELINE} A butterfly landing on Lumi's nose. The world is glowing in peach and lavender.`
      }
    ]
  },
  {
    day: 5,
    title: "Gentle No’s",
    pages: [
      {
        id: "d5p1",
        text: "\"Come climb the tallest tree!\" chattered the squirrel. But Fox felt small today.",
        prompt: `${VISUAL_BASELINE} An excited squirrel pointing at a massive tree. The Sparkle Fox looks hesitant with his ears down.`
      },
      {
        id: "d5p2",
        text: "\"No thank you,\" said Fox gently. \"It's okay to say no,\" Lumi smiled.",
        prompt: `${VISUAL_BASELINE} Lumi patting the Sparkle Fox. The Fox looks relieved, his tail sparkle is steady.`
      },
      {
        id: "d5p3",
        text: "A gentle \"no\" protects your heart.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox sitting under a cozy fern, safe and happy.`
      }
    ]
  },
  {
    day: 6,
    title: "Being Brave",
    pages: [
      {
        id: "d6p1",
        text: "Thunder rolled like giant drums. Fox was scared, but then they saw a bird had fallen!",
        prompt: `${VISUAL_BASELINE} A stormy watercolor forest with lightning flashes. A tiny bird on the ground.`
      },
      {
        id: "d6p2",
        text: "Fox nosed the bird onto a leaf while Lumi climbed to the nest. They were brave together.",
        prompt: `${VISUAL_BASELINE} Fox sheltering a baby bird with his body; Lumi reaching toward a branch.`
      },
      {
        id: "d6p3",
        text: "Being brave means doing the kind thing even when you feel small.",
        prompt: `${VISUAL_BASELINE} Fox’s fur glowing brighter than ever in the dark rain.`
      }
    ]
  },
  {
    day: 7,
    title: "Belonging",
    pages: [
      {
        id: "d7p1",
        text: "Everyone was there: Toad, Squirrel, and the Star. \"We belong together,\" said Lumi.",
        prompt: `${VISUAL_BASELINE} A wide circle of watercolor animals and Lumi holding hands/paws in a clearing.`
      },
      {
        id: "d7p2",
        text: "When we hold each other close, the whole world feels brighter.",
        prompt: `${VISUAL_BASELINE} A top-down view of the circle, sparkles rising up like a warm blanket of light.`
      }
    ]
  },
  {
    day: 8,
    title: "Mistakes",
    pages: [
      {
        id: "d8p1",
        text: "Mistakes are just practice shapes.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox stacking wobbly acorns. One is falling.`
      }
    ]
  },
  {
    day: 9,
    title: "Quiet Voice",
    pages: [
      {
        id: "d9p1",
        text: "Trust the quiet voice inside.",
        prompt: `${VISUAL_BASELINE} Fox with eyes closed in a foggy glade, following glowing mushrooms.`
      }
    ]
  },
  {
    day: 10,
    title: "Clouds",
    pages: [
      {
        id: "d10p1",
        text: "Love makes space for the sun.",
        prompt: `${VISUAL_BASELINE} Lumi hugging a large, grey, fluffy cloud character.`
      }
    ]
  },
  {
    day: 11,
    title: "Seeds",
    pages: [
      {
        id: "d11p1",
        text: "Small acts of love grow big.",
        prompt: `${VISUAL_BASELINE} Fox digging in the mud; Lumi dropping glowing seeds into the soil.`
      }
    ]
  },
  {
    day: 12,
    title: "Rhythms",
    pages: [
      {
        id: "d12p1",
        text: "Your rhythm is perfect for you.",
        prompt: `${VISUAL_BASELINE} Lumi spinning fast; Fox swaying slow with beetles.`
      }
    ]
  },
  {
    day: 13,
    title: "Hard Days",
    pages: [
      {
        id: "d13p1",
        text: "Sometimes the kindest thing is just being there.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox sitting silently in the rain under a large leaf.`
      }
    ]
  },
  {
    day: 14,
    title: "The Circle",
    pages: [
      {
        id: "d14p1",
        text: "Every kind heart makes the world warmer.",
        prompt: `${VISUAL_BASELINE} A larger group of animals with new friends joining the glowing circle.`
      }
    ]
  },
  {
    day: 15,
    title: "Paths",
    pages: [
      {
        id: "d15p1",
        text: "The mist hides the path today. We can try different ways.",
        prompt: `${VISUAL_BASELINE} A split-screen watercolor image. Left side: Fox running fast. Right side: Fox walking slow.`
      }
    ]
  },
  {
    day: 16,
    title: "Loud Days",
    pages: [
      {
        id: "d16p1",
        text: "Everything feels loud today. But we can have quiet hearts.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox in a meadow with loud, buzzing bees; Fox is taking a deep belly breath.`,
        interaction: { type: 'tap', target: 'bees', effect: 'chimes' }
      }
    ]
  },
  {
    day: 17,
    title: "New Paths",
    pages: [
      {
        id: "d17p1",
        text: "Big feelings happen when paths change. We go together.",
        prompt: `${VISUAL_BASELINE} Lumi and Fox standing at a crossroads of two glowing forest paths.`
      }
    ]
  },
  {
    day: 18,
    title: "New Friends",
    pages: [
      {
        id: "d18p1",
        text: "New friends can feel big. Let's be kind and safe.",
        prompt: `${VISUAL_BASELINE} Fox and Lumi meeting a shy Hedgehog. The Hedgehog is partially curled up.`,
        interaction: { type: 'tap', target: 'hedgehog', effect: 'uncurl' }
      }
    ]
  },
  {
    day: 19,
    title: "Safe Circles",
    pages: [
      {
        id: "d19p1",
        text: "Safe circles grow with kind and steady hearts. Sleep well, little ones. Your sparkle is safe tonight.",
        prompt: `${VISUAL_BASELINE} Lumi, Fox, and all the animals sitting in a perfect glowing circle in the sunset.`
      }
    ]
  }
];
