/** How to solve one skill's questions, in about a minute of reading. Text may hold math between $ signs. */
export interface Lesson {
  /** What these questions ask */
  ask: string;
  steps: string[];
  table: { title: string; rows: [name: string, meaning: string][] };
  /** Written for the lesson: never one of the skill's questions */
  example: { text: string; choices?: string[]; answer: string; why: string };
  trap: string;
}

/** By the skill's slug. A skill without a lesson yet shows no way to one. */
export const LESSONS: Record<string, Lesson> = {
  transitions: {
    ask: "A word is missing between two ideas. Choose the word that shows how they connect.",
    steps: [
      "Cover the choices.",
      "Read the sentence before the blank and the one after it. How does the second follow from the first?",
      "Choose the word that says exactly that.",
    ],
    table: {
      title: "How two ideas connect",
      rows: [
        ["Adds more", "also, in addition"],
        ["Contrast", "however, still"],
        ["Result", "therefore, as a result"],
        ["Example", "for example, for instance"],
        ["Next in time", "then, afterward"],
      ],
    },
    example: {
      text: "Maya's bakery sells out of bread by nine most mornings. ______ she has started baking a second batch.",
      choices: ["Similarly,", "As a result,", "For example,", "However,"],
      answer: "As a result,",
      why: "Selling out is the reason for the second batch, so the second sentence is a result.",
    },
    trap: "“However” often sounds right. It needs a real contrast, not just a new fact.",
  },
  "words-in-context": {
    ask: "Choose the word that fits what the text says, or say what a word means in it.",
    steps: [
      "Cover the choices.",
      "Find the clue: the part of the text that tells you what the word has to mean.",
      "Put a simple word of your own in its place. Then choose the answer closest to it.",
    ],
    table: {
      title: "What the clue tells you",
      rows: [
        ["After a colon", "often the same idea, explained"],
        ["But, although, unlike", "the opposite idea"],
        ["Because, so", "the reason or the result"],
        ["And, also", "often a similar idea"],
      ],
    },
    example: {
      text: "Unlike her talkative brother, Lina is ______: she can sit through a whole dinner without saying a word.",
      choices: ["reserved", "cheerful", "impatient", "generous"],
      answer: "reserved",
      why: "“Unlike her talkative brother” and “without saying a word” both point to quiet. “Reserved” is the closest.",
    },
    trap: "A word can fit the topic and still miss the clue. And a hard word isn't right just because it is hard.",
  },
  percentages: {
    ask: "Find a percent of an amount, or work back to the amount before a change.",
    steps: [
      "Find the amount the percent is taken from. That amount is the 100%.",
      "Turn the percent into a number to multiply by.",
      "Write start × number = end. Then solve for the part you don't know.",
    ],
    table: {
      title: "What to multiply by",
      rows: [
        ["20% of it", "0.20"],
        ["20% more", "1.20"],
        ["20% less", "0.80"],
        ["20% more, then 10% less", "1.20 × 0.90"],
      ],
    },
    example: {
      text: "After a 25% discount, a jacket costs $60. What was the price before the discount?",
      answer: "$80",
      why: "A 25% discount leaves 75% of the price, so $0.75x = 60$ and $x = 80$.",
    },
    trap: "Adding 25% back to $60 gives $75, which is wrong. The 25% was taken from the old price, not from $60.",
  },
};
