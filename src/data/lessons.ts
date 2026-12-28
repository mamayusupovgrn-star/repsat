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

/** By the skill's slug: one for every skill, in the order a lesson's page lists the others */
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
  boundaries: {
    ask: "Choose the punctuation that joins or separates the parts of a sentence correctly.",
    steps: [
      "Read the words before the punctuation and the words after it. Could each part stand alone as a sentence?",
      "If both could, use a period, a semicolon, or a comma with a word such as “and” or “but.” A colon or a dash also works if the second explains the first.",
      "If one couldn't, look at how the parts connect. The table shows what goes between them.",
    ],
    table: {
      title: "What can go between",
      rows: [
        ["Two full sentences", "period, semicolon, or comma + and, but, so"],
        ["A full sentence, then a list or an explanation", "colon or dash, even if the explanation is a full sentence"],
        ["Extra detail in the middle", "the same mark on both sides: two commas or two dashes"],
        ["A subject and its verb", "nothing"],
      ],
    },
    example: {
      text: "The morning ferry was canceled because of ______ took the bus around the bay.",
      choices: ["fog, we", "fog; we", "fog we", "fog and, we"],
      answer: "fog; we",
      why: "“The morning ferry was canceled because of fog” and “we took the bus around the bay” are both full sentences. A semicolon can join them.",
    },
    trap: "A comma alone can't join two full sentences, however short they are. Adding “however” doesn't change that: there must still be a period or a semicolon between them.",
  },
  "form-structure-and-sense": {
    ask: "Choose the form that fits the sentence: a verb, a pronoun, or a describing phrase.",
    steps: [
      "Look at what changes in the choices. Is it the verb, the pronoun, or the order of the words?",
      "Find what it has to match. The table shows where to look.",
      "Cross out the words in between, then read the sentence with your choice.",
    ],
    table: {
      title: "What it has to match",
      rows: [
        ["Verb", "its subject: one, or more than one"],
        ["Time of the verb", "the other verbs and the time words"],
        ["Pronoun", "the noun it stands for"],
        ["Describing phrase at the start", "the person or thing named right after the comma"],
        ["Its or it's", "“its” shows belonging, “it's” means “it is”"],
      ],
    },
    example: {
      text: "The box of old letters under the stairs ______ to my grandmother.",
      choices: ["belongs", "belong", "have belonged", "are belonging"],
      answer: "belongs",
      why: "Cross out “of old letters under the stairs.” What is left is “The box belongs.” It is one box, so the verb is singular.",
    },
    trap: "The noun closest to the verb is often not its subject. Here “letters” and “stairs” pull you toward “belong.”",
  },
  "central-ideas-and-details": {
    ask: "Choose the main idea of a text, or a detail that the text states.",
    steps: [
      "Read the whole text. Then say its point in one short sentence of your own.",
      "For a main idea, choose the answer that covers the whole text. For a detail, find the sentence that answers the question.",
      "Check every word of your choice against the text.",
    ],
    table: {
      title: "Why a choice is wrong",
      rows: [
        ["Too narrow", "it is true, but only a small part of the text"],
        ["Too broad", "it says more than the text does"],
        ["Not said", "it sounds likely, but the text never says it"],
        ["Mixed up", "it uses the text's words in a wrong way"],
      ],
    },
    example: {
      text: "Rosa's town library lends more than books. Neighbors borrow drills, tents, and cake pans, and many say they have stopped buying things they would use only once. What is the main idea?",
      choices: [
        "The library has more cake pans than books.",
        "Every library should stop lending books.",
        "The library lends everyday things, and many people buy less because of it.",
        "Some neighbors borrow tents.",
      ],
      answer: "The library lends everyday things, and many people buy less because of it.",
      why: "It covers the whole text: what the library lends, and what changed because of that.",
    },
    trap: "A choice can be true and still be wrong. “Some neighbors borrow tents” is in the text, but it is only a detail.",
  },
  "command-of-evidence": {
    ask: "Choose the finding, quotation, or data that best supports or weakens a claim.",
    steps: [
      "Put the claim in your own words. What exactly has to be shown?",
      "If there is a table or graph, read its title and labels. Then check that a choice reports it correctly.",
      "Choose the evidence about that exact claim, not just about its topic.",
    ],
    table: {
      title: "What the question wants",
      rows: [
        ["Support", "what you would expect to see if the claim is true"],
        ["Weaken", "what you would not expect if the claim is true"],
        ["Complete with data", "correct numbers that also make the point"],
        ["Quotation", "words that show the claim themselves"],
      ],
    },
    example: {
      text: "A gardener claims that music helps tomato plants grow taller. Which finding would best support the claim?",
      choices: [
        "The gardener enjoyed the music.",
        "Tomato plants that had music grew taller than tomato plants without it.",
        "Tomato plants need several hours of sun a day.",
        "Some of the plants that had music grew tall.",
      ],
      answer: "Tomato plants that had music grew taller than tomato plants without it.",
      why: "It compares plants with music and plants without it. The last choice says nothing about plants without music.",
    },
    trap: "A choice can be true, or match the table perfectly, and still say nothing about the claim.",
  },
  inferences: {
    ask: "Finish the text with the conclusion that its facts lead to.",
    steps: [
      "List what the text tells you, one fact at a time.",
      "Ask what these facts show together. Say it yourself before you read the choices.",
      "Choose the answer that needs no new facts.",
    ],
    table: {
      title: "Words to check in a choice",
      rows: [
        ["All, never, only", "the text must rule out every other case"],
        ["More, better, less", "the text must compare the two"],
        ["Because, causes", "the facts in the text must point to that reason"],
        ["May, some, likely", "easier to show, but the text still needs a reason for it"],
      ],
    },
    example: {
      text: "Swifts nest in gaps under old roof tiles. When the houses on Mill Lane got new roofs without gaps, the swifts left, though the insects they eat were as common as before. This suggests that the swifts left because ______",
      choices: ["they had too little food.", "the new roofs were too bright.", "they had nowhere to nest.", "swifts never live near people."],
      answer: "they had nowhere to nest.",
      why: "The food stayed the same, so that is not the reason. What changed is the gaps, and that is where swifts nest.",
    },
    trap: "A choice can be a good guess about the world and still have nothing in the text behind it.",
  },
  "cross-text-connections": {
    ask: "Two short texts discuss one topic. Say how their authors agree or disagree, or how one would answer the other.",
    steps: [
      "Read Text 1 and say its author's point in a few words.",
      "Do the same for Text 2. Does it agree, disagree, or add something?",
      "Choose the answer that fits what each author really says.",
    ],
    table: {
      title: "How Text 2 often answers Text 1",
      rows: [
        ["Agrees and adds", "gives one more reason or example"],
        ["Agrees in part", "accepts the fact, but doubts the explanation"],
        ["Disagrees", "gives evidence against the main point"],
        ["Doubts the method", "says the study can't show that"],
      ],
    },
    example: {
      text: "Text 1: Ana says that the town's new bike lanes made more people cycle. Text 2: Omar agrees that more people cycle now, but he notes that gas prices doubled in the same month. What would Omar most likely say about Ana's point?",
      choices: [
        "Fewer people cycle now than before.",
        "Gas prices have no effect on cycling.",
        "The town should remove the bike lanes.",
        "The bike lanes may not be the only reason.",
      ],
      answer: "The bike lanes may not be the only reason.",
      why: "Omar accepts that more people cycle, but he points to another possible cause. He doubts the explanation, not the fact.",
    },
    trap: "Two authors rarely disagree about everything. Find what they share before you choose “rejects” or “disagrees.”",
  },
  "text-structure-and-purpose": {
    ask: "Say why the author wrote a text, how it is built, or what one sentence does in it.",
    steps: [
      "Ask what each sentence does, not only what it says. Does it give a problem, an example, a result?",
      "If the question is about one sentence, read the sentence before it and the one after it.",
      "Choose the answer in which every part matches the text, in the right order.",
    ],
    table: {
      title: "What a sentence can do",
      rows: [
        ["But, however, yet", "turns against what came before"],
        ["For example, in one study", "shows the point with a case"],
        ["So, therefore, this shows", "draws a conclusion"],
        ["A question or puzzle first", "sets up the answer that follows"],
      ],
    },
    example: {
      text: "Many people think of deserts as places that are always hot. In winter, however, the Gobi Desert can be colder than a freezer. What does the second sentence do?",
      choices: [
        "It gives an example that goes against a common belief.",
        "It explains why deserts are hot.",
        "It says the first sentence again in other words.",
        "It asks a question that the text will answer.",
      ],
      answer: "It gives an example that goes against a common belief.",
      why: "“However” turns against the belief in the first sentence, and the Gobi Desert is the example.",
    },
    trap: "Check both halves of a choice. “It describes a theory and then proves it” is wrong if the text never proves the theory.",
  },
  "rhetorical-synthesis": {
    ask: "You get a student's notes and a goal. Choose the sentence that reaches that goal.",
    steps: [
      "Read the goal first. It is in the question, after “The student wants to.”",
      "Find the facts in the notes that this goal needs.",
      "Choose the sentence that does the whole goal, not just a part of it.",
    ],
    table: {
      title: "What the goal needs",
      rows: [
        ["A similarity", "one thing that is true of both"],
        ["A difference", "how the two are not the same"],
        ["Introduce it to new readers", "who or what it is, in a few words"],
        ["Present a study and its finding", "what was studied, and the result"],
      ],
    },
    example: {
      text: "Notes: Kim paints birds. Lee paints boats. Both artists paint on old doors. The student wants to emphasize a similarity between the two artists.",
      choices: [
        "Kim paints birds, but Lee paints boats.",
        "Lee paints boats on old doors.",
        "Kim is an artist who paints birds.",
        "Kim and Lee both paint on old doors.",
      ],
      answer: "Kim and Lee both paint on old doors.",
      why: "The goal is a similarity, so the sentence has to say something that is true of both artists.",
    },
    trap: "All four choices usually match the notes. A true sentence is wrong if it doesn't do what the student wants.",
  },

  "linear-equations-in-one-variable": {
    ask: "Solve an equation with one unknown, or write one from a story.",
    steps: [
      "Clear the parentheses and the fractions.",
      "Move the terms with $x$ to one side and the numbers to the other.",
      "Divide. Then put your answer back into the first equation to check it.",
    ],
    table: {
      title: "How many solutions",
      rows: [
        ["$5x = 3x + 4$", "one: the $x$ terms are different"],
        ["$x + 1 = x + 4$", "none: same $x$ terms, different numbers"],
        ["$x + 4 = x + 4$", "infinitely many: both sides are the same"],
      ],
    },
    example: {
      text: "If $4(x - 3) = 2x + 10$, what is the value of $x - 1$?",
      answer: "$10$",
      why: "$4x - 12 = 2x + 10$ gives $2x = 22$, so $x = 11$ and $x - 1 = 10$.",
    },
    trap: "Stopping too early. Here $x$ is $11$, but the question asks for $x - 1$. Read the last line again before you answer.",
  },
  "linear-equations-in-two-variables": {
    ask: "Work with the equation of a line: its slope, its intercepts, or the story behind it.",
    steps: [
      "Write the equation as $y = mx + b$. The slope is $m$, and the line crosses the $y$-axis at $b$.",
      "If you have two points instead, find the slope first: the change in $y$ divided by the change in $x$.",
      "Put a point into the equation to find the number that is missing.",
    ],
    table: {
      title: "Quick facts",
      rows: [
        ["$x$-intercept", "put in $y = 0$"],
        ["$y$-intercept", "put in $x = 0$"],
        ["Parallel lines", "the slopes are equal"],
        ["Perpendicular lines", "the slopes multiply to $-1$"],
      ],
    },
    example: {
      text: "A line passes through the points $(2, 3)$ and $(6, 11)$. What is the $y$-coordinate of its $y$-intercept?",
      answer: "$-1$",
      why: "The slope is $\\frac{11 - 3}{6 - 2} = 2$. With the first point, $3 = 2(2) + b$, so $b = -1$.",
    },
    trap: "The number next to $x$ is the slope only when $y$ is alone. In $3x + 4y = 8$, the slope is $-\\frac{3}{4}$, not $3$.",
  },
  "linear-functions": {
    ask: "Read, write, or use a function that changes by the same amount each time.",
    steps: [
      "Read $f(3) = 7$ as a point: when $x$ is $3$, $y$ is $7$.",
      "Find the rate: the change in $f(x)$ divided by the change in $x$.",
      "Write $f(x) = mx + b$, where $m$ is the rate and $b$ is the value when $x$ is $0$.",
    ],
    table: {
      title: "What each part tells you",
      rows: [
        ["$m$", "the change for each one more $x$"],
        ["$b$", "the value at the start"],
        ["$f(5)$", "put in $5$ for $x$"],
        ["$f(x) = 5$", "find the $x$ that gives $5$"],
      ],
    },
    example: {
      text: "A candle is $30$ centimeters tall. It burns down at a constant rate, and after $4$ hours it is $22$ centimeters tall. How many centimeters tall is it after $9$ hours?",
      answer: "$12$",
      why: "The rate is $\\frac{22 - 30}{4} = -2$, so $f(x) = -2x + 30$ and $f(9) = 12$.",
    },
    trap: "Mixing up $f(5)$ and $f(x) = 5$. In the first, $5$ goes in. In the second, $5$ comes out.",
  },
  "systems-of-two-linear-equations-in-two-variables": {
    ask: "Find the $x$ and the $y$ that make two equations true at the same time.",
    steps: [
      "In a story, give each unknown a letter and write one equation for each total.",
      "Add or subtract the equations so that one letter disappears. If a letter is already alone, put it into the other equation instead.",
      "Solve for the letter that is left. Use it to find the other one if you need it.",
    ],
    table: {
      title: "What the two lines do",
      rows: [
        ["Different slopes", "they cross once: one solution"],
        ["Same slope, different intercepts", "they never meet: no solution"],
        ["The same line", "infinitely many solutions"],
      ],
    },
    example: {
      text: "Two notebooks and one pen cost $9. Two notebooks and four pens cost $15. How much does one pen cost?",
      answer: "$2",
      why: "Subtract the first equation from the second. The notebooks disappear and $3p = 6$, so $p = 2$.",
    },
    trap: "Giving the wrong letter. The price of a notebook is $3.50, and a number like that is often among the choices.",
  },
  "linear-inequalities-in-one-or-two-variables": {
    ask: "Find the values that make an inequality true, or write an inequality from a story.",
    steps: [
      "Turn the words into a sign. The table shows which one.",
      "Solve it like an equation. If you multiply or divide by a negative number, turn the sign around.",
      "Try a number from your answer in the first inequality.",
    ],
    table: {
      title: "Words and signs",
      rows: [
        ["At least, no less than", "$\\ge$"],
        ["At most, no more than", "$\\le$"],
        ["More than, over", "$>$"],
        ["Less than, under", "$<$"],
      ],
    },
    example: {
      text: "A small boat can carry at most $800$ kilograms. Mia weighs $60$ kilograms, and each of her boxes weighs $35$ kilograms. What is the greatest number of boxes she can take with her in one trip?",
      answer: "$21$",
      why: "$60 + 35b \\le 800$ gives $b \\le 21.14$, so $21$ boxes are fine and $22$ are too many.",
    },
    trap: "Rounding the usual way. For the greatest number that fits, round down. For the least number that is enough, round up.",
  },
  "equivalent-expressions": {
    ask: "Write an expression in another form that always has the same value.",
    steps: [
      "Look at the form of the choices. Do you need to multiply out, factor, or combine?",
      "Go one step at a time. A minus sign in front of parentheses changes every term inside.",
      "Check with a number, such as $x = 2$. The right choice gives the same value as the first expression. If two choices do, try another number.",
    ],
    table: {
      title: "Patterns to know",
      rows: [
        ["$(a + b)^2$", "$a^2 + 2ab + b^2$"],
        ["$a^2 - b^2$", "$(a + b)(a - b)$"],
        ["$x^a \\cdot x^b$", "$x^{a + b}$"],
        ["$x^{-a}$", "$\\frac{1}{x^a}$"],
        ["$x^{\\frac{1}{2}}$", "$\\sqrt{x}$"],
      ],
    },
    example: {
      text: "Which expression is equivalent to $(3x - 1)^2 - 4x^2$?",
      choices: ["$5x^2 + 1$", "$5x^2 - 1$", "$5x^2 - 6x + 1$", "$5x^2 - 6x - 1$"],
      answer: "$5x^2 - 6x + 1$",
      why: "$(3x - 1)^2 = 9x^2 - 6x + 1$. Taking away $4x^2$ leaves $5x^2 - 6x + 1$.",
    },
    trap: "$(a + b)^2$ is not $a^2 + b^2$. The middle term, $2ab$, is the one that gets forgotten.",
  },
  "nonlinear-equations-in-one-variable-and-systems-of-equations-in-two-variables": {
    ask: "Solve an equation with a square, a root, or a power, or find where two graphs meet.",
    steps: [
      "If there are two equations, put one into the other, so that only $x$ is left.",
      "For a quadratic, get $0$ on one side. Then factor it or use the quadratic formula.",
      "Put each answer back into the first equation to check it.",
    ],
    table: {
      title: "For $ax^2 + bx + c = 0$",
      rows: [
        ["Quadratic formula", "$x = \\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$"],
        ["$b^2 - 4ac > 0$", "two real solutions"],
        ["$b^2 - 4ac = 0$", "one real solution"],
        ["$b^2 - 4ac < 0$", "no real solutions"],
      ],
    },
    example: {
      text: "For what values of $x$ do the graphs of $y = x^2 - 3x$ and $y = 2x - 6$ meet?",
      answer: "$2$ and $3$",
      why: "$x^2 - 3x = 2x - 6$ gives $x^2 - 5x + 6 = 0$. This is $(x - 2)(x - 3) = 0$.",
    },
    trap: "Dividing both sides by $x$ loses the solution $x = 0$. Squaring both sides can add a solution that doesn't work, so check each one.",
  },
  "nonlinear-functions": {
    ask: "Read or write a function whose graph is not a line, such as a parabola or an exponential curve.",
    steps: [
      "Decide the type. Multiplying by the same number again and again is exponential. A U-shaped curve is usually quadratic.",
      "Choose the form that shows what you need. The table has the main ones.",
      "Check it with a point that you know.",
    ],
    table: {
      title: "What each form shows",
      rows: [
        ["$a(x - r)(x - s)$", "zeros at $r$ and $s$"],
        ["$a(x - h)^2 + k$", "turning point at $(h, k)$"],
        ["$a(1 + r)^t$", "starts at $a$ and changes by the rate $r$ each time"],
        ["$f(x) + 3$", "the graph of $f$, $3$ units up"],
        ["$f(x - 3)$", "the graph of $f$, $3$ units right"],
      ],
    },
    example: {
      text: "A pond has $200$ fish, and the number of fish doubles every $3$ years. Which expression gives the number of fish after $t$ years?",
      choices: ["$200 + 2t$", "$200(2)^{3t}$", "$200(2)^{\\frac{t}{3}}$", "$200(3)^{\\frac{t}{2}}$"],
      answer: "$200(2)^{\\frac{t}{3}}$",
      why: "After $3$ years there must be one doubling, so the exponent has to be $1$ when $t = 3$.",
    },
    trap: "The number inside the parentheses looks backward. The graph of $(x - 4)^2$ is moved to the right, not to the left.",
  },
  "ratios-rates-proportional-relationships-and-units": {
    ask: "Use a rate or a ratio, or change one unit into another.",
    steps: [
      "Write the rate as a fraction with its units, such as $\\frac{60 \\text{ miles}}{1 \\text{ hour}}$.",
      "Multiply so that the units you don't want cancel.",
      "Ask whether your answer should be larger or smaller than the number you began with.",
    ],
    table: {
      title: "When two parts are $2$ to $3$",
      rows: [
        ["First part of the whole", "$\\frac{2}{5}$"],
        ["Second part of the whole", "$\\frac{3}{5}$"],
        ["First part compared with the second", "$\\frac{2}{3}$"],
      ],
    },
    example: {
      text: "A machine fills $45$ jars with jam in $2.5$ minutes. At this rate, how many jars does it fill in $1$ hour?",
      answer: "$1{,}080$",
      why: "$45 \\div 2.5 = 18$ jars in one minute, and $18 \\cdot 60 = 1{,}080$ jars in one hour.",
    },
    trap: "For area, the change in units is squared. One yard is $3$ feet, but one square yard is $9$ square feet.",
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
  "one-variable-data-distributions-and-measures-of-center-and-spread": {
    ask: "Find or compare the mean, the median, or how spread out a set of numbers is.",
    steps: [
      "Count how many numbers there are, and put them in order if you need the median.",
      "For a mean, work with the total. The mean times how many numbers there are gives the sum.",
      "If the data changes, ask which measures use the number that changed.",
    ],
    table: {
      title: "What each one is",
      rows: [
        ["Mean", "the sum divided by how many"],
        ["Median", "the middle number, or the mean of the middle two"],
        ["Range", "the greatest minus the least"],
        ["Standard deviation", "how far the numbers usually are from the mean"],
      ],
    },
    example: {
      text: "The mean of $5$ test scores is $82$. A sixth score of $94$ is added. What is the mean of all $6$ scores?",
      answer: "$84$",
      why: "The first five add up to $5 \\cdot 82 = 410$. With the new score the sum is $504$, and $504 \\div 6 = 84$.",
    },
    trap: "In a frequency table, each value is written once but can count many times. If $7$ has a frequency of $4$, there are four $7$s in the data.",
  },
  "two-variable-data-models-and-scatterplots": {
    ask: "Read a scatterplot or a line of best fit, and say what its numbers mean.",
    steps: [
      "Read the labels and the units on both axes.",
      "For a prediction, use the line of best fit, not the nearest dot.",
      "For the meaning of a slope, say it as “for each one more $x$, the model says $y$ changes by this much.”",
    ],
    table: {
      title: "What you see",
      rows: [
        ["Dots rise to the right", "positive association"],
        ["Dots fall to the right", "negative association"],
        ["Dots are close to a line", "a linear model fits well"],
        ["A dot is above the line", "the actual value is more than predicted"],
      ],
    },
    example: {
      text: "The line of best fit $y = 1.5x + 20$ models the number of flowers, $y$, on a plant that gets $x$ hours of sun a week. A plant that got $40$ hours had $84$ flowers. How many more flowers is this than the line predicts?",
      answer: "$4$",
      why: "The line predicts $1.5(40) + 20 = 80$ flowers, and $84 - 80 = 4$.",
    },
    trap: "A strong pattern doesn't prove that one thing causes the other. Choose “is associated with,” not “causes,” unless there was an experiment.",
  },
  "probability-and-conditional-probability": {
    ask: "Find how likely something is, often from a table.",
    steps: [
      "Find the group that you choose from. Its total goes on the bottom.",
      "Inside that group, count the ones you want. That number goes on top.",
      "If you see “given that,” use only that row or that column of the table.",
    ],
    table: {
      title: "What the words mean",
      rows: [
        ["Chosen from all", "the grand total is on the bottom"],
        ["Given that it rained", "only the rainy days are on the bottom"],
        ["$A$ or $B$", "add them, then take away what you counted twice"],
        ["Not $A$", "$1$ minus the probability of $A$"],
      ],
    },
    example: {
      text: "A café sold $30$ hot drinks, $12$ of them tea, and $50$ cold drinks, $20$ of them tea. One of the drinks is chosen at random. Given that it was tea, what is the probability that it was hot?",
      answer: "$\\frac{3}{8}$",
      why: "There were $12 + 20 = 32$ teas, and $12$ of them were hot. $\\frac{12}{32} = \\frac{3}{8}$.",
    },
    trap: "Turning it around. “Tea, given that it was hot” is a different question, and its answer is $\\frac{12}{30}$.",
  },
  "inference-from-sample-statistics-and-margin-of-error": {
    ask: "Use a random sample to estimate something about a whole group.",
    steps: [
      "Find the group that the sample was chosen from. The result is about that group only.",
      "Subtract the margin of error from the sample's percent or mean, and add it. The true value is likely between the two.",
      "If the question asks for a number of people, multiply those two percents by the size of the whole group.",
    ],
    table: {
      title: "What changes the margin of error",
      rows: [
        ["A larger random sample", "smaller margin"],
        ["A smaller random sample", "larger margin"],
        ["Data that varies more", "larger margin"],
      ],
    },
    example: {
      text: "In a random sample of a school's $1{,}200$ students, $40\\%$ walk to school, with a margin of error of $5$ percentage points. Based on this, what is the greatest number of the students who are likely to walk to school?",
      answer: "$540$",
      why: "The likely range is $35\\%$ to $45\\%$, and $0.45 \\cdot 1{,}200 = 540$.",
    },
    trap: "The margin of error is about the whole group's percent or mean, not about single people. It doesn't tell you what each student does.",
  },
  "evaluating-statistical-claims-observational-studies-and-experiments": {
    ask: "Decide what a study can show and what it can't.",
    steps: [
      "Ask how the people were chosen. If it was at random, the result fits the whole group they came from.",
      "Ask who decided what each person did. If the researchers did, at random, it can show a cause.",
      "Choose the conclusion that goes no further than that.",
    ],
    table: {
      title: "What a study can show",
      rows: [
        ["People chosen at random", "a result for the whole group"],
        ["Treatments given at random", "that one thing causes another"],
        ["Both", "a cause, for the whole group"],
        ["Neither", "only a link, among these people"],
      ],
    },
    example: {
      text: "In a survey of $300$ adults chosen at random from one city, those with dogs walked more, on average, than those without dogs. Which conclusion is best supported?",
      choices: [
        "Getting a dog makes an adult walk more.",
        "In this city, adults with dogs tend to walk more than adults without dogs.",
        "In every city, adults with dogs walk more.",
        "Walking more makes an adult want a dog.",
      ],
      answer: "In this city, adults with dogs tend to walk more than adults without dogs.",
      why: "The adults were chosen at random from one city, so the result fits that city. Nobody was given a dog at random, so it shows no cause.",
    },
    trap: "A large sample is not the same as a random one. A thousand volunteers can still give a wrong picture of the whole group.",
  },
  "area-and-volume": {
    ask: "Find an area or a volume, or work back from one to a length.",
    steps: [
      "Choose the formula. The reference sheet has most of them.",
      "Write down what you know. If the formula uses the radius and you have the diameter, halve it.",
      "Solve for what is missing. For an unusual shape, add or subtract simple ones.",
    ],
    table: {
      title: "When every length is $k$ times as long",
      rows: [
        ["Perimeter", "$k$ times as long"],
        ["Area", "$k^2$ times as large"],
        ["Volume", "$k^3$ times as large"],
      ],
    },
    example: {
      text: "A right circular cylinder has a diameter of $10$ and a height of $6$. What is its volume?",
      answer: "$150\\pi$",
      why: "The radius is $5$, so the volume is $\\pi(5)^2(6) = 150\\pi$.",
    },
    trap: "Twice the sides is not twice the area. If every side of a square doubles, its area is $4$ times as large.",
  },
  "lines-angles-and-triangles": {
    ask: "Find an angle or a side with the rules for lines and triangles.",
    steps: [
      "Copy the figure and write in every angle you can find.",
      "Look for parallel lines, equal sides, and triangles with the same angles.",
      "Use one of the rules to write an equation, then solve it.",
    ],
    table: {
      title: "Rules to know",
      rows: [
        ["Angles on a straight line", "add up to $180^\\circ$"],
        ["Angles of a triangle", "add up to $180^\\circ$"],
        ["Two equal sides", "the angles across from them are equal"],
        ["A line across parallel lines", "makes the same two angle sizes at both lines"],
        ["Similar triangles", "matching sides are in the same ratio"],
      ],
    },
    example: {
      text: "In triangle $ABC$, $AB = AC$ and the measure of angle $A$ is $52^\\circ$. What is the measure, in degrees, of angle $B$?",
      answer: "$64$",
      why: "Angles $B$ and $C$ are equal, and together they are $180 - 52 = 128$. Half of that is $64$.",
    },
    trap: "Trusting how a figure looks. If it says “not drawn to scale,” use only what is marked or said.",
  },
  "right-triangles-and-trigonometry": {
    ask: "Find a side or an angle of a right triangle.",
    steps: [
      "Find the right angle. The side across from it is the hypotenuse, the longest side.",
      "If you know two sides, use $a^2 + b^2 = c^2$. If you know a side and another angle, use sine, cosine, or tangent.",
      "Check that the hypotenuse is still the longest side.",
    ],
    table: {
      title: "For one of the smaller angles",
      rows: [
        ["Sine", "$\\frac{\\text{opposite}}{\\text{hypotenuse}}$"],
        ["Cosine", "$\\frac{\\text{adjacent}}{\\text{hypotenuse}}$"],
        ["Tangent", "$\\frac{\\text{opposite}}{\\text{adjacent}}$"],
        ["$30^\\circ$, $60^\\circ$, $90^\\circ$", "sides $x$, $x\\sqrt{3}$, $2x$"],
        ["$45^\\circ$, $45^\\circ$, $90^\\circ$", "sides $x$, $x$, $x\\sqrt{2}$"],
      ],
    },
    example: {
      text: "The legs of a right triangle have lengths $9$ and $12$. What is the sine of its smallest angle?",
      answer: "$\\frac{3}{5}$",
      why: "The hypotenuse is $\\sqrt{81 + 144} = 15$. The smallest angle is across from the shortest side, so its sine is $\\frac{9}{15} = \\frac{3}{5}$.",
    },
    trap: "“Opposite” and “adjacent” depend on the angle. Mark the angle in the question first, then name the sides.",
  },
  circles: {
    ask: "Work with a circle: its equation, its arcs and sectors, or its angles.",
    steps: [
      "Find the center and the radius first.",
      "For an arc or a sector, write its central angle as a part of $360^\\circ$.",
      "Multiply that part by the circumference to get an arc, or by the area to get a sector.",
    ],
    table: {
      title: "Facts to know",
      rows: [
        ["Equation", "$(x - h)^2 + (y - k)^2 = r^2$"],
        ["Center", "$(h, k)$"],
        ["Circumference", "$2\\pi r$"],
        ["Area", "$\\pi r^2$"],
        ["Radius and tangent line", "meet at $90^\\circ$"],
        ["$180^\\circ$", "$\\pi$ radians"],
      ],
    },
    example: {
      text: "In the $xy$-plane, a circle has the equation $(x + 2)^2 + (y - 5)^2 = 49$. What are its center and its radius?",
      answer: "center $(-2, 5)$, radius $7$",
      why: "$x + 2$ is $x - (-2)$, so $h = -2$ and $k = 5$. The radius is $\\sqrt{49} = 7$.",
    },
    trap: "The number on the right is $r^2$, not $r$. And each sign in the parentheses is the opposite of the center's sign.",
  },
};
