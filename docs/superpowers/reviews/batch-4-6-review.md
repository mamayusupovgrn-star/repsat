# Batches 4-6 review: Math

420 new questions in 14 skills (M-0091 to M-0510), 30 per skill: 10 easy, 10 medium and 10 hard.

- Advanced Math: Equivalent expressions (M-0091 to M-0120), Nonlinear equations and systems (M-0121 to M-0150), Nonlinear functions (M-0151 to M-0180)
- Problem-Solving and Data Analysis: Ratios, rates and units (M-0181 to M-0210), Percentages (M-0211 to M-0240), One-variable data (M-0241 to M-0270), Two-variable data and scatterplots (M-0271 to M-0300), Probability (M-0301 to M-0330), Inference and margin of error (M-0331 to M-0360), Evaluating statistical claims (M-0361 to M-0390)
- Geometry and Trigonometry: Area and volume (M-0391 to M-0420), Lines, angles and triangles (M-0421 to M-0450), Right triangles and trigonometry (M-0451 to M-0480), Circles (M-0481 to M-0510)

About three in four are multiple choice and the rest are grid-ins. 84 have a drawn figure (graphs, scatterplots, dot plots, box plots, histograms, geometry) and some have a data table.

Checks already done:

- Every answer was recomputed in code, one script per file.
- Every question was solved by a solver that never saw the key: 420 of 420 agree with the key, with no second defensible answer. 19 questions were revised after a disagreement or a review note and solved blind again.
- 6 questions repeated another question in the same skill with new numbers (M-0132, M-0133, M-0409, M-0434, M-0498, M-0506). All 6 were replaced with different questions, and the replacements were solved blind.
- The app's format checks pass: grid-in answers in lowest terms with the accepted decimal forms, money written in words, and figures in the house style.
- Nothing long is shared with the PDFs in `1_SAT_Testing/`. The only shared 8-word runs are stock question wording such as "where a, b and c are constants, what is the value of", and no math expression from a new question appears in them.

Known soft spots: some hard questions may feel medium; a few pairs within a skill test the same idea from different angles (for example M-0484, M-0494 and M-0503 on inscribed and central angles). Figures and math read best in the app (Practice, then the topic); here they appear as alt text.

**Please read the 42 in the first section** (one per level for each skill). Tell me any question number that is wrong, unclear or too easy or hard for its level. The full set follows.

## Read these first (one per level for each skill)

## Equivalent expressions

### M-0091 · Equivalent expressions · easy

> A vendor at a farmers market sells $x$ jars of honey in a day. The vendor's revenue, in dollars, is $-x^2 + 24x$, and the vendor's cost, in dollars, is $4x + 18$. Profit is revenue minus cost. Which expression represents the vendor's profit, in dollars, for the day?

- **A)** $-x^2 + 20x + 18$
- **B)** $-x^2 + 20x - 18$
- **C)** $-x^2 + 28x - 18$
- **D)** $-x^2 + 28x + 18$

**Answer: B**

Choice B is correct. Profit is revenue minus cost: $(-x^2 + 24x) - (4x + 18)$. Distributing the negative sign to both terms of the cost gives $-x^2 + 24x - 4x - 18$, and combining like terms gives $-x^2 + 20x - 18$.

Choice A is incorrect. This subtracts $4x$ but not $18$. The negative sign must be distributed to both terms of the cost.

Choice C is incorrect. This adds $4x$ instead of subtracting it, which is a sign error.

Choice D is incorrect. This is revenue plus cost, $(-x^2 + 24x) + (4x + 18)$, not revenue minus cost.

### M-0101 · Equivalent expressions · medium

> The expression $\frac{6x^2 + 5x - 1}{2x + 3}$ can be rewritten as $ax + b + \frac{k}{2x + 3}$, where $a$, $b$, and $k$ are constants and $x \neq -\frac{3}{2}$. What is the value of $k$?

**Answer (grid-in): 5**

Divide $6x^2 + 5x - 1$ by $2x + 3$. Since $6x^2 \div 2x = 3x$, the first term of the quotient is $3x$, and $3x(2x + 3) = 6x^2 + 9x$. Subtracting leaves $(6x^2 + 5x - 1) - (6x^2 + 9x) = -4x - 1$. Since $-4x \div 2x = -2$, the next term of the quotient is $-2$, and $-2(2x + 3) = -4x - 6$. Subtracting leaves $(-4x - 1) - (-4x - 6) = 5$. So $\frac{6x^2 + 5x - 1}{2x + 3} = 3x - 2 + \frac{5}{2x + 3}$, which means $a = 3$, $b = -2$, and $k = 5$.

### M-0111 · Equivalent expressions · hard

> For all positive values of $x$ and $y$, $\frac{(x^a y^3)^2}{x^3 y^b} = \frac{x^5}{y^4}$, where $a$ and $b$ are constants. What is the value of $a + b$?

- **A)** $6$
- **B)** $14$
- **C)** $15$
- **D)** $18$

**Answer: B**

Choice B is correct. Raising a power to a power multiplies the exponents, so $(x^a y^3)^2 = x^{2a} y^6$. Dividing powers with the same base subtracts the exponents, so $\frac{x^{2a} y^6}{x^3 y^b} = x^{2a - 3} y^{6 - b}$. The right side is $\frac{x^5}{y^4} = x^5 y^{-4}$. Matching the exponents of $x$ gives $2a - 3 = 5$, so $a = 4$. Matching the exponents of $y$ gives $6 - b = -4$, so $b = 10$. Therefore, $a + b = 4 + 10 = 14$.

Choice A is incorrect. This treats $\frac{x^5}{y^4}$ as $x^5 y^4$ and solves $6 - b = 4$ to get $b = 2$. Because $y^4$ is in the denominator, the exponent of $y$ is $-4$.

Choice C is incorrect. This adds the exponents when raising a power to a power, writing $(x^a)^2$ as $x^{a + 2}$ and $(y^3)^2$ as $y^5$. That gives $a = 6$ and $b = 9$.

Choice D is incorrect. This applies the exponent $2$ to $y^3$ but not to $x^a$, so it solves $a - 3 = 5$ and gets $a = 8$.

## Nonlinear equations in one variable and systems of equations in two variables

### M-0121 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What are the solutions to the equation $x^2 - 6x + 4 = 0$?

- **A)** $-3 \pm \sqrt{5}$
- **B)** $3 \pm \sqrt{5}$
- **C)** $3 \pm \sqrt{13}$
- **D)** $3 \pm 2\sqrt{5}$

**Answer: B**

Choice B is correct. Use the quadratic formula with $a = 1$, $b = -6$ and $c = 4$: $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} = \frac{6 \pm \sqrt{36 - 16}}{2} = \frac{6 \pm \sqrt{20}}{2}$. Since $\sqrt{20} = \sqrt{4 \cdot 5} = 2\sqrt{5}$, this is $\frac{6 \pm 2\sqrt{5}}{2} = 3 \pm \sqrt{5}$. Completing the square gives the same result: $x^2 - 6x = -4$, so $x^2 - 6x + 9 = 5$, which means $(x - 3)^2 = 5$ and $x = 3 \pm \sqrt{5}$.

Choice A is incorrect. This comes from putting $b = -6$ in the numerator instead of $-b = 6$, which gives $\frac{-6 \pm 2\sqrt{5}}{2} = -3 \pm \sqrt{5}$.

Choice C is incorrect. This comes from a sign error when completing the square: moving the $4$ to the right side as $+4$ instead of $-4$ gives $x^2 - 6x + 9 = 13$, so $(x - 3)^2 = 13$.

Choice D is incorrect. This comes from dividing only the $6$ by $2$ in $\frac{6 \pm 2\sqrt{5}}{2}$ and forgetting to divide $2\sqrt{5}$ by $2$ as well.

### M-0131 · Nonlinear equations in one variable and systems of equations in two variables · medium

> The $240$-dollar cost of renting a van is split equally among the $n$ members of a hiking club. If the club had $2$ more members, each member's share would be $10$ dollars less. What is the value of $n$?

**Answer (grid-in): 6**

Each member's share is $\frac{240}{n}$ dollars. With $n + 2$ members, each share would be $\frac{240}{n + 2}$ dollars. The second share is $10$ dollars less than the first, so $\frac{240}{n} - \frac{240}{n + 2} = 10$. Multiply both sides by $n(n + 2)$ to clear the fractions: $240(n + 2) - 240n = 10n(n + 2)$. The left side simplifies to $480$, so $480 = 10n^2 + 20n$. Divide both sides by $10$ and rearrange: $n^2 + 2n - 48 = 0$. Factor: $(n + 8)(n - 6) = 0$, so $n = -8$ or $n = 6$. A club can't have a negative number of members, so $n = 6$. Check: $\frac{240}{6} = 40$ dollars and $\frac{240}{8} = 30$ dollars, and $40 - 30 = 10$ dollars.

### M-0141 · Nonlinear equations in one variable and systems of equations in two variables · hard

> What is the sum of all real solutions to the equation $x - 2 = \sqrt{4x - 7}$?

- **A)** $4 + \sqrt{5}$
- **B)** $8$
- **C)** $4 + 2\sqrt{5}$
- **D)** $11$

**Answer: A**

Choice A is correct. Squaring both sides of $x - 2 = \sqrt{4x - 7}$ gives $x^2 - 4x + 4 = 4x - 7$, or $x^2 - 8x + 11 = 0$. By the quadratic formula, $x = \frac{8 \pm \sqrt{64 - 44}}{2} = \frac{8 \pm \sqrt{20}}{2} = \frac{8 \pm 2\sqrt{5}}{2} = 4 \pm \sqrt{5}$. Squaring both sides can create extraneous solutions, so check both values in the original equation. A square root is never negative, so the left side, $x - 2$, can't be negative. For $x = 4 - \sqrt{5}$, which is about $1.76$, the left side is about $-0.24$, so $4 - \sqrt{5}$ is extraneous. For $x = 4 + \sqrt{5}$, the left side is $2 + \sqrt{5}$, which is positive, and $(2 + \sqrt{5})^2 = 9 + 4\sqrt{5}$, which equals $4(4 + \sqrt{5}) - 7$, so $4 + \sqrt{5}$ is a solution. The equation has only one solution, so the sum of all its real solutions is $4 + \sqrt{5}$.

Choice B is incorrect. This is the sum of both solutions of $x^2 - 8x + 11 = 0$, which includes the extraneous value $4 - \sqrt{5}$.

Choice C is incorrect. This results from dividing only the $8$, and not the $\sqrt{20}$, by $2$ in the quadratic formula, which gives $4 \pm \sqrt{20}$, or $4 \pm 2\sqrt{5}$, and then rejecting $4 - 2\sqrt{5}$ because it makes $x - 2$ negative.

Choice D is incorrect. This is the product, not the sum, of both solutions of $x^2 - 8x + 11 = 0$, and it includes the extraneous value $4 - \sqrt{5}$.

## Nonlinear functions

### M-0151 · Nonlinear functions · easy

*Table: Values of the Function f*

| x | f(x) |
|---|---|
| 1 | 12 |
| 2 | 36 |
| 3 | 108 |

> The exponential function $f$ is defined by $f(x) = a(b)^x$, where $a$ and $b$ are positive constants. The table shows three values of $x$ and their corresponding values of $f(x)$. What is the value of $a$?

**Answer (grid-in): 4**

Each time $x$ increases by $1$, the value of $f(x)$ is multiplied by the same number: $\frac{36}{12} = 3$ and $\frac{108}{36} = 3$. So $b = 3$. The value of $a$ is $f(0)$, because $f(0) = a(b)^0 = a$. Going back one step, from $x = 1$ to $x = 0$, means dividing by $3$: $a = \frac{12}{3} = 4$. Check: $f(1) = 4(3)^1 = 12$, $f(2) = 4(3)^2 = 36$ and $f(3) = 4(3)^3 = 108$.

### M-0161 · Nonlinear functions · medium

*Figure: Graph of f.* An xy-plane showing x from 0 to 6 and y from 0 to 5, with grid lines every 1 unit and every integer labeled along the bottom and left edges. The graph of f is a decreasing curve that starts at the labeled point (0, 4), passes through (1, 2), the labeled point (2, 1), (3, 0.5) and (4, 0.25), and gets closer and closer to the x-axis without touching it as x increases to 6.

> The graph of the function $f$ is shown. Which of the following defines $f$?

- **A)** $f(x) = 4\left(\frac{1}{2}\right)^x$
- **B)** $f(x) = 4\left(\frac{1}{4}\right)^x$
- **C)** $f(x) = 4\left(\frac{1}{8}\right)^x$
- **D)** $f(x) = 4 - \frac{3}{2}x$

**Answer: A**

Choice A is correct. The graph is a curve that decreases and levels off toward the $x$-axis. That is the shape of an exponential decay function, $f(x) = ab^x$ with $0 < b < 1$. The graph passes through $(0, 4)$, so $a = f(0) = 4$. It also passes through $(2, 1)$, so $4b^2 = 1$, which gives $b^2 = \frac{1}{4}$ and, since $b$ is positive, $b = \frac{1}{2}$. So $f(x) = 4\left(\frac{1}{2}\right)^x$. Check with another point on the graph: $f(1) = 4\left(\frac{1}{2}\right) = 2$, and the graph passes through $(1, 2)$.

Choice B is incorrect. The output is multiplied by $\frac{1}{4}$ when $x$ increases by $2$, not by $1$. This function gives $f(1) = 1$, but the graph passes through $(1, 2)$.

Choice C is incorrect. This comes from solving $b^2 = \frac{1}{4}$ by dividing $\frac{1}{4}$ by $2$ instead of taking the square root. This function gives $f(1) = \frac{1}{2}$ and $f(2) = \frac{1}{16}$, but the graph passes through $(1, 2)$ and $(2, 1)$.

Choice D is incorrect. This is the line through $(0, 4)$ and $(2, 1)$. It gives $f(1) = \frac{5}{2}$, but the graph passes through $(1, 2)$. The graph is a curve, not a line.

### M-0171 · Nonlinear functions · hard

> The function $f$ is defined by $f(x) = x^2 + bx + c$, where $b$ and $c$ are constants. If $f(1) = f(7)$ and the minimum value of $f(x)$ is $-5$, what is the value of $f(0)$?

**Answer (grid-in): 11**

The graph of $y = f(x)$ is a parabola, and a parabola is symmetric about the vertical line through its vertex. Because $f(1) = f(7)$, the points with $x = 1$ and $x = 7$ are at the same height, so the axis of symmetry is halfway between them, at $x = \frac{1 + 7}{2} = 4$. The coefficient of $x^2$ is $1$, which is positive, so the parabola opens upward and its minimum value, $-5$, occurs at $x = 4$. In vertex form, $f(x) = (x - 4)^2 - 5$. Then $f(0) = (0 - 4)^2 - 5 = 16 - 5 = 11$. (Check: expanding gives $f(x) = x^2 - 8x + 11$, and $f(1) = 4 = f(7)$.)

## Ratios, rates, proportional relationships, and units

### M-0181 · Ratios, rates, proportional relationships, and units · easy

> A delivery van travels $20$ miles for each gallon of fuel it uses, and fuel costs $4$ dollars per gallon. What is the fuel cost, in dollars, for the van to travel $350$ miles?

**Answer (grid-in): 70**

The van uses $1$ gallon of fuel for every $20$ miles, so traveling $350$ miles uses $\frac{350}{20} = 17.5$ gallons. Each gallon costs $4$ dollars, so the fuel costs $17.5 \cdot 4 = 70$ dollars. In one step, $350 \text{ miles} \cdot \frac{1 \text{ gallon}}{20 \text{ miles}} \cdot \frac{4 \text{ dollars}}{1 \text{ gallon}} = 70$ dollars.

### M-0191 · Ratios, rates, proportional relationships, and units · medium

> During a cycling race, a rider traveled $1{,}320$ feet in $40$ seconds at a constant speed. Given that $1$ mile is $5{,}280$ feet, what was the rider's speed, in miles per hour?

**Answer (grid-in): 45/2 (or 22.5)**

The rider's speed is $\frac{1{,}320}{40} = 33$ feet per second. An hour has $60 \cdot 60 = 3{,}600$ seconds, so the rider travels $33 \cdot 3{,}600 = 118{,}800$ feet per hour. Dividing by $5{,}280$ feet per mile gives $\frac{118{,}800}{5{,}280} = 22.5$ miles per hour. In one line: $\frac{33 \text{ ft}}{1 \text{ s}} \cdot \frac{3{,}600 \text{ s}}{1 \text{ h}} \cdot \frac{1 \text{ mi}}{5{,}280 \text{ ft}} = 22.5$ miles per hour. Either $45/2$ or $22.5$ is correct.

### M-0201 · Ratios, rates, proportional relationships, and units · hard

> Seismic P-waves and S-waves left the source of an earthquake at the same time and traveled the same distance to a recording station. The P-waves traveled at $6$ kilometers per second, and the S-waves traveled at $3.5$ kilometers per second. The S-waves arrived $30$ seconds after the P-waves. How far, in kilometers, did the waves travel?

**Answer (grid-in): 252**

Let $d$ be the distance, in kilometers. Time equals distance divided by speed, so the P-waves took $\frac{d}{6}$ seconds and the S-waves took $\frac{d}{3.5} = \frac{2d}{7}$ seconds. The S-waves took $30$ seconds longer, so $\frac{2d}{7} - \frac{d}{6} = 30$. Using the common denominator $42$ gives $\frac{12d}{42} - \frac{7d}{42} = 30$, or $\frac{5d}{42} = 30$. Multiplying both sides by $\frac{42}{5}$ gives $d = 252$. Check: the P-waves took $\frac{252}{6} = 42$ seconds and the S-waves took $\frac{252}{3.5} = 72$ seconds, which is $30$ seconds longer. The waves traveled $252$ kilometers.

## Percentages

### M-0211 · Percentages · easy

> At an art supply store, $40\%$ of the paint sets for sale are acrylic sets. Of the acrylic sets, $25\%$ include brushes. What percent of all the paint sets for sale are acrylic sets that include brushes?

- **A)** $10\%$
- **B)** $15\%$
- **C)** $62.5\%$
- **D)** $65\%$

**Answer: A**

Choice A is correct. The acrylic sets that include brushes are $25\%$ of $40\%$ of all the paint sets. Multiply the decimals: $0.25(0.40) = 0.10$, which is $10\%$ of all the paint sets.

Choice B is incorrect. This is $40\% - 25\%$. It subtracts the percents instead of finding $25\%$ of $40\%$.

Choice C is incorrect. This is $\frac{25}{40}$ written as a percent. It divides the percents instead of multiplying them.

Choice D is incorrect. This is $40\% + 25\%$. It adds the percents instead of finding $25\%$ of $40\%$.

### M-0221 · Percentages · medium

> A sailing club has $140$ members, and $56$ of them hold a skipper certification. The number of members who do not hold the certification is $p\%$ of the number of members who do. What is the value of $p$?

**Answer (grid-in): 150**

The number of members who do not hold the certification is $140 - 56 = 84$. To find what percent $84$ is of $56$, divide: $\frac{84}{56} = 1.5$, which is $150\%$. So $p = 150$. (A value above $100$ makes sense, because more members do not hold the certification than do.)

### M-0231 · Percentages · hard

> A bakery sets the regular price of each cake by marking up the cake's cost by $k\%$. During a sale, the bakery discounts the regular price by $20\%$, and the sale price of each cake is $20\%$ more than its cost. What is the value of $k$?

- **A)** $40$
- **B)** $44$
- **C)** $50$
- **D)** $150$

**Answer: C**

Choice C is correct. Let $c$ be the cost of a cake. Marking up the cost by $k\%$ gives a regular price of $c\left(1 + \frac{k}{100}\right)$. A $20\%$ discount multiplies the regular price by $0.8$, so the sale price is $0.8c\left(1 + \frac{k}{100}\right)$. The sale price is $20\%$ more than the cost, which is $1.2c$. So $0.8c\left(1 + \frac{k}{100}\right) = 1.2c$. Dividing both sides by $0.8c$ gives $1 + \frac{k}{100} = 1.5$, so $\frac{k}{100} = 0.5$ and $k = 50$.

Choice A is incorrect. This results from treating the percent changes as if they add: $k - 20 = 20$. The $20\%$ discount is taken from the regular price, which is larger than the cost, so the discount removes more than $20\%$ of the cost.

Choice B is incorrect. This results from undoing the $20\%$ discount with a $20\%$ increase: $1.2 \times 1.2 = 1.44$. To undo multiplying by $0.8$, you divide by $0.8$, and $1.2 \div 0.8 = 1.5$.

Choice D is incorrect. The regular price is $150\%$ of the cost, but the markup is the percent added to the cost, which is $150\% - 100\% = 50\%$.

## One-variable data: distributions and measures of center and spread

### M-0241 · One-variable data: distributions and measures of center and spread · easy

> The mean of a list of $6$ numbers is $10$. The number $17$ is added to the list. What is the mean of the $7$ numbers in the new list?

- **A)** $\frac{27}{7}$
- **B)** $11$
- **C)** $\frac{77}{6}$
- **D)** $\frac{27}{2}$

**Answer: B**

Choice B is correct. Since the mean of the $6$ numbers is $10$, their sum is $6 \cdot 10 = 60$. After $17$ is added, the sum is $60 + 17 = 77$ and there are $7$ numbers, so the new mean is $\frac{77}{7} = 11$.

Choice A is incorrect. This is $\frac{10 + 17}{7}$, which adds $17$ to the old mean instead of to the old sum.

Choice C is incorrect. This is $\frac{77}{6}$, which divides the new sum by the old number of values, $6$, instead of $7$.

Choice D is incorrect. This is $\frac{10 + 17}{2}$, the average of the old mean and the new number. It treats the $6$ old numbers as if they were a single number.

### M-0251 · One-variable data: distributions and measures of center and spread · medium

*Figure: Water Depth in Two Storage Tanks.* Two dot plots, one above the other, on the same horizontal axis, labeled Depth of water (feet), which runs from 7 to 19 in steps of 1. Each dot represents one day, and each plot has 11 dots. Every value not listed has no dots. Tank A: 10 feet, 1 dot; 11 feet, 2 dots; 12 feet, 3 dots; 13 feet, 4 dots; 14 feet, 1 dot. Tank B: 8 feet, 1 dot; 10 feet, 1 dot; 12 feet, 3 dots; 13 feet, 1 dot; 14 feet, 1 dot; 15 feet, 1 dot; 16 feet, 1 dot; 17 feet, 1 dot; 18 feet, 1 dot.

> The dot plots show the depth of water, in feet, in a town's two water storage tanks, Tank A and Tank B, measured at noon on each of $11$ days. Which of the following correctly compares the medians and the standard deviations of the two data sets?

- **A)** Tank A has the greater median and the greater standard deviation.
- **B)** Tank A has the greater median, and Tank B has the greater standard deviation.
- **C)** Tank B has the greater median, and Tank A has the greater standard deviation.
- **D)** Tank B has the greater median and the greater standard deviation.

**Answer: D**

Choice D is correct. Each data set has $11$ values, so each median is the $6$th value in order. For Tank A, there are $1 + 2 + 3 = 6$ dots at $10$, $11$ and $12$ feet, so the $6$th value and the median is $12$ feet. For Tank B, the values in order are $8$, $10$, $12$, $12$, $12$, $13$, and so on, so the $6$th value and the median is $13$ feet. Tank B has the greater median. The depths for Tank A are bunched between $10$ and $14$ feet, while the depths for Tank B are spread from $8$ to $18$ feet, so Tank B's values are typically farther from their mean. Tank B has the greater standard deviation.

Choice A is incorrect. This compares the values with the tallest stacks of dots (the modes, $13$ feet for Tank A and $12$ feet for Tank B) instead of the medians, and it treats the plot with the taller stack of dots as the more spread out one.

Choice B is incorrect. This compares the modes, $13$ feet for Tank A and $12$ feet for Tank B, instead of the medians.

Choice C is incorrect. This treats the plot with the taller stack of dots, Tank A, as the more spread out one. Standard deviation depends on how far the values are from the mean, not on how high the stacks are.

### M-0261 · One-variable data: distributions and measures of center and spread · hard

> A museum recorded its attendance on each of $8$ days. The mean daily attendance was $420$ visitors, and the median was $366$ visitors. When the $8$ values are listed from least to greatest, the fourth value is $360$. The greatest value, $840$ visitors, occurred on a holiday. If the holiday is removed from the data, what are the mean and the median of the remaining $7$ values?

- **A)** The mean is $315$ visitors, and the median is $360$ visitors.
- **B)** The mean is $360$ visitors, and the median is $360$ visitors.
- **C)** The mean is $315$ visitors, and the median is $366$ visitors.
- **D)** The mean is $360$ visitors, and the median is $366$ visitors.

**Answer: B**

Choice B is correct. The total attendance for the $8$ days is $8(420) = 3{,}360$ visitors. Removing the holiday leaves $3{,}360 - 840 = 2{,}520$ visitors over $7$ days, so the new mean is $\frac{2{,}520}{7} = 360$ visitors. For the median: with $8$ values, the median of $366$ is the mean of the $4$th and $5$th values. Because the holiday had the greatest attendance, removing it leaves the other $7$ values in the same order. The median of $7$ values is the $4$th value, which is $360$. So the mean is $360$ visitors, and the median is $360$ visitors.

Choice A is incorrect. This uses the correct median but divides the remaining total, $2{,}520$, by $8$ instead of by the $7$ days that remain.

Choice C is incorrect. This divides the remaining total by $8$ instead of $7$, and it also assumes the median stays $366$. Removing a value changes which values are in the middle.

Choice D is incorrect. This finds the mean correctly but assumes that removing the greatest value can't change the median. With $7$ values left, the median is the $4$th value, $360$, not the mean of the $4$th and $5$th values.

## Two-variable data: models and scatterplots

### M-0271 · Two-variable data: models and scatterplots · easy

> For a store, the line of best fit $y = 14x + 30$ relates the rainfall in a month, $x$, in inches, to the number of umbrellas the store sells that month, $y$. What is the best interpretation of $14$ in this context?

- **A)** In a month with no rainfall, the store is predicted to sell $14$ umbrellas.
- **B)** For each additional umbrella sold, the predicted rainfall for the month increases by $14$ inches.
- **C)** For each additional inch of rainfall in a month, the store is predicted to sell $14$ more umbrellas.
- **D)** In a month with $1$ inch of rainfall, the store is predicted to sell $14$ umbrellas.

**Answer: C**

Choice C is correct. In the equation $y = 14x + 30$, the number $14$ is the slope, the change in $y$ for each increase of $1$ in $x$. Here $x$ is the rainfall in inches and $y$ is the number of umbrellas sold, so each additional inch of rainfall in a month goes with $14$ more umbrellas sold, according to the model. For example, the model predicts $14(2) + 30 = 58$ umbrellas for $2$ inches and $14(3) + 30 = 72$ umbrellas for $3$ inches, a difference of $14$.

Choice A is incorrect. This describes the $y$-intercept. When $x = 0$, the model predicts $14(0) + 30 = 30$ umbrellas, not $14$.

Choice B is incorrect. This switches the roles of the variables. The slope tells how the number of umbrellas changes as rainfall changes, not how rainfall changes as umbrella sales change.

Choice D is incorrect. When $x = 1$, the model predicts $14(1) + 30 = 44$ umbrellas, not $14$. The slope is a rate of change, not the predicted value at $x = 1$.

### M-0281 · Two-variable data: models and scatterplots · medium

*Table: Values of x and y*

| x | y |
|---|---|
| 1 | 12 |
| 2 | 36 |
| 3 | 108 |
| 4 | 324 |

> The table shows four values of $x$ and their corresponding values of $y$. Which equation relates $x$ and $y$ for every pair of values in the table?

- **A)** $y = 3(4)^x$
- **B)** $y = 12(3)^x$
- **C)** $y = 4(3)^x$
- **D)** $y = 24x - 12$

**Answer: C**

Choice C is correct. Each value of $y$ is $3$ times the one before it: $\frac{36}{12} = \frac{108}{36} = \frac{324}{108} = 3$. So the relationship is exponential with base $3$, and the equation has the form $y = a(3)^x$. Substituting the pair $(1, 12)$ gives $12 = a(3)$, so $a = 4$. Check the other pairs: $4(3)^2 = 36$, $4(3)^3 = 108$ and $4(3)^4 = 324$. All four pairs fit $y = 4(3)^x$.

Choice A is incorrect. This equation gives $y = 12$ when $x = 1$, but it gives $y = 48$ when $x = 2$, not $36$. It swaps the base and the starting coefficient.

Choice B is incorrect. This uses $12$, the value of $y$ when $x = 1$, as the starting coefficient. The coefficient is the value of $y$ when $x = 0$. This equation gives $y = 36$ when $x = 1$, not $12$.

Choice D is incorrect. This is the line through the first two pairs, $(1, 12)$ and $(2, 36)$. It gives $y = 60$ when $x = 3$, not $108$, because the values of $y$ do not increase by the same amount each time.

### M-0291 · Two-variable data: models and scatterplots · hard

*Figure: Scatterplot of 12 Data Points.* Scatterplot. The horizontal axis, x, runs from 0 to 13 with grid lines and labels every 1. The vertical axis, y, runs from 0 to 30 with grid lines every 1 and labels every 5. The 12 data points are (1, 25), (2, 22), (3, 22), (4, 19), (5, 17), (6, 16), (7, 13), (8, 12), (9, 10), (10, 8), (11, 7), and (12, 4).

> The scatterplot shows $12$ data points $(x, y)$. For each point, a new value $w = 60 - 2y$ is calculated. Which of the following best describes the association between $x$ and $w$?

- **A)** A strong negative association
- **B)** A weak negative association
- **C)** A weak positive association
- **D)** A strong positive association

**Answer: D**

Choice D is correct. In the scatterplot, $y$ decreases as $x$ increases and the points lie close to a line, so $x$ and $y$ have a strong negative association. The rule $w = 60 - 2y$ multiplies $y$ by a negative number, so it reverses order: a larger $y$ gives a smaller $w$. Since $y$ decreases as $x$ increases, $w$ increases as $x$ increases, so the association is positive. Also, if points $(x, y)$ lie close to a line $y = mx + c$, then the points $(x, w)$ lie close to the line $w = 60 - 2c - 2mx$, with every vertical distance doubled along with the spread of the data, so the association stays just as strong. For example, the points $(1, 25)$ and $(12, 4)$ become $(1, 10)$ and $(12, 52)$.

Choice A is incorrect. This keeps the direction of the original data. Because $w$ is $y$ multiplied by $-2$ and then shifted, large values of $y$ become small values of $w$, which reverses the direction of the association.

Choice B is incorrect. This keeps the original direction and also assumes that multiplying by $2$ weakens the association. Neither is true: the negative coefficient reverses the direction, and stretching every value by the same factor keeps the points just as close to a line, relative to their spread.

Choice C is incorrect. The direction is right, but the strength isn't. Multiplying by $2$ stretches every vertical distance by the same factor, so relative to their spread, the new points are exactly as tightly clustered around a line as the original points.

## Probability and conditional probability

### M-0301 · Probability and conditional probability · easy

> In a school recycling drive, grade 9 students collected $50$ bags of recyclables and grade 10 students collected $30$ bags. Of these, $20$ grade 9 bags and $18$ grade 10 bags contained mostly paper. If one grade 10 bag is selected at random, what is the probability that it contained mostly paper?

- **A)** $\frac{9}{40}$
- **B)** $\frac{2}{5}$
- **C)** $\frac{19}{40}$
- **D)** $\frac{3}{5}$

**Answer: D**

Choice D is correct. Only the grade 10 bags are being chosen from, so there are $30$ possible bags. Of these, $18$ contained mostly paper. The probability is $\frac{18}{30}$, which simplifies to $\frac{3}{5}$.

Choice A is incorrect. This is $\frac{18}{80}$, which divides by all $80$ bags from both grades instead of by the $30$ grade 10 bags.

Choice B is incorrect. This is $\frac{20}{50}$, the probability for a grade 9 bag instead of a grade 10 bag.

Choice C is incorrect. This is $\frac{20 + 18}{80} = \frac{38}{80}$, the probability that a bag selected from both grades contained mostly paper.

### M-0311 · Probability and conditional probability · medium

> Last month, a solar company installed rooftop panels on $60$ homes. Of these homes, $21$ got $300$-watt panels, $27$ got $350$-watt panels, and the rest got $400$-watt panels. If one of the homes that did not get $300$-watt panels is selected at random, what is the probability that it got $400$-watt panels?

- **A)** $\frac{4}{13}$
- **B)** $\frac{4}{9}$
- **C)** $\frac{13}{20}$
- **D)** $\frac{9}{13}$

**Answer: A**

Choice A is correct. First find how many homes got $400$-watt panels: $60 - 21 - 27 = 12$. The home is chosen only from the homes that did not get $300$-watt panels, so the total to divide by is $60 - 21 = 39$ homes, not all $60$. Of these $39$ homes, $12$ got $400$-watt panels, so the probability is $\frac{12}{39} = \frac{4}{13}$.

Choice B is incorrect. This is $\frac{12}{27}$, which divides the $400$-watt homes by the $350$-watt homes instead of by all $39$ homes that did not get $300$-watt panels.

Choice C is incorrect. This is $\frac{39}{60}$, the probability that a home did not get $300$-watt panels. It finds the size of the group but never finds the $400$-watt share of it.

Choice D is incorrect. This is $\frac{27}{39}$, the probability that a home that did not get $300$-watt panels got $350$-watt panels, not $400$-watt panels.

### M-0321 · Probability and conditional probability · hard

*Table: Community Garden Plots*

| Crop | Raised bed | In-ground | Total |
|---|---|---|---|
| Vegetable | 18 |  | 32 |
| Flower |  |  |  |
| Total |  |  | 60 |

> The table shows the $60$ plots in a community garden by crop and bed type, with some values missing. A plot chosen at random from all $60$ plots has a $\frac{2}{5}$ probability of being a raised bed. If an in-ground plot is chosen at random, what is the probability that it is a vegetable plot?

- **A)** $\frac{7}{18}$
- **B)** $\frac{7}{16}$
- **C)** $\frac{11}{18}$
- **D)** $\frac{7}{11}$

**Answer: A**

Choice A is correct. Since the probability that a plot is a raised bed is $\frac{2}{5}$, there are $\frac{2}{5}(60) = 24$ raised-bed plots, so there are $60 - 24 = 36$ in-ground plots. There are $32$ vegetable plots, and $18$ of them are raised beds, so $32 - 18 = 14$ vegetable plots are in-ground. Choosing only from the $36$ in-ground plots, the probability of a vegetable plot is $\frac{14}{36} = \frac{7}{18}$.

Choice B is incorrect. This is $\frac{14}{32}$, the probability that a vegetable plot is in-ground. The condition is reversed: the plot is chosen from the in-ground plots, not from the vegetable plots.

Choice C is incorrect. This is $\frac{22}{36}$, the probability that an in-ground plot is a flower plot, not a vegetable plot.

Choice D is incorrect. This is $\frac{14}{22}$, which compares the in-ground vegetable plots with the in-ground flower plots. A probability divides by all $36$ in-ground plots.

## Inference from sample statistics and margin of error

### M-0331 · Inference from sample statistics and margin of error · easy

> A ranger timed a random sample of hikers who completed the Ridge Loop, a trail on the park's hiking map. The mean time for all hikers to complete the trail is estimated to be $2.5$ hours, with a margin of error of $0.3$ hour. What is the greatest plausible value, in hours, for this mean?

- **A)** $2.2$
- **B)** $2.5$
- **C)** $2.65$
- **D)** $2.8$

**Answer: D**

Choice D is correct. The plausible values for the mean time go from $2.5 - 0.3 = 2.2$ hours to $2.5 + 0.3 = 2.8$ hours. So the greatest plausible value is $2.8$ hours.

Choice A is incorrect. This is $2.5 - 0.3 = 2.2$, the smallest plausible value, not the greatest.

Choice B is incorrect. This is the estimate from the sample. Because of the margin of error, values up to $0.3$ hour greater than the estimate are also plausible.

Choice C is incorrect. This is $2.5 + 0.15$, which treats $0.3$ as the total width of the range. The margin of error is the distance from the estimate to each end of the range.

### M-0341 · Inference from sample statistics and margin of error · medium

*Figure: Earthquakes Recorded on 20 Sampled Days.* Dot plot titled Earthquakes Recorded on 20 Sampled Days. Each dot represents one day. The horizontal axis, labeled Number of earthquakes recorded, has tick marks at 0, 1, 2, 3, 4, 5, 6 and 7. The number of dots above each value: 0 has 2 dots, 1 has 3 dots, 2 has 5 dots, 3 has 4 dots, 4 has 2 dots, 5 has 2 dots, 6 has 1 dot and 7 has 1 dot, for 20 dots in all.

> A scientist selected $20$ days at random from a $365$-day year. The dot plot shows the number of earthquakes a seismic station recorded on each selected day. Based on the sample mean, what is the best estimate of the total number of earthquakes the station recorded during the $365$ days?

**Answer (grid-in): 1022**

The dot plot shows $2$ days with $0$ earthquakes, $3$ days with $1$, $5$ days with $2$, $4$ days with $3$, $2$ days with $4$, $2$ days with $5$, $1$ day with $6$ and $1$ day with $7$. The total for the $20$ sampled days is $0(2) + 1(3) + 2(5) + 3(4) + 4(2) + 5(2) + 6(1) + 7(1) = 56$ earthquakes, so the sample mean is $\frac{56}{20} = 2.8$ earthquakes per day. Because the days were selected at random, $2.8$ earthquakes per day is a reasonable estimate of the mean for all $365$ days. The best estimate of the total is $2.8(365) = 1{,}022$ earthquakes.

### M-0351 · Inference from sample statistics and margin of error · hard

*Figure: Paint Tubes Bought by 20 Customers.* Dot plot of the number of paint tubes bought last month by each of 20 customers. The horizontal axis is labeled Number of paint tubes bought and runs from 0 to 5 in steps of 1. Each dot represents one customer. 0 tubes: 4 dots. 1 tube: 4 dots. 2 tubes: 5 dots. 3 tubes: 3 dots. 4 tubes: 2 dots. 5 tubes: 2 dots.

> The dot plot shows the number of paint tubes bought last month by each of $20$ customers selected at random from an art supply store's $1{,}200$ customers last month. Based on the sample, what is the best estimate of the total number of paint tubes the $1{,}200$ customers bought last month?

- **A)** $960$
- **B)** $2{,}400$
- **C)** $2{,}460$
- **D)** $3{,}075$

**Answer: C**

Choice C is correct. From the dot plot, $4$ customers bought $0$ tubes, $4$ bought $1$, $5$ bought $2$, $3$ bought $3$, $2$ bought $4$, and $2$ bought $5$. Together they bought $4(0) + 4(1) + 5(2) + 3(3) + 2(4) + 2(5) = 41$ tubes, so the sample mean is $\frac{41}{20} = 2.05$ tubes per customer. Because the sample was selected at random, $2.05$ is the best estimate of the mean for all $1{,}200$ customers, and the best estimate of the total is $2.05(1{,}200) = 2{,}460$ tubes.

Choice A is incorrect. This is $\frac{16}{20}(1{,}200)$, an estimate of the number of customers who bought at least one tube, not the number of tubes they bought.

Choice B is incorrect. This uses $2$, the median (and the most common value) of the sample, in place of the mean, $2.05$.

Choice D is incorrect. This leaves out the $4$ customers who bought $0$ tubes when finding the mean, using $\frac{41}{16}$, and then applies that mean to all $1{,}200$ customers. Customers who bought no tubes are part of the population too, so they belong in the mean.

## Evaluating statistical claims: observational studies and experiments

### M-0361 · Evaluating statistical claims: observational studies and experiments · easy

> A vineyard owner's records show that her vines watered by drip irrigation produced more grapes per vine, on average, than her vines watered by sprinklers. All the drip-irrigated vines grow on a sunny hillside, and all the others grow in a shaded valley. Which is a possible confounding variable?

- **A)** The type of irrigation used
- **B)** The amount of sunlight the vines receive
- **C)** The number of grapes the vines produce
- **D)** The number of vines in each group

**Answer: B**

Choice B is correct. A confounding variable is a variable other than the one being studied that is related to both the explanatory variable and the response variable. Here, the drip-irrigated vines also get more sunlight, and sunlight affects how many grapes a vine produces. So the extra grapes could be caused by the sunlight, the irrigation or both, and this observational study can't separate the two.

Choice A is incorrect. The type of irrigation is the explanatory variable, the one whose possible effect is being studied. It isn't a confounding variable.

Choice C is incorrect. The number of grapes is the response variable, the outcome being measured. It isn't a confounding variable.

Choice D is incorrect. The number of vines in each group is about the size of the study. Because grapes were compared per vine, it doesn't explain why the vines in one group produced more grapes than the vines in the other.

### M-0371 · Evaluating statistical claims: observational studies and experiments · medium

> An engineer wants to know whether printing at a slower speed causes 3D-printed brackets to be stronger. She has $60$ print jobs for brackets of the same design and material, all to be printed on one printer. Which study design would best answer her question?

- **A)** Print all $60$ brackets at the slower speed and measure the strength of each bracket.
- **B)** Compare the strengths of brackets printed at the slower speed last year with those of brackets printed at normal speed last year.
- **C)** Randomly assign $30$ of the print jobs to the slower speed and the other $30$ to normal speed, and compare the mean strengths.
- **D)** Let each of $6$ technicians choose a speed for $10$ of the print jobs, and compare the mean strengths for the two speeds.

**Answer: C**

Choice C is correct. To show that printing speed causes a difference in strength, the engineer needs an experiment that compares two groups that differ only in speed. Randomly assigning $30$ of the $60$ print jobs to each speed tends to balance out other differences between the groups, such as the order in which the brackets are printed, so a significant difference in mean strength can be attributed to the speed.

Choice A is incorrect. If every bracket is printed at the slower speed, there is no normal-speed group to compare with, so there's no way to tell whether the slower speed made a difference.

Choice B is incorrect. This is an observational study. Brackets printed slowly last year might differ from the others in other ways, such as their design or material, so the comparison can't show cause and effect.

Choice D is incorrect. Letting technicians choose the speed is not random assignment. A technician who chooses the slower speed might also handle the printing differently, so a difference in strength can't be attributed to speed alone.

### M-0381 · Evaluating statistical claims: observational studies and experiments · hard

> A study of $500$ homes in one city found that, on average, homes with rooftop solar panels used less total electricity per month (from the panels and the power grid combined) than homes without panels. Which of the following could be a confounding variable that helps explain this association?

- **A)** Whether the household had already made energy-saving upgrades, such as better insulation, before the study
- **B)** The number of hours of sunlight the city received during the study
- **C)** The average monthly electricity use of all $500$ homes in the study
- **D)** The number of solar panels on each home that has panels

**Answer: A**

Choice A is correct. A confounding variable is related to both variables in the association, so it offers another explanation for the pattern. Households that care about saving energy are more likely to install solar panels, and their earlier upgrades, such as better insulation, also lower their electricity use. So the panel homes might use less electricity because of those upgrades, not because of the panels.

Choice B is incorrect. Every home in the study is in the same city, so the city's hours of sunlight are the same for homes with panels and homes without them. A variable that is the same for both groups can't explain a difference between them.

Choice C is incorrect. This is a single summary of the outcome being measured, electricity use, not a separate variable. It describes all $500$ homes together, so it can't explain why one group used less than the other.

Choice D is incorrect. This variable exists only for homes that have panels; homes without panels have no value for it. It describes the panels themselves, so it can't be an outside variable that explains the difference between homes with and without panels.

## Area and volume

### M-0391 · Area and volume · easy

> A right circular cylinder has a volume of $72\pi$ cubic centimeters and a radius of $3$ centimeters. What is the height of the cylinder, in centimeters?

**Answer (grid-in): 8**

The volume of a cylinder is $V = \pi r^2 h$. Substituting the given values gives $72\pi = \pi(3)^2 h$, or $72\pi = 9\pi h$. Dividing both sides by $9\pi$ gives $h = 8$. The height of the cylinder is $8$ centimeters.

### M-0401 · Area and volume · medium

> A solid is made by joining a right circular cone and a hemisphere so that the flat face of the hemisphere exactly covers the base of the cone. The cone has a base radius of $3$ centimeters and a height of $7$ centimeters. What is the volume, in cubic centimeters, of the solid?

- **A)** $21\pi$
- **B)** $39\pi$
- **C)** $57\pi$
- **D)** $81\pi$

**Answer: B**

Choice B is correct. The solid is a cone plus a hemisphere, and both have a radius of $3$ centimeters. The volume of the cone is $\frac{1}{3}\pi r^2 h = \frac{1}{3}\pi(3)^2(7) = 21\pi$ cubic centimeters. A hemisphere is half of a sphere, so its volume is $\frac{1}{2} \cdot \frac{4}{3}\pi r^3 = \frac{2}{3}\pi(3)^3 = 18\pi$ cubic centimeters. The volume of the solid is $21\pi + 18\pi = 39\pi$ cubic centimeters.

Choice A is incorrect. This is the volume of the cone alone. It leaves out the hemisphere.

Choice C is incorrect. This adds the volume of a whole sphere, $\frac{4}{3}\pi(3)^3 = 36\pi$, to the cone instead of the volume of half a sphere.

Choice D is incorrect. This leaves out the $\frac{1}{3}$ in the cone formula, using $\pi(3)^2(7) = 63\pi$ for the cone, and then adds the hemisphere's $18\pi$.

### M-0411 · Area and volume · hard

*Table: Monthly rainfall at a farm*

| Month | Rainfall (millimeters) |
|---|---|
| March | 38 |
| April | 45 |
| May | 52 |
| June | 25 |

> The table shows a farm's rainfall from March through June. All rain on a flat $40$-square-meter roof drained into a tank shaped like a rectangular prism with a $5$-square-meter base. The tank was empty on March 1, and no water left it. How deep, in centimeters, was the water at the end of June?

- **A)** $1.28$
- **B)** $12.8$
- **C)** $16$
- **D)** $128$

**Answer: D**

Choice D is correct. The total rainfall over the four months is $38 + 45 + 52 + 25 = 160$ millimeters, which is $0.16$ meter. Rain that falls to a depth of $0.16$ meter on a roof with an area of $40$ square meters has a volume of $40 \cdot 0.16 = 6.4$ cubic meters. In the tank, that water spreads over a base of $5$ square meters, so its depth $d$, in meters, satisfies $5d = 6.4$, which gives $d = 1.28$. That is $1.28 \cdot 100 = 128$ centimeters.

Choice A is incorrect. This is the depth in meters; it wasn't converted to centimeters.

Choice B is incorrect. This comes from converting $160$ millimeters to centimeters by dividing by $100$ instead of by $10$.

Choice C is incorrect. This is the total rainfall in centimeters. The water would be this deep only if the tank's base were as large as the roof; the roof is $8$ times as large as the base, so the water is $8$ times as deep.

## Lines, angles, and triangles

### M-0421 · Lines, angles, and triangles · easy

*Figure: Triangle with an exterior angle.* Triangle ABC with vertex A at the top, B at the bottom left and C at the bottom right. Side BC is extended to the right past C to point D. The angle at A is labeled 52 degrees, the angle at B is labeled 71 degrees, and angle ACD, outside the triangle between segment CD and side CA, is labeled x degrees.

> In the figure, side $\overline{BC}$ of triangle $ABC$ is extended to point $D$. What is the value of $x$?

- **A)** $19$
- **B)** $57$
- **C)** $109$
- **D)** $123$

**Answer: D**

Choice D is correct. Angle $ACD$, marked $x^\circ$, is an exterior angle of triangle $ABC$. An exterior angle of a triangle equals the sum of the two interior angles that are not next to it, which here are the $52^\circ$ angle and the $71^\circ$ angle. So $x = 52 + 71 = 123$. You can check this another way: angle $ACB$ is $180 - 52 - 71 = 57$ degrees, and $57 + 123 = 180$ along line $BD$.

Choice A is incorrect. This is $71 - 52$. The exterior angle is the sum of the two far interior angles, not their difference.

Choice B is incorrect. This is the measure of angle $ACB$, the interior angle at $C$. Angle $x^\circ$ is the exterior angle next to it, which is the supplement of $57^\circ$.

Choice C is incorrect. This is $180 - 71$, which treats angle $x^\circ$ as supplementary to angle $B$. Angle $x^\circ$ is supplementary to angle $ACB$, the interior angle at $C$, not to angle $B$.

### M-0431 · Lines, angles, and triangles · medium

> In triangle $ABC$, $AB = BC$. The measure of angle $A$ is $(3x - 6)^\circ$, and the measure of angle $B$ is $(2x + 24)^\circ$. What is the measure, in degrees, of angle $C$?

- **A)** $12$
- **B)** $21$
- **C)** $57$
- **D)** $66$

**Answer: C**

Choice C is correct. In a triangle, the angles opposite equal sides are equal. Side $\overline{AB}$ is opposite angle $C$, and side $\overline{BC}$ is opposite angle $A$, so angle $C$ has the same measure as angle $A$, $(3x - 6)^\circ$. The three angle measures add to $180^\circ$: $(3x - 6) + (2x + 24) + (3x - 6) = 180$. This simplifies to $8x + 12 = 180$, so $8x = 168$ and $x = 21$. Angle $C$ measures $3(21) - 6 = 57$ degrees. As a check, $57 + 66 + 57 = 180$.

Choice A is incorrect. This results from assuming angles $A$ and $B$ are equal. Solving $3x - 6 = 2x + 24$ gives $x = 30$, so both angles would be $84^\circ$ and angle $C$ would be $180 - 168 = 12$ degrees. The equal angles are the ones opposite the equal sides, which are angles $A$ and $C$.

Choice B is incorrect. This is the value of $x$, not the measure of angle $C$.

Choice D is incorrect. This is the measure of angle $B$, $2(21) + 24 = 66$ degrees, not angle $C$.

### M-0441 · Lines, angles, and triangles · hard

*Figure: Congruent triangles ABC and EDC.* Two triangles that meet at a shared vertex C, forming a bowtie shape. Segment AD passes through C, with A at the upper left and D at the lower right. Segment BE passes through C, with B at the lower left and E at the upper right. Triangle ABC is on the left, with side AB drawn, and triangle EDC is on the right, with side ED drawn. Segment AC is shorter than segment CD, and segment CE is shorter than segment BC.

> In the figure, $\overline{AD}$ and $\overline{BE}$ intersect at point $C$, and $\triangle ABC \cong \triangle EDC$. If $AC = 2x + 1$, $CE = 4x - 7$, and $CD = x + 8$, what is the length of $\overline{BE}$?

- **A)** $12$
- **B)** $18$
- **C)** $21$
- **D)** $42$

**Answer: C**

Choice C is correct. A congruence statement lists corresponding vertices in the same order, so in $\triangle ABC \cong \triangle EDC$, $A$ corresponds to $E$, $B$ corresponds to $D$, and $C$ corresponds to $C$. So $\overline{AC}$ corresponds to $\overline{EC}$, and $\overline{BC}$ corresponds to $\overline{DC}$. Corresponding parts of congruent triangles are congruent, so $2x + 1 = 4x - 7$, which gives $x = 4$. Then $CE = 4(4) - 7 = 9$ and $BC = CD = 4 + 8 = 12$. Since $C$ lies on $\overline{BE}$, $BE = BC + CE = 12 + 9 = 21$.

Choice A is incorrect. This is the length of $\overline{BC}$, which is only part of $\overline{BE}$.

Choice B is incorrect. This assumes $C$ is the midpoint of $\overline{BE}$, so $BE = 2(CE) = 2(9)$. But $\overline{BC}$ corresponds to $\overline{DC}$, not to $\overline{CE}$, and $BC = 12$.

Choice D is incorrect. This pairs $A$ with $D$ and $B$ with $E$, as if the statement were $\triangle ABC \cong \triangle DEC$. Then $2x + 1 = x + 8$ gives $x = 7$ and $CE = 21$, and taking $BC = CE$ gives $BE = 42$. The order of the letters in the given statement shows that $A$ corresponds to $E$.

## Right triangles and trigonometry

### M-0451 · Right triangles and trigonometry · easy

> In the equation $\sin(x^\circ) = \cos(32^\circ)$, $x$ is a number between $0$ and $90$. What is the value of $x$?

**Answer (grid-in): 58**

For an acute angle, the sine of the angle equals the cosine of its complement: $\sin(x^\circ) = \cos((90 - x)^\circ)$. Since $\sin(x^\circ) = \cos(32^\circ)$, the angles $x^\circ$ and $32^\circ$ are complementary, so $x + 32 = 90$ and $x = 58$. You can picture this in a right triangle whose acute angles measure $58^\circ$ and $32^\circ$: the leg opposite the $58^\circ$ angle is the leg adjacent to the $32^\circ$ angle, so $\sin(58^\circ) = \cos(32^\circ)$.

### M-0461 · Right triangles and trigonometry · medium

> In right triangle $JKL$, the measure of angle $K$ is $90^\circ$ and the measure of angle $J$ is $30^\circ$. If $JK = 12$, what is the length of $\overline{JL}$?

- **A)** $4\sqrt{3}$
- **B)** $8\sqrt{3}$
- **C)** $12\sqrt{3}$
- **D)** $24$

**Answer: B**

Choice B is correct. Angle $L$ measures $180^\circ - 90^\circ - 30^\circ = 60^\circ$, so triangle $JKL$ is a $30^\circ$-$60^\circ$-$90^\circ$ triangle. Its side lengths are in the ratio $1 : \sqrt{3} : 2$, where the shorter leg is opposite the $30^\circ$ angle, the longer leg is opposite the $60^\circ$ angle, and the hypotenuse is opposite the right angle. Side $\overline{JK}$ is opposite angle $L$, the $60^\circ$ angle, so $JK = 12$ is the longer leg. The shorter leg is $KL = \frac{12}{\sqrt{3}} = 4\sqrt{3}$. The hypotenuse $\overline{JL}$ is twice the shorter leg, so $JL = 2(4\sqrt{3}) = 8\sqrt{3}$.

Choice A is incorrect. This is $KL$, the shorter leg, not the hypotenuse.

Choice C is incorrect. This results from multiplying $JK$ by $\sqrt{3}$, which would give the longer leg if $\overline{JK}$ were the shorter leg. But $\overline{JK}$ is already the longer leg, and $\overline{JL}$ is the hypotenuse.

Choice D is incorrect. This results from treating $JK = 12$ as the shorter leg and doubling it. But $\overline{JK}$ is opposite the $60^\circ$ angle, so it is the longer leg.

### M-0471 · Right triangles and trigonometry · hard

*Figure: Right triangle ABC with altitude CD.* Triangle ABC with hypotenuse AB along the bottom, A at the left end and B at the right end, and the right angle at vertex C above AB. Segment CD goes straight down from C to point D on AB and is marked perpendicular to AB. Segment AD is labeled 9 and segment DB is labeled 16. Angle ACB is marked as a right angle.

> In the figure, angle $ACB$ is a right angle, $\overline{CD}$ is perpendicular to $\overline{AB}$, $AD = 9$, and $DB = 16$. What is the value of $\cos A$?

- **A)** $\frac{3}{5}$
- **B)** $\frac{3}{4}$
- **C)** $\frac{4}{5}$
- **D)** $\frac{4}{3}$

**Answer: A**

Choice A is correct. Right triangles $ADC$ and $ACB$ share angle $A$, so they are similar, and $\cos A$ is the same in both:

$\cos A = \frac{AD}{AC} = \frac{AC}{AB}$

Here $AB = 9 + 16 = 25$, so $\frac{9}{AC} = \frac{AC}{25}$, which gives $AC^2 = 225$ and $AC = 15$. Then $\cos A = \frac{AD}{AC} = \frac{9}{15} = \frac{3}{5}$.

(Another way: triangles $ADC$ and $CDB$ are also similar, so $\frac{AD}{CD} = \frac{CD}{DB}$, which gives $CD^2 = 9 \cdot 16 = 144$ and $CD = 12$. By the Pythagorean theorem, $AC = \sqrt{9^2 + 12^2} = 15$.)

Choice B is incorrect. This is $\frac{AD}{CD} = \frac{9}{12}$, the adjacent leg divided by the opposite leg. That ratio is the reciprocal of $\tan A$, not $\cos A$.

Choice C is incorrect. This is $\sin A = \frac{CD}{AC} = \frac{12}{15}$, which uses the side opposite angle $A$ instead of the side adjacent to it.

Choice D is incorrect. This is $\tan A = \frac{CD}{AD} = \frac{12}{9}$, the opposite leg divided by the adjacent leg.

## Circles

### M-0481 · Circles · easy

*Figure: Central angle and inscribed angle.* A circle with center O. Points A and B are on the lower part of the circle, and point C is at the top of the circle, on the major arc AB. Radii OA and OB are drawn, and angle AOB is labeled 110 degrees. Chords CA and CB are drawn, forming angle ACB, which is marked with an arc but has no label.

> In the figure, points $A$, $B$ and $C$ lie on the circle with center $O$, and the measure of angle $AOB$ is $110^\circ$. What is the measure, in degrees, of angle $ACB$?

**Answer (grid-in): 55**

Angle $AOB$ is a central angle and angle $ACB$ is an inscribed angle, and both intercept the same arc, minor arc $AB$. The measure of an inscribed angle is half the measure of the central angle that intercepts the same arc. So the measure of angle $ACB$ is $\frac{110^\circ}{2} = 55^\circ$.

### M-0491 · Circles · medium

*Figure: Inscribed and central angles.* A circle with center O. Points A, B, and C lie on the circle. A and B are on the lower part of the circle, and C is near the top, on the arc opposite chord AB. Segments CA and CB form angle ACB, which is marked 40 degrees. Radii OA and OB and chord AB form triangle OAB.

> In the figure, points $A$, $B$, and $C$ lie on the circle with center $O$. The measure of angle $ACB$ is $40^\circ$. What is the measure of angle $OAB$?

- **A)** $50^\circ$
- **B)** $70^\circ$
- **C)** $80^\circ$
- **D)** $100^\circ$

**Answer: A**

Choice A is correct. Inscribed angle $ACB$ and central angle $AOB$ intercept the same arc, $AB$, so the central angle is twice the inscribed angle: angle $AOB$ measures $2 \cdot 40^\circ = 80^\circ$. Segments $OA$ and $OB$ are both radii, so they are equal in length. That makes triangle $OAB$ isosceles, and its base angles $OAB$ and $OBA$ are equal. The angles of a triangle add to $180^\circ$, so each base angle measures $\frac{180^\circ - 80^\circ}{2} = 50^\circ$.

Choice B is incorrect. This uses $40^\circ$ as the measure of angle $AOB$ instead of doubling the inscribed angle, giving $\frac{180^\circ - 40^\circ}{2} = 70^\circ$.

Choice C is incorrect. This is the measure of central angle $AOB$, not angle $OAB$.

Choice D is incorrect. This is $180^\circ - 80^\circ$, the sum of angles $OAB$ and $OBA$. That sum still needs to be split equally between the two angles.

### M-0501 · Circles · hard

*Figure: Circle with inscribed angle ACB.* A circle with center O. Points A, B, and C lie on the circle. A and B are on the lower part of the circle, with A on the left and B on the right, and C is at the top of the circle. Segments CA and CB are drawn, and angle ACB is labeled 30 degrees. Minor arc AB, the short arc along the bottom of the circle between A and B, is highlighted. Point C is not on minor arc AB.

> In the figure, points $A$, $B$, and $C$ lie on the circle with center $O$. The measure of angle $ACB$ is $30^\circ$, and the length of minor arc $AB$ is $4\pi$. What is the radius of the circle?

- **A)** $2\sqrt{6}$
- **B)** $12$
- **C)** $24$
- **D)** $48$

**Answer: B**

Choice B is correct. Angle $ACB$ is an inscribed angle that intercepts minor arc $AB$, so the central angle $AOB$, which intercepts the same arc, is twice as large: $2(30^\circ) = 60^\circ$. An arc with a $60^\circ$ central angle is $\frac{60}{360} = \frac{1}{6}$ of the whole circle, so its length is $\frac{1}{6}(2\pi r) = \frac{\pi r}{3}$. Setting $\frac{\pi r}{3} = 4\pi$ gives $r = 12$.

Choice A is incorrect. This uses the formula for the area of a sector, $\frac{1}{6}\pi r^2 = 4\pi$, instead of the formula for the length of an arc.

Choice C is incorrect. This uses $30^\circ$ as the central angle, $\frac{30}{360}(2\pi r) = 4\pi$. The central angle is twice the inscribed angle, not equal to it.

Choice D is incorrect. This halves the inscribed angle to get a $15^\circ$ central angle. The central angle is twice the inscribed angle, not half of it.

# The full set

## Equivalent expressions (M-0091 to M-0120)

### M-0091 · Equivalent expressions · easy

> A vendor at a farmers market sells $x$ jars of honey in a day. The vendor's revenue, in dollars, is $-x^2 + 24x$, and the vendor's cost, in dollars, is $4x + 18$. Profit is revenue minus cost. Which expression represents the vendor's profit, in dollars, for the day?

- **A)** $-x^2 + 20x + 18$
- **B)** $-x^2 + 20x - 18$
- **C)** $-x^2 + 28x - 18$
- **D)** $-x^2 + 28x + 18$

**Answer: B**

Choice B is correct. Profit is revenue minus cost: $(-x^2 + 24x) - (4x + 18)$. Distributing the negative sign to both terms of the cost gives $-x^2 + 24x - 4x - 18$, and combining like terms gives $-x^2 + 20x - 18$.

Choice A is incorrect. This subtracts $4x$ but not $18$. The negative sign must be distributed to both terms of the cost.

Choice C is incorrect. This adds $4x$ instead of subtracting it, which is a sign error.

Choice D is incorrect. This is revenue plus cost, $(-x^2 + 24x) + (4x + 18)$, not revenue minus cost.

### M-0092 · Equivalent expressions · easy

> Which expression is equivalent to $\sqrt[3]{x^5}$, where $x > 0$?

- **A)** $x^{\frac{3}{5}}$
- **B)** $x^{\frac{5}{3}}$
- **C)** $x^2$
- **D)** $x^{15}$

**Answer: B**

Choice B is correct. For $x > 0$, a root of a power can be written with a rational exponent: $\sqrt[n]{x^m} = x^{\frac{m}{n}}$. The exponent under the root, $5$, becomes the numerator, and the index of the root, $3$, becomes the denominator. So $\sqrt[3]{x^5} = x^{\frac{5}{3}}$.

Choice A is incorrect. This flips the fraction. The index of the root, $3$, belongs in the denominator, not the numerator.

Choice C is incorrect. This subtracts the index from the exponent, $5 - 3 = 2$, instead of dividing.

Choice D is incorrect. This multiplies the exponent by the index, $5 \cdot 3 = 15$, instead of dividing.

### M-0093 · Equivalent expressions · easy

> If $(3x - k)^2 = 9x^2 - 30x + 25$ for all values of $x$, where $k$ is a constant, what is the value of $k$?

**Answer (grid-in): 5**

Expanding the left side gives $(3x - k)^2 = (3x)^2 - 2(3x)(k) + k^2 = 9x^2 - 6kx + k^2$. For the equation to be true for all values of $x$, the coefficients of the $x$-terms must be equal: $-6k = -30$, so $k = 5$. This also matches the constant terms, since $k^2 = 5^2 = 25$.

The value $k = -5$ also gives $k^2 = 25$, but it would make the $x$-term $+30x$, so it does not work. The value of $k$ is $5$.

### M-0094 · Equivalent expressions · easy

> Which expression is equivalent to $\frac{2}{x} + \frac{5}{x + 1}$, where $x > 0$?

- **A)** $\frac{7}{2x + 1}$
- **B)** $\frac{7}{x(x + 1)}$
- **C)** $\frac{7x + 5}{x(x + 1)}$
- **D)** $\frac{7x + 2}{x(x + 1)}$

**Answer: D**

Choice D is correct. The common denominator is $x(x + 1)$. Rewrite each fraction with this denominator: $\frac{2}{x} = \frac{2(x + 1)}{x(x + 1)}$ and $\frac{5}{x + 1} = \frac{5x}{x(x + 1)}$. Adding the numerators gives $2(x + 1) + 5x = 2x + 2 + 5x = 7x + 2$, so the sum is $\frac{7x + 2}{x(x + 1)}$.

Choice A is incorrect. This adds the numerators, $2 + 5 = 7$, and adds the denominators, $x + (x + 1) = 2x + 1$. Fractions can't be added this way.

Choice B is incorrect. This uses the common denominator but adds the original numerators, $2 + 5 = 7$, without first multiplying each numerator by the factor its denominator was missing.

Choice C is incorrect. This multiplies each numerator by its own denominator instead of by the other fraction's denominator: $2x + 5(x + 1) = 7x + 5$.

### M-0095 · Equivalent expressions · easy

> Which expression is equivalent to $\frac{(x^3)^4}{x^2}$, where $x \neq 0$?

- **A)** $x^5$
- **B)** $x^6$
- **C)** $x^{10}$
- **D)** $x^{14}$

**Answer: C**

Choice C is correct. To raise a power to a power, multiply the exponents: $(x^3)^4 = x^{3 \cdot 4} = x^{12}$. To divide powers with the same base, subtract the exponents: $\frac{x^{12}}{x^2} = x^{12 - 2} = x^{10}$.

Choice A is incorrect. This adds the exponents $3$ and $4$ to get $x^7$ instead of multiplying them, and then subtracts $2$.

Choice B is incorrect. This divides the exponents, $12 \div 2 = 6$, instead of subtracting them.

Choice D is incorrect. This adds the exponents, $12 + 2 = 14$, instead of subtracting them.

### M-0096 · Equivalent expressions · easy

> A phone plan charges a monthly fee of $20$ dollars plus $8$ dollars for each gigabyte of data used over the plan's limit. The monthly cost $C$, in dollars, is $C = 20 + 8g$, where $g$ is the number of gigabytes used over the limit. Which equation gives $g$ in terms of $C$?

- **A)** $g = \frac{C - 20}{8}$
- **B)** $g = \frac{C + 20}{8}$
- **C)** $g = \frac{C}{8} - 20$
- **D)** $g = \frac{C - 8}{20}$

**Answer: A**

Choice A is correct. To solve $C = 20 + 8g$ for $g$, first subtract $20$ from both sides: $C - 20 = 8g$. Then divide both sides by $8$: $g = \frac{C - 20}{8}$.

Choice B is incorrect. This adds $20$ to $C$ instead of subtracting it. To undo adding $20$, subtract $20$ from both sides.

Choice C is incorrect. This divides $C$ by $8$ but leaves the $20$ undivided. Dividing both sides by $8$ divides every term, which would give $\frac{C}{8} - \frac{20}{8}$.

Choice D is incorrect. This switches the roles of $20$ and $8$: it subtracts the cost per gigabyte and divides by the monthly fee.

### M-0097 · Equivalent expressions · easy

> Which expression is equivalent to $3x^2 + 10x - 8$?

- **A)** $(3x - 2)(x + 4)$
- **B)** $(3x + 2)(x - 4)$
- **C)** $(3x - 4)(x + 2)$
- **D)** $(3x + 4)(x - 2)$

**Answer: A**

Choice A is correct. Look for two numbers whose product is $3 \cdot (-8) = -24$ and whose sum is $10$. These are $12$ and $-2$, so $3x^2 + 10x - 8 = 3x^2 + 12x - 2x - 8 = 3x(x + 4) - 2(x + 4) = (3x - 2)(x + 4)$. As a check, expanding $(3x - 2)(x + 4)$ gives $3x^2 + 12x - 2x - 8 = 3x^2 + 10x - 8$.

Choice B is incorrect. This switches the signs of the constants. Expanding it gives $3x^2 - 12x + 2x - 8 = 3x^2 - 10x - 8$, so the middle term has the wrong sign.

Choice C is incorrect. This uses the factor pair $-4$ and $2$ of $-8$ instead of $-2$ and $4$. Expanding it gives $3x^2 + 6x - 4x - 8 = 3x^2 + 2x - 8$. The first and last terms match, but the middle term does not.

Choice D is incorrect. This pairs $4$ and $-2$ with the wrong $x$-terms. Expanding it gives $3x^2 - 6x + 4x - 8 = 3x^2 - 2x - 8$, so the middle term is wrong.

### M-0098 · Equivalent expressions · easy

> The power output of a rooftop solar panel, in watts, $t$ hours after 6:00 a.m. on a sunny day is modeled by $P(t) = -10t^2 + 120t$, where $0 \le t \le 12$. Which equivalent form of the function shows the panel's maximum power output as a constant or coefficient?

- **A)** $P(t) = 120t - 10t^2$
- **B)** $P(t) = -10t(t - 12)$
- **C)** $P(t) = -10\left[(t - 6)^2 - 36\right]$
- **D)** $P(t) = -10(t - 6)^2 + 360$

**Answer: D**

Choice D is correct. A quadratic function in vertex form, $P(t) = a(t - h)^2 + k$, has its vertex at $(h, k)$. Because $a = -10$ is negative, the parabola opens downward, so $k$ is the maximum value. Expanding shows this form is equivalent to the original: $-10(t - 6)^2 + 360 = -10(t^2 - 12t + 36) + 360 = -10t^2 + 120t$. So this form shows the maximum power output, $360$ watts, as the constant $360$. The maximum occurs when $t = 6$, at noon.

Choice A is incorrect. This is the original expression with its terms reordered. The coefficient $120$ is not the maximum output; for example, $P(6) = 360$, which is greater than $120$.

Choice B is incorrect. This factored form shows $t = 0$ and $t = 12$, the times when the power output is $0$, not the maximum output.

Choice C is incorrect. This form shows $6$, the number of hours after 6:00 a.m. when the maximum occurs, but not the maximum output itself.

### M-0099 · Equivalent expressions · easy

> Which expression is equivalent to $(2x + 3)(x - 4)$?

- **A)** $2x^2 - 12$
- **B)** $2x^2 - 11x - 12$
- **C)** $2x^2 - 5x - 12$
- **D)** $2x^2 + 5x - 12$

**Answer: C**

Choice C is correct. Multiply each term of the first binomial by each term of the second: $2x \cdot x = 2x^2$, $2x \cdot (-4) = -8x$, $3 \cdot x = 3x$, and $3 \cdot (-4) = -12$. Combining the like terms $-8x$ and $3x$ gives $-5x$, so the product is $2x^2 - 5x - 12$.

Choice A is incorrect. This multiplies only the first terms and the last terms and leaves out the middle terms, $-8x$ and $3x$.

Choice B is incorrect. This treats $3 \cdot x$ as $-3x$, so the middle terms become $-8x - 3x = -11x$.

Choice D is incorrect. This is the product $(2x - 3)(x + 4)$: the signs of the two constant terms were switched.

### M-0100 · Equivalent expressions · easy

> If $3(x^2 + 2x - 1) - (x^2 - 4x) = ax^2 + bx + c$ for all values of $x$, where $a$, $b$, and $c$ are constants, what is the value of $a + b + c$?

**Answer (grid-in): 9**

Distribute the $3$ and the negative sign: $3(x^2 + 2x - 1) = 3x^2 + 6x - 3$ and $-(x^2 - 4x) = -x^2 + 4x$. Combining like terms gives $3x^2 - x^2 + 6x + 4x - 3 = 2x^2 + 10x - 3$. Matching coefficients, $a = 2$, $b = 10$, and $c = -3$, so $a + b + c = 2 + 10 + (-3) = 9$.

As a check, substituting $x = 1$ makes the right side equal to $a + b + c$, and the left side is $3(1 + 2 - 1) - (1 - 4) = 6 + 3 = 9$.

### M-0101 · Equivalent expressions · medium

> The expression $\frac{6x^2 + 5x - 1}{2x + 3}$ can be rewritten as $ax + b + \frac{k}{2x + 3}$, where $a$, $b$, and $k$ are constants and $x \neq -\frac{3}{2}$. What is the value of $k$?

**Answer (grid-in): 5**

Divide $6x^2 + 5x - 1$ by $2x + 3$. Since $6x^2 \div 2x = 3x$, the first term of the quotient is $3x$, and $3x(2x + 3) = 6x^2 + 9x$. Subtracting leaves $(6x^2 + 5x - 1) - (6x^2 + 9x) = -4x - 1$. Since $-4x \div 2x = -2$, the next term of the quotient is $-2$, and $-2(2x + 3) = -4x - 6$. Subtracting leaves $(-4x - 1) - (-4x - 6) = 5$. So $\frac{6x^2 + 5x - 1}{2x + 3} = 3x - 2 + \frac{5}{2x + 3}$, which means $a = 3$, $b = -2$, and $k = 5$.

### M-0102 · Equivalent expressions · medium

> If $x > 0$ and $y > 0$, which of the following is equivalent to $\frac{(2x^3y^{-2})^3}{4x^5y^{-4}}$?

- **A)** $\frac{x^4}{2y^2}$
- **B)** $2xy^5$
- **C)** $\frac{2x^4}{y^{10}}$
- **D)** $\frac{2x^4}{y^2}$

**Answer: D**

Choice D is correct. Raising a product to a power raises each factor to that power, and a power of a power multiplies the exponents: $(2x^3y^{-2})^3 = 2^3x^{9}y^{-6} = 8x^9y^{-6}$. Dividing powers with the same base subtracts the exponents: $\frac{8x^9y^{-6}}{4x^5y^{-4}} = 2x^{9 - 5}y^{-6 - (-4)} = 2x^4y^{-2}$. Since $y^{-2} = \frac{1}{y^2}$, this is $\frac{2x^4}{y^2}$.

Choice A is incorrect. This results from not cubing the coefficient $2$, which gives $\frac{2x^9y^{-6}}{4x^5y^{-4}} = \frac{x^4}{2y^2}$.

Choice B is incorrect. This results from adding $3$ to each exponent instead of multiplying each exponent by $3$. That makes the numerator $8x^6y$, and dividing by $4x^5y^{-4}$ gives $2xy^5$.

Choice C is incorrect. This results from adding the exponents of $y$ instead of subtracting them when dividing: $-6 + (-4) = -10$ instead of $-6 - (-4) = -2$.

### M-0103 · Equivalent expressions · medium

> Which of the following is equivalent to $12x^2 + 14x - 40$?

- **A)** $(3x - 4)(2x + 5)$
- **B)** $2(3x + 4)(2x - 5)$
- **C)** $2(3x - 4)(2x + 5)$
- **D)** $2(6x - 5)(x + 4)$

**Answer: C**

Choice C is correct. Each term has a common factor of $2$, so $12x^2 + 14x - 40 = 2(6x^2 + 7x - 20)$. To factor $6x^2 + 7x - 20$, look for two numbers whose product is $6 \cdot (-20) = -120$ and whose sum is $7$. These are $15$ and $-8$. Split the middle term and group: $6x^2 + 15x - 8x - 20 = 3x(2x + 5) - 4(2x + 5) = (3x - 4)(2x + 5)$. So the expression is equivalent to $2(3x - 4)(2x + 5)$.

Choice A is incorrect. This is the factored form of $6x^2 + 7x - 20$. It leaves out the common factor of $2$ that was pulled out first, so it equals only half of the given expression.

Choice B is incorrect. The signs in the binomials are switched: $2(3x + 4)(2x - 5) = 2(6x^2 - 7x - 20) = 12x^2 - 14x - 40$, which has the wrong sign on the $x$-term.

Choice D is incorrect. This form gives the correct first and last terms, but its middle term is wrong: $2(6x - 5)(x + 4) = 2(6x^2 + 19x - 20) = 12x^2 + 38x - 40$.

### M-0104 · Equivalent expressions · medium

> Which of the following is equivalent to $\frac{3}{x - 2} - \frac{x + 4}{x^2 - 4}$ for $x > 2$?

- **A)** $\frac{2x - 2}{x^2 - 4}$
- **B)** $\frac{2x + 2}{x^2 - 4}$
- **C)** $\frac{2x + 10}{x^2 - 4}$
- **D)** $\frac{-x - 1}{x^2 - 4}$

**Answer: B**

Choice B is correct. The denominator $x^2 - 4$ is a difference of squares, $(x - 2)(x + 2)$, so it works as a common denominator for both fractions. Multiply the first fraction by $\frac{x + 2}{x + 2}$: $\frac{3(x + 2)}{x^2 - 4} - \frac{x + 4}{x^2 - 4} = \frac{3x + 6 - (x + 4)}{x^2 - 4}$. Distributing the subtraction gives $3x + 6 - x - 4 = 2x + 2$, so the expression is equivalent to $\frac{2x + 2}{x^2 - 4}$.

Choice A is incorrect. This results from multiplying only the $x$ in $x + 2$ by $3$, writing $3(x + 2)$ as $3x + 2$ instead of $3x + 6$.

Choice C is incorrect. This results from subtracting only the $x$ in $x + 4$, which gives $3x + 6 - x + 4 = 2x + 10$. The subtraction applies to the whole numerator, so the $4$ must be subtracted too.

Choice D is incorrect. This results from subtracting the numerators without first rewriting $\frac{3}{x - 2}$ over the common denominator, which gives $3 - (x + 4) = -x - 1$.

### M-0105 · Equivalent expressions · medium

> In the equation $(2x + a)(bx - 3) = 10x^2 + cx - 12$, $a$, $b$, and $c$ are constants. If the equation is true for all values of $x$, what is the value of $c$?

**Answer (grid-in): 14**

Expand the left side: $(2x + a)(bx - 3) = 2bx^2 - 6x + abx - 3a = 2bx^2 + (ab - 6)x - 3a$. Because the equation is true for all values of $x$, the coefficients of matching terms on the two sides must be equal. The $x^2$-terms give $2b = 10$, so $b = 5$. The constant terms give $-3a = -12$, so $a = 4$. The $x$-terms give $c = ab - 6 = (4)(5) - 6 = 14$.

### M-0106 · Equivalent expressions · medium

> For $x > 0$, which of the following is equivalent to $\frac{\sqrt[3]{x^2} \cdot x^{\frac{3}{2}}}{\sqrt{x}}$?

- **A)** $\sqrt{x}$
- **B)** $x\sqrt[3]{x^2}$
- **C)** $x^2\sqrt[6]{x}$
- **D)** $x^2\sqrt{x}$

**Answer: B**

Choice B is correct. Write each radical as a power with a rational exponent: $\sqrt[3]{x^2} = x^{\frac{2}{3}}$ and $\sqrt{x} = x^{\frac{1}{2}}$. When you multiply powers of $x$ you add the exponents, and when you divide you subtract them: $\frac{2}{3} + \frac{3}{2} - \frac{1}{2} = \frac{2}{3} + 1 = \frac{5}{3}$. So the expression equals $x^{\frac{5}{3}} = x^1 \cdot x^{\frac{2}{3}} = x\sqrt[3]{x^2}$.

Choice A is incorrect. This results from multiplying the exponents $\frac{2}{3}$ and $\frac{3}{2}$ instead of adding them, which gives $x^1$, and then dividing by $x^{\frac{1}{2}}$ to get $x^{\frac{1}{2}} = \sqrt{x}$.

Choice C is incorrect. This is $x^{\frac{13}{6}}$, the product of the two factors in the numerator, $x^{\frac{2}{3} + \frac{3}{2}}$. It leaves out the division by $\sqrt{x}$.

Choice D is incorrect. This results from rewriting $\sqrt[3]{x^2}$ as $x^{\frac{3}{2}}$ instead of $x^{\frac{2}{3}}$, which gives $x^{\frac{3}{2} + \frac{3}{2} - \frac{1}{2}} = x^{\frac{5}{2}} = x^2\sqrt{x}$.

### M-0107 · Equivalent expressions · medium

> Which of the following is equivalent to $(3x - 4)^2 - (x^2 - 5x)$?

- **A)** $8x^2 - 19x + 16$
- **B)** $8x^2 - 19x - 16$
- **C)** $8x^2 - 29x + 16$
- **D)** $8x^2 + 5x + 16$

**Answer: A**

Choice A is correct. First expand the square: $(3x - 4)^2 = (3x - 4)(3x - 4) = 9x^2 - 12x - 12x + 16 = 9x^2 - 24x + 16$. Then subtract the second expression by changing the sign of each of its terms: $9x^2 - 24x + 16 - x^2 + 5x$. Combining like terms gives $8x^2 - 19x + 16$.

Choice B is incorrect. This results from taking the last term of $(3x - 4)^2$ as $-16$. The product $(-4)(-4)$ is positive $16$.

Choice C is incorrect. This results from not distributing the subtraction to the $-5x$ term: subtracting $-5x$ means adding $5x$, but this choice subtracts $5x$ instead.

Choice D is incorrect. This results from writing $(3x - 4)^2$ as $9x^2 + 16$, which leaves out the middle term $-24x$.

### M-0108 · Equivalent expressions · medium

> A coffee roaster models its weekly profit, in dollars, from a specialty blend as $P(x) = -2x^2 + 120x - 1{,}000$, where $x$ is the price of the blend, in dollars per pound. Which of the following is an equivalent form of $P(x)$ that displays the maximum weekly profit as a constant or coefficient?

- **A)** $P(x) = -2(x - 10)(x - 50)$
- **B)** $P(x) = -2(x - 30)^2 - 100$
- **C)** $P(x) = -2(x - 30)^2 + 800$
- **D)** $P(x) = -2(x + 30)^2 + 800$

**Answer: C**

Choice C is correct. To write $P(x)$ in vertex form, factor $-2$ out of the first two terms: $P(x) = -2(x^2 - 60x) - 1{,}000$. Half of $-60$ is $-30$, and $(-30)^2 = 900$, so add and subtract $900$ inside the parentheses: $P(x) = -2(x^2 - 60x + 900 - 900) - 1{,}000 = -2(x - 30)^2 + 1{,}800 - 1{,}000 = -2(x - 30)^2 + 800$. Because the coefficient $-2$ is negative, the graph of $P$ opens downward, so the greatest value of $P(x)$ is $800$, reached when $x = 30$. This form shows the maximum weekly profit, $800$ dollars, as a constant.

Choice A is incorrect. This form is equivalent to $P(x)$, but it shows the prices, $10$ and $50$ dollars per pound, at which the profit is $0$. It doesn't show the maximum profit.

Choice B is incorrect. This results from adding $900$ outside the parentheses to balance the $900$ added inside, forgetting that the $900$ inside is multiplied by $-2$. The correct adjustment is to add $1{,}800$. Expanding $-2(x - 30)^2 - 100$ gives $-2x^2 + 120x - 1{,}900$, which is not equivalent to $P(x)$.

Choice D is incorrect. The sign inside the parentheses is wrong. Expanding $-2(x + 30)^2 + 800$ gives $-2x^2 - 120x - 1{,}000$, which is not equivalent to $P(x)$.

### M-0109 · Equivalent expressions · medium

> A concert venue usually sells $400$ tickets at $60$ dollars each. For each $2$-dollar decrease in the ticket price, the venue expects to sell $25$ more tickets. Which expression represents the expected ticket revenue, in dollars, after $x$ such price decreases?

- **A)** $-50x^2 + 700x + 24{,}000$
- **B)** $-50x^2 - 700x + 24{,}000$
- **C)** $-50x^2 + 1{,}500x + 24{,}000$
- **D)** $-50x^2 + 24{,}000$

**Answer: A**

Choice A is correct. After $x$ decreases of $2$ dollars each, the ticket price is $60 - 2x$ dollars and the number of tickets sold is $400 + 25x$. Revenue is the price times the number of tickets: $(60 - 2x)(400 + 25x)$. Multiplying each term of the first binomial by each term of the second gives $24{,}000 + 1{,}500x - 800x - 50x^2$. Combining the $x$-terms gives $-50x^2 + 700x + 24{,}000$.

Choice B is incorrect. This results from combining the $x$-terms with the signs reversed, as $800x - 1{,}500x = -700x$. The products are $60 \cdot 25x = 1{,}500x$ and $(-2x)(400) = -800x$, which combine to $700x$.

Choice C is incorrect. This results from leaving out the product $(-2x)(400) = -800x$ and keeping only one of the two middle products.

Choice D is incorrect. This results from multiplying only the first terms, $60 \cdot 400$, and the last terms, $(-2x)(25x)$, and leaving out both middle products.

### M-0110 · Equivalent expressions · medium

> A car rental company charges a one-time fee of $20$ dollars, plus $35$ dollars per day, plus $0.25$ dollar per mile driven. The total charge is $C$ dollars for renting a car for $d$ days and driving it $m$ miles. Which equation correctly expresses $m$ in terms of $C$ and $d$?

- **A)** $m = \frac{C - 35d - 20}{4}$
- **B)** $m = 4C - 35d - 20$
- **C)** $m = 4C - 140d - 20$
- **D)** $m = 4C - 140d - 80$

**Answer: D**

Choice D is correct. The total charge is the $20$-dollar fee plus $35$ dollars for each of the $d$ days plus $0.25$ dollar for each of the $m$ miles, so $C = 20 + 35d + 0.25m$. Subtract $20$ and $35d$ from both sides to get $C - 35d - 20 = 0.25m$. Dividing both sides by $0.25$ is the same as multiplying them by $4$, so $m = 4(C - 35d - 20)$. Distributing the $4$ to every term gives $m = 4C - 140d - 80$.

Choice A is incorrect. This results from dividing $C - 35d - 20$ by $4$ instead of by $0.25$. Dividing by $4$ is the same as multiplying by $0.25$, so it doesn't undo the multiplication by $0.25$.

Choice B is incorrect. This results from multiplying only $C$ by $4$ and not distributing the $4$ to the $35d$ and $20$ terms.

Choice C is incorrect. This results from distributing the $4$ to the $35d$ term but not to the $20$-dollar fee, which should become $80$.

### M-0111 · Equivalent expressions · hard

> For all positive values of $x$ and $y$, $\frac{(x^a y^3)^2}{x^3 y^b} = \frac{x^5}{y^4}$, where $a$ and $b$ are constants. What is the value of $a + b$?

- **A)** $6$
- **B)** $14$
- **C)** $15$
- **D)** $18$

**Answer: B**

Choice B is correct. Raising a power to a power multiplies the exponents, so $(x^a y^3)^2 = x^{2a} y^6$. Dividing powers with the same base subtracts the exponents, so $\frac{x^{2a} y^6}{x^3 y^b} = x^{2a - 3} y^{6 - b}$. The right side is $\frac{x^5}{y^4} = x^5 y^{-4}$. Matching the exponents of $x$ gives $2a - 3 = 5$, so $a = 4$. Matching the exponents of $y$ gives $6 - b = -4$, so $b = 10$. Therefore, $a + b = 4 + 10 = 14$.

Choice A is incorrect. This treats $\frac{x^5}{y^4}$ as $x^5 y^4$ and solves $6 - b = 4$ to get $b = 2$. Because $y^4$ is in the denominator, the exponent of $y$ is $-4$.

Choice C is incorrect. This adds the exponents when raising a power to a power, writing $(x^a)^2$ as $x^{a + 2}$ and $(y^3)^2$ as $y^5$. That gives $a = 6$ and $b = 9$.

Choice D is incorrect. This applies the exponent $2$ to $y^3$ but not to $x^a$, so it solves $a - 3 = 5$ and gets $a = 8$.

### M-0112 · Equivalent expressions · hard

> A painter mixes $a$ gallons of paint that is $p\%$ pigment with $b$ gallons of paint that is $q\%$ pigment. The mixture is $c\%$ pigment, where $c = \frac{ap + bq}{a + b}$. Which equation correctly gives $b$ in terms of $a$, $c$, $p$, and $q$?

- **A)** $b = \frac{a(p - c)}{c - q}$
- **B)** $b = \frac{a(c - p)}{c - q}$
- **C)** $b = \frac{a(p - c)}{c + q}$
- **D)** $b = \frac{a(p - c)}{1 - q}$

**Answer: A**

Choice A is correct. Multiplying both sides of $c = \frac{ap + bq}{a + b}$ by $a + b$ gives $c(a + b) = ap + bq$, or $ca + cb = ap + bq$. Move the terms with $b$ to one side and the other terms to the other side: $cb - bq = ap - ca$. Factoring $b$ out of the left side and $a$ out of the right side gives $b(c - q) = a(p - c)$. Dividing both sides by $c - q$ gives $b = \frac{a(p - c)}{c - q}$.

Choice B is incorrect. This comes from a sign error when moving $ca$ to the other side, which puts $a(c - p)$ in the numerator instead of $a(p - c)$.

Choice C is incorrect. This comes from a sign error when factoring $b$ out of $cb - bq$. The result is $b(c - q)$, not $b(c + q)$.

Choice D is incorrect. This multiplies only $a$ by $c$, writing $c(a + b)$ as $ca + b$ instead of $ca + cb$.

### M-0113 · Equivalent expressions · hard

> For all $x \neq -4$, $\frac{2x^2 + 5x + c}{x + 4} = 2x + m + \frac{7}{x + 4}$, where $c$ and $m$ are constants. What is the value of $c$?

- **A)** $-19$
- **B)** $-12$
- **C)** $-5$
- **D)** $19$

**Answer: C**

Choice C is correct. Multiplying both sides by $x + 4$ gives $2x^2 + 5x + c = (x + 4)(2x + m) + 7$. Expanding the right side gives $2x^2 + mx + 8x + 4m + 7$, or $2x^2 + (m + 8)x + (4m + 7)$. Matching the $x$ terms gives $m + 8 = 5$, so $m = -3$. Matching the constant terms gives $c = 4m + 7 = 4(-3) + 7 = -5$.

Choice A is incorrect. This subtracts the remainder instead of adding it, using $c = 4m - 7 = -12 - 7 = -19$.

Choice B is incorrect. This leaves out the remainder and uses $c = 4m = -12$. After both sides are multiplied by $x + 4$, the remainder $7$ is still part of the right side.

Choice D is incorrect. This comes from a sign error when solving $m + 8 = 5$, which gives $m = 3$ instead of $m = -3$, and then $c = 4(3) + 7 = 19$.

### M-0114 · Equivalent expressions · hard

> The product $(x^2 - 3x + 2)(2x^2 + kx - 1)$, where $k$ is a constant, is written as a polynomial in standard form. The coefficient of $x^2$ in this polynomial is $-9$. What is the coefficient of $x^3$?

**Answer (grid-in): -2**

There's no need to expand the whole product. Only the terms that produce $x^2$ and $x^3$ matter. The $x^2$ terms are $x^2 \cdot (-1) = -x^2$, $(-3x)(kx) = -3kx^2$, and $2 \cdot 2x^2 = 4x^2$, so the coefficient of $x^2$ is $-1 - 3k + 4 = 3 - 3k$. Setting $3 - 3k = -9$ gives $-3k = -12$, so $k = 4$. The $x^3$ terms are $x^2 \cdot kx = kx^3$ and $(-3x)(2x^2) = -6x^3$, so the coefficient of $x^3$ is $k - 6 = 4 - 6 = -2$.

### M-0115 · Equivalent expressions · hard

> Engineers on a bridge construction project model the height, in meters, of an arch above the water as $h(x) = -0.02x^2 + 1.6x + 4$, where $x$ is the horizontal distance, in meters, from one end of the arch. Which of the following is equivalent to $h(x)$ and displays the arch's maximum height as a constant or coefficient?

- **A)** $h(x) = -0.02x(x - 80) + 4$
- **B)** $h(x) = -0.02(x - 40)^2 + 36$
- **C)** $h(x) = -0.02(x - 40)^2 + 4$
- **D)** $h(x) = -0.02(x - 40)^2 - 28$

**Answer: B**

Choice B is correct. Write $h(x)$ in vertex form by completing the square. Factor $-0.02$ out of the first two terms: $h(x) = -0.02(x^2 - 80x) + 4$. Half of $-80$ is $-40$, and $(-40)^2 = 1{,}600$. Adding $1{,}600$ inside the parentheses changes the value of $h(x)$ by $-0.02(1{,}600) = -32$, so $32$ must also be added outside: $h(x) = -0.02(x^2 - 80x + 1{,}600) + 32 + 4 = -0.02(x - 40)^2 + 36$. Since $-0.02(x - 40)^2$ is never positive, the greatest value of $h(x)$ is $36$, reached when $x = 40$. This form displays the maximum height, $36$ meters, as its constant term.

Choice A is incorrect. This form is equivalent to $h(x)$, because $-0.02x(x - 80) + 4 = -0.02x^2 + 1.6x + 4$. However, its constants show only that the arch is $4$ meters above the water when $x = 0$ and when $x = 80$. The maximum height, $36$ meters, doesn't appear in it.

Choice C is incorrect. This completes the square inside the parentheses but doesn't make up for adding $1{,}600$ there, so $32$ is never added to the constant $4$. This form isn't equivalent to $h(x)$.

Choice D is incorrect. This makes up for adding $1{,}600$ inside the parentheses with the wrong sign, subtracting $32$ from $4$ instead of adding it. This form isn't equivalent to $h(x)$.

### M-0116 · Equivalent expressions · hard

> For all $x > 3$, $\frac{k}{x - 3} + \frac{2}{x + 3} = \frac{5x - 9}{2x^2 - 18}$, where $k$ is a constant. What is the value of $k$?

**Answer (grid-in): 1/2 (or .5, 0.5)**

Write the left side over the common denominator $(x - 3)(x + 3) = x^2 - 9$: $\frac{k}{x - 3} + \frac{2}{x + 3} = \frac{k(x + 3) + 2(x - 3)}{x^2 - 9} = \frac{(k + 2)x + (3k - 6)}{x^2 - 9}$. The denominator on the right side is $2x^2 - 18 = 2(x^2 - 9)$, so multiply the numerator and denominator of the left side by $2$: $\frac{(2k + 4)x + (6k - 12)}{2x^2 - 18}$. For this to equal $\frac{5x - 9}{2x^2 - 18}$ for all $x > 3$, the numerators must be equal. Matching the $x$ terms gives $2k + 4 = 5$, so $k = \frac{1}{2}$. Matching the constant terms gives $6k - 12 = -9$, which also gives $k = \frac{1}{2}$. So the value of $k$ is $\frac{1}{2}$, or $0.5$.

### M-0117 · Equivalent expressions · hard

> In the equation $(ax - 2)^2 - (x + 5)^2 = (kx + 3)(4x - 7)$, $a$ and $k$ are positive constants. If the equation is true for all values of $x$, what is the value of $k$?

- **A)** $\frac{12}{7}$
- **B)** $2$
- **C)** $5$
- **D)** $6$

**Answer: D**

Choice D is correct. The left side is a difference of two squares, $A^2 - B^2$, with $A = ax - 2$ and $B = x + 5$, so it factors as $(A - B)(A + B)$. Here $A - B = (ax - 2) - (x + 5) = (a - 1)x - 7$ and $A + B = (ax - 2) + (x + 5) = (a + 1)x + 3$. So the equation says $((a - 1)x - 7)((a + 1)x + 3) = (kx + 3)(4x - 7)$ for all $x$. Match the factors by their constant terms. The factor ending in $-7$ must be $4x - 7$, so $a - 1 = 4$ and $a = 5$. The factor ending in $+3$ must be $kx + 3$, so $k = a + 1 = 6$. As a check, $(5x - 2)^2 - (x + 5)^2 = (25x^2 - 20x + 4) - (x^2 + 10x + 25) = 24x^2 - 30x - 21$, and $(6x + 3)(4x - 7) = 24x^2 - 42x + 12x - 21 = 24x^2 - 30x - 21$. (Expanding both sides and comparing coefficients gives $a^2 - 1 = 4k$ and $4a + 10 = 7k - 12$, which lead to the same answer. The condition that $a$ is positive rules out the other solution, $a = -\frac{19}{7}$.)

Choice A is incorrect. This comes from squaring each binomial term by term, as if $(ax - 2)^2 = a^2x^2 + 4$ and $(x + 5)^2 = x^2 + 25$. Dropping the middle terms leaves no $x$-term on the left, so setting the $x$-coefficient on the right, $12 - 7k$, equal to $0$ gives $k = \frac{12}{7}$.

Choice B is incorrect. This comes from a sign slip when expanding $-(x + 5)^2$ as $-x^2 + 10x - 25$ instead of $-x^2 - 10x - 25$. Comparing coefficients then gives $a = 3$ and $k = 2$. The same value comes from pairing the factors in the order they are written, $(a - 1)x - 7$ with $kx + 3$, without checking that the constant terms agree, which gives $a + 1 = 4$ and $k = a - 1 = 2$.

Choice C is incorrect. This is the value of $a$, not $k$. Matching $(a - 1)x - 7$ with $4x - 7$ gives $a = 5$, but $k$ is the coefficient of $x$ in the other factor, $a + 1 = 6$.

### M-0118 · Equivalent expressions · hard

> A delivery van drove $60$ miles on a highway at $x$ miles per gallon of fuel and then $30$ miles in a city at $x - 8$ miles per gallon. The van's fuel efficiency for the whole trip is the total distance divided by the total fuel used. Which expression gives this fuel efficiency, in miles per gallon?

- **A)** $\frac{3x(x - 8)}{3x - 16}$
- **B)** $\frac{x(x - 8)}{x - 4}$
- **C)** $\frac{3x - 16}{3x(x - 8)}$
- **D)** $x - 4$

**Answer: A**

Choice A is correct. The van used $\frac{60}{x}$ gallons on the highway and $\frac{30}{x - 8}$ gallons in the city. Over the common denominator $x(x - 8)$, the total fuel used is $\frac{60}{x} + \frac{30}{x - 8} = \frac{60(x - 8) + 30x}{x(x - 8)} = \frac{90x - 480}{x(x - 8)}$ gallons. The fuel efficiency for the whole $90$-mile trip is $90 \div \frac{90x - 480}{x(x - 8)} = \frac{90x(x - 8)}{90x - 480}$. Since $90 = 30 \cdot 3$ and $90x - 480 = 30(3x - 16)$, dividing the numerator and denominator by $30$ gives $\frac{3x(x - 8)}{3x - 16}$.

Choice B is incorrect. This equals $\frac{2}{\frac{1}{x} + \frac{1}{x - 8}}$, which would be the fuel efficiency if the van had driven the same distance at each rate. The van drove twice as far on the highway as in the city.

Choice C is incorrect. This is the total fuel used divided by the total distance, which gives gallons per mile. It is the reciprocal of the fuel efficiency.

Choice D is incorrect. This is the average of $x$ and $x - 8$. Averaging the two rates ignores that the van drove different distances, and used different amounts of fuel, at each rate.

### M-0119 · Equivalent expressions · hard

> For all values of $x$, $(2x - 3)(ax^2 + bx + c) = 6x^3 - 7x^2 - 7x + 6$, where $a$, $b$, and $c$ are constants. What is the value of $a + b + c$?

- **A)** $-\frac{5}{2}$
- **B)** $-2$
- **C)** $2$
- **D)** $6$

**Answer: C**

Choice C is correct. Because the equation is true for all values of $x$, it is true when $x = 1$. When $x = 1$, the quadratic factor becomes $a + b + c$, so $(2 - 3)(a + b + c) = 6 - 7 - 7 + 6$. This gives $-(a + b + c) = -2$, so $a + b + c = 2$. You can confirm this by matching coefficients. Expanding the left side gives $2ax^3 + (2b - 3a)x^2 + (2c - 3b)x - 3c$. From the $x^3$ terms, $2a = 6$, so $a = 3$. From the $x^2$ terms, $2b - 9 = -7$, so $b = 1$. From the constant terms, $-3c = 6$, so $c = -2$. The $x$ terms check: $2(-2) - 3(1) = -7$. So $a + b + c = 3 + 1 - 2 = 2$.

Choice A is incorrect. This comes from matching the $x^2$ terms as $2b = -7$, which leaves out the $-3ax^2$ term that comes from multiplying $-3$ by $ax^2$. That gives $b = -\frac{7}{2}$ and a sum of $3 - \frac{7}{2} - 2 = -\frac{5}{2}$.

Choice B is incorrect. This is the value of the right side when $x = 1$. That value equals $(2 - 3)(a + b + c)$, or $-(a + b + c)$, so it still has to be divided by $-1$.

Choice D is incorrect. This comes from a sign error when matching the constant terms. The equation $-3c = 6$ gives $c = -2$, not $c = 2$, and using $c = 2$ gives $3 + 1 + 2 = 6$.

### M-0120 · Equivalent expressions · hard

> For all $x > 0$, $\frac{\sqrt[3]{x^k}}{x\sqrt{x}} = \sqrt[6]{x}$, where $k$ is a constant. What is the value of $k$?

**Answer (grid-in): 5**

Rewrite each part with rational exponents. Since $\sqrt[3]{x^k} = x^{\frac{k}{3}}$ and $x\sqrt{x} = x^1 \cdot x^{\frac{1}{2}} = x^{\frac{3}{2}}$, the left side is $\frac{x^{\frac{k}{3}}}{x^{\frac{3}{2}}} = x^{\frac{k}{3} - \frac{3}{2}}$. The right side is $\sqrt[6]{x} = x^{\frac{1}{6}}$. For the two sides to be equal for all $x > 0$, the exponents must be equal: $\frac{k}{3} - \frac{3}{2} = \frac{1}{6}$. Adding $\frac{3}{2}$, or $\frac{9}{6}$, to both sides gives $\frac{k}{3} = \frac{10}{6} = \frac{5}{3}$, so $k = 5$.

## Nonlinear equations in one variable and systems of equations in two variables (M-0121 to M-0150)

### M-0121 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What are the solutions to the equation $x^2 - 6x + 4 = 0$?

- **A)** $-3 \pm \sqrt{5}$
- **B)** $3 \pm \sqrt{5}$
- **C)** $3 \pm \sqrt{13}$
- **D)** $3 \pm 2\sqrt{5}$

**Answer: B**

Choice B is correct. Use the quadratic formula with $a = 1$, $b = -6$ and $c = 4$: $x = \frac{-b \pm \sqrt{b^2 - 4ac}}{2a} = \frac{6 \pm \sqrt{36 - 16}}{2} = \frac{6 \pm \sqrt{20}}{2}$. Since $\sqrt{20} = \sqrt{4 \cdot 5} = 2\sqrt{5}$, this is $\frac{6 \pm 2\sqrt{5}}{2} = 3 \pm \sqrt{5}$. Completing the square gives the same result: $x^2 - 6x = -4$, so $x^2 - 6x + 9 = 5$, which means $(x - 3)^2 = 5$ and $x = 3 \pm \sqrt{5}$.

Choice A is incorrect. This comes from putting $b = -6$ in the numerator instead of $-b = 6$, which gives $\frac{-6 \pm 2\sqrt{5}}{2} = -3 \pm \sqrt{5}$.

Choice C is incorrect. This comes from a sign error when completing the square: moving the $4$ to the right side as $+4$ instead of $-4$ gives $x^2 - 6x + 9 = 13$, so $(x - 3)^2 = 13$.

Choice D is incorrect. This comes from dividing only the $6$ by $2$ in $\frac{6 \pm 2\sqrt{5}}{2}$ and forgetting to divide $2\sqrt{5}$ by $2$ as well.

### M-0122 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What are all the solutions to the equation $|2x - 1| = 7$?

- **A)** $-4$ and $3$
- **B)** $-4$ and $4$
- **C)** $-3$ and $4$
- **D)** $4$ only

**Answer: C**

Choice C is correct. An absolute value equals $7$ when the expression inside equals $7$ or $-7$. If $2x - 1 = 7$, then $2x = 8$ and $x = 4$. If $2x - 1 = -7$, then $2x = -6$ and $x = -3$. Check: $|2(4) - 1| = |7| = 7$ and $|2(-3) - 1| = |-7| = 7$. So the solutions are $-3$ and $4$.

Choice A is incorrect. This comes from subtracting $1$ from both sides instead of adding $1$: $2x = 6$ gives $3$, and $2x = -8$ gives $-4$. Check: $|2(3) - 1| = |5| = 5$, not $7$.

Choice B is incorrect. This comes from solving $2x - 1 = 7$ to get $4$ and then assuming the other solution is its opposite, $-4$. But $|2(-4) - 1| = |-9| = 9$, not $7$.

Choice D is incorrect. This solves only the case $2x - 1 = 7$. It misses the case $2x - 1 = -7$, which gives the second solution, $x = -3$.

### M-0123 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What is the positive solution to the equation $x^2 - 2x = 24$?

- **A)** $4$
- **B)** $6$
- **C)** $12$
- **D)** $26$

**Answer: B**

Choice B is correct. To use factoring, first get $0$ on one side by subtracting $24$ from both sides: $x^2 - 2x - 24 = 0$. Next, look for two numbers whose product is $-24$ and whose sum is $-2$. Those numbers are $-6$ and $4$, so the equation factors as $(x - 6)(x + 4) = 0$. Setting each factor equal to $0$ gives $x = 6$ or $x = -4$. The positive solution is $6$.

Choice A is incorrect. This comes from a sign error in factoring. The factors $(x + 6)(x - 4)$ give $x = -6$ or $x = 4$, but $(x + 6)(x - 4)$ multiplies out to $x^2 + 2x - 24$, not $x^2 - 2x - 24$.

Choice C is incorrect. This comes from using the factor pair $12$ and $2$ just because $12 \cdot 2 = 24$. The numbers $-12$ and $2$ add to $-10$, not $-2$, so $(x - 12)(x + 2)$ is not a correct factoring.

Choice D is incorrect. This comes from factoring the left side as $x(x - 2) = 24$ and then setting $x - 2 = 24$. Setting each factor equal to a number only works when the product is $0$, so you must move the $24$ to the left side first.

### M-0124 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What is the sum of the solutions to the equation $2x^2 - 10x + 3 = 0$?

- **A)** $-5$
- **B)** $\frac{3}{2}$
- **C)** $5$
- **D)** $10$

**Answer: C**

Choice C is correct. For a quadratic equation $ax^2 + bx + c = 0$, the sum of the solutions is $-\frac{b}{a}$. Here $a = 2$ and $b = -10$, so the sum is $-\frac{-10}{2} = 5$. You can confirm this with the quadratic formula: the solutions are $\frac{10 + \sqrt{76}}{4}$ and $\frac{10 - \sqrt{76}}{4}$. When you add them, the square roots cancel, leaving $\frac{20}{4} = 5$.

Choice A is incorrect. This is $\frac{b}{a} = \frac{-10}{2}$. It leaves out the negative sign in $-\frac{b}{a}$.

Choice B is incorrect. This is $\frac{c}{a} = \frac{3}{2}$, which is the product of the solutions, not their sum.

Choice D is incorrect. This is $-b = 10$. It forgets to divide by $a = 2$.

### M-0125 · Nonlinear equations in one variable and systems of equations in two variables · easy

> What is the solution to the equation $\sqrt{2x + 3} = x$?

- **A)** $-3$
- **B)** $-1$
- **C)** $1$
- **D)** $3$

**Answer: D**

Choice D is correct. Square both sides to remove the square root: $2x + 3 = x^2$. Rewrite this as $x^2 - 2x - 3 = 0$ and factor: $(x - 3)(x + 1) = 0$, so $x = 3$ or $x = -1$. Squaring can create extra solutions, so check each one in the original equation. For $x = 3$: $\sqrt{2(3) + 3} = \sqrt{9} = 3$, which works. For $x = -1$: $\sqrt{2(-1) + 3} = \sqrt{1} = 1$, which is not $-1$, so $-1$ is extraneous. The only solution is $3$.

Choice A is incorrect. This comes from squaring only the left side, which gives $2x + 3 = x$ and $x = -3$. Both sides must be squared. Also, $\sqrt{2(-3) + 3} = \sqrt{-3}$ is not a real number.

Choice B is incorrect. This is the extraneous solution. It solves the squared equation $2x + 3 = x^2$, but in the original equation $\sqrt{2(-1) + 3} = \sqrt{1} = 1$, not $-1$.

Choice C is incorrect. This comes from a sign error in factoring $x^2 - 2x - 3$ as $(x + 3)(x - 1)$. Also, $x = 1$ does not check: $\sqrt{2(1) + 3} = \sqrt{5}$, not $1$.

### M-0126 · Nonlinear equations in one variable and systems of equations in two variables · easy

> For a science fair project, a student models the number of bacteria in a culture with the equation $N = 200 \cdot 2^t$, where $N$ is the number of bacteria $t$ hours after the experiment starts. According to the model, after how many hours will the culture have $6{,}400$ bacteria?

- **A)** $5$
- **B)** $6$
- **C)** $16$
- **D)** $32$

**Answer: A**

Choice A is correct. Set $N = 6{,}400$: $200 \cdot 2^t = 6{,}400$. Divide both sides by $200$: $2^t = 32$. Since $32 = 2^5$, the equation is $2^t = 2^5$, so $t = 5$. The culture has $6{,}400$ bacteria after $5$ hours.

Choice B is incorrect. This comes from listing the counts $200$, $400$, $800$, $1{,}600$, $3{,}200$ and $6{,}400$ and counting $6$ numbers. There are only $5$ doublings, one per hour, between the first and last count.

Choice C is incorrect. This comes from treating $2^t$ as $2t$: solving $2t = 32$ gives $16$.

Choice D is incorrect. This is the value of $2^t$, not the value of $t$.

### M-0127 · Nonlinear equations in one variable and systems of equations in two variables · easy

*Figure: A parabola and a line in the xy-plane.* Graph in the xy-plane. The x-axis runs from -4 to 6 and the y-axis runs from -5 to 8, with grid lines every 1 unit and every grid line labeled. An upward-opening parabola has its vertex at (1, -4) and passes through the points (-2, 5), (-1, 0), (0, -3), (2, -3), (3, 0) and (4, 5). A straight line with slope 1 passes through the points (-4, -3), (-1, 0), (0, 1), (4, 5) and (6, 7).

> A system of two equations is graphed in the $xy$-plane: a parabola and a line. Which ordered pair $(x, y)$ is a solution to the system?

- **A)** $(-1, 0)$
- **B)** $(0, -3)$
- **C)** $(0, 1)$
- **D)** $(3, 0)$

**Answer: A**

Choice A is correct. A solution to a system is a point that lies on both graphs, which is a point where the parabola and the line intersect. In the graph, the line and the parabola cross at $(-1, 0)$ and at $(4, 5)$. Of the choices, only $(-1, 0)$ is one of these points.

Choice B is incorrect. The point $(0, -3)$ is where the parabola crosses the $y$-axis. It is on the parabola, but the line crosses the $y$-axis at $(0, 1)$, so $(0, -3)$ is not on the line.

Choice C is incorrect. The point $(0, 1)$ is where the line crosses the $y$-axis. It is on the line, but the parabola crosses the $y$-axis at $(0, -3)$, so $(0, 1)$ is not on the parabola.

Choice D is incorrect. The point $(3, 0)$ is an $x$-intercept of the parabola, but it is not on the line: at $x = 3$, the line has $y = 4$.

### M-0128 · Nonlinear equations in one variable and systems of equations in two variables · easy

> If $\frac{12}{x} = x + 1$ and $x > 0$, what is the value of $x$?

**Answer (grid-in): 3**

Multiply both sides by $x$ to clear the fraction: $12 = x^2 + x$. Rewrite this as $x^2 + x - 12 = 0$ and factor: $(x + 4)(x - 3) = 0$. So $x = -4$ or $x = 3$. Since $x > 0$, $x = 3$. Check: $\frac{12}{3} = 4$ and $3 + 1 = 4$.

### M-0129 · Nonlinear equations in one variable and systems of equations in two variables · easy

> In the equation $x^2 - 8x + c = 0$, $c$ is a constant. If the equation has exactly one real solution, what is the value of $c$?

**Answer (grid-in): 16**

A quadratic equation $ax^2 + bx + c = 0$ has exactly one real solution when its discriminant, $b^2 - 4ac$, equals $0$. Here $a = 1$ and $b = -8$, so the discriminant is $(-8)^2 - 4(1)(c) = 64 - 4c$. Setting $64 - 4c = 0$ gives $4c = 64$, so $c = 16$. Check: $x^2 - 8x + 16 = (x - 4)^2$, which equals $0$ only when $x = 4$.

### M-0130 · Nonlinear equations in one variable and systems of equations in two variables · easy

> A robotics club's robot launches a ball. The ball's height $h$, in feet, $t$ seconds after launch is modeled by $h = -16t^2 + 24t + 3$. According to the model, how many seconds after launch does the ball first reach a height of $11$ feet?

**Answer (grid-in): 1/2 (or .5, 0.5)**

Set $h = 11$: $-16t^2 + 24t + 3 = 11$. Subtract $11$ from both sides: $-16t^2 + 24t - 8 = 0$. Divide every term by $-8$: $2t^2 - 3t + 1 = 0$. Factor: $(2t - 1)(t - 1) = 0$, so $t = \frac{1}{2}$ or $t = 1$. The ball is at a height of $11$ feet once on the way up and once on the way down, so it first reaches $11$ feet at the smaller time, $\frac{1}{2}$ second (or $0.5$ second).

### M-0131 · Nonlinear equations in one variable and systems of equations in two variables · medium

> The $240$-dollar cost of renting a van is split equally among the $n$ members of a hiking club. If the club had $2$ more members, each member's share would be $10$ dollars less. What is the value of $n$?

**Answer (grid-in): 6**

Each member's share is $\frac{240}{n}$ dollars. With $n + 2$ members, each share would be $\frac{240}{n + 2}$ dollars. The second share is $10$ dollars less than the first, so $\frac{240}{n} - \frac{240}{n + 2} = 10$. Multiply both sides by $n(n + 2)$ to clear the fractions: $240(n + 2) - 240n = 10n(n + 2)$. The left side simplifies to $480$, so $480 = 10n^2 + 20n$. Divide both sides by $10$ and rearrange: $n^2 + 2n - 48 = 0$. Factor: $(n + 8)(n - 6) = 0$, so $n = -8$ or $n = 6$. A club can't have a negative number of members, so $n = 6$. Check: $\frac{240}{6} = 40$ dollars and $\frac{240}{8} = 30$ dollars, and $40 - 30 = 10$ dollars.

### M-0132 · Nonlinear equations in one variable and systems of equations in two variables · medium

> If $4^{x + 1} = 8^{x - 1}$, what is the value of $x$?

**Answer (grid-in): 5**

Write both sides as powers of the same base. Since $4 = 2^2$ and $8 = 2^3$, the left side is $(2^2)^{x + 1} = 2^{2x + 2}$ and the right side is $(2^3)^{x - 1} = 2^{3x - 3}$. Two powers of $2$ are equal only when their exponents are equal, so $2x + 2 = 3x - 3$. Subtracting $2x$ from both sides and adding $3$ gives $x = 5$. Check: $4^{6} = 4{,}096$ and $8^{4} = 4{,}096$.

### M-0133 · Nonlinear equations in one variable and systems of equations in two variables · medium

> A rectangular courtyard has an area of $84$ square meters and a perimeter of $38$ meters. What is the length, in meters, of the longer side of the courtyard?

**Answer (grid-in): 12**

Let the side lengths of the courtyard be $L$ meters and $W$ meters. The area gives $LW = 84$, and the perimeter gives $2L + 2W = 38$. Dividing the perimeter equation by $2$ gives $L + W = 19$, so $W = 19 - L$. Substitute this into the area equation: $L(19 - L) = 84$, or $19L - L^2 = 84$. Rearrange so that one side is $0$: $L^2 - 19L + 84 = 0$. The numbers $-7$ and $-12$ have a product of $84$ and a sum of $-19$, so $(L - 7)(L - 12) = 0$, and $L = 7$ or $L = 12$. When $L = 7$, $W = 12$, and when $L = 12$, $W = 7$. Either way, the sides are $7$ meters and $12$ meters long, so the longer side is $12$ meters. Check: $12 \cdot 7 = 84$ and $2(12) + 2(7) = 38$.

### M-0134 · Nonlinear equations in one variable and systems of equations in two variables · medium

> What are all the solutions to the equation $|2x - 3| + 4 = 11$?

- **A)** $-6$ and $9$
- **B)** $-5$ and $5$
- **C)** $-4$ and $7$
- **D)** $-2$ and $5$

**Answer: D**

Choice D is correct. First isolate the absolute value by subtracting $4$ from both sides: $|2x - 3| = 7$. A number has absolute value $7$ when it equals $7$ or $-7$, so $2x - 3 = 7$ or $2x - 3 = -7$. The first equation gives $2x = 10$, so $x = 5$. The second gives $2x = -4$, so $x = -2$. Check: $|2(5) - 3| + 4 = 7 + 4 = 11$ and $|2(-2) - 3| + 4 = |-7| + 4 = 11$.

Choice A is incorrect. This comes from adding $4$ to both sides instead of subtracting it, which gives $|2x - 3| = 15$.

Choice B is incorrect. This comes from writing the negative case as $-2x - 3 = 7$, which changes the sign of $2x$ but not the sign of $-3$. The opposite of $2x - 3$ is $-2x + 3$.

Choice C is incorrect. This comes from solving $|2x - 3| = 11$ without first subtracting $4$ from both sides.

### M-0135 · Nonlinear equations in one variable and systems of equations in two variables · medium

> The flow rate of a river during a storm is modeled by $F(t) = -2t^2 + 24t + 70$, where $F(t)$ is the flow rate, in cubic meters per second, $t$ hours after the storm began, for $0 \le t \le 12$. For how many hours was the flow rate at least $110$ cubic meters per second?

- **A)** $2$
- **B)** $6$
- **C)** $8$
- **D)** $10$

**Answer: C**

Choice C is correct. First find when the flow rate equals $110$: $-2t^2 + 24t + 70 = 110$. Subtracting $110$ gives $-2t^2 + 24t - 40 = 0$, and dividing by $-2$ gives $t^2 - 12t + 20 = 0$, which factors as $(t - 2)(t - 10) = 0$. So $F(t) = 110$ at $t = 2$ and at $t = 10$. The graph of $F$ is a parabola that opens downward, so the flow rate is at least $110$ from $t = 2$ to $t = 10$. (For example, $F(6) = -72 + 144 + 70 = 142$.) That is $10 - 2 = 8$ hours.

Choice A is incorrect. This is the time, $t = 2$, when the flow rate first reached $110$ cubic meters per second, not how long it stayed at or above that rate.

Choice B is incorrect. This is the time, $t = 6$, when the flow rate was greatest, halfway between $t = 2$ and $t = 10$.

Choice D is incorrect. This is the time, $t = 10$, when the flow rate fell back to $110$ cubic meters per second. It is measured from the start of the storm, but the flow rate didn't reach $110$ until $t = 2$.

### M-0136 · Nonlinear equations in one variable and systems of equations in two variables · medium

> What are all the real solutions to the equation $x^4 + 36 = 13x^2$?

- **A)** $-3$, $-2$, $2$, and $3$
- **B)** $2$ and $3$
- **C)** $4$ and $9$
- **D)** $16$ and $81$

**Answer: A**

Choice A is correct. Subtract $13x^2$ from both sides so that one side is $0$: $x^4 - 13x^2 + 36 = 0$. Since $x^4 = (x^2)^2$, this equation is a quadratic in $x^2$. Let $u = x^2$. Then $u^2 - 13u + 36 = 0$. The numbers $-4$ and $-9$ have a product of $36$ and a sum of $-13$, so $(u - 4)(u - 9) = 0$, which gives $u = 4$ or $u = 9$. Now replace $u$ with $x^2$. The equation $x^2 = 4$ gives $x = 2$ or $x = -2$, and $x^2 = 9$ gives $x = 3$ or $x = -3$. So the real solutions are $-3$, $-2$, $2$, and $3$. Check: for $x = \pm 2$, $16 + 36 = 52 = 13(4)$, and for $x = \pm 3$, $81 + 36 = 117 = 13(9)$.

Choice B is incorrect. These are only the positive square roots of $4$ and $9$. Each of the equations $x^2 = 4$ and $x^2 = 9$ also has a negative solution, and $x = -2$ works in the original equation just as $x = 2$ does, because $(-2)^4 = 2^4$ and $(-2)^2 = 2^2$.

Choice C is incorrect. These are the values of $u = x^2$, not of $x$. This comes from stopping one step early, before solving $x^2 = 4$ and $x^2 = 9$.

Choice D is incorrect. This comes from squaring $4$ and $9$ instead of taking their square roots. Since $u = x^2$, the last step is to solve $x^2 = 4$ and $x^2 = 9$, not to compute $4^2$ and $9^2$.

### M-0137 · Nonlinear equations in one variable and systems of equations in two variables · medium

*Figure: Graph of y = f(x).* The graph of y = f(x) in the xy-plane, with grid lines every 1 unit. The x-axis runs from −3 to 5 and the y-axis runs from −5 to 6. The graph is a parabola that opens upward with vertex (1, −4). It crosses the x-axis at (−1, 0) and (3, 0) and crosses the y-axis at (0, −3). It also passes through (−2, 5), (2, −3) and (4, 5).

> The graph of $y = f(x)$, where $f$ is a quadratic function, is shown. Which of the following ordered pairs $(x, y)$ is a solution to the system of equations $y = f(x)$ and $y = 2x - 3$?

- **A)** $(-1, 0)$
- **B)** $(1, -4)$
- **C)** $(2, 1)$
- **D)** $(4, 5)$

**Answer: D**

Choice D is correct. A solution to the system must lie on the graph of $y = f(x)$ and also satisfy $y = 2x - 3$. The graph passes through the point $(4, 5)$, so $f(4) = 5$, and $2(4) - 3 = 5$. So $(4, 5)$ satisfies both equations. You can also solve the system algebraically. The graph crosses the $x$-axis at $x = -1$ and $x = 3$, so $f(x) = a(x + 1)(x - 3)$ for some constant $a$. The graph passes through $(0, -3)$, so $a(1)(-3) = -3$ and $a = 1$, giving $f(x) = x^2 - 2x - 3$. Setting $x^2 - 2x - 3 = 2x - 3$ gives $x^2 - 4x = 0$, or $x(x - 4) = 0$, so $x = 0$ or $x = 4$. The solutions are $(0, -3)$ and $(4, 5)$, and only $(4, 5)$ is listed.

Choice A is incorrect. The point $(-1, 0)$ is an $x$-intercept of the graph of $f$, so it is a solution of $f(x) = 0$, not of the system. It isn't on the line, because $2(-1) - 3 = -5$, not $0$.

Choice B is incorrect. The point $(1, -4)$ is the vertex of the parabola, but it isn't on the line, because $2(1) - 3 = -1$, not $-4$.

Choice C is incorrect. The point $(2, 1)$ is on the line, because $2(2) - 3 = 1$, but it isn't on the parabola: the graph shows that $f(2) = -3$. A solution must satisfy both equations.

### M-0138 · Nonlinear equations in one variable and systems of equations in two variables · medium

> What are all the real solutions to the equation $\sqrt{3x + 13} = x + 3$?

- **A)** $-5$
- **B)** $-4$ and $1$
- **C)** $1$
- **D)** There is no real solution.

**Answer: C**

Choice C is correct. Square both sides to remove the square root: $3x + 13 = (x + 3)^2 = x^2 + 6x + 9$. Subtracting $3x + 13$ from both sides gives $0 = x^2 + 3x - 4$, which factors as $(x + 4)(x - 1) = 0$. So $x = -4$ or $x = 1$. Squaring can create solutions that don't work in the original equation, so check both. For $x = 1$: $\sqrt{3(1) + 13} = \sqrt{16} = 4$ and $1 + 3 = 4$, so $1$ is a solution. For $x = -4$: $\sqrt{3(-4) + 13} = \sqrt{1} = 1$, but $-4 + 3 = -1$. A square root is never negative, so $-4$ is an extraneous solution. The only solution is $1$.

Choice A is incorrect. This comes from dropping the square root sign without squaring the right side, which gives $3x + 13 = x + 3$ and $x = -5$. In fact, $x = -5$ makes $3x + 13$ negative, so the square root isn't even a real number.

Choice B is incorrect. These are the solutions of the squared equation $3x + 13 = (x + 3)^2$. Checking them in the original equation shows that $-4$ is extraneous.

Choice D is incorrect. This comes from squaring $x + 3$ as $x^2 + 9$. That leads to $x^2 - 3x - 4 = 0$, with solutions $4$ and $-1$, and neither one checks. But $(x + 3)^2 = x^2 + 6x + 9$, and with the correct square, $x = 1$ works.

### M-0139 · Nonlinear equations in one variable and systems of equations in two variables · medium

> What are all the real solutions to the equation $x^3 + 6x^2 = 16x$?

- **A)** $-8$ and $2$
- **B)** $-8$, $0$, and $2$
- **C)** $-6$ and $0$
- **D)** $-2$, $0$, and $8$

**Answer: B**

Choice B is correct. Subtract $16x$ from both sides so that one side is $0$: $x^3 + 6x^2 - 16x = 0$. Every term has a factor of $x$, so factor it out: $x(x^2 + 6x - 16) = 0$. The numbers $8$ and $-2$ have a product of $-16$ and a sum of $6$, so $x(x + 8)(x - 2) = 0$. Setting each factor equal to $0$ gives $x = 0$, $x = -8$ and $x = 2$.

Choice A is incorrect. This comes from dividing both sides by $x$. Dividing by $x$ loses the solution $x = 0$, which works because $0^3 + 6(0)^2 = 16(0)$.

Choice C is incorrect. This comes from factoring the left side as $x^2(x + 6)$ and setting each factor equal to $0$ while the right side is still $16x$. Setting factors equal to $0$ works only when the other side of the equation is $0$.

Choice D is incorrect. This comes from a sign error: the factors $x + 8$ and $x - 2$ give $x = -8$ and $x = 2$, not $x = 8$ and $x = -2$.

### M-0140 · Nonlinear equations in one variable and systems of equations in two variables · medium

> What is the positive solution to the equation $x(2x + 7) = 15$?

- **A)** $\frac{3}{2}$
- **B)** $3$
- **C)** $4$
- **D)** $5$

**Answer: A**

Choice A is correct. To use factoring, one side of the equation must be $0$. Distributing gives $2x^2 + 7x = 15$, so $2x^2 + 7x - 15 = 0$. To factor, look for two numbers whose product is $2(-15) = -30$ and whose sum is $7$. These are $10$ and $-3$, so $2x^2 + 10x - 3x - 15 = 0$, which groups as $2x(x + 5) - 3(x + 5) = 0$, or $(2x - 3)(x + 5) = 0$. So $2x - 3 = 0$ or $x + 5 = 0$, which gives $x = \frac{3}{2}$ or $x = -5$. The positive solution is $\frac{3}{2}$. Check: $\frac{3}{2}\left(2 \cdot \frac{3}{2} + 7\right) = \frac{3}{2}(10) = 15$.

Choice B is incorrect. This comes from solving $2x - 3 = 0$ as $x = 3$, forgetting to divide by $2$.

Choice C is incorrect. This comes from setting $2x + 7 = 15$. A product can be split into factor equations only when it equals $0$, so the equation must first be rearranged to have $0$ on one side.

Choice D is incorrect. This comes from a sign error with the factor $x + 5$. Setting $x + 5 = 0$ gives $x = -5$, not $x = 5$.

### M-0141 · Nonlinear equations in one variable and systems of equations in two variables · hard

> What is the sum of all real solutions to the equation $x - 2 = \sqrt{4x - 7}$?

- **A)** $4 + \sqrt{5}$
- **B)** $8$
- **C)** $4 + 2\sqrt{5}$
- **D)** $11$

**Answer: A**

Choice A is correct. Squaring both sides of $x - 2 = \sqrt{4x - 7}$ gives $x^2 - 4x + 4 = 4x - 7$, or $x^2 - 8x + 11 = 0$. By the quadratic formula, $x = \frac{8 \pm \sqrt{64 - 44}}{2} = \frac{8 \pm \sqrt{20}}{2} = \frac{8 \pm 2\sqrt{5}}{2} = 4 \pm \sqrt{5}$. Squaring both sides can create extraneous solutions, so check both values in the original equation. A square root is never negative, so the left side, $x - 2$, can't be negative. For $x = 4 - \sqrt{5}$, which is about $1.76$, the left side is about $-0.24$, so $4 - \sqrt{5}$ is extraneous. For $x = 4 + \sqrt{5}$, the left side is $2 + \sqrt{5}$, which is positive, and $(2 + \sqrt{5})^2 = 9 + 4\sqrt{5}$, which equals $4(4 + \sqrt{5}) - 7$, so $4 + \sqrt{5}$ is a solution. The equation has only one solution, so the sum of all its real solutions is $4 + \sqrt{5}$.

Choice B is incorrect. This is the sum of both solutions of $x^2 - 8x + 11 = 0$, which includes the extraneous value $4 - \sqrt{5}$.

Choice C is incorrect. This results from dividing only the $8$, and not the $\sqrt{20}$, by $2$ in the quadratic formula, which gives $4 \pm \sqrt{20}$, or $4 \pm 2\sqrt{5}$, and then rejecting $4 - 2\sqrt{5}$ because it makes $x - 2$ negative.

Choice D is incorrect. This is the product, not the sum, of both solutions of $x^2 - 8x + 11 = 0$, and it includes the extraneous value $4 - \sqrt{5}$.

### M-0142 · Nonlinear equations in one variable and systems of equations in two variables · hard

> A shipping box is a rectangular prism. Its length is $4$ inches greater than its width, and its height is $2$ inches less than its width. The combined area of its four sides, not counting the top and bottom, is $384$ square inches. What is the volume of the box, in cubic inches?

- **A)** $140$
- **B)** $1{,}120$
- **C)** $1{,}920$
- **D)** $3{,}024$

**Answer: B**

Choice B is correct. Let $w$ be the width of the box, in inches. Then the length is $w + 4$ inches and the height is $w - 2$ inches. The four sides are two rectangles that measure length by height and two that measure width by height, so their combined area is $2(w + 4)(w - 2) + 2w(w - 2)$. Factoring out $2(w - 2)$ gives $2(w - 2)(2w + 4)$, which equals $4(w - 2)(w + 2)$, or $4(w^2 - 4)$. Setting this equal to $384$ gives $w^2 - 4 = 96$, so $w^2 = 100$. A width is positive, so $w = 10$. The box is $14$ inches long, $10$ inches wide and $8$ inches high, so its volume is $14 \cdot 10 \cdot 8 = 1{,}120$ cubic inches. Check: $2(14)(8) + 2(10)(8) = 224 + 160 = 384$.

Choice A is incorrect. This is the area of the bottom of the box, $14 \cdot 10 = 140$ square inches, not its volume.

Choice C is incorrect. This results from treating all four sides as rectangles that measure width by height, which gives $4w(w - 2) = 384$, so $w = 12$ and the box measures $16$ by $12$ by $10$ inches.

Choice D is incorrect. This results from counting only two of the four sides, one of each size, which gives $(w + 4)(w - 2) + w(w - 2) = 384$, so $w = 14$ and the box measures $18$ by $14$ by $12$ inches.

### M-0143 · Nonlinear equations in one variable and systems of equations in two variables · hard

> In the equation $4x^2 - 20x + c = 0$, $c$ is a constant. The equation has two real solutions, and one solution is $3$ more than the other. What is the value of $c$?

**Answer (grid-in): 16**

For a quadratic equation $ax^2 + bx + c = 0$, the sum of the solutions is $-\frac{b}{a}$ and the product of the solutions is $\frac{c}{a}$. For the given equation, the sum of the solutions is $-\frac{-20}{4} = 5$. Call the smaller solution $r$, so the other solution is $r + 3$. Then $r + (r + 3) = 5$, so $2r = 2$ and $r = 1$. The solutions are $1$ and $4$. Their product is $1 \cdot 4 = 4$, and the product must also equal $\frac{c}{4}$, so $\frac{c}{4} = 4$ and $c = 16$. Check: $4x^2 - 20x + 16 = 4(x^2 - 5x + 4) = 4(x - 1)(x - 4)$, which equals $0$ when $x = 1$ or $x = 4$, two solutions that differ by $3$.

### M-0144 · Nonlinear equations in one variable and systems of equations in two variables · hard

> How many distinct real solutions does the equation $|x^2 - 4x| = 2x$ have?

- **A)** $1$
- **B)** $2$
- **C)** $3$
- **D)** $4$

**Answer: C**

Choice C is correct. An absolute value is never negative, so the right side, $2x$, can't be negative either, and any solution must have $x \ge 0$. An equation $|A| = B$ splits into two cases, $A = B$ or $A = -B$. Case 1: $x^2 - 4x = 2x$, so $x^2 - 6x = 0$, or $x(x - 6) = 0$, which gives $x = 0$ or $x = 6$. Case 2: $x^2 - 4x = -2x$, so $x^2 - 2x = 0$, or $x(x - 2) = 0$, which gives $x = 0$ or $x = 2$. Check each value in the original equation: $x = 0$ gives $|0| = 0$; $x = 2$ gives $|4 - 8| = 4$ and $2(2) = 4$; $x = 6$ gives $|36 - 24| = 12$ and $2(6) = 12$. All three values work. The value $0$ comes from both cases but is only one solution, so the equation has $3$ distinct real solutions: $0$, $2$ and $6$.

Choice A is incorrect. This results from ignoring the absolute value, which leaves only $x^2 - 4x = 2x$, and then dividing both sides by $x$, which loses $x = 0$ and leaves only $x = 6$.

Choice B is incorrect. This results from dividing both sides of each case by $x$, which loses the solution $x = 0$, or from solving only the case $x^2 - 4x = 2x$.

Choice D is incorrect. This counts the solution $x = 0$ twice, once from each case, but the question asks for distinct solutions.

### M-0145 · Nonlinear equations in one variable and systems of equations in two variables · hard

> What are all the solutions to the equation $(x - 2)^3 = 9x - 18$?

- **A)** $-1$ and $5$
- **B)** $2$ and $5$
- **C)** $-5$, $1$ and $2$
- **D)** $-1$, $2$ and $5$

**Answer: D**

Choice D is correct. The right side, $9x - 18$, can be rewritten as $9(x - 2)$, so the equation is $(x - 2)^3 = 9(x - 2)$. Subtracting $9(x - 2)$ from both sides gives $(x - 2)^3 - 9(x - 2) = 0$. Both terms have the common factor $x - 2$, and factoring it out gives $(x - 2)\left[(x - 2)^2 - 9\right] = 0$. The expression in brackets is a difference of squares: $(x - 2)^2 - 9 = (x - 2 - 3)(x - 2 + 3) = (x - 5)(x + 1)$. So the equation is $(x - 2)(x - 5)(x + 1) = 0$, and its solutions are $x = -1$, $x = 2$ and $x = 5$.

Choice A is incorrect. This results from dividing both sides by $x - 2$, which loses the solution $x = 2$. Dividing by an expression that can equal $0$ can remove solutions.

Choice B is incorrect. This results from using only the positive square root when solving $(x - 2)^2 = 9$, which misses $x - 2 = -3$, or $x = -1$.

Choice C is incorrect. This results from solving $x - 2 = 3$ and $x - 2 = -3$ by subtracting $2$ from each side instead of adding $2$.

### M-0146 · Nonlinear equations in one variable and systems of equations in two variables · hard

> Working together, two sanding machines at a woodworking shop can sand a batch of tabletops in $6$ hours. Working alone, the older machine takes $5$ hours longer than the newer machine to sand the batch. How many hours would the older machine, working alone, take to sand the batch?

**Answer (grid-in): 15**

Let $n$ be the number of hours the newer machine takes to sand the batch alone. Then the older machine takes $n + 5$ hours. In one hour, the newer machine sands $\frac{1}{n}$ of the batch and the older machine sands $\frac{1}{n + 5}$ of the batch. Together they sand $\frac{1}{6}$ of the batch per hour, so $\frac{1}{n} + \frac{1}{n + 5} = \frac{1}{6}$. Multiplying both sides by $6n(n + 5)$ gives $6(n + 5) + 6n = n(n + 5)$, or $12n + 30 = n^2 + 5n$. Rearranging gives $n^2 - 7n - 30 = 0$, which factors as $(n - 10)(n + 3) = 0$. A time can't be negative, so $n = 10$. The older machine takes $10 + 5 = 15$ hours. Check: $\frac{1}{10} + \frac{1}{15} = \frac{3}{30} + \frac{2}{30} = \frac{5}{30} = \frac{1}{6}$.

### M-0147 · Nonlinear equations in one variable and systems of equations in two variables · hard

> The solutions to the equation $3x^2 - 12x + 7 = 0$ can be written as $2 \pm \frac{\sqrt{k}}{3}$, where $k$ is a positive constant. What is the value of $k$?

- **A)** $15$
- **B)** $30$
- **C)** $57$
- **D)** $60$

**Answer: A**

Choice A is correct. One way to solve is by completing the square. Dividing both sides of $3x^2 - 12x + 7 = 0$ by $3$ gives $x^2 - 4x + \frac{7}{3} = 0$, so $x^2 - 4x = -\frac{7}{3}$. Adding $4$ to both sides gives $(x - 2)^2 = 4 - \frac{7}{3} = \frac{5}{3}$. So $x - 2 = \pm\sqrt{\frac{5}{3}}$. Rationalizing, $\sqrt{\frac{5}{3}} = \frac{\sqrt{5}}{\sqrt{3}} = \frac{\sqrt{5} \cdot \sqrt{3}}{3} = \frac{\sqrt{15}}{3}$, so $x = 2 \pm \frac{\sqrt{15}}{3}$ and $k = 15$. The quadratic formula gives the same result: $x = \frac{12 \pm \sqrt{144 - 84}}{6} = 2 \pm \frac{\sqrt{60}}{6}$, and $\frac{\sqrt{60}}{6} = \frac{2\sqrt{15}}{6} = \frac{\sqrt{15}}{3}$.

Choice B is incorrect. This results from treating $\frac{\sqrt{60}}{2}$ as $\sqrt{30}$ while simplifying $\frac{\sqrt{60}}{6}$. In fact, $\frac{\sqrt{60}}{2} = \sqrt{\frac{60}{4}} = \sqrt{15}$.

Choice C is incorrect. This results from adding instead of subtracting in the discriminant, $144 + 84 = 228$, which gives $2 \pm \frac{\sqrt{228}}{6}$, or $2 \pm \frac{\sqrt{57}}{3}$.

Choice D is incorrect. This is the number under the square root in $2 \pm \frac{\sqrt{60}}{6}$, but that expression has a denominator of $6$, not $3$, so it is not yet in the given form.

### M-0148 · Nonlinear equations in one variable and systems of equations in two variables · hard

*Figure: Parabola and line in the xy-plane.* Coordinate plane with the x-axis from −4 to 6 and the y-axis from −5 to 7, with grid lines every 1 unit. A parabola opens upward with its vertex at (1, −4). It crosses the x-axis at (−1, 0) and (3, 0), crosses the y-axis at (0, −3), and also passes through (2, −3), (−2, 5) and (4, 5). A line passes through (−3, −4), (−1, 0), (0, 2), (1, 4) and (2, 6). The line and the parabola meet at the marked point (−1, 0); no other intersection point is inside the window shown.

> The graphs of a quadratic equation and a linear equation in the $xy$-plane are shown. One solution to the system of these two equations is $(-1, 0)$. If the other solution is $(a, b)$, what is the value of $b$?

**Answer (grid-in): 12**

The solutions of the system are the points where the parabola and the line intersect. Only $(-1, 0)$ is inside the window shown, so find an equation for each graph. The parabola has its vertex at $(1, -4)$, so its equation has the form $y = k(x - 1)^2 - 4$ for some constant $k$. The parabola passes through $(3, 0)$, so $0 = k(3 - 1)^2 - 4$, which gives $4k = 4$ and $k = 1$. So the parabola is $y = (x - 1)^2 - 4$, or $y = x^2 - 2x - 3$. The line passes through $(-1, 0)$ and $(0, 2)$, so its slope is $\frac{2 - 0}{0 - (-1)} = 2$ and its $y$-intercept is $2$, which gives $y = 2x + 2$. Setting the two expressions for $y$ equal gives $x^2 - 2x - 3 = 2x + 2$, or $x^2 - 4x - 5 = 0$. Factoring gives $(x - 5)(x + 1) = 0$, so $x = 5$ or $x = -1$. The value $x = -1$ gives the known solution $(-1, 0)$, so $a = 5$ and $b = 2(5) + 2 = 12$. Check with the parabola: $5^2 - 2(5) - 3 = 12$. The value of $b$ is $12$.

### M-0149 · Nonlinear equations in one variable and systems of equations in two variables · hard

> In the equation $(x - 3)(x - k) = -4$, $k$ is a constant. If the equation has exactly one real solution, what is the greatest possible value of $k$?

- **A)** $-1$
- **B)** $3$
- **C)** $5$
- **D)** $7$

**Answer: D**

Choice D is correct. To use the discriminant, first rewrite the equation in the form $ax^2 + bx + c = 0$. Expanding the left side gives $x^2 - 3x - kx + 3k = -4$, or $x^2 - (k + 3)x + (3k + 4) = 0$. A quadratic equation has exactly one real solution when its discriminant, $b^2 - 4ac$, equals $0$. Here $a = 1$, $b = -(k + 3)$ and $c = 3k + 4$, so $(k + 3)^2 - 4(3k + 4) = 0$. Expanding gives $k^2 + 6k + 9 - 12k - 16 = 0$, or $k^2 - 6k - 7 = 0$. Factoring gives $(k - 7)(k + 1) = 0$, so $k = 7$ or $k = -1$. The greatest possible value of $k$ is $7$. Check: when $k = 7$, the equation becomes $x^2 - 10x + 21 = -4$, or $x^2 - 10x + 25 = 0$, which is $(x - 5)^2 = 0$ and has exactly one solution, $x = 5$.

Choice A is incorrect. This is the other value of $k$ that gives exactly one solution, but it is the least possible value, not the greatest.

Choice B is incorrect. This value would give $(x - 3)(x - k) = 0$ exactly one solution, but the right side of the given equation is $-4$, not $0$. In fact, when $k = 3$ the equation is $(x - 3)^2 = -4$, which has no real solutions. The $-4$ has to be moved to the left side before you use the discriminant.

Choice C is incorrect. This is the solution of the equation when $k = 7$, not the value of $k$.

### M-0150 · Nonlinear equations in one variable and systems of equations in two variables · hard

> What is the positive solution to the equation $(2^{x})^{x} = 8 \cdot 4^{x}$?

- **A)** $1$
- **B)** $3$
- **C)** $5$
- **D)** $6$

**Answer: B**

Choice B is correct. Rewrite both sides as powers of $2$. On the left, raising a power to a power multiplies the exponents, so $(2^{x})^{x} = 2^{x^2}$. On the right, $8 = 2^3$ and $4^{x} = (2^2)^{x} = 2^{2x}$, and multiplying powers with the same base adds the exponents, so $8 \cdot 4^{x} = 2^{3} \cdot 2^{2x} = 2^{2x + 3}$. Two powers of $2$ are equal only when their exponents are equal, so $x^2 = 2x + 3$. Rearranging gives $x^2 - 2x - 3 = 0$, which factors as $(x - 3)(x + 1) = 0$. The solutions are $x = 3$ and $x = -1$, so the positive solution is $3$. Check: $(2^3)^3 = 8^3 = 512$ and $8 \cdot 4^3 = 8 \cdot 64 = 512$.

Choice A is incorrect. This results from factoring $x^2 - 2x - 3$ incorrectly as $(x + 3)(x - 1)$.

Choice C is incorrect. This results from multiplying the bases and treating $8 \cdot 4^{x}$ as $32^{x}$, or $2^{5x}$, which leads to $x^2 = 5x$ and $x = 5$.

Choice D is incorrect. This results from multiplying the exponents when multiplying $2^{3}$ by $2^{2x}$, which gives $2^{6x}$ instead of $2^{2x + 3}$ and leads to $x^2 = 6x$ and $x = 6$.

## Nonlinear functions (M-0151 to M-0180)

### M-0151 · Nonlinear functions · easy

*Table: Values of the Function f*

| x | f(x) |
|---|---|
| 1 | 12 |
| 2 | 36 |
| 3 | 108 |

> The exponential function $f$ is defined by $f(x) = a(b)^x$, where $a$ and $b$ are positive constants. The table shows three values of $x$ and their corresponding values of $f(x)$. What is the value of $a$?

**Answer (grid-in): 4**

Each time $x$ increases by $1$, the value of $f(x)$ is multiplied by the same number: $\frac{36}{12} = 3$ and $\frac{108}{36} = 3$. So $b = 3$. The value of $a$ is $f(0)$, because $f(0) = a(b)^0 = a$. Going back one step, from $x = 1$ to $x = 0$, means dividing by $3$: $a = \frac{12}{3} = 4$. Check: $f(1) = 4(3)^1 = 12$, $f(2) = 4(3)^2 = 36$ and $f(3) = 4(3)^3 = 108$.

### M-0152 · Nonlinear functions · easy

> The function $p$ is defined by $p(x) = x(x + 4)(2x - 5)$. In the $xy$-plane, the graph of $y = p(x)$ has an $x$-intercept at $(k, 0)$, where $k$ is a positive number. What is the value of $k$?

**Answer (grid-in): 5/2 (or 2.5)**

The graph meets the $x$-axis where $p(x) = 0$. A product equals $0$ when one of its factors equals $0$, so $x = 0$, $x + 4 = 0$ or $2x - 5 = 0$. These give $x = 0$, $x = -4$ and $x = \frac{5}{2}$. The only positive value is $\frac{5}{2}$, so $k = \frac{5}{2}$, or $2.5$.

### M-0153 · Nonlinear functions · easy

> The function $f$ is defined by $f(x) = x^2 - 5x + 2$. What is the value of $f(-2)$?

- **A)** $-12$
- **B)** $-4$
- **C)** $8$
- **D)** $16$

**Answer: D**

Choice D is correct. Substitute $-2$ for $x$: $f(-2) = (-2)^2 - 5(-2) + 2$. Because $(-2)^2 = 4$ and $-5(-2) = 10$, this is $4 + 10 + 2 = 16$.

Choice A is incorrect. This comes from two sign errors: treating $(-2)^2$ as $-4$ and treating $-5(-2)$ as $-10$.

Choice B is incorrect. This comes from treating $-5(-2)$ as $-10$ instead of $10$. A negative times a negative is positive.

Choice C is incorrect. This comes from treating $(-2)^2$ as $-4$ instead of $4$. Squaring a negative number gives a positive number.

### M-0154 · Nonlinear functions · easy

> The function $f$ is defined by $f(x) = 3x^2 - 2$. Which expression is equivalent to $f(2a)$?

- **A)** $6a^2 - 4$
- **B)** $6a^2 - 2$
- **C)** $12a^2 - 2$
- **D)** $36a^2 - 2$

**Answer: C**

Choice C is correct. Replace $x$ with $2a$: $f(2a) = 3(2a)^2 - 2$. Because $(2a)^2 = 2a \cdot 2a = 4a^2$, this is $3(4a^2) - 2 = 12a^2 - 2$.

Choice A is incorrect. This is $2f(a) = 2(3a^2 - 2)$, which doubles the output of $f$ instead of doubling the input.

Choice B is incorrect. This treats $(2a)^2$ as $2a^2$, squaring only $a$ and not the $2$.

Choice D is incorrect. This squares $3(2a)$, or $6a$, instead of squaring only $2a$ and then multiplying by $3$.

### M-0155 · Nonlinear functions · easy

> Scientists at a volcano monitoring station use $h(t) = -4.9t^2 + 34.3t + 2{,}850$ to model the height, in meters above sea level, of a rock $t$ seconds after it is launched straight up from a vent. What is the best interpretation of $2{,}850$ in this context?

- **A)** The height of the rock, in meters above sea level, at the moment it is launched from the vent
- **B)** The greatest height, in meters above sea level, that the rock reaches
- **C)** The speed, in meters per second, at which the rock is launched upward
- **D)** The number of seconds the rock is in the air

**Answer: A**

Choice A is correct. The constant term is the value of $h(t)$ when $t = 0$: $h(0) = -4.9(0)^2 + 34.3(0) + 2{,}850 = 2{,}850$. Time $t = 0$ is the moment the rock is launched, so $2{,}850$ is the rock's height, in meters above sea level, at that moment. This is the height of the vent.

Choice B is incorrect. The rock keeps rising for a few seconds after it is launched, so its greatest height is more than $2{,}850$ meters. The greatest height is the maximum value of $h(t)$, about $2{,}910$ meters, reached at $t = 3.5$.

Choice C is incorrect. The speed at which the rock is launched upward is given by the coefficient of $t$, $34.3$ meters per second, not by the constant term.

Choice D is incorrect. $2{,}850$ is a value of $h(t)$, which is a height in meters, not a time in seconds.

### M-0156 · Nonlinear functions · easy

> The function $f$ is defined by $f(x) = x^2$. The function $g$ is defined by $g(x) = f(x + 3) - 1$. What are the coordinates of the vertex of the graph of $y = g(x)$ in the $xy$-plane?

- **A)** $(-3, -1)$
- **B)** $(-3, 1)$
- **C)** $(3, -1)$
- **D)** $(3, 1)$

**Answer: A**

Choice A is correct. The graph of $f(x) = x^2$ has its vertex at $(0, 0)$. Replacing $x$ with $x + 3$ shifts the graph $3$ units to the left, and subtracting $1$ shifts it $1$ unit down. So the vertex moves to $(0 - 3, 0 - 1) = (-3, -1)$. You can check this with $g(x) = (x + 3)^2 - 1$: the squared term is never negative, so the smallest value of $g(x)$ is $-1$, reached when $x = -3$.

Choice B is incorrect. This shifts the graph up $1$ unit instead of down $1$ unit.

Choice C is incorrect. This shifts the graph right $3$ units instead of left. In $f(x + 3)$, the graph moves left, because $x = -3$ is where $x + 3 = 0$.

Choice D is incorrect. This shifts the graph in the wrong direction both horizontally and vertically.

### M-0157 · Nonlinear functions · easy

> In the $xy$-plane, the graph of $y = (x - 3)(x - 11)$ is a parabola. What is the $x$-coordinate of the vertex of the parabola?

**Answer (grid-in): 7**

The graph crosses the $x$-axis where $y = 0$, which happens when $x - 3 = 0$ or $x - 11 = 0$. So the $x$-intercepts are at $x = 3$ and $x = 11$. A parabola is symmetric about the vertical line through its vertex, so the vertex is halfway between the two $x$-intercepts: $x = \frac{3 + 11}{2} = 7$.

### M-0158 · Nonlinear functions · easy

*Figure: Graph of a Parabola.* A parabola graphed in the xy-plane. The x-axis runs from -6 to 4 and the y-axis runs from -5 to 6, with grid lines and labels every 1 unit. The parabola opens upward. Its vertex, the lowest point, is at (-1, -4). It crosses the x-axis at (-3, 0) and (1, 0) and crosses the y-axis at (0, -3). It also passes through (-2, -3), (-4, 5) and (2, 5).

> The parabola shown in the $xy$-plane is the graph of a quadratic function. Which equation defines the parabola?

- **A)** $y = (x - 1)^2 - 4$
- **B)** $y = (x + 1)^2 - 4$
- **C)** $y = (x + 1)^2 + 4$
- **D)** $y = (x - 1)^2 + 4$

**Answer: B**

Choice B is correct. The parabola opens upward, and its lowest point, the vertex, is at $(-1, -4)$. A quadratic in vertex form, $y = a(x - h)^2 + k$, has its vertex at $(h, k)$. With $h = -1$ and $k = -4$, the equation is $y = a(x + 1)^2 - 4$. The graph passes through $(1, 0)$, so $0 = a(1 + 1)^2 - 4$, which gives $4a = 4$ and $a = 1$. So the equation is $y = (x + 1)^2 - 4$.

Choice A is incorrect. The vertex of this graph is $(1, -4)$. This comes from a sign error with the $x$-coordinate: $x + 1$ means $h = -1$, not $1$.

Choice C is incorrect. The vertex of this graph is $(-1, 4)$, which is above the $x$-axis. This comes from a sign error with the $y$-coordinate of the vertex.

Choice D is incorrect. The vertex of this graph is $(1, 4)$. This comes from sign errors with both coordinates of the vertex.

### M-0159 · Nonlinear functions · easy

> A vineyard owner is comparing two plans for adding grapevines. Under plan P, the number of vines increases by $150$ each year. Under plan Q, the number of vines increases by $8\%$ each year. Which statement correctly describes the growth in the number of vines?

- **A)** It grows linearly under both plans.
- **B)** It grows exponentially under both plans.
- **C)** It grows linearly under plan P and exponentially under plan Q.
- **D)** It grows exponentially under plan P and linearly under plan Q.

**Answer: C**

Choice C is correct. Under plan P, the same amount, $150$ vines, is added every year. A quantity that changes by the same amount in each equal time period grows linearly. Under plan Q, the number of vines increases by the same percent every year, which means it is multiplied by the same factor, $1.08$, every year. A quantity that is multiplied by the same factor in each equal time period grows exponentially.

Choice A is incorrect. Plan Q adds $8\%$ of the current number of vines each year. Because the number of vines keeps growing, $8\%$ of it is a larger number of vines each year, so the growth is not linear.

Choice B is incorrect. Plan P adds a fixed number of vines, $150$, each year. That is linear growth, not a percent increase.

Choice D is incorrect. This mixes up the two types of growth: adding a constant amount each year is linear, and increasing by a constant percent each year is exponential.

### M-0160 · Nonlinear functions · easy

> A beekeeping cooperative models the number of honeybee colonies its members keep with $C(t) = 80(1.15)^t$, where $t$ is the number of years since the cooperative was founded. According to the model, by what percent does the number of colonies increase each year?

- **A)** $1.15\%$
- **B)** $15\%$
- **C)** $80\%$
- **D)** $115\%$

**Answer: B**

Choice B is correct. The model has the form $C(t) = a(b)^t$, where $a$ is the number of colonies when $t = 0$ and $b$ is the growth factor for each year. Here $b = 1.15 = 1 + 0.15$, so each year the number of colonies is multiplied by $1.15$. That is an increase of $0.15$, or $15\%$, of the previous year's number.

Choice A is incorrect. This treats the growth factor, $1.15$, as if it were the percent.

Choice C is incorrect. $80$ is the number of colonies when the cooperative was founded ($t = 0$), not a percent increase.

Choice D is incorrect. $115\%$ is the growth factor written as a percent. Each year's number is $115\%$ of the year before, which is an increase of $15\%$, not $115\%$.

### M-0161 · Nonlinear functions · medium

*Figure: Graph of f.* An xy-plane showing x from 0 to 6 and y from 0 to 5, with grid lines every 1 unit and every integer labeled along the bottom and left edges. The graph of f is a decreasing curve that starts at the labeled point (0, 4), passes through (1, 2), the labeled point (2, 1), (3, 0.5) and (4, 0.25), and gets closer and closer to the x-axis without touching it as x increases to 6.

> The graph of the function $f$ is shown. Which of the following defines $f$?

- **A)** $f(x) = 4\left(\frac{1}{2}\right)^x$
- **B)** $f(x) = 4\left(\frac{1}{4}\right)^x$
- **C)** $f(x) = 4\left(\frac{1}{8}\right)^x$
- **D)** $f(x) = 4 - \frac{3}{2}x$

**Answer: A**

Choice A is correct. The graph is a curve that decreases and levels off toward the $x$-axis. That is the shape of an exponential decay function, $f(x) = ab^x$ with $0 < b < 1$. The graph passes through $(0, 4)$, so $a = f(0) = 4$. It also passes through $(2, 1)$, so $4b^2 = 1$, which gives $b^2 = \frac{1}{4}$ and, since $b$ is positive, $b = \frac{1}{2}$. So $f(x) = 4\left(\frac{1}{2}\right)^x$. Check with another point on the graph: $f(1) = 4\left(\frac{1}{2}\right) = 2$, and the graph passes through $(1, 2)$.

Choice B is incorrect. The output is multiplied by $\frac{1}{4}$ when $x$ increases by $2$, not by $1$. This function gives $f(1) = 1$, but the graph passes through $(1, 2)$.

Choice C is incorrect. This comes from solving $b^2 = \frac{1}{4}$ by dividing $\frac{1}{4}$ by $2$ instead of taking the square root. This function gives $f(1) = \frac{1}{2}$ and $f(2) = \frac{1}{16}$, but the graph passes through $(1, 2)$ and $(2, 1)$.

Choice D is incorrect. This is the line through $(0, 4)$ and $(2, 1)$. It gives $f(1) = \frac{5}{2}$, but the graph passes through $(1, 2)$. The graph is a curve, not a line.

### M-0162 · Nonlinear functions · medium

> The function $f$ is defined by $f(x) = a(x - 2)(x + 6)$, where $a$ is a constant. The graph of $y = f(x)$ in the $xy$-plane passes through the point $(0, 6)$. What is the maximum value of $f(x)$?

- **A)** $-8$
- **B)** $-2$
- **C)** $6$
- **D)** $8$

**Answer: D**

Choice D is correct. Since the graph passes through $(0, 6)$, $f(0) = 6$. Substituting gives $a(0 - 2)(0 + 6) = 6$, or $-12a = 6$, so $a = -\frac{1}{2}$. Because $a$ is negative, the parabola opens downward, and its maximum is at the vertex. The $x$-intercepts are $2$ and $-6$, and the vertex lies halfway between them, at $x = \frac{2 + (-6)}{2} = -2$. The maximum value is $f(-2) = -\frac{1}{2}(-2 - 2)(-2 + 6) = -\frac{1}{2}(-4)(4) = 8$.

Choice A is incorrect. This comes from a sign error when solving $-12a = 6$, which gives $a = \frac{1}{2}$ instead of $a = -\frac{1}{2}$. With $a = \frac{1}{2}$, $f(-2) = -8$, but that parabola opens upward and passes through $(0, -6)$, not $(0, 6)$.

Choice B is incorrect. This is the $x$-coordinate of the vertex, not the maximum value of $f(x)$.

Choice C is incorrect. This is the $y$-intercept, $f(0)$. The vertex is at $x = -2$, not at $x = 0$, so $f(0)$ is not the maximum value.

### M-0163 · Nonlinear functions · medium

> The function $f$ is defined by $f(x) = 2x^2 - 3x$. Which of the following is equivalent to $f(x + 1) - f(x)$?

- **A)** $-1$
- **B)** $1$
- **C)** $4x - 1$
- **D)** $4x + 5$

**Answer: C**

Choice C is correct. To find $f(x + 1)$, replace every $x$ in the definition of $f$ with $x + 1$: $f(x + 1) = 2(x + 1)^2 - 3(x + 1)$. Since $(x + 1)^2 = x^2 + 2x + 1$, this is $2x^2 + 4x + 2 - 3x - 3 = 2x^2 + x - 1$. Then $f(x + 1) - f(x) = (2x^2 + x - 1) - (2x^2 - 3x) = 2x^2 + x - 1 - 2x^2 + 3x = 4x - 1$.

Choice A is incorrect. This comes from expanding $(x + 1)^2$ as $x^2 + 1$, which leaves out the middle term $2x$. That gives $f(x + 1) = 2x^2 - 3x - 1$, and subtracting $f(x)$ leaves $-1$.

Choice B is incorrect. This treats $f(x + 1)$ as if it meant $f(x) + 1$. Then the difference would be $(f(x) + 1) - f(x) = 1$.

Choice D is incorrect. This comes from a sign error when distributing, writing $-3(x + 1)$ as $-3x + 3$ instead of $-3x - 3$. That gives $f(x + 1) = 2x^2 + x + 5$, and subtracting $f(x)$ gives $4x + 5$.

### M-0164 · Nonlinear functions · medium

*Table: Juvenile Coral Colonies*

| Years after survey began, t | Number of colonies, n |
|---|---|
| 0 | 256 |
| 1 | 320 |
| 2 | 400 |
| 3 | 500 |

> A biologist surveying a coral reef counted the juvenile coral colonies in a restored area of the reef once each year. The table shows the number of colonies, $n$, $t$ years after the survey began. Which equation could represent the relationship between $t$ and $n$?

- **A)** $n = 256 + 64t$
- **B)** $n = 256(1.25)^t$
- **C)** $n = 256(0.25)^t$
- **D)** $n = 320(1.25)^t$

**Answer: B**

Choice B is correct. Check how $n$ changes from one year to the next. The differences are $320 - 256 = 64$, $400 - 320 = 80$ and $500 - 400 = 100$. They are not equal, so the relationship is not linear. The ratios are $\frac{320}{256} = 1.25$, $\frac{400}{320} = 1.25$ and $\frac{500}{400} = 1.25$, so $n$ is multiplied by $1.25$ each year. That is exponential growth with a growth factor of $1.25$. The initial value is the number of colonies when $t = 0$, which is $256$. So $n = 256(1.25)^t$. Check: $256(1.25)^3 = 256(1.953125) = 500$, which matches the table.

Choice A is incorrect. This linear equation uses the first year's increase of $64$ as the increase for every year. It gives $n = 384$ when $t = 2$, but the table shows $400$, because the yearly increase keeps getting larger.

Choice C is incorrect. This uses the yearly percent increase, $25\%$, written as $0.25$, as the base. A base of $0.25$ would make $n$ shrink each year. Growth of $25\%$ per year means multiplying by $1 + 0.25 = 1.25$.

Choice D is incorrect. This uses the number of colonies after $1$ year, $320$, as the initial value. This equation gives $n = 320$ when $t = 0$, but the table shows $256$ colonies when $t = 0$.

### M-0165 · Nonlinear functions · medium

> The number of members of a city's bike-share program is modeled by $M(t) = 2400(1.21)^t$, where $t$ is the number of years since the program began. If the number of members increases by $p\%$ every $6$ months according to the model, what is the value of $p$?

**Answer (grid-in): 10**

Six months is half of a year, so two $6$-month periods make up one year. Over one year, the number of members is multiplied by $1.21$. If $r$ is the factor for each $6$-month period, then $r \cdot r = 1.21$, so $r^2 = 1.21$ and $r = \sqrt{1.21} = 1.1$. You can also see this by rewriting the model: $M(t) = 2400(1.21)^t = 2400\left((1.1)^2\right)^t = 2400(1.1)^{2t}$, where $2t$ is the number of $6$-month periods. Multiplying by $1.1$ is an increase of $0.1$, or $10\%$, so $p = 10$. Note that halving the yearly $21\%$ to get $10.5\%$ does not work, because the growth compounds: $(1.105)^2 = 1.221025$, not $1.21$.

### M-0166 · Nonlinear functions · medium

> An aquarium adds a medication to the water in a fish tank. Right after it is added, the concentration of the medication is $2.5$ milligrams per liter. The concentration then decreases by $20\%$ each day. What is the concentration, in milligrams per liter, $3$ days after the medication is added?

- **A)** $0.02$
- **B)** $1.00$
- **C)** $1.28$
- **D)** $1.60$

**Answer: C**

Choice C is correct. A decrease of $20\%$ each day means that each day's concentration is $100\% - 20\% = 80\%$ of the day before, so the concentration is multiplied by $0.8$ each day. After $d$ days, the concentration is $2.5(0.8)^d$ milligrams per liter. After $3$ days, it is $2.5(0.8)^3 = 2.5(0.512) = 1.28$ milligrams per liter.

Choice A is incorrect. This is $2.5(0.2)^3$. It multiplies by $0.2$, the fraction that is removed each day, instead of by $0.8$, the fraction that remains.

Choice B is incorrect. This subtracts $20\%$ of the starting concentration, or $0.5$ milligrams per liter, each day: $2.5 - 3(0.5) = 1.00$. But each day's decrease is $20\%$ of that day's concentration, which gets smaller over time, so the amount removed is not the same each day.

Choice D is incorrect. This is $2.5(0.8)^2$, the concentration after only $2$ days.

### M-0167 · Nonlinear functions · medium

*Figure: Graph of y = f(x).* An xy-plane with x from -6 to 6 and y from -6 to 6, grid lines every 1 unit, and every integer labeled along the bottom and left edges. The graph of y = f(x) is a parabola that opens upward. Its vertex, marked with a dot, is at (-1, -4). It crosses the x-axis at (-3, 0) and (1, 0) and crosses the y-axis at (0, -3). It passes through (-4, 5) and (2, 5) and leaves the top of the grid just past them.

> The graph of $y = f(x)$, where $f$ is a quadratic function, is shown. The function $g$ is defined by $g(x) = f(x - 3) + 2$. What are the coordinates of the vertex of the graph of $y = g(x)$ in the $xy$-plane?

- **A)** $(-4, -2)$
- **B)** $(1, -1)$
- **C)** $(2, -6)$
- **D)** $(2, -2)$

**Answer: D**

Choice D is correct. The graph shows that the vertex of the graph of $y = f(x)$ is $(-1, -4)$. Replacing $x$ with $x - 3$ shifts a graph $3$ units to the right, and adding $2$ to the output shifts it $2$ units up. So the vertex of the graph of $y = g(x)$ is $(-1 + 3, -4 + 2) = (2, -2)$. You can also check this with an equation. The graph has vertex $(-1, -4)$ and passes through $(1, 0)$, so $f(x) = (x + 1)^2 - 4$. Then $g(x) = ((x - 3) + 1)^2 - 4 + 2 = (x - 2)^2 - 2$, whose vertex is $(2, -2)$.

Choice A is incorrect. This shifts the vertex $3$ units to the left instead of $3$ units to the right. The graph of $y = f(x - 3)$ is $3$ units to the right of the graph of $y = f(x)$.

Choice B is incorrect. This mixes up the two shifts. It moves the vertex $2$ units right and $3$ units up instead of $3$ units right and $2$ units up.

Choice C is incorrect. This shifts the vertex $2$ units down instead of $2$ units up. Adding $2$ to the output raises the graph.

### M-0168 · Nonlinear functions · medium

> The function $f$ is defined by $f(x) = \frac{x + k}{x - 3}$, where $k$ is a constant. If $f(5) = 4$, what is the value of $f(7)$?

- **A)** $\frac{3}{2}$
- **B)** $\frac{5}{2}$
- **C)** $3$
- **D)** $\frac{19}{4}$

**Answer: B**

Choice B is correct. Substitute $x = 5$: $f(5) = \frac{5 + k}{5 - 3} = \frac{5 + k}{2}$. Setting this equal to $4$ gives $5 + k = 8$, so $k = 3$. Then $f(x) = \frac{x + 3}{x - 3}$, and $f(7) = \frac{7 + 3}{7 - 3} = \frac{10}{4} = \frac{5}{2}$.

Choice A is incorrect. This comes from leaving out the denominator when solving for $k$. Writing $5 + k = 4$ gives $k = -1$, and then $f(7) = \frac{7 - 1}{7 - 3} = \frac{6}{4} = \frac{3}{2}$.

Choice C is incorrect. This is the value of $k$. The question asks for $f(7)$, which takes one more step.

Choice D is incorrect. This comes from multiplying only the $5$ by $4$ when clearing the denominator, writing $5 + k = 4(5) - 3$ instead of $5 + k = 4(5 - 3)$. That gives $k = 12$ and $f(7) = \frac{7 + 12}{7 - 3} = \frac{19}{4}$.

### M-0169 · Nonlinear functions · medium

> The function $p$ is defined by $p(x) = x^3 - 4x^2 - 9x + 36$. The graph of $y = p(x)$ in the $xy$-plane crosses the $x$-axis at three points. If $a$ is the greatest and $b$ is the least of the $x$-coordinates of these points, what is the value of $a - b$?

**Answer (grid-in): 7**

The graph crosses the $x$-axis where $p(x) = 0$. Factor $p(x)$ by grouping the first two terms and the last two terms: $x^3 - 4x^2 - 9x + 36 = x^2(x - 4) - 9(x - 4) = (x^2 - 9)(x - 4)$. Since $x^2 - 9 = (x - 3)(x + 3)$, $p(x) = (x - 3)(x + 3)(x - 4)$. The zeros of $p$ are $3$, $-3$ and $4$, so the graph crosses the $x$-axis at $(-3, 0)$, $(3, 0)$ and $(4, 0)$. The greatest $x$-coordinate is $a = 4$ and the least is $b = -3$, so $a - b = 4 - (-3) = 7$.

### M-0170 · Nonlinear functions · medium

> The function $f$ is defined by $f(x) = 2x^2 - 12x + 13$. Which of the following is equivalent to $f(x)$ and shows the vertex of the graph of $y = f(x)$ in the $xy$-plane?

- **A)** $2(x - 3)^2 - 5$
- **B)** $2(x - 3)^2 + 4$
- **C)** $2(x + 3)^2 - 5$
- **D)** $2(x - 6)^2 - 59$

**Answer: A**

Choice A is correct. Factor $2$ out of the $x$-terms: $f(x) = 2(x^2 - 6x) + 13$. To complete the square inside the parentheses, add and subtract $\left(\frac{-6}{2}\right)^2 = 9$ there: $f(x) = 2(x^2 - 6x + 9 - 9) + 13$. Since $x^2 - 6x + 9 = (x - 3)^2$, this becomes $f(x) = 2(x - 3)^2 - 2(9) + 13 = 2(x - 3)^2 - 5$. This is vertex form, so the vertex of the graph is $(3, -5)$. Check by expanding: $2(x - 3)^2 - 5 = 2x^2 - 12x + 18 - 5 = 2x^2 - 12x + 13$.

Choice B is incorrect. This subtracts $9$ outside the parentheses instead of $2(9) = 18$. It forgets that the $9$ added inside the parentheses is multiplied by $2$. This expression expands to $2x^2 - 12x + 22$, not $2x^2 - 12x + 13$.

Choice C is incorrect. This has the wrong sign inside the parentheses. It expands to $2x^2 + 12x + 13$, so its vertex is at $x = -3$ instead of $x = 3$.

Choice D is incorrect. This uses $6$, the whole coefficient of $x$ inside the parentheses, instead of half of it. It expands to $2x^2 - 24x + 13$, not $2x^2 - 12x + 13$.

### M-0171 · Nonlinear functions · hard

> The function $f$ is defined by $f(x) = x^2 + bx + c$, where $b$ and $c$ are constants. If $f(1) = f(7)$ and the minimum value of $f(x)$ is $-5$, what is the value of $f(0)$?

**Answer (grid-in): 11**

The graph of $y = f(x)$ is a parabola, and a parabola is symmetric about the vertical line through its vertex. Because $f(1) = f(7)$, the points with $x = 1$ and $x = 7$ are at the same height, so the axis of symmetry is halfway between them, at $x = \frac{1 + 7}{2} = 4$. The coefficient of $x^2$ is $1$, which is positive, so the parabola opens upward and its minimum value, $-5$, occurs at $x = 4$. In vertex form, $f(x) = (x - 4)^2 - 5$. Then $f(0) = (0 - 4)^2 - 5 = 16 - 5 = 11$. (Check: expanding gives $f(x) = x^2 - 8x + 11$, and $f(1) = 4 = f(7)$.)

### M-0172 · Nonlinear functions · hard

> A car rental company models the value of a car it bought as decreasing by the same percent each year. The car's value was $28{,}800$ dollars $1$ year after purchase and $18{,}432$ dollars $3$ years after purchase. According to the model, what was the car's value, in dollars, at purchase?

- **A)** $23{,}040$
- **B)** $33{,}984$
- **C)** $34{,}560$
- **D)** $36{,}000$

**Answer: D**

Choice D is correct. Let $b$ be the yearly decay factor. Over the $2$ years from year $1$ to year $3$, the value is multiplied by $b^2$, so $b^2 = \frac{18{,}432}{28{,}800} = 0.64$ and $b = 0.8$. The car keeps $80\%$ of its value each year, so it loses $20\%$ each year. To go back $1$ year from year $1$ to the purchase, divide by $0.8$: $\frac{28{,}800}{0.8} = 36{,}000$ dollars.

Choice A is incorrect. This multiplies $28{,}800$ by $0.8$, which moves forward to the value $2$ years after purchase instead of back to the purchase.

Choice B is incorrect. This assumes the value drops by the same number of dollars each year: $\frac{28{,}800 - 18{,}432}{2} = 5{,}184$, and $28{,}800 + 5{,}184 = 33{,}984$. The model decreases by the same percent, not the same amount.

Choice C is incorrect. This undoes a $20\%$ decrease by increasing $28{,}800$ by $20\%$: $28{,}800(1.2) = 34{,}560$. But $34{,}560(0.8) = 27{,}648$, not $28{,}800$. Undoing a multiplication by $0.8$ requires dividing by $0.8$.

### M-0173 · Nonlinear functions · hard

> A promoter estimates that if each concert ticket costs $p$ dollars, the number of tickets sold will be a linear function of $p$ and the ticket revenue, in dollars, will be $R(p) = -40p^2 + 3{,}600p$. What is the best interpretation of $3{,}600$ in this context?

- **A)** The number of tickets the model predicts would be sold if the ticket price were 0 dollars
- **B)** The decrease in the number of tickets sold for each 1-dollar increase in the ticket price
- **C)** The increase in revenue, in dollars, for each 1-dollar increase in the ticket price
- **D)** The maximum revenue, in dollars, from ticket sales

**Answer: A**

Choice A is correct. Revenue is the price of a ticket times the number of tickets sold. Factoring $p$ out of the model gives $R(p) = p(3{,}600 - 40p)$, so the number of tickets sold at a price of $p$ dollars is $3{,}600 - 40p$, which is the linear function described. When $p = 0$, this is $3{,}600 - 40(0) = 3{,}600$, so $3{,}600$ is the number of tickets the model predicts would be sold if the ticket price were $0$ dollars.

Choice B is incorrect. In the number of tickets sold, $3{,}600 - 40p$, the number of tickets drops by $40$, not $3{,}600$, for each $1$-dollar increase in price.

Choice C is incorrect. This treats $R$ as a linear function with slope $3{,}600$. Because of the $-40p^2$ term, the revenue does not change by the same amount for each $1$-dollar increase. For example, $R(11) - R(10) = 34{,}760 - 32{,}000 = 2{,}760$.

Choice D is incorrect. The maximum revenue occurs halfway between the zeros $p = 0$ and $p = 90$, at $p = 45$, and is $R(45) = 45(3{,}600 - 1{,}800) = 81{,}000$ dollars, not $3{,}600$ dollars.

### M-0174 · Nonlinear functions · hard

*Table: Plant Heights*

| Week | Plant P height (cm) | Plant Q height (cm) |
|---|---|---|
| 2 | 4 | 4 |
| 4 | 9 | 9 |

> In a growth experiment, plant P grew by the same number of centimeters each week and plant Q grew by the same percent each week. The table shows their heights at the end of weeks $2$ and $4$. If these patterns continue, how many centimeters taller than plant P will plant Q be at the end of week $6$?

**Answer (grid-in): 25/4 (or 6.25)**

Plant P grows linearly. From week $2$ to week $4$ it grew $9 - 4 = 5$ centimeters, so it grows $5$ centimeters every $2$ weeks. At the end of week $6$ its height is $9 + 5 = 14$ centimeters.

Plant Q grows exponentially, so its height is multiplied by the same factor every $2$ weeks. From week $2$ to week $4$ its height was multiplied by $\frac{9}{4} = 2.25$. At the end of week $6$ its height is $9 \cdot 2.25 = 20.25$ centimeters.

Plant Q will be $20.25 - 14 = 6.25$ centimeters taller than plant P, which can also be entered as $\frac{25}{4}$. Even though the two plants had the same heights at weeks $2$ and $4$, the exponential pattern pulls ahead after that.

### M-0175 · Nonlinear functions · hard

> The function $f$ is defined by $f(x) = \frac{a}{x + b}$, where $a$ and $b$ are constants. If $f(1) = 12$ and $f(3) = 6$, what is the value of $f(5)$?

- **A)** $0$
- **B)** $3$
- **C)** $4$
- **D)** $6$

**Answer: C**

Choice C is correct. From $f(1) = 12$, $\frac{a}{1 + b} = 12$, so $a = 12 + 12b$. From $f(3) = 6$, $\frac{a}{3 + b} = 6$, so $a = 18 + 6b$. Setting these equal gives $12 + 12b = 18 + 6b$, so $6b = 6$ and $b = 1$. Then $a = 12 + 12(1) = 24$, and $f(x) = \frac{24}{x + 1}$. So $f(5) = \frac{24}{5 + 1} = \frac{24}{6} = 4$.

Choice A is incorrect. This continues the outputs as if $f$ were linear, dropping $6$ for every increase of $2$ in $x$: $12$, $6$, $0$. But $f$ is a rational function, not a linear one.

Choice B is incorrect. This continues the outputs as if $f$ were exponential, halving for every increase of $2$ in $x$: $12$, $6$, $3$. But $f$ is a rational function, not an exponential one.

Choice D is incorrect. This finds $a = 24$ and $b = 1$ correctly but then evaluates $\frac{24}{5 - 1} = 6$, subtracting $b$ in the denominator instead of adding it.

### M-0176 · Nonlinear functions · hard

*Figure: Graph of y = f(x).* Graph of y = f(x) in the xy-plane. The x-axis runs from -5 to 7 and the y-axis runs from -6 to 6, with grid lines every 1 unit; y-axis values are labeled every 2 units. The curve enters at the bottom of the grid near x = -3.7, crosses the x-axis at (-3, 0), rises to a peak of about 5.2 near x = -1.4, falls through (0, 3), crosses the x-axis at (1, 0), reaches a low point of about -3.1 near x = 2.7, then rises through (4, 0) and leaves the top of the grid near x = 4.8. The curve is labeled y = f(x).

> The graph of $y = f(x)$, where $f$ is a polynomial function with exactly three zeros, is shown. The function $g$ is defined by $g(x) = f(x - 2)$. Which of the following is a factor of $g(x)$?

- **A)** $x - 6$
- **B)** $x - 4$
- **C)** $x - 2$
- **D)** $x + 6$

**Answer: A**

Choice A is correct. The graph crosses the $x$-axis at $x = -3$, $x = 1$ and $x = 4$, so these are the three zeros of $f$. Since $g(x) = f(x - 2)$, $g(x) = 0$ exactly when $x - 2$ is a zero of $f$: $x - 2 = -3$, $x - 2 = 1$ or $x - 2 = 4$. So the zeros of $g$ are $x = -1$, $x = 3$ and $x = 6$. In other words, the graph of $g$ is the graph of $f$ shifted $2$ units to the right. A polynomial with a zero at $x = 6$ has $x - 6$ as a factor, so $x - 6$ is a factor of $g(x)$.

Choice B is incorrect. The zero $x = 4$ belongs to $f$, not to $g$. This choice skips the shift; $g(4) = f(2)$, and the graph shows $f(2)$ is about $-2.5$, not $0$.

Choice C is incorrect. This shifts the zero $x = 4$ two units to the left, to $x = 2$. Replacing $x$ with $x - 2$ moves a graph $2$ units to the right, not to the left.

Choice D is incorrect. The zero $x = 6$ is found correctly, but a zero at $x = 6$ corresponds to the factor $x - 6$, not $x + 6$. The factor $x + 6$ would give a zero at $x = -6$.

### M-0177 · Nonlinear functions · hard

> The function $f$ is defined by $f(x) = 2(3)^x$. For all values of $x$, $f(x + 2) - f(x) = k \cdot f(x + 1)$, where $k$ is a constant. What is the value of $k$?

- **A)** $\frac{8}{3}$
- **B)** $3$
- **C)** $\frac{16}{3}$
- **D)** $8$

**Answer: A**

Choice A is correct. Each time $x$ increases by $1$, the value of $f$ is multiplied by $3$. So $f(x + 2) = 3f(x + 1)$ and $f(x + 1) = 3f(x)$, which means $f(x) = \frac{1}{3}f(x + 1)$. Then $f(x + 2) - f(x) = 3f(x + 1) - \frac{1}{3}f(x + 1) = \frac{8}{3}f(x + 1)$, so $k = \frac{8}{3}$. As a check, using exponent rules, $f(x + 2) - f(x) = 2(3)^x(3)^2 - 2(3)^x = 16(3)^x$ and $f(x + 1) = 2(3)^x(3) = 6(3)^x$, and $\frac{16}{6} = \frac{8}{3}$.

Choice B is incorrect. This is the ratio $\frac{f(x + 2)}{f(x + 1)} = 3$, which leaves out the subtraction of $f(x)$. The value $f(x + 2)$ alone is $3f(x + 1)$, but $f(x + 2) - f(x)$ is less than that.

Choice C is incorrect. This correctly finds $f(x + 2) - f(x) = 16(3)^x = \frac{16}{3}(3)^{x + 1}$ but then treats $f(x + 1)$ as $(3)^{x + 1}$, dropping the coefficient $2$. Since $f(x + 1) = 2(3)^{x + 1}$, the difference is $\frac{8}{3}f(x + 1)$.

Choice D is incorrect. This correctly finds $f(x + 2) - f(x) = 9f(x) - f(x) = 8f(x)$, but $k$ is the multiple of $f(x + 1)$, not of $f(x)$. Since $f(x) = \frac{1}{3}f(x + 1)$, $8f(x) = \frac{8}{3}f(x + 1)$.

### M-0178 · Nonlinear functions · hard

*Figure: Graph of a parabola.* Graph of the parabola y = f(x) in the xy-plane. The x-axis runs from -3 to 7 with grid lines every 1 unit, and the y-axis runs from -4 to 20 with grid lines and labels every 2 units. The parabola opens downward. It crosses the x-axis at (-1, 0) and (5, 0), crosses the y-axis at (0, 10), passes through (1, 16) and (3, 16), and has its highest point at (2, 18). Both ends leave the bottom of the grid, near x = -1.3 and x = 5.3. The curve is labeled y = f(x).

> The graph of $y = f(x)$ is shown, where $f(x) = ax^2 + bx + c$ and $a$, $b$ and $c$ are constants. What is the value of $a + b + c$?

- **A)** $0$
- **B)** $10$
- **C)** $16$
- **D)** $17$

**Answer: C**

Choice C is correct. Substituting $x = 1$ into $f(x) = ax^2 + bx + c$ gives $f(1) = a(1)^2 + b(1) + c = a + b + c$. So $a + b + c$ is the $y$-value of the graph at $x = 1$. The graph passes through $(1, 16)$, so $a + b + c = 16$. To confirm, the graph crosses the $x$-axis at $x = -1$ and $x = 5$, so $f(x) = a(x + 1)(x - 5)$. The graph crosses the $y$-axis at $(0, 10)$, so $f(0) = a(1)(-5) = -5a = 10$, which gives $a = -2$. Then $f(x) = -2(x^2 - 4x - 5) = -2x^2 + 8x + 10$, and $a + b + c = -2 + 8 + 10 = 16$.

Choice A is incorrect. This reverses the signs of the zeros, writing $f(x) = -2(x - 1)(x + 5) = -2x^2 - 8x + 10$, which gives $-2 - 8 + 10 = 0$. That function has zeros at $x = 1$ and $x = -5$, but the graph crosses the $x$-axis at $x = -1$ and $x = 5$.

Choice B is incorrect. This is the value of $c$ alone. Substituting $x = 0$ gives $f(0) = c = 10$, the $y$-intercept, but $a + b + c$ comes from substituting $x = 1$.

Choice D is incorrect. This uses the vertex, $(2, 18)$, but assumes the leading coefficient is $-1$, writing $f(x) = -(x - 2)^2 + 18 = -x^2 + 4x + 14$, which gives $-1 + 4 + 14 = 17$. That function has $f(0) = 14$, but the graph crosses the $y$-axis at $(0, 10)$.

### M-0179 · Nonlinear functions · hard

> A lab technician models the number of bacteria in a culture, in thousands, by $N(t) = 800(1.44)^t$, where $t$ is the number of hours since the culture was started. Which equation models the number of bacteria, in thousands, where $m$ is the number of 30-minute periods since the culture was started?

- **A)** $N = 800(0.72)^m$
- **B)** $N = 800(1.2)^m$
- **C)** $N = 800(1.22)^m$
- **D)** $N = 800(2.0736)^m$

**Answer: B**

Choice B is correct. A 30-minute period is half an hour, so after $m$ periods the time in hours is $t = \frac{m}{2}$. Substituting gives $N = 800(1.44)^{\frac{m}{2}} = 800\left((1.44)^{\frac{1}{2}}\right)^m = 800\left(\sqrt{1.44}\right)^m = 800(1.2)^m$. As a check, two 30-minute periods make one hour, and $(1.2)^2 = 1.44$, which matches the hourly growth factor.

Choice A is incorrect. This halves the growth factor $1.44$. A factor less than $1$ would mean the culture is shrinking. Cutting the time in half takes the square root of the factor, not half of it.

Choice C is incorrect. This halves the hourly growth rate of $44\%$ to get $22\%$ per half hour. Growth compounds, so two periods at $22\%$ give a factor of $(1.22)^2 = 1.4884$, not $1.44$.

Choice D is incorrect. This substitutes $t = 2m$ instead of $t = \frac{m}{2}$, giving $(1.44)^2 = 2.0736$. That is the growth factor for 2 hours, not for 30 minutes.

### M-0180 · Nonlinear functions · hard

> The function $p$ is defined by $p(x) = x^3 - kx^2 - 9x + 9k$, where $k$ is a positive constant. The graph of $y = p(x)$ in the $xy$-plane has exactly two $x$-intercepts. What is the value of $k$?

**Answer (grid-in): 3**

Factor by grouping: $p(x) = x^2(x - k) - 9(x - k) = (x - k)(x^2 - 9) = (x - k)(x - 3)(x + 3)$. So the zeros of $p$ are $x = k$, $x = 3$ and $x = -3$, and each zero is an $x$-intercept of the graph. If $k$ were different from both $3$ and $-3$, the graph would have three $x$-intercepts. For the graph to have exactly two, $k$ must repeat one of the other zeros, so $k = 3$ or $k = -3$. Since $k$ is positive, $k = 3$. (Check: when $k = 3$, $p(x) = (x - 3)^2(x + 3)$, whose only $x$-intercepts are $(3, 0)$ and $(-3, 0)$.)

## Ratios, rates, proportional relationships, and units (M-0181 to M-0210)

### M-0181 · Ratios, rates, proportional relationships, and units · easy

> A delivery van travels $20$ miles for each gallon of fuel it uses, and fuel costs $4$ dollars per gallon. What is the fuel cost, in dollars, for the van to travel $350$ miles?

**Answer (grid-in): 70**

The van uses $1$ gallon of fuel for every $20$ miles, so traveling $350$ miles uses $\frac{350}{20} = 17.5$ gallons. Each gallon costs $4$ dollars, so the fuel costs $17.5 \cdot 4 = 70$ dollars. In one step, $350 \text{ miles} \cdot \frac{1 \text{ gallon}}{20 \text{ miles}} \cdot \frac{4 \text{ dollars}}{1 \text{ gallon}} = 70$ dollars.

### M-0182 · Ratios, rates, proportional relationships, and units · easy

> A painter makes a light blue paint by mixing $2$ parts blue paint with $5$ parts white paint. How many liters of white paint should be mixed with $6$ liters of blue paint to make this color?

- **A)** $2.4$
- **B)** $9$
- **C)** $15$
- **D)** $21$

**Answer: C**

Choice C is correct. The ratio of blue paint to white paint is $2 : 5$. The $6$ liters of blue paint is $\frac{6}{2} = 3$ times the $2$ parts, so the white paint must also be $3$ times its $5$ parts: $3 \cdot 5 = 15$ liters.

Choice A is incorrect. This is $6 \cdot \frac{2}{5}$, which uses the ratio upside down.

Choice B is incorrect. This adds the difference between the parts, $5 - 2 = 3$, to $6$. Equivalent ratios come from multiplying, not adding.

Choice D is incorrect. This is $3 \cdot 7$, which uses the total number of parts, $2 + 5 = 7$. That gives the total amount of paint, not the amount of white paint.

### M-0183 · Ratios, rates, proportional relationships, and units · easy

*Table: Broth Used for Soup Servings*

| Number of servings, x | Cups of broth, y |
|---|---|
| 4 | 3 |
| 6 | 4.5 |
| 10 | 7.5 |

> The table shows the number of cups of broth, $y$, used to make $x$ servings of a soup. The relationship between $x$ and $y$ can be written as $y = kx$, where $k$ is a constant. What is the value of $k$?

- **A)** $\frac{3}{4}$
- **B)** $\frac{4}{3}$
- **C)** $\frac{3}{2}$
- **D)** $3$

**Answer: A**

Choice A is correct. In a proportional relationship $y = kx$, the constant is $k = \frac{y}{x}$ for every row of the table. The first row gives $k = \frac{3}{4}$, and the other rows agree: $\frac{4.5}{6} = 0.75$ and $\frac{7.5}{10} = 0.75$.

Choice B is incorrect. This is $\frac{x}{y} = \frac{4}{3}$, the number of servings per cup of broth, not the number of cups of broth per serving.

Choice C is incorrect. This is the increase in $y$ from the first row to the second, $4.5 - 3 = 1.5$, without dividing by the increase in $x$, which is $6 - 4 = 2$.

Choice D is incorrect. This is the value of $y$ when $x = 4$, not the ratio of $y$ to $x$.

### M-0184 · Ratios, rates, proportional relationships, and units · easy

> A community garden uses $3$ bags of compost for every $40$ square feet of planting beds. At this rate, how many bags of compost are needed for $280$ square feet of planting beds?

**Answer (grid-in): 21**

The garden uses $3$ bags for every $40$ square feet. Since $\frac{280}{40} = 7$, an area of $280$ square feet is $7$ times as large as $40$ square feet, so it needs $7 \cdot 3 = 21$ bags of compost. You can also solve the proportion $\frac{3}{40} = \frac{b}{280}$, which gives $b = \frac{3 \cdot 280}{40} = 21$.

### M-0185 · Ratios, rates, proportional relationships, and units · easy

> During a bridge construction project, a crew measures a section of the bridge deck and finds that its area is $90$ square yards. Given that $1$ yard is equal to $3$ feet, what is the area of this section, in square feet?

- **A)** $10$
- **B)** $30$
- **C)** $270$
- **D)** $810$

**Answer: D**

Choice D is correct. Since $1$ yard is $3$ feet, $1$ square yard is a square that measures $3$ feet by $3$ feet, which is $3 \cdot 3 = 9$ square feet. So $90$ square yards is $90 \cdot 9 = 810$ square feet.

Choice A is incorrect. This is $\frac{90}{9}$, which divides instead of multiplying and so converts in the wrong direction.

Choice B is incorrect. This is $\frac{90}{3}$, which converts in the wrong direction and also uses the factor for length instead of the factor for area.

Choice C is incorrect. This is $90 \cdot 3$, which uses $3$, the factor for converting length, instead of $9$, the factor for converting area.

### M-0186 · Ratios, rates, proportional relationships, and units · easy

> In a town, the ratio of residents under age $18$ to residents age $18$ or older is $2 : 5$. There are $4{,}000$ residents under age $18$. What is the total population of the town?

- **A)** $2{,}000$
- **B)** $5{,}600$
- **C)** $10{,}000$
- **D)** $14{,}000$

**Answer: D**

Choice D is correct. The ratio $2 : 5$ splits the population into $2 + 5 = 7$ equal parts, and the $4{,}000$ residents under $18$ make up $2$ of them. So one part is $\frac{4{,}000}{2} = 2{,}000$ residents, and the total population is $7 \cdot 2{,}000 = 14{,}000$.

Choice A is incorrect. This is the number of residents in one part of the ratio, not the whole population.

Choice B is incorrect. This uses the ratio upside down, finding $4{,}000 \cdot \frac{2}{5} = 1{,}600$ residents age $18$ or older, and then adds the $4{,}000$ residents under $18$.

Choice C is incorrect. This is $5 \cdot 2{,}000$, the number of residents age $18$ or older. It leaves out the $4{,}000$ residents under $18$.

### M-0187 · Ratios, rates, proportional relationships, and units · easy

> On a hiking map, $3$ centimeters represent $2$ kilometers. A trail is $12$ centimeters long on the map. What is the actual length of the trail, in kilometers?

- **A)** $4$
- **B)** $8$
- **C)** $18$
- **D)** $24$

**Answer: B**

Choice B is correct. Every $3$ centimeters on the map represent $2$ kilometers. The trail is $\frac{12}{3} = 4$ groups of $3$ centimeters, so its actual length is $4 \cdot 2 = 8$ kilometers.

Choice A is incorrect. This is the number of $3$-centimeter groups in $12$ centimeters. Each group still has to be multiplied by $2$ kilometers.

Choice C is incorrect. This is $12 \cdot \frac{3}{2}$, which sets up the scale upside down, as if every $2$ centimeters represent $3$ kilometers.

Choice D is incorrect. This is $12 \cdot 2$, which treats every $1$ centimeter as $2$ kilometers instead of every $3$ centimeters.

### M-0188 · Ratios, rates, proportional relationships, and units · easy

> A gym offers two membership plans. Plan P costs $180$ dollars for $4$ months, and Plan Q costs $287$ dollars for $7$ months. The cost per month of Plan Q is how many dollars less than the cost per month of Plan P?

- **A)** $4$
- **B)** $41$
- **C)** $45$
- **D)** $107$

**Answer: A**

Choice A is correct. The cost per month of Plan P is $\frac{180}{4} = 45$ dollars, and the cost per month of Plan Q is $\frac{287}{7} = 41$ dollars. So Plan Q costs $45 - 41 = 4$ dollars less per month than Plan P.

Choice B is incorrect. This is the cost per month of Plan Q, not how much less it costs per month than Plan P.

Choice C is incorrect. This is the cost per month of Plan P, not the difference between the two monthly costs.

Choice D is incorrect. This is $287 - 180$, the difference between the total costs. The plans cover different numbers of months, so their total costs can't be compared directly.

### M-0189 · Ratios, rates, proportional relationships, and units · easy

> In a bird migration study, a tagged songbird flew at an average speed of $40$ kilometers per hour. At this speed, how many minutes would it take the songbird to fly $30$ kilometers?

- **A)** $0.75$
- **B)** $45$
- **C)** $75$
- **D)** $80$

**Answer: B**

Choice B is correct. Time equals distance divided by speed, so the flight takes $\frac{30}{40} = 0.75$ hour. Since $1$ hour is $60$ minutes, this is $0.75 \cdot 60 = 45$ minutes.

Choice A is incorrect. This is the time in hours. The question asks for minutes.

Choice C is incorrect. This treats $0.75$ hour as $75$ minutes, but an hour has $60$ minutes, not $100$.

Choice D is incorrect. This divides the speed by the distance, $\frac{40}{30}$, instead of dividing the distance by the speed, and then multiplies by $60$.

### M-0190 · Ratios, rates, proportional relationships, and units · easy

> A water storage tank holds $2{,}400$ liters of water when full. Starting with a full tank, water drains out at a constant rate of $40$ liters per minute. How many liters of water are in the tank after $25$ minutes?

- **A)** $60$
- **B)** $1{,}000$
- **C)** $1{,}400$
- **D)** $3{,}400$

**Answer: C**

Choice C is correct. In $25$ minutes, $40 \cdot 25 = 1{,}000$ liters of water drain out. The tank started with $2{,}400$ liters, so $2{,}400 - 1{,}000 = 1{,}400$ liters are left.

Choice A is incorrect. This is $\frac{2{,}400}{40}$, the number of minutes it takes the full tank to drain completely, not the amount of water left after $25$ minutes.

Choice B is incorrect. This is the amount of water that drains out in $25$ minutes, not the amount left in the tank.

Choice D is incorrect. This adds the $1{,}000$ liters to the starting amount instead of subtracting them.

### M-0191 · Ratios, rates, proportional relationships, and units · medium

> During a cycling race, a rider traveled $1{,}320$ feet in $40$ seconds at a constant speed. Given that $1$ mile is $5{,}280$ feet, what was the rider's speed, in miles per hour?

**Answer (grid-in): 45/2 (or 22.5)**

The rider's speed is $\frac{1{,}320}{40} = 33$ feet per second. An hour has $60 \cdot 60 = 3{,}600$ seconds, so the rider travels $33 \cdot 3{,}600 = 118{,}800$ feet per hour. Dividing by $5{,}280$ feet per mile gives $\frac{118{,}800}{5{,}280} = 22.5$ miles per hour. In one line: $\frac{33 \text{ ft}}{1 \text{ s}} \cdot \frac{3{,}600 \text{ s}}{1 \text{ h}} \cdot \frac{1 \text{ mi}}{5{,}280 \text{ ft}} = 22.5$ miles per hour. Either $45/2$ or $22.5$ is correct.

### M-0192 · Ratios, rates, proportional relationships, and units · medium

*Table: Turbine Energy Output*

| Time (hours) | Energy (megawatt-hours) |
|---|---|
| 6 | 8.4 |
| 14 | 19.6 |
| t | 30.8 |

> At a wind farm, the energy a turbine produces in steady wind is proportional to the time it runs. The table shows the energy one turbine produced during three periods of steady wind. What is the value of $t$?

**Answer (grid-in): 22**

Because energy is proportional to time, $E = kT$ for some constant $k$, where $E$ is the energy in megawatt-hours and $T$ is the time in hours. From the first row, $k = \frac{8.4}{6} = 1.4$ megawatt-hours per hour, and the second row agrees: $\frac{19.6}{14} = 1.4$. For the third row, $30.8 = 1.4t$, so $t = \frac{30.8}{1.4} = 22$ hours.

### M-0193 · Ratios, rates, proportional relationships, and units · medium

> A video streaming service is converting a batch of videos to a new format. Working alone at a constant rate, Server P would convert the whole batch in $10$ hours and Server Q would convert it in $15$ hours. Server P works alone for $4$ hours, and then Server Q joins it. How many more hours will the two servers need to finish the batch?

- **A)** $3.6$
- **B)** $6$
- **C)** $7.6$
- **D)** $9$

**Answer: A**

Choice A is correct. Server P converts $\frac{1}{10}$ of the batch per hour, so in $4$ hours it converts $\frac{4}{10} = \frac{2}{5}$ of the batch, leaving $\frac{3}{5}$. Together the servers convert $\frac{1}{10} + \frac{1}{15} = \frac{3}{30} + \frac{2}{30} = \frac{1}{6}$ of the batch per hour. So the rest takes $\frac{3}{5} \div \frac{1}{6} = \frac{18}{5} = 3.6$ hours.

Choice B is incorrect. This is the time the two servers would need to convert the whole batch together. It ignores the $\frac{2}{5}$ of the batch that Server P already converted.

Choice C is incorrect. This is $4 + 3.6 = 7.6$, the total time since Server P started, not the number of additional hours after Server Q joins.

Choice D is incorrect. This is $\frac{3}{5} \cdot 15 = 9$, the time Server Q would need to finish the remaining work alone. It leaves out the work Server P keeps doing.

### M-0194 · Ratios, rates, proportional relationships, and units · medium

> At a museum, $18$ out of every $25$ visitors buy their tickets online, and the rest buy their tickets at the door. On a day when $1{,}350$ visitors bought tickets online, how many visitors bought tickets at the door?

- **A)** $378$
- **B)** $525$
- **C)** $825$
- **D)** $1{,}875$

**Answer: B**

Choice B is correct. Out of every $25$ visitors, $18$ buy online and $25 - 18 = 7$ buy at the door. So the ratio of door buyers to online buyers is $7$ to $18$. If $d$ visitors bought at the door, then $\frac{d}{1{,}350} = \frac{7}{18}$, so $d = 1{,}350 \cdot \frac{7}{18} = 75 \cdot 7 = 525$.

Choice A is incorrect. This is $\frac{7}{25} \cdot 1{,}350 = 378$. It treats $1{,}350$ as the total number of visitors instead of the number who bought online.

Choice C is incorrect. This is $1{,}350 - 525 = 825$, how many more visitors bought online than at the door.

Choice D is incorrect. This is $1{,}350 \cdot \frac{25}{18} = 1{,}875$, the total number of visitors that day. The $1{,}350$ online buyers still need to be subtracted.

### M-0195 · Ratios, rates, proportional relationships, and units · medium

> Phones P and Q each start at $90\%$ charge and play video until the charge reaches $0\%$. Each charge drops at a constant rate: $15$ percentage points per hour for Phone P and $18$ percentage points every $1.5$ hours for Phone Q. How many more hours of video does Phone Q play than Phone P?

- **A)** $1$
- **B)** $1.5$
- **C)** $3$
- **D)** $7.5$

**Answer: B**

Choice B is correct. Phone Q's charge drops $\frac{18}{1.5} = 12$ percentage points per hour. Starting from $90\%$, Phone P plays for $\frac{90}{15} = 6$ hours and Phone Q plays for $\frac{90}{12} = 7.5$ hours. So Phone Q plays $7.5 - 6 = 1.5$ more hours of video than Phone P.

Choice A is incorrect. This treats Phone Q's drop of $18$ percentage points as an hourly rate. That gives Phone Q only $\frac{90}{18} = 5$ hours, and $6 - 5 = 1$. But Phone Q's $18$-point drop takes $1.5$ hours, so its hourly rate is $12$ percentage points.

Choice C is incorrect. This is $15 - 12 = 3$, the difference between the two hourly rates in percentage points per hour, not the difference in playing time.

Choice D is incorrect. This is the total time Phone Q plays, $7.5$ hours. You still need to subtract Phone P's $6$ hours to find how many more hours Phone Q plays.

### M-0196 · Ratios, rates, proportional relationships, and units · medium

> On a map of an apple orchard, $1.5$ centimeters represents $40$ meters. A rectangular block of apple trees appears on the map as a rectangle $6$ centimeters long and $4.5$ centimeters wide. What is the actual area of the block, in square meters?

- **A)** $560$
- **B)** $720$
- **C)** $19{,}200$
- **D)** $43{,}200$

**Answer: C**

Choice C is correct. Each centimeter on the map represents $\frac{40}{1.5} = \frac{80}{3}$ meters. The actual length of the block is $6 \cdot \frac{80}{3} = 160$ meters, and the actual width is $4.5 \cdot \frac{80}{3} = 120$ meters. So the actual area is $160 \cdot 120 = 19{,}200$ square meters.

Choice A is incorrect. This is $2(160 + 120) = 560$, the actual perimeter of the block in meters, not its area.

Choice B is incorrect. This multiplies the map area, $6 \cdot 4.5 = 27$ square centimeters, by the scale factor $\frac{80}{3}$ only once. Because area uses two dimensions, the map area must be multiplied by $\left(\frac{80}{3}\right)^2$.

Choice D is incorrect. This uses $1$ centimeter for $40$ meters instead of $1.5$ centimeters for $40$ meters, giving $240 \cdot 180 = 43{,}200$.

### M-0197 · Ratios, rates, proportional relationships, and units · medium

> A ferry travels $15$ miles from a mainland dock to an island at an average speed of $30$ miles per hour. It returns along the same route at an average speed of $20$ miles per hour. What is the ferry's average speed for the round trip, in miles per hour?

**Answer (grid-in): 24**

Average speed is total distance divided by total time. The trip to the island takes $\frac{15}{30} = 0.5$ hour, and the return trip takes $\frac{15}{20} = 0.75$ hour. The ferry travels $15 + 15 = 30$ miles in $0.5 + 0.75 = 1.25$ hours, so its average speed is $\frac{30}{1.25} = 24$ miles per hour. This is less than $25$, the average of the two speeds, because the ferry spends more time traveling at the slower speed.

### M-0198 · Ratios, rates, proportional relationships, and units · medium

> For a science fair, a student found the density of a $108$-gram rock. When the rock was fully submerged in a graduated cylinder of water, the water level rose from $20$ milliliters to $60$ milliliters. Given that $1$ milliliter is $1$ cubic centimeter, what is the rock's density, in grams per cubic centimeter?

- **A)** $1.35$
- **B)** $1.8$
- **C)** $2.7$
- **D)** $5.4$

**Answer: C**

Choice C is correct. The rock pushed the water level up by $60 - 20 = 40$ milliliters, so the rock's volume is $40$ milliliters, or $40$ cubic centimeters. Density is mass divided by volume, so the rock's density is $\frac{108}{40} = 2.7$ grams per cubic centimeter.

Choice A is incorrect. This divides the mass by $20 + 60 = 80$, the sum of the two water levels, instead of by their difference.

Choice B is incorrect. This divides the mass by $60$, the final water level. That reading includes the $20$ milliliters of water that were already in the cylinder.

Choice D is incorrect. This divides the mass by $20$, the starting water level, which is the volume of the water, not the rock.

### M-0199 · Ratios, rates, proportional relationships, and units · medium

> A rectangular tank at a fish hatchery has inside dimensions of $250$ centimeters by $120$ centimeters by $80$ centimeters. What is the volume of the tank, in cubic meters?

- **A)** $2.4$
- **B)** $240$
- **C)** $24{,}000$
- **D)** $2{,}400{,}000$

**Answer: A**

Choice A is correct. Since $1$ meter is $100$ centimeters, the tank is $2.5$ meters by $1.2$ meters by $0.8$ meters, so its volume is $2.5 \cdot 1.2 \cdot 0.8 = 2.4$ cubic meters. You can also find the volume in cubic centimeters first: $250 \cdot 120 \cdot 80 = 2{,}400{,}000$. One cubic meter is $100^3 = 1{,}000{,}000$ cubic centimeters, so the volume is $\frac{2{,}400{,}000}{1{,}000{,}000} = 2.4$ cubic meters.

Choice B is incorrect. This divides $2{,}400{,}000$ cubic centimeters by $100^2 = 10{,}000$, the conversion factor for square units, instead of by $100^3$ for cubic units.

Choice C is incorrect. This divides $2{,}400{,}000$ cubic centimeters by $100$, the conversion factor for length, instead of by $100^3$ for volume.

Choice D is incorrect. This is the volume in cubic centimeters. It still has to be converted to cubic meters.

### M-0200 · Ratios, rates, proportional relationships, and units · medium

> Each member of a robotics club is on either the programming team or the build team, but not both. The ratio of programming team members to build team members is $4$ to $7$. The build team has $9$ more members than the programming team. How many members are in the club?

- **A)** $11$
- **B)** $12$
- **C)** $21$
- **D)** $33$

**Answer: D**

Choice D is correct. In the ratio $4$ to $7$, the build team has $7 - 4 = 3$ more parts than the programming team. These $3$ parts equal $9$ members, so each part is $\frac{9}{3} = 3$ members. The programming team has $4 \cdot 3 = 12$ members and the build team has $7 \cdot 3 = 21$ members, so the club has $12 + 21 = 33$ members.

Choice A is incorrect. This is $4 + 7 = 11$, the total number of parts in the ratio, not the number of members.

Choice B is incorrect. This is the number of members on the programming team only.

Choice C is incorrect. This is the number of members on the build team only.

### M-0201 · Ratios, rates, proportional relationships, and units · hard

> Seismic P-waves and S-waves left the source of an earthquake at the same time and traveled the same distance to a recording station. The P-waves traveled at $6$ kilometers per second, and the S-waves traveled at $3.5$ kilometers per second. The S-waves arrived $30$ seconds after the P-waves. How far, in kilometers, did the waves travel?

**Answer (grid-in): 252**

Let $d$ be the distance, in kilometers. Time equals distance divided by speed, so the P-waves took $\frac{d}{6}$ seconds and the S-waves took $\frac{d}{3.5} = \frac{2d}{7}$ seconds. The S-waves took $30$ seconds longer, so $\frac{2d}{7} - \frac{d}{6} = 30$. Using the common denominator $42$ gives $\frac{12d}{42} - \frac{7d}{42} = 30$, or $\frac{5d}{42} = 30$. Multiplying both sides by $\frac{42}{5}$ gives $d = 252$. Check: the P-waves took $\frac{252}{6} = 42$ seconds and the S-waves took $\frac{252}{3.5} = 72$ seconds, which is $30$ seconds longer. The waves traveled $252$ kilometers.

### M-0202 · Ratios, rates, proportional relationships, and units · hard

> While training for a marathon, Runner A ran at an average pace of $p$ minutes per mile. Runner B's average speed was $20\%$ greater than Runner A's average speed. Which expression represents Runner B's average pace, in minutes per mile?

- **A)** $\frac{4p}{5}$
- **B)** $\frac{5p}{6}$
- **C)** $\frac{6p}{5}$
- **D)** $\frac{72}{p}$

**Answer: B**

Choice B is correct. Pace (minutes per mile) and speed (miles per minute) are reciprocals. Runner A's pace is $p$ minutes per mile, so Runner A's speed is $\frac{1}{p}$ mile per minute. Runner B's speed is $20\%$ greater, or $1.2 \cdot \frac{1}{p} = \frac{6}{5p}$ mile per minute. Runner B's pace is the reciprocal of this speed: $\frac{5p}{6}$ minutes per mile. For example, if $p = 9$, Runner B runs $\frac{6}{45}$ mile each minute, which is $7.5$ minutes per mile, and $\frac{5(9)}{6} = 7.5$.

Choice A is incorrect. This decreases the pace by $20\%$. Because pace is the reciprocal of speed, a $20\%$ increase in speed does not cause a $20\%$ decrease in pace.

Choice C is incorrect. This increases the pace by $20\%$. A greater pace means more minutes per mile, so Runner B would be slower, not faster.

Choice D is incorrect. This is Runner B's average speed in miles per hour, $1.2 \cdot \frac{60}{p} = \frac{72}{p}$, not Runner B's pace in minutes per mile.

### M-0203 · Ratios, rates, proportional relationships, and units · hard

> In a student council election poll, each student polled supported either Ana or Ben, and the ratio of Ana's supporters to Ben's supporters was $3$ to $5$. Then $16$ more students, all supporting Ana, were polled, and the ratio became $7$ to $9$. How many students were in the original poll?

- **A)** $18$
- **B)** $54$
- **C)** $90$
- **D)** $144$

**Answer: D**

Choice D is correct. Because the original ratio was $3$ to $5$, the original poll had $3k$ supporters of Ana and $5k$ supporters of Ben for some positive number $k$. After the new students were added, Ana had $3k + 16$ supporters and Ben still had $5k$. So $\frac{3k + 16}{5k} = \frac{7}{9}$. Cross multiplying gives $9(3k + 16) = 7(5k)$, or $27k + 144 = 35k$, so $8k = 144$ and $k = 18$. The original poll had $3k + 5k = 8k = 8(18) = 144$ students. Check: $54$ students supported Ana and $90$ supported Ben, and $\frac{54 + 16}{90} = \frac{70}{90} = \frac{7}{9}$.

Choice A is incorrect. This is the value of $k$, the multiplier for the ratio, not the number of students polled.

Choice B is incorrect. This is the number of students in the original poll who supported Ana, not the total.

Choice C is incorrect. This is the number of students in the original poll who supported Ben, not the total.

### M-0204 · Ratios, rates, proportional relationships, and units · hard

> During one month, $r$ millimeters of rain fell on a flat roof with an area of $A$ square meters, and all of this rain was collected in a tank. If $1$ liter is equal to $1{,}000$ cubic centimeters, which expression gives the volume of rain collected, in liters?

- **A)** $\frac{Ar}{100}$
- **B)** $Ar$
- **C)** $10Ar$
- **D)** $1{,}000Ar$

**Answer: B**

Choice B is correct. Work in centimeters. Since $1$ meter $= 100$ centimeters, $1$ square meter $= 100 \cdot 100 = 10{,}000$ square centimeters, so the roof's area is $10{,}000A$ square centimeters. Since $10$ millimeters $= 1$ centimeter, the depth of the rain is $\frac{r}{10}$ centimeter. The volume of rain is the area times the depth: $10{,}000A \cdot \frac{r}{10} = 1{,}000Ar$ cubic centimeters. Dividing by $1{,}000$ cubic centimeters per liter gives $Ar$ liters. In other words, each millimeter of rain on each square meter of roof is exactly $1$ liter.

Choice A is incorrect. This results from converting the area as if $1$ square meter were $100$ square centimeters. The factor of $100$ must be used twice for square units, once for each dimension.

Choice C is incorrect. This results from treating $r$ millimeters as $r$ centimeters, skipping the conversion of the rain's depth.

Choice D is incorrect. This is the volume in cubic centimeters. It still needs to be divided by $1{,}000$ to give liters.

### M-0205 · Ratios, rates, proportional relationships, and units · hard

> For a reaction-time experiment, a researcher mixes $a$ milliliters of a drink with $0.2$ milligram of caffeine per milliliter and $b$ milliliters of a drink with $0.5$ milligram of caffeine per milliliter. The mixture has $0.3$ milligram of caffeine per milliliter. What is the value of $\frac{a}{b}$?

- **A)** $\frac{2}{5}$
- **B)** $\frac{1}{2}$
- **C)** $\frac{2}{3}$
- **D)** $2$

**Answer: D**

Choice D is correct. The first drink contributes $0.2a$ milligrams of caffeine and the second contributes $0.5b$ milligrams. The mixture has a volume of $a + b$ milliliters with $0.3$ milligram per milliliter, so it contains $0.3(a + b)$ milligrams. Setting the amounts of caffeine equal gives $0.2a + 0.5b = 0.3a + 0.3b$. Subtracting $0.2a$ and $0.3b$ from both sides gives $0.2b = 0.1a$, so $a = 2b$ and $\frac{a}{b} = 2$. This makes sense: $0.3$ is closer to $0.2$ than to $0.5$, so the mixture needs more of the weaker drink.

Choice A is incorrect. This is the ratio of the two concentrations, $\frac{0.2}{0.5}$, not the ratio of the two volumes.

Choice B is incorrect. This is $\frac{b}{a}$, the ratio in the reverse order.

Choice C is incorrect. This is $\frac{a}{a + b}$, the fraction of the mixture that comes from the first drink, not the ratio of $a$ to $b$.

### M-0206 · Ratios, rates, proportional relationships, and units · hard

> In a cafeteria menu survey, each student chose exactly one of three lunch options. Of the students surveyed, $\frac{1}{3}$ chose tacos, $\frac{1}{4}$ of the remaining students chose pasta, and the other $90$ students chose salad. How many students were surveyed?

- **A)** $120$
- **B)** $135$
- **C)** $180$
- **D)** $216$

**Answer: C**

Choice C is correct. Let $n$ be the number of students surveyed. Since $\frac{1}{3}$ chose tacos, the remaining $\frac{2}{3}n$ students chose pasta or salad. Of these, $\frac{1}{4}$ chose pasta, so the other $\frac{3}{4}$ chose salad: $\frac{3}{4} \cdot \frac{2}{3}n = \frac{1}{2}n$. So $\frac{1}{2}n = 90$, and $n = 180$. Check: $60$ students chose tacos, which leaves $120$; then $30$ chose pasta and $90$ chose salad.

Choice A is incorrect. This is the number of students who didn't choose tacos, $90 \div \frac{3}{4} = 120$, not the total number surveyed.

Choice B is incorrect. This results from treating the $90$ salad students as all of the students who didn't choose tacos: $90 \div \frac{2}{3} = 135$. Some of those students chose pasta.

Choice D is incorrect. This results from taking $\frac{1}{4}$ of all the students, instead of $\frac{1}{4}$ of the remaining students, as the pasta group. That makes salad $1 - \frac{1}{3} - \frac{1}{4} = \frac{5}{12}$ of the students, and $90 \div \frac{5}{12} = 216$.

### M-0207 · Ratios, rates, proportional relationships, and units · hard

*Table: Air Temperature at a Weather Station*

| Time | Temperature (degrees Fahrenheit) |
|---|---|
| 7:00 a.m. | 41 |
| 9:00 a.m. | 50 |
| 11:00 a.m. | 59 |
| 1:00 p.m. | 68 |

> The table shows the air temperature at a weather station at four times on one day. From 7:00 a.m. to 1:00 p.m., the temperature increased at a constant rate. If $C = \frac{5}{9}(F - 32)$ converts $F$ degrees Fahrenheit to $C$ degrees Celsius, what was this rate, in degrees Celsius per hour?

- **A)** $2.5$
- **B)** $4.5$
- **C)** $5$
- **D)** $8.1$

**Answer: A**

Choice A is correct. In the table, the temperature rises $9$ degrees Fahrenheit every $2$ hours, so the rate is $\frac{9}{2} = 4.5$ degrees Fahrenheit per hour. For any two temperatures, the change in degrees Celsius is $\frac{5}{9}(F_2 - 32) - \frac{5}{9}(F_1 - 32) = \frac{5}{9}(F_2 - F_1)$, so the $32$ cancels and a change of $1$ degree Fahrenheit is a change of $\frac{5}{9}$ degree Celsius. The rate is $\frac{5}{9}(4.5) = 2.5$ degrees Celsius per hour. Check by converting the endpoints: $41$ degrees Fahrenheit is $\frac{5}{9}(9) = 5$ degrees Celsius and $68$ degrees Fahrenheit is $\frac{5}{9}(36) = 20$ degrees Celsius, an increase of $15$ degrees Celsius in $6$ hours, or $2.5$ degrees Celsius per hour.

Choice B is incorrect. This is the rate in degrees Fahrenheit per hour. It hasn't been converted to degrees Celsius.

Choice C is incorrect. This is the increase in degrees Celsius from one row of the table to the next, but consecutive rows are $2$ hours apart, not $1$ hour.

Choice D is incorrect. This results from multiplying $4.5$ by $\frac{9}{5}$ instead of by $\frac{5}{9}$.

### M-0208 · Ratios, rates, proportional relationships, and units · hard

> In the $xy$-plane, the graph of a proportional relationship between $x$ and $y$ passes through the points $(a, b)$ and $(a + 3, b + 5)$, where $a$ and $b$ are constants. If $a + b = 40$, what is the value of $a$?

- **A)** $15$
- **B)** $18$
- **C)** $24$
- **D)** $25$

**Answer: A**

Choice A is correct. A proportional relationship has the form $y = kx$ for some constant $k$. The first point gives $b = ka$. The second point gives $b + 5 = k(a + 3) = ka + 3k$. Because $ka = b$, this becomes $b + 5 = b + 3k$, so $5 = 3k$ and $k = \frac{5}{3}$. In other words, on a line through the origin, moving $3$ units right always means moving $5$ units up, so $b = \frac{5}{3}a$. Substituting into $a + b = 40$ gives $a + \frac{5}{3}a = 40$, or $\frac{8}{3}a = 40$, so $a = 15$. Check: $b = 25$, and the points $(15, 25)$ and $(18, 30)$ both satisfy $y = \frac{5}{3}x$.

Choice B is incorrect. This is $a + 3$, the $x$-coordinate of the second point, not the value of $a$.

Choice C is incorrect. The ratio $a : b$ is $3 : 5$, so $a$ is $3$ parts out of $3 + 5 = 8$ parts of the total, or $\frac{3}{8}$ of $40$. This choice treats $a$ as $\frac{3}{5}$ of the total: $\frac{3}{5}(40) = 24$.

Choice D is incorrect. This is the value of $b$. It is also what you get by using the constant upside down, $k = \frac{3}{5}$ (change in $x$ over change in $y$), which gives $a + \frac{3}{5}a = 40$ and $a = 25$.

### M-0209 · Ratios, rates, proportional relationships, and units · hard

> Water enters a reservoir only from a river and leaves only through an outlet in its dam, each at a constant rate. With the outlet closed, the reservoir gains $V$ cubic meters of water in $40$ days. With the outlet open, water leaves at $20\%$ of the river's inflow rate. How many days does a gain of $V$ cubic meters take with the outlet open?

**Answer (grid-in): 50**

With the outlet closed, the reservoir gains $V$ cubic meters in $40$ days, all from the river, so the river's inflow rate is $\frac{V}{40}$ cubic meters per day. The outlet removes water at $20\%$ of this rate, so the net rate with the outlet open is $80\%$ of the inflow rate: $0.8 \cdot \frac{V}{40} = \frac{V}{50}$ cubic meters per day. At this rate, a gain of $V$ cubic meters takes $V \div \frac{V}{50} = 50$ days. Notice that the time is not $20\%$ longer than $40$ days (which would be $48$ days); the rate drops to $0.8$ of its value, so the time is multiplied by $\frac{1}{0.8} = 1.25$.

### M-0210 · Ratios, rates, proportional relationships, and units · hard

> A melting glacier covers $27$ square centimeters on a 1985 map where $1$ centimeter represents $2$ kilometers, and $8$ square centimeters on a 2020 map where $1$ centimeter represents $3$ kilometers. By how many square kilometers did the glacier's area decrease from 1985 to 2020?

- **A)** $19$
- **B)** $30$
- **C)** $36$
- **D)** $76$

**Answer: C**

Choice C is correct. On the 1985 map, a square $1$ centimeter on each side represents a square $2$ kilometers on each side, so $1$ square centimeter represents $2 \cdot 2 = 4$ square kilometers. The glacier's area in 1985 was $27 \cdot 4 = 108$ square kilometers. On the 2020 map, $1$ square centimeter represents $3 \cdot 3 = 9$ square kilometers, so the area in 2020 was $8 \cdot 9 = 72$ square kilometers. The area decreased by $108 - 72 = 36$ square kilometers.

Choice A is incorrect. This is $27 - 8$, the difference between the two map areas. The maps use different scales, and map areas must be converted to square kilometers before they can be compared.

Choice B is incorrect. This results from multiplying each map area by the length scale instead of the area scale: $27 \cdot 2 - 8 \cdot 3 = 54 - 24 = 30$. For areas, each scale factor must be squared.

Choice D is incorrect. This results from subtracting the map areas first and then converting with the 1985 scale only: $(27 - 8) \cdot 4 = 76$. The 2020 map uses a different scale.

## Percentages (M-0211 to M-0240)

### M-0211 · Percentages · easy

> At an art supply store, $40\%$ of the paint sets for sale are acrylic sets. Of the acrylic sets, $25\%$ include brushes. What percent of all the paint sets for sale are acrylic sets that include brushes?

- **A)** $10\%$
- **B)** $15\%$
- **C)** $62.5\%$
- **D)** $65\%$

**Answer: A**

Choice A is correct. The acrylic sets that include brushes are $25\%$ of $40\%$ of all the paint sets. Multiply the decimals: $0.25(0.40) = 0.10$, which is $10\%$ of all the paint sets.

Choice B is incorrect. This is $40\% - 25\%$. It subtracts the percents instead of finding $25\%$ of $40\%$.

Choice C is incorrect. This is $\frac{25}{40}$ written as a percent. It divides the percents instead of multiplying them.

Choice D is incorrect. This is $40\% + 25\%$. It adds the percents instead of finding $25\%$ of $40\%$.

### M-0212 · Percentages · easy

> A tutoring program has $80$ students enrolled, and $28$ of them attend weekend sessions. If $p\%$ of the enrolled students attend weekend sessions, what is the value of $p$?

**Answer (grid-in): 35**

The fraction of enrolled students who attend weekend sessions is $\frac{28}{80}$. As a decimal, $\frac{28}{80} = 0.35$, and $0.35$ is the same as $35\%$. So $p = 35$.

### M-0213 · Percentages · easy

> In a fertilizer trial, $240$ seedlings were treated with a new fertilizer. Of these seedlings, $35\%$ grew taller than $30$ centimeters. How many of the treated seedlings grew taller than $30$ centimeters?

- **A)** $84$
- **B)** $156$
- **C)** $324$
- **D)** $840$

**Answer: A**

Choice A is correct. To find $35\%$ of $240$, write the percent as a decimal and multiply: $0.35(240) = 84$. So $84$ of the treated seedlings grew taller than $30$ centimeters.

Choice B is incorrect. This is $65\%$ of $240$, the number of seedlings that did not grow taller than $30$ centimeters.

Choice C is incorrect. This is $240 + 84$, or $135\%$ of $240$. It adds $35\%$ to the total instead of finding $35\%$ of the total.

Choice D is incorrect. This is $3.5(240)$. It comes from writing $35\%$ as $3.5$ instead of $0.35$.

### M-0214 · Percentages · easy

> A store sells a bundle of shipping boxes for $60$ dollars. During a sale, the price of the bundle is discounted by $15\%$. What is the sale price of the bundle, in dollars?

**Answer (grid-in): 51**

A $15\%$ discount means the customer pays $100\% - 15\% = 85\%$ of the original price. So the sale price is $0.85(60) = 51$ dollars. Another way to see it: the discount is $0.15(60) = 9$ dollars, and $60 - 9 = 51$ dollars.

### M-0215 · Percentages · easy

> A delivery drone can fly for $t$ minutes on a full battery. A new battery increases this flight time by $8\%$. Which expression represents the drone's flight time, in minutes, with the new battery?

- **A)** $0.08t$
- **B)** $0.92t$
- **C)** $1.08t$
- **D)** $1.8t$

**Answer: C**

Choice C is correct. An $8\%$ increase adds $8\%$ of $t$, or $0.08t$, to the original $t$ minutes: $t + 0.08t = 1.08t$. So the new flight time is $1.08t$ minutes.

Choice A is incorrect. This is the amount of the increase, $8\%$ of $t$, not the new flight time.

Choice B is incorrect. This is $t - 0.08t$, which represents an $8\%$ decrease instead of an $8\%$ increase.

Choice D is incorrect. This writes $8\%$ as $0.8$ instead of $0.08$, so it represents an $80\%$ increase.

### M-0216 · Percentages · easy

> A community theater sold $15\%$ more tickets for its spring show than for its fall show. It sold $460$ tickets for the spring show. How many tickets did it sell for the fall show?

- **A)** $391$
- **B)** $400$
- **C)** $445$
- **D)** $529$

**Answer: B**

Choice B is correct. Let $f$ be the number of tickets sold for the fall show. Selling $15\%$ more means the spring number is $1.15f$, so $1.15f = 460$. Dividing both sides by $1.15$ gives $f = 400$. Check: $15\%$ of $400$ is $60$, and $400 + 60 = 460$.

Choice A is incorrect. This is $460(0.85)$. It takes $15\%$ of $460$ away from $460$, but the $15\%$ is a percent of the fall number, not of the spring number.

Choice C is incorrect. This is $460 - 15$. It treats $15\%$ as $15$ tickets.

Choice D is incorrect. This is $460(1.15)$. It increases the spring number by $15\%$ instead of working backward to the fall number.

### M-0217 · Percentages · easy

> A woodworking shop sold $60$ cutting boards in March and $75$ cutting boards in April. By what percent did the number of cutting boards sold increase from March to April?

- **A)** $15\%$
- **B)** $20\%$
- **C)** $25\%$
- **D)** $125\%$

**Answer: C**

Choice C is correct. The increase is $75 - 60 = 15$ cutting boards. A percent increase compares the increase to the starting amount, which is March's $60$ cutting boards: $\frac{15}{60} = 0.25$, or $25\%$.

Choice A is incorrect. This is the increase in the number of cutting boards, $15$, written as a percent without dividing by the starting amount.

Choice B is incorrect. This is $\frac{15}{75}$. It divides the increase by April's number instead of March's number.

Choice D is incorrect. This is $\frac{75}{60}$, April's sales as a percent of March's sales, not the percent increase.

### M-0218 · Percentages · easy

> A parking garage raised its hourly rate from $4$ dollars to $5$ dollars and its daily rate from $20$ dollars to $24$ dollars. Which statement correctly compares the two increases?

- **A)** The hourly rate had the greater increase in dollars and the greater percent increase.
- **B)** The hourly rate had the greater increase in dollars, and the daily rate had the greater percent increase.
- **C)** The daily rate had the greater increase in dollars and the greater percent increase.
- **D)** The daily rate had the greater increase in dollars, and the hourly rate had the greater percent increase.

**Answer: D**

Choice D is correct. The hourly rate went up by $5 - 4 = 1$ dollar, a percent increase of $\frac{1}{4} = 25\%$. The daily rate went up by $24 - 20 = 4$ dollars, a percent increase of $\frac{4}{20} = 20\%$. So the daily rate had the greater increase in dollars ($4$ dollars compared with $1$ dollar), but the hourly rate had the greater percent increase ($25\%$ compared with $20\%$).

Choice A is incorrect. The hourly rate does have the greater percent increase, but its increase of $1$ dollar is less than the daily rate's increase of $4$ dollars. This choice assumes the greater percent increase must also be the greater increase in dollars.

Choice B is incorrect. This reverses both comparisons. The daily rate had the greater increase in dollars, and the hourly rate had the greater percent increase.

Choice C is incorrect. The daily rate does have the greater increase in dollars, but its percent increase, $20\%$, is less than the hourly rate's $25\%$. This choice assumes the greater increase in dollars must also be the greater percent increase.

### M-0219 · Percentages · easy

> A pottery studio charged $50$ dollars for a wheel-throwing class. The studio raised this price by $20\%$. Later, it lowered the new price by $20\%$. What is the final price of the class, in dollars?

- **A)** $40$
- **B)** $48$
- **C)** $50$
- **D)** $60$

**Answer: B**

Choice B is correct. Raising the price by $20\%$ multiplies it by $1.20$: $50(1.20) = 60$ dollars. Lowering the new price by $20\%$ multiplies it by $0.80$: $60(0.80) = 48$ dollars. The decrease is $20\%$ of $60$, or $12$ dollars, which is more than the $10$-dollar increase, so the final price ends up below $50$ dollars.

Choice A is incorrect. This is $50(0.80)$. It applies the $20\%$ decrease to the original price and leaves out the $20\%$ increase.

Choice C is incorrect. This assumes a $20\%$ increase followed by a $20\%$ decrease cancel out. They don't, because the decrease is taken from the larger, new price.

Choice D is incorrect. This is the price after the $20\%$ increase only. It leaves out the $20\%$ decrease.

### M-0220 · Percentages · easy

*Table: Boxes Stored in a Warehouse*

| Product | Room A | Room B | Total |
|---|---|---|---|
| Batteries | 50 | 230 | 280 |
| Cables | 120 | 180 | 300 |
| Chargers | 30 | 190 | 220 |
| Total | 200 | 600 | 800 |

> The table shows the number of boxes of three products stored in two rooms of a warehouse. What percent of the boxes in Room A contain cables?

- **A)** $15\%$
- **B)** $25\%$
- **C)** $40\%$
- **D)** $60\%$

**Answer: D**

Choice D is correct. The table shows $200$ boxes in Room A, and $120$ of them contain cables. So the percent is $\frac{120}{200} = 0.60$, or $60\%$.

Choice A is incorrect. This is $\frac{120}{800}$, the percent of all the boxes in the warehouse that are cable boxes in Room A.

Choice B is incorrect. This is $\frac{200}{800}$, the percent of all the boxes in the warehouse that are in Room A.

Choice C is incorrect. This is $\frac{120}{300}$, the percent of all the cable boxes that are in Room A.

### M-0221 · Percentages · medium

> A sailing club has $140$ members, and $56$ of them hold a skipper certification. The number of members who do not hold the certification is $p\%$ of the number of members who do. What is the value of $p$?

**Answer (grid-in): 150**

The number of members who do not hold the certification is $140 - 56 = 84$. To find what percent $84$ is of $56$, divide: $\frac{84}{56} = 1.5$, which is $150\%$. So $p = 150$. (A value above $100$ makes sense, because more members do not hold the certification than do.)

### M-0222 · Percentages · medium

> On a dairy farm, $80\%$ of the cows are currently being milked. Of the cows being milked, $35\%$ are Jerseys. What percent of all the cows on the farm are Jerseys that are being milked?

- **A)** $7\%$
- **B)** $28\%$
- **C)** $35\%$
- **D)** $45\%$

**Answer: B**

Choice B is correct. The Jerseys being milked are $35\%$ of the $80\%$ of cows being milked, so they make up $0.35 \cdot 0.80 = 0.28$, or $28\%$, of all the cows on the farm. For example, if the farm had $100$ cows, $80$ would be milked, and $35\%$ of those $80$ cows, or $28$ cows, would be Jerseys being milked.

Choice A is incorrect. This is $0.35 \cdot 0.20 = 0.07$, which takes $35\%$ of the $20\%$ of cows that are not being milked.

Choice C is incorrect. This is the percent of the cows being milked that are Jerseys. The question asks for a percent of all the cows on the farm, which is smaller.

Choice D is incorrect. This is $80 - 35 = 45$. The two percents are of different wholes, so subtracting them doesn't give a meaningful percent.

### M-0223 · Percentages · medium

*Table: Honeybee Colonies by Apiary*

| Apiary | Strong | Weak |
|---|---|---|
| North | 30 | 10 |
| South | 66 | 14 |
| East | 72 | 8 |

> The table shows the numbers of honeybee colonies at three apiaries run by a beekeeping cooperative, classified as strong or weak after a spring inspection. What percent of the colonies at the North and South apiaries combined were classified as weak?

- **A)** $20\%$
- **B)** $21.25\%$
- **C)** $25\%$
- **D)** $75\%$

**Answer: A**

Choice A is correct. First find the number of colonies at each apiary. The North apiary has $30 + 10 = 40$ colonies, and the South apiary has $66 + 14 = 80$ colonies, so the two apiaries have $40 + 80 = 120$ colonies combined. Of these, $10 + 14 = 24$ were classified as weak. The percent of the combined colonies that were weak is $\frac{24}{120} = 0.20$, or $20\%$.

Choice B is incorrect. This is the average of the two separate percents: $\frac{10}{40} = 25\%$ at North and $\frac{14}{80} = 17.5\%$ at South, and $\frac{25\% + 17.5\%}{2} = 21.25\%$. Averaging the percents treats the two apiaries as if they were the same size, but South has twice as many colonies as North, so you must divide the combined weak count by the combined total.

Choice C is incorrect. This is $\frac{24}{96} = 0.25$, which divides the $24$ weak colonies by the $30 + 66 = 96$ strong colonies instead of by all $120$ colonies at the two apiaries.

Choice D is incorrect. This is $\frac{24}{32} = 0.75$, the percent of all the cooperative's weak colonies ($10 + 14 + 8 = 32$) that were at the North and South apiaries. The question asks about the colonies at those two apiaries, so the total must be $120$, not $32$.

### M-0224 · Percentages · medium

> A 3D printing shop's cost to print a custom drone frame is $40$ dollars. The shop sets the frame's price by marking up its cost by $60\%$, and a customer pays an $8\%$ sales tax on that price. What is the total amount, in dollars, the customer pays for the frame?

- **A)** $43.20$
- **B)** $64.00$
- **C)** $67.20$
- **D)** $69.12$

**Answer: D**

Choice D is correct. A $60\%$ markup multiplies the cost by $1.60$, so the price is $40(1.60) = 64.00$ dollars. The $8\%$ sales tax is on that price, so the customer pays $64.00(1.08) = 69.12$ dollars in all.

Choice A is incorrect. This is $40(1.08) = 43.20$, which adds the sales tax to the shop's cost and leaves out the markup.

Choice B is incorrect. This is the price after the markup but before the sales tax is added.

Choice C is incorrect. This is $40(1.68) = 67.20$, which adds the two percents, $60\% + 8\% = 68\%$, and applies the total to the cost. The tax is $8\%$ of the marked-up price of $64.00$ dollars, not of the $40$ dollar cost.

### M-0225 · Percentages · medium

> A town's total snowfall in the winter of 2023 was $25\%$ greater than its long-term average. Its total snowfall in the winter of 2024 was $40\%$ less than in the winter of 2023. The town's total snowfall in the winter of 2024 was what percent of its long-term average?

- **A)** $50\%$
- **B)** $60\%$
- **C)** $75\%$
- **D)** $85\%$

**Answer: C**

Choice C is correct. Let $A$ be the long-term average snowfall. The winter 2023 snowfall was $25\%$ greater than $A$, so it was $1.25A$. The winter 2024 snowfall was $40\%$ less than that, so it was $(1 - 0.40)(1.25A) = 0.60(1.25A) = 0.75A$. So the winter 2024 snowfall was $75\%$ of the long-term average.

Choice A is incorrect. This is $0.40(1.25A) = 0.50A$, which finds the amount of the $40\%$ decrease instead of the snowfall that remained after the decrease.

Choice B is incorrect. This is the winter 2024 snowfall as a percent of the winter 2023 snowfall. It ignores that the winter 2023 snowfall was already $25\%$ above the average.

Choice D is incorrect. This comes from $100 + 25 - 40 = 85$. Successive percent changes can't be added and subtracted like this, because the $40\%$ decrease is taken from the larger winter 2023 amount, not from the average.

### M-0226 · Percentages · medium

> In March, a commuter paid a total of $128$ dollars in tolls for $20$ trips on a toll road, paying the same toll for each trip. In April, the toll was $8.00$ dollars per trip. By what percent did the toll per trip increase from March to April?

- **A)** $20\%$
- **B)** $25\%$
- **C)** $80\%$
- **D)** $125\%$

**Answer: B**

Choice B is correct. The commuter paid the same toll for each of the $20$ trips in March, so the March toll was $\frac{128}{20} = 6.40$ dollars per trip. From March to April, the toll increased by $8.00 - 6.40 = 1.60$ dollars. A percent increase compares the increase with the original amount, which here is the March toll: $\frac{1.60}{6.40} = 0.25$, or $25\%$.

Choice A is incorrect. This is $\frac{1.60}{8.00} = 0.20$, which divides the increase by the new April toll instead of the original March toll.

Choice C is incorrect. This is $\frac{6.40}{8.00} = 0.80$, the March toll as a percent of the April toll, not the percent increase.

Choice D is incorrect. This is $\frac{8.00}{6.40} = 1.25$, the April toll as a percent of the March toll. The increase is only the part above $100\%$, which is $25\%$.

### M-0227 · Percentages · medium

> A regional airline's Route P carried $2{,}400$ passengers in May and $3{,}000$ passengers in June. Route Q carried $6{,}000$ passengers in May, and its number of passengers increased by the same percent from May to June as Route P's did. How many passengers did Route Q carry in June?

- **A)** $1{,}500$
- **B)** $6{,}600$
- **C)** $7{,}200$
- **D)** $7{,}500$

**Answer: D**

Choice D is correct. Route P's number of passengers increased by $3{,}000 - 2{,}400 = 600$, which is $\frac{600}{2{,}400} = 0.25$, or $25\%$, of its May number. Route Q increased by the same $25\%$, so in June it carried $6{,}000(1.25) = 7{,}500$ passengers.

Choice A is incorrect. This is the increase for Route Q, $0.25(6{,}000) = 1{,}500$ passengers. It still has to be added to the $6{,}000$ passengers Route Q carried in May.

Choice B is incorrect. This gives Route Q the same increase in the number of passengers as Route P, $600$, instead of the same percent increase. The same percent of a larger starting number is a larger number of passengers.

Choice C is incorrect. This uses $\frac{600}{3{,}000} = 0.20$, which divides Route P's increase by its June number instead of its May number, and then finds $6{,}000(1.20) = 7{,}200$.

### M-0228 · Percentages · medium

> If $120\%$ of a number $n$ is $90$, what is $30\%$ of $n$?

- **A)** $22.5$
- **B)** $27$
- **C)** $32.4$
- **D)** $75$

**Answer: A**

Choice A is correct. Since $120\%$ of $n$ is $90$, $1.20n = 90$, so $n = \frac{90}{1.20} = 75$. Then $30\%$ of $n$ is $0.30(75) = 22.5$. Another way: $30\%$ is one-fourth of $120\%$, so $30\%$ of $n$ is $\frac{90}{4} = 22.5$.

Choice B is incorrect. This is $30\%$ of $90$. But $90$ is $120\%$ of $n$, not $n$ itself.

Choice C is incorrect. This comes from multiplying instead of dividing to find $n$: $90(1.20) = 108$, and then $0.30(108) = 32.4$.

Choice D is incorrect. This is the value of $n$. It is one step short of $30\%$ of $n$.

### M-0229 · Percentages · medium

> After a summer hailstorm, a vineyard harvested $13{,}005$ kilograms of grapes, which was $15\%$ less than its harvest the year before. How many kilograms of grapes did the vineyard harvest the year before?

**Answer (grid-in): 15300**

Let $h$ be the number of kilograms harvested the year before. A harvest $15\%$ less than $h$ is $(1 - 0.15)h = 0.85h$, so $0.85h = 13{,}005$. Dividing both sides by $0.85$ gives $h = \frac{13{,}005}{0.85} = 15{,}300$. Check: $15\%$ of $15{,}300$ is $2{,}295$, and $15{,}300 - 2{,}295 = 13{,}005$. (Adding $15\%$ of $13{,}005$ to $13{,}005$ doesn't work, because the $15\%$ is a percent of the earlier harvest, not of this year's harvest.) The vineyard harvested $15{,}300$ kilograms of grapes the year before.

### M-0230 · Percentages · medium

> A textile mill wove $w$ meters of fabric in September. In October, the mill wove $6\%$ less fabric than it did in September. Which expression represents the total number of meters of fabric the mill wove in September and October combined?

- **A)** $0.06w$
- **B)** $0.94w$
- **C)** $1.94w$
- **D)** $2.06w$

**Answer: C**

Choice C is correct. A $6\%$ decrease leaves $100\% - 6\% = 94\%$ of the original amount, so in October the mill wove $0.94w$ meters of fabric. The total for the two months is $w + 0.94w = 1.94w$ meters.

Choice A is incorrect. This is $6\%$ of $w$, the amount by which October's output fell short of September's, not an amount of fabric the mill wove.

Choice B is incorrect. This is the fabric woven in October only. It leaves out the $w$ meters woven in September.

Choice D is incorrect. This is $w + 1.06w$, which treats the $6\%$ change as an increase instead of a decrease.

### M-0231 · Percentages · hard

> A bakery sets the regular price of each cake by marking up the cake's cost by $k\%$. During a sale, the bakery discounts the regular price by $20\%$, and the sale price of each cake is $20\%$ more than its cost. What is the value of $k$?

- **A)** $40$
- **B)** $44$
- **C)** $50$
- **D)** $150$

**Answer: C**

Choice C is correct. Let $c$ be the cost of a cake. Marking up the cost by $k\%$ gives a regular price of $c\left(1 + \frac{k}{100}\right)$. A $20\%$ discount multiplies the regular price by $0.8$, so the sale price is $0.8c\left(1 + \frac{k}{100}\right)$. The sale price is $20\%$ more than the cost, which is $1.2c$. So $0.8c\left(1 + \frac{k}{100}\right) = 1.2c$. Dividing both sides by $0.8c$ gives $1 + \frac{k}{100} = 1.5$, so $\frac{k}{100} = 0.5$ and $k = 50$.

Choice A is incorrect. This results from treating the percent changes as if they add: $k - 20 = 20$. The $20\%$ discount is taken from the regular price, which is larger than the cost, so the discount removes more than $20\%$ of the cost.

Choice B is incorrect. This results from undoing the $20\%$ discount with a $20\%$ increase: $1.2 \times 1.2 = 1.44$. To undo multiplying by $0.8$, you divide by $0.8$, and $1.2 \div 0.8 = 1.5$.

Choice D is incorrect. The regular price is $150\%$ of the cost, but the markup is the percent added to the cost, which is $150\% - 100\% = 50\%$.

### M-0232 · Percentages · hard

> The number of rides taken in a town's bike-share program increased by $20\%$ from 2023 to 2024 and then decreased by $25\%$ from 2024 to 2025. There were $1{,}800$ fewer rides in 2025 than in 2023. How many rides were taken in 2023?

- **A)** $7{,}200$
- **B)** $16{,}200$
- **C)** $18{,}000$
- **D)** $36{,}000$

**Answer: C**

Choice C is correct. Let $r$ be the number of rides in 2023. A $20\%$ increase multiplies $r$ by $1.2$, so there were $1.2r$ rides in 2024. A $25\%$ decrease multiplies that number by $0.75$, so there were $0.75(1.2r) = 0.9r$ rides in 2025. That is $10\%$ fewer rides than in 2023, so the difference is $r - 0.9r = 0.1r$. Since there were $1{,}800$ fewer rides, $0.1r = 1{,}800$, which gives $r = 18{,}000$. Check: $1.2(18{,}000) = 21{,}600$ rides in 2024 and $0.75(21{,}600) = 16{,}200$ rides in 2025, which is $1{,}800$ fewer than $18{,}000$.

Choice A is incorrect. This results from ignoring the $20\%$ increase and treating the $1{,}800$ fewer rides as a $25\%$ decrease from 2023: $1{,}800 \div 0.25 = 7{,}200$.

Choice B is incorrect. This is the number of rides taken in 2025, not in 2023.

Choice D is incorrect. This results from combining the two changes by subtracting the percents, $25\% - 20\% = 5\%$, and solving $0.05r = 1{,}800$. Successive percent changes don't simply add, because the $25\%$ decrease is taken from the larger 2024 number.

### M-0233 · Percentages · hard

> From last year's school recycling drive to this year's, the mass of paper collected increased by $60\%$ and the mass of plastic collected decreased by $40\%$. The total mass of paper and plastic collected was the same both years. What percent of last year's total mass was paper?

- **A)** $40\%$
- **B)** $60\%$
- **C)** $64\%$
- **D)** $66\frac{2}{3}\%$

**Answer: A**

Choice A is correct. Let $a$ and $b$ be the masses of paper and plastic collected last year. This year, the mass of paper was $1.6a$ and the mass of plastic was $0.6b$. The totals were equal, so $1.6a + 0.6b = a + b$. Subtracting $a + 0.6b$ from both sides gives $0.6a = 0.4b$, so $b = 1.5a$. Last year's total mass was $a + 1.5a = 2.5a$, so paper was $\frac{a}{2.5a} = 0.4$, or $40\%$, of last year's total mass.

Choice B is incorrect. This is the percent of last year's total mass that was plastic: $\frac{1.5a}{2.5a} = 0.6$.

Choice C is incorrect. This is the percent of this year's total mass that was paper: $\frac{1.6a}{2.5a} = 0.64$. The question asks about last year's total.

Choice D is incorrect. This is $\frac{a}{b} = \frac{2}{3}$, the ratio of the mass of paper to the mass of plastic last year, written as a percent. Paper's share of the total is $\frac{a}{a + b}$, not $\frac{a}{b}$.

### M-0234 · Percentages · hard

> A volcano monitoring station recorded $35\%$ more small earthquakes in March than in February and $20\%$ fewer small earthquakes in April than in March. It recorded $216$ small earthquakes in April. How many more small earthquakes did it record in April than in February?

**Answer (grid-in): 16**

Work backward from April. April's count was $20\%$ less than March's, so April's count is $0.8$ times March's count. That means March's count was $\frac{216}{0.8} = 270$. March's count was $35\%$ more than February's, so March's count is $1.35$ times February's count. That means February's count was $\frac{270}{1.35} = 200$. The station recorded $216 - 200 = 16$ more small earthquakes in April than in February.

### M-0235 · Percentages · hard

*Table: Coral Colonies by Reef and Condition*

| Reef | Healthy | Bleached |
|---|---|---|
| North Reef | 240 | 60 |
| South Reef | 40 | x |

> A survey team classified each coral colony at two reefs as healthy or bleached. In the table, $x$ is the number of bleached colonies at South Reef. Of all the colonies at both reefs, $30\%$ were bleached. What percent of the colonies at South Reef were bleached?

- **A)** $15\%$
- **B)** $40\%$
- **C)** $50\%$
- **D)** $60\%$

**Answer: D**

Choice D is correct. The two reefs have $240 + 60 + 40 + x = 340 + x$ colonies in all, and $60 + x$ of them are bleached. Since $30\%$ of all the colonies were bleached, $60 + x = 0.3(340 + x)$. This gives $60 + x = 102 + 0.3x$, so $0.7x = 42$ and $x = 60$. South Reef has $40 + 60 = 100$ colonies, and $60$ of them are bleached, so $\frac{60}{100} = 60\%$ of the colonies at South Reef were bleached.

Choice A is incorrect. This is $\frac{60}{400}$, the bleached colonies at South Reef as a percent of all $400$ colonies at both reefs, not of the $100$ colonies at South Reef.

Choice B is incorrect. This results from assuming that the overall $30\%$ is the average of the two reefs' percents. North Reef's percent is $\frac{60}{300} = 20\%$, and $\frac{20\% + 40\%}{2} = 30\%$. Averaging doesn't work here because North Reef has $300$ colonies and South Reef has only $100$.

Choice C is incorrect. This is $\frac{60}{120}$, the bleached colonies at South Reef as a percent of all $120$ bleached colonies at both reefs, not of the colonies at South Reef.

### M-0236 · Percentages · hard

> In 2024, the rooftop solar panels on House A produced $25\%$ less electricity than the panels on House B. From 2024 to 2025, the electricity produced by each house's panels increased by the same number of kilowatt-hours, and House B's production increased by $30\%$. By what percent did House A's production increase?

- **A)** $22.5\%$
- **B)** $30\%$
- **C)** $37.5\%$
- **D)** $40\%$

**Answer: D**

Choice D is correct. Let $b$ be the number of kilowatt-hours House B's panels produced in 2024. House A's panels produced $25\%$ less, or $0.75b$ kilowatt-hours. House B's production increased by $30\%$ of $b$, or $0.3b$ kilowatt-hours, so House A's production also increased by $0.3b$ kilowatt-hours. As a percent of House A's 2024 production, that increase is $\frac{0.3b}{0.75b} = 0.4$, or $40\%$. House A's percent increase is greater because the same increase is compared with a smaller starting amount.

Choice A is incorrect. This results from multiplying $30\%$ by $0.75$ instead of dividing. The same increase is a larger percent of House A's smaller production, not a smaller percent.

Choice B is incorrect. This results from assuming that equal increases in kilowatt-hours are equal percent increases. A percent increase depends on the starting amount, and the two houses started with different amounts.

Choice C is incorrect. This results from treating $25\%$ less than House B as if House B produced $25\%$ more than House A. That would give House A $\frac{b}{1.25} = 0.8b$ kilowatt-hours and a percent increase of $\frac{0.3b}{0.8b} = 37.5\%$. But $25\%$ less than $b$ is $0.75b$.

### M-0237 · Percentages · hard

> A public library has $12{,}000$ books, and $15\%$ of them are large-print books. The library will add only large-print books to its collection. How many large-print books must it add so that $20\%$ of the books in the collection are large-print?

- **A)** $600$
- **B)** $750$
- **C)** $2{,}550$
- **D)** $3{,}000$

**Answer: B**

Choice B is correct. The library has $0.15(12{,}000) = 1{,}800$ large-print books. If it adds $x$ large-print books, it will have $1{,}800 + x$ large-print books out of $12{,}000 + x$ books in all. For large-print books to make up $20\%$ of the collection, $1{,}800 + x = 0.2(12{,}000 + x)$. This gives $1{,}800 + x = 2{,}400 + 0.2x$, so $0.8x = 600$ and $x = 750$. Check: the collection will have $2{,}550$ large-print books out of $12{,}750$ books, and $\frac{2{,}550}{12{,}750} = 0.2$.

Choice A is incorrect. This is $5\%$ of $12{,}000$: the gap between $15\%$ and $20\%$ applied to the original collection. It ignores that each added book also increases the total number of books.

Choice C is incorrect. This is the total number of large-print books after the addition, $1{,}800 + 750$, not the number of books added.

Choice D is incorrect. This results from solving $x = 0.2(12{,}000 + x)$, which leaves out the $1{,}800$ large-print books the library already has.

### M-0238 · Percentages · hard

> During a sky survey, Telescope X detected $50\%$ more asteroids than Telescope Y did, and Telescope Z detected $250\%$ as many asteroids as Telescope Y did. The number of asteroids Telescope X detected was what percent of the number Telescope Z detected?

- **A)** $60\%$
- **B)** $150\%$
- **C)** $166\frac{2}{3}\%$
- **D)** $375\%$

**Answer: A**

Choice A is correct. Let $y$ be the number of asteroids Telescope Y detected. Detecting $50\%$ more than $y$ means Telescope X detected $1.5y$ asteroids. Detecting $250\%$ as many as $y$ means Telescope Z detected $2.5y$ asteroids. So Telescope X's count is $\frac{1.5y}{2.5y} = \frac{3}{5} = 0.6$, or $60\%$, of Telescope Z's count.

Choice B is incorrect. This is Telescope X's count as a percent of Telescope Y's count, $\frac{1.5y}{y} = 1.5$. It doesn't use Telescope Z.

Choice C is incorrect. This is Telescope Z's count as a percent of Telescope X's count, $\frac{2.5y}{1.5y} = \frac{5}{3}$, which reverses the comparison.

Choice D is incorrect. This results from multiplying the two multipliers, $1.5 \times 2.5 = 3.75$. Both counts are compared with Telescope Y's count, so Telescope X's count as a fraction of Telescope Z's count is $\frac{1.5}{2.5}$, a quotient, not a product.

### M-0239 · Percentages · hard

> An aquarium raised its ticket price by $k\%$, where $k > 0$. After the increase, the number of tickets it sold per month decreased by $p\%$, and its monthly ticket revenue was the same as before. Which expression gives $p$ in terms of $k$?

- **A)** $\frac{k}{100+k}$
- **B)** $\frac{100k}{100+k}$
- **C)** $\frac{10{,}000}{100+k}$
- **D)** $k$

**Answer: B**

Choice B is correct. Call the original price $P$ dollars and the original number of tickets sold per month $n$, so the original monthly revenue is $Pn$ dollars. A $k\%$ increase multiplies the price by $1 + \frac{k}{100} = \frac{100+k}{100}$, and a $p\%$ decrease multiplies the number of tickets by $1 - \frac{p}{100}$. The revenue is unchanged, so $\frac{100+k}{100}P \cdot \left(1 - \frac{p}{100}\right)n = Pn$. Dividing both sides by $Pn$ gives $1 - \frac{p}{100} = \frac{100}{100+k}$. Then $\frac{p}{100} = 1 - \frac{100}{100+k} = \frac{k}{100+k}$, so $p = \frac{100k}{100+k}$. For example, if $k = 25$, then $p = \frac{2{,}500}{125} = 20$: a $25\%$ price increase is balanced by a $20\%$ drop in tickets sold.

Choice A is incorrect. This is $\frac{p}{100}$, the decrease written as a decimal. It still has to be multiplied by $100$ to give the percent $p$.

Choice C is incorrect. This is the new number of tickets as a percent of the original number: $\frac{100}{100+k}$ written as a percent is $\frac{10{,}000}{100+k}\%$. The percent decrease is $100$ minus this value.

Choice D is incorrect. This results from assuming that a $k\%$ drop in tickets cancels a $k\%$ rise in price. But $\left(1 + \frac{k}{100}\right)\left(1 - \frac{k}{100}\right) = 1 - \frac{k^2}{10{,}000}$, which is less than $1$, so the revenue would fall.

### M-0240 · Percentages · hard

> At a wildlife reserve, $60\%$ of the tagged animals are mammals and the rest are birds. Of the tagged mammals, $15\%$ are juveniles, and of the tagged birds, $40\%$ are juveniles. If $p\%$ of the tagged juveniles are birds, what is the value of $p$?

**Answer (grid-in): 64**

Suppose the reserve has $100$ tagged animals; any total gives the same percent. Then $60$ are mammals and $40$ are birds. The juvenile mammals are $15\%$ of $60$, which is $0.15(60) = 9$, and the juvenile birds are $40\%$ of $40$, which is $0.4(40) = 16$. So there are $9 + 16 = 25$ tagged juveniles, and $16$ of them are birds. The birds make up $\frac{16}{25} = 0.64$, or $64\%$, of the tagged juveniles, so $p = 64$.

## One-variable data: distributions and measures of center and spread (M-0241 to M-0270)

### M-0241 · One-variable data: distributions and measures of center and spread · easy

> The mean of a list of $6$ numbers is $10$. The number $17$ is added to the list. What is the mean of the $7$ numbers in the new list?

- **A)** $\frac{27}{7}$
- **B)** $11$
- **C)** $\frac{77}{6}$
- **D)** $\frac{27}{2}$

**Answer: B**

Choice B is correct. Since the mean of the $6$ numbers is $10$, their sum is $6 \cdot 10 = 60$. After $17$ is added, the sum is $60 + 17 = 77$ and there are $7$ numbers, so the new mean is $\frac{77}{7} = 11$.

Choice A is incorrect. This is $\frac{10 + 17}{7}$, which adds $17$ to the old mean instead of to the old sum.

Choice C is incorrect. This is $\frac{77}{6}$, which divides the new sum by the old number of values, $6$, instead of $7$.

Choice D is incorrect. This is $\frac{10 + 17}{2}$, the average of the old mean and the new number. It treats the $6$ old numbers as if they were a single number.

### M-0242 · One-variable data: distributions and measures of center and spread · easy

> Last week, the $20$ cars rented from a car rental company's airport location were driven a mean of $300$ miles each, and the $30$ cars rented from its downtown location were driven a mean of $200$ miles each. What was the mean distance, in miles, driven by all $50$ cars?

**Answer (grid-in): 240**

The $20$ airport cars were driven a total of $20 \cdot 300 = 6000$ miles, and the $30$ downtown cars were driven a total of $30 \cdot 200 = 6000$ miles. All $50$ cars were driven $6000 + 6000 = 12000$ miles, so the mean distance is $\frac{12000}{50} = 240$ miles. This isn't $250$, the average of $300$ and $200$, because the two locations rented different numbers of cars.

### M-0243 · One-variable data: distributions and measures of center and spread · easy

> A lab technician counted the bacteria colonies on each of $7$ plates. The counts were $42$, $45$, $47$, $48$, $50$, $53$, and $170$. Which of the following gives the mean and the median of the counts?

- **A)** Mean: $48$; median: $48$
- **B)** Mean: $48$; median: $65$
- **C)** Mean: $65$; median: $48$
- **D)** Mean: $65$; median: $65$

**Answer: C**

Choice C is correct. The mean is the sum of the counts divided by the number of plates: $\frac{42 + 45 + 47 + 48 + 50 + 53 + 170}{7} = \frac{455}{7} = 65$. The median is the middle value of the $7$ counts in order, the $4$th value, $48$. The one very large count, $170$, pulls the mean well above the median, which is typical of data skewed to the right.

Choice A is incorrect. The median is $48$, but the mean isn't. The large count, $170$, raises the sum, so the mean is greater than the median.

Choice B is incorrect. This switches the mean and the median.

Choice D is incorrect. The mean is $65$, but the median is still the middle value, $48$. One very large value doesn't change which count is in the middle.

### M-0244 · One-variable data: distributions and measures of center and spread · easy

*Table: Plant Heights After 3 Weeks*

| Plant | Group 1 | Group 2 |
|---|---|---|
| 1 | 10 | 13 |
| 2 | 12 | 13 |
| 3 | 14 | 14 |
| 4 | 16 | 15 |
| 5 | 18 | 15 |

> In a plant growth experiment, a student measured the heights, in centimeters, of $5$ plants in each of two groups after $3$ weeks. The table shows the results. Which statement about the standard deviations of the heights in the two groups is true?

- **A)** The standard deviation of the group 1 heights is greater.
- **B)** The standard deviation of the group 2 heights is greater.
- **C)** The two standard deviations are equal.
- **D)** There is not enough information to compare the standard deviations.

**Answer: A**

Choice A is correct. Standard deviation measures how spread out the values are from the mean. Both groups have a mean height of $14$ centimeters. The group 1 heights, from $10$ to $18$ centimeters, are as far as $4$ centimeters from the mean, while the group 2 heights, from $13$ to $15$ centimeters, are all within $1$ centimeter of the mean. Since the group 1 heights are more spread out, their standard deviation is greater.

Choice B is incorrect. The group 2 heights are clustered closer together, which gives a smaller standard deviation, not a greater one.

Choice C is incorrect. The two groups have the same mean, but having the same mean doesn't mean having the same spread.

Choice D is incorrect. The table gives every height, and the standard deviations can be compared just by seeing which group is more spread out, without calculating them.

### M-0245 · One-variable data: distributions and measures of center and spread · easy

*Figure: Times to Reach the Waterfall.* Dot plot titled Times to Reach the Waterfall. The horizontal axis is labeled Time (minutes) and has tick marks at 40, 41, 42, 43, 44, 45, and 46. Each dot is one hiker. Number of dots: 40 minutes, 2; 41 minutes, 4; 42 minutes, 1; 43 minutes, 2; 44 minutes, 3; 45 minutes, 0; 46 minutes, 1. The 13 times are 40, 40, 41, 41, 41, 41, 42, 43, 43, 44, 44, 44, 46.

> The dot plot shows the times, in minutes, that $13$ hikers took to reach a waterfall on a hiking trail. What is the median time, in minutes?

- **A)** $6$
- **B)** $41$
- **C)** $42$
- **D)** $43$

**Answer: C**

Choice C is correct. Each dot represents one hiker. Listed from least to greatest, the $13$ times are $40, 40, 41, 41, 41, 41, 42, 43, 43, 44, 44, 44, 46$. With $13$ values, the median is the $7$th value, which is $42$ minutes.

Choice A is incorrect. This is the range, $46 - 40 = 6$ minutes, not the median.

Choice B is incorrect. This is the mode, the time with the most dots, not the median.

Choice D is incorrect. This is the value halfway between the least time, $40$, and the greatest time, $46$. The median is the middle of the $13$ data values, not the middle of the axis.

### M-0246 · One-variable data: distributions and measures of center and spread · easy

> A coffee roaster roasted $5$ batches of beans. The first $4$ batches weighed $12$, $15$, $14$, and $13$ pounds. The mean weight of all $5$ batches was $14$ pounds. What was the weight, in pounds, of the fifth batch?

**Answer (grid-in): 16**

The mean weight of the $5$ batches is $14$ pounds, so their total weight is $5 \cdot 14 = 70$ pounds. The first $4$ batches weigh $12 + 15 + 14 + 13 = 54$ pounds in all. So the fifth batch weighs $70 - 54 = 16$ pounds.

### M-0247 · One-variable data: distributions and measures of center and spread · easy

*Figure: Pages in Monday's Print Jobs.* Histogram titled Pages in Monday's Print Jobs. The horizontal axis is labeled Number of pages and has tick marks at 10, 20, 30, 40, 50, and 60. The vertical axis is labeled Number of print jobs and runs from 0 to 9 with grid lines every 1. Bar heights: 10 to 20 pages, 8 jobs; 20 to 30 pages, 6 jobs; 30 to 40 pages, 2 jobs; 40 to 50 pages, 5 jobs; 50 to 60 pages, 4 jobs. Note: Each interval includes its left endpoint but not its right.

> The histogram shows the number of pages in each of the $25$ print jobs a print shop completed on Monday. Which interval contains the median number of pages?

- **A)** $10$ to $20$ pages
- **B)** $20$ to $30$ pages
- **C)** $30$ to $40$ pages
- **D)** $40$ to $50$ pages

**Answer: B**

Choice B is correct. The median of $25$ values is the $13$th value when the values are listed in order. The first bar shows $8$ jobs with $10$ to $20$ pages, so these are the $1$st through $8$th values. The second bar shows $6$ jobs with $20$ to $30$ pages, so these are the $9$th through $14$th values. The $13$th value is in this group, so the median is in the interval from $20$ to $30$ pages.

Choice A is incorrect. This interval has the tallest bar, so it has the most jobs, but it holds only the first $8$ of the $25$ values in order.

Choice C is incorrect. This is the middle interval on the horizontal axis. The median depends on how many jobs are in each interval, not on where the interval sits on the axis.

Choice D is incorrect. The height of this bar, $5$, is the median of the five bar heights. The median of the data comes from counting jobs in order, not from finding the median of the bar heights.

### M-0248 · One-variable data: distributions and measures of center and spread · easy

*Figure: Data Used Last Month.* Box plot titled Data Used Last Month. The horizontal axis is labeled Data used (gigabytes) and runs from 0 to 24 with tick marks every 2. The left whisker starts at the minimum, 2. The box starts at the first quartile, 6. The line inside the box is at the median, 9. The box ends at the third quartile, 14. The right whisker ends at the maximum, 22.

> The box plot summarizes the amount of data used last month by each of $40$ customers on a phone data plan. What is the interquartile range of the amounts, in gigabytes?

**Answer (grid-in): 8**

The interquartile range is the third quartile minus the first quartile. In the box plot, the box runs from the first quartile, $6$ gigabytes, to the third quartile, $14$ gigabytes. So the interquartile range is $14 - 6 = 8$ gigabytes.

### M-0249 · One-variable data: distributions and measures of center and spread · easy

*Table: Jars of Honey Sold per Day*

| Jars sold | Number of days |
|---|---|
| 4 | 2 |
| 5 | 3 |
| 6 | 4 |
| 8 | 1 |

> A vendor at a farmers market recorded the number of jars of honey sold each day for $10$ days. The table shows the results. What is the mean number of jars of honey sold per day?

- **A)** $5.5$
- **B)** $5.75$
- **C)** $6$
- **D)** $13.75$

**Answer: A**

Choice A is correct. The mean is the total number of jars sold divided by the number of days. The total is $4(2) + 5(3) + 6(4) + 8(1) = 8 + 15 + 24 + 8 = 55$ jars, and the number of days is $2 + 3 + 4 + 1 = 10$. So the mean is $\frac{55}{10} = 5.5$ jars per day.

Choice B is incorrect. This is $\frac{4 + 5 + 6 + 8}{4} = 5.75$, the mean of the four values in the first column. It ignores how many days each number of jars was sold.

Choice C is incorrect. This is the mode, the number of jars sold on the most days, not the mean.

Choice D is incorrect. This is the total, $55$ jars, divided by the $4$ rows of the table instead of by the $10$ days.

### M-0250 · One-variable data: distributions and measures of center and spread · easy

> A commuter train line recorded how many minutes late its morning train arrived on each of $8$ weekdays: $2$, $3$, $3$, $4$, $4$, $5$, $6$, and $26$. If the value $26$ is removed from the data, how do the mean and the median change?

- **A)** The mean and the median both decrease.
- **B)** The mean stays the same, and the median decreases.
- **C)** The mean increases, and the median stays the same.
- **D)** The mean decreases, and the median stays the same.

**Answer: D**

Choice D is correct. The original $8$ values have a sum of $53$, so the original mean is $\frac{53}{8} = 6.625$ minutes. Without $26$, the sum is $27$ and there are $7$ values, so the new mean is $\frac{27}{7} \approx 3.86$ minutes. The mean decreases. The original median is the mean of the $4$th and $5$th values, $\frac{4 + 4}{2} = 4$. The new list, $2, 3, 3, 4, 4, 5, 6$, has $7$ values, so its median is the $4$th value, $4$. The median stays the same.

Choice A is incorrect. Removing a value doesn't always change the median. Here the middle of the data is still $4$ after $26$ is removed.

Choice B is incorrect. This switches the two measures. The mean is the measure that is pulled strongly by a very large value like $26$.

Choice C is incorrect. Removing a value that is much greater than the others makes the mean smaller, not larger.

### M-0251 · One-variable data: distributions and measures of center and spread · medium

*Figure: Water Depth in Two Storage Tanks.* Two dot plots, one above the other, on the same horizontal axis, labeled Depth of water (feet), which runs from 7 to 19 in steps of 1. Each dot represents one day, and each plot has 11 dots. Every value not listed has no dots. Tank A: 10 feet, 1 dot; 11 feet, 2 dots; 12 feet, 3 dots; 13 feet, 4 dots; 14 feet, 1 dot. Tank B: 8 feet, 1 dot; 10 feet, 1 dot; 12 feet, 3 dots; 13 feet, 1 dot; 14 feet, 1 dot; 15 feet, 1 dot; 16 feet, 1 dot; 17 feet, 1 dot; 18 feet, 1 dot.

> The dot plots show the depth of water, in feet, in a town's two water storage tanks, Tank A and Tank B, measured at noon on each of $11$ days. Which of the following correctly compares the medians and the standard deviations of the two data sets?

- **A)** Tank A has the greater median and the greater standard deviation.
- **B)** Tank A has the greater median, and Tank B has the greater standard deviation.
- **C)** Tank B has the greater median, and Tank A has the greater standard deviation.
- **D)** Tank B has the greater median and the greater standard deviation.

**Answer: D**

Choice D is correct. Each data set has $11$ values, so each median is the $6$th value in order. For Tank A, there are $1 + 2 + 3 = 6$ dots at $10$, $11$ and $12$ feet, so the $6$th value and the median is $12$ feet. For Tank B, the values in order are $8$, $10$, $12$, $12$, $12$, $13$, and so on, so the $6$th value and the median is $13$ feet. Tank B has the greater median. The depths for Tank A are bunched between $10$ and $14$ feet, while the depths for Tank B are spread from $8$ to $18$ feet, so Tank B's values are typically farther from their mean. Tank B has the greater standard deviation.

Choice A is incorrect. This compares the values with the tallest stacks of dots (the modes, $13$ feet for Tank A and $12$ feet for Tank B) instead of the medians, and it treats the plot with the taller stack of dots as the more spread out one.

Choice B is incorrect. This compares the modes, $13$ feet for Tank A and $12$ feet for Tank B, instead of the medians.

Choice C is incorrect. This treats the plot with the taller stack of dots, Tank A, as the more spread out one. Standard deviation depends on how far the values are from the mean, not on how high the stacks are.

### M-0252 · One-variable data: distributions and measures of center and spread · medium

*Table: Books Bought per Customer*

| Number of books bought | Number of customers |
|---|---|
| 1 | 12 |
| 2 | 15 |
| 3 | 8 |
| 4 | 3 |
| 5 | 2 |

> The table shows how many books each of the $40$ customers at an independent bookstore bought on Saturday. What is the mean number of books bought per customer?

- **A)** $2$
- **B)** $2.2$
- **C)** $3$
- **D)** $17.6$

**Answer: B**

Choice B is correct. Multiply each number of books by the number of customers who bought that many, then add: $1(12) + 2(15) + 3(8) + 4(3) + 5(2) = 12 + 30 + 24 + 12 + 10 = 88$ books. These $88$ books were bought by $40$ customers, so the mean is $\frac{88}{40} = 2.2$ books per customer.

Choice A is incorrect. This is the median number of books bought (it's also the most common number), not the mean.

Choice C is incorrect. This is the mean of the five values $1$, $2$, $3$, $4$ and $5$ in the first column, which ignores how many customers bought each number of books.

Choice D is incorrect. This is $\frac{88}{5}$, the total number of books divided by the number of rows in the table instead of by the number of customers.

### M-0253 · One-variable data: distributions and measures of center and spread · medium

> A concert hall sold $412$, $389$, $450$, $398$ and $426$ tickets for its first $5$ shows. After its sixth show, the mean number of tickets sold per show for all $6$ shows was $5$ greater than the mean for the first $5$ shows. How many tickets were sold for the sixth show?

**Answer (grid-in): 445**

The first $5$ shows sold $412 + 389 + 450 + 398 + 426 = 2{,}075$ tickets, so their mean is $\frac{2{,}075}{5} = 415$ tickets. The mean for all $6$ shows is $415 + 5 = 420$ tickets, so the $6$ shows sold a total of $6(420) = 2{,}520$ tickets. The sixth show sold $2{,}520 - 2{,}075 = 445$ tickets.

### M-0254 · One-variable data: distributions and measures of center and spread · medium

*Figure: Days Spent at a Stopover Site.* Dot plot. The horizontal axis is labeled Number of days at stopover site and runs from 1 to 10 in steps of 1. Each dot represents one sandpiper. Number of dots above each value: 1 day, 0 dots; 2 days, 1 dot; 3 days, 2 dots; 4 days, 5 dots; 5 days, 2 dots; 6 days, 3 dots; 7 days, 3 dots; 8 days, 2 dots; 9 days, 1 dot; 10 days, 0 dots. There are 19 dots in all.

> In a bird migration study, researchers recorded how many days each of $19$ tagged sandpipers stayed at a stopover site. The dot plot shows the results. What is the median number of days?

- **A)** $2$
- **B)** $4$
- **C)** $5$
- **D)** $5.5$

**Answer: C**

Choice C is correct. Each dot represents one sandpiper, so there are $19$ values. The median is the middle value, which is the $10$th value when the values are listed in order. Counting dots from the left: $1$ dot at $2$ days, $2$ dots at $3$ days (total $3$), $5$ dots at $4$ days (total $8$) and $2$ dots at $5$ days (total $10$). The $10$th value is $5$, so the median is $5$ days.

Choice A is incorrect. This is the median of the numbers of dots in the columns ($1$, $2$, $5$, $2$, $3$, $3$, $2$, $1$), not the median of the numbers of days.

Choice B is incorrect. This is the value with the tallest column of dots. That's the mode, the most common value, not the median.

Choice D is incorrect. This is the number halfway between the least value, $2$, and the greatest value, $9$. It ignores how the values are spread out between them.

### M-0255 · One-variable data: distributions and measures of center and spread · medium

> The numbers of hours that $9$ members of a gym spent working out in March were $5$, $7$, $8$, $9$, $11$, $12$, $13$, $15$ and $46$. If the value $46$ is removed from this list, how do the mean and the median of the list change?

- **A)** The mean decreases by $4$, and the median decreases by $1$.
- **B)** The mean decreases by $4$, and the median decreases by $2$.
- **C)** The mean decreases by $4$, and the median doesn't change.
- **D)** The mean decreases by about $5.1$, and the median decreases by $1$.

**Answer: A**

Choice A is correct. The $9$ values add up to $126$, so the original mean is $\frac{126}{9} = 14$ hours. With $9$ values in order, the median is the $5$th value, $11$ hours. After $46$ is removed, the $8$ remaining values add up to $126 - 46 = 80$, so the new mean is $\frac{80}{8} = 10$ hours. With $8$ values, the median is the mean of the $4$th and $5$th values, $\frac{9 + 11}{2} = 10$ hours. So the mean decreases by $14 - 10 = 4$, and the median decreases by $11 - 10 = 1$.

Choice B is incorrect. This uses the $4$th value, $9$, as the new median instead of the mean of the $4$th and $5$th values.

Choice C is incorrect. This keeps the $5$th value, $11$, as the median. Removing an extreme value changes the median much less than the mean, but with $8$ values the middle moves to between the $4$th and $5$th values.

Choice D is incorrect. This divides the new sum, $80$, by $9$ instead of by $8$, giving a new mean of about $8.9$ hours.

### M-0256 · One-variable data: distributions and measures of center and spread · medium

*Figure: Lengths of Trails on a Hiking Map.* Histogram. The horizontal axis is labeled Trail length (miles) and runs from 0 to 10, with tick marks every 2 miles. The vertical axis is labeled Number of trails and runs from 0 to 15 in steps of 1, with a grid line at each step. Bar heights: 0 to 2 miles, 11 trails; 2 to 4 miles, 13 trails; 4 to 6 miles, 5 trails; 6 to 8 miles, 14 trails; 8 to 10 miles, 2 trails.

> The histogram summarizes the lengths, in miles, of the $45$ trails shown on a hiking map. Each interval includes its left endpoint but not its right endpoint. Which interval contains the median trail length?

- **A)** From $0$ to $2$ miles
- **B)** From $2$ to $4$ miles
- **C)** From $4$ to $6$ miles
- **D)** From $6$ to $8$ miles

**Answer: B**

Choice B is correct. With $45$ trails, the median is the $23$rd length when the lengths are listed in order. The first interval has $11$ trails, and the first two intervals together have $11 + 13 = 24$ trails. Since $23$ is greater than $11$ but not greater than $24$, the $23$rd length is in the interval from $2$ to $4$ miles.

Choice A is incorrect. This is the interval whose bar height, $11$, is the median of the five bar heights ($2$, $5$, $11$, $13$, $14$). The median trail length depends on counting trails, not on the middle bar height.

Choice C is incorrect. This is the middle interval on the horizontal axis, which ignores how many trails are in each interval.

Choice D is incorrect. This is the interval with the tallest bar. It contains the most trails, but it doesn't contain the $23$rd length.

### M-0257 · One-variable data: distributions and measures of center and spread · medium

*Table: People per Household*

| Number of people in household | Number of households |
|---|---|
| 1 | 9 |
| 2 | 17 |
| 3 | 11 |
| 4 | 8 |
| 5 | 5 |

> The table shows the number of people living in each of $50$ households surveyed in a town. How much greater is the mean number of people per household than the median number of people per household?

- **A)** $0$
- **B)** $0.34$
- **C)** $0.66$
- **D)** $1$

**Answer: C**

Choice C is correct. The total number of people is $1(9) + 2(17) + 3(11) + 4(8) + 5(5) = 9 + 34 + 33 + 32 + 25 = 133$, so the mean is $\frac{133}{50} = 2.66$ people per household. With $50$ households, the median is the mean of the $25$th and $26$th values in order. The first $9$ households have $1$ person and the next $17$ have $2$ people, so the $10$th through $26$th values are all $2$. The median is $2$, so the mean is $2.66 - 2 = 0.66$ greater. This makes sense: the data are skewed to the right, and the smaller number of larger households pulls the mean above the median.

Choice A is incorrect. This ignores the number of households in the second column. The mean and the median of just the five values $1$, $2$, $3$, $4$ and $5$ are both $3$.

Choice B is incorrect. This is $3 - 2.66$. It uses $3$, the middle value in the first column, as the median instead of finding the median of all $50$ values.

Choice D is incorrect. This is $3 - 2$. It uses $3$, the mean of the five values in the first column, as the mean instead of weighting each value by its number of households.

### M-0258 · One-variable data: distributions and measures of center and spread · medium

*Table: Frequencies in Data Sets X and Y*

| Value | Frequency in data set X | Frequency in data set Y |
|---|---|---|
| 1 | 6 | 1 |
| 2 | 2 | 4 |
| 3 | 4 | 10 |
| 4 | 2 | 4 |
| 5 | 6 | 1 |

> The table shows the frequency of each value in data set X and in data set Y. Each data set contains $20$ values. Which of the following is true about the standard deviations of the two data sets?

- **A)** The standard deviation of data set X is greater than the standard deviation of data set Y.
- **B)** The standard deviation of data set X is less than the standard deviation of data set Y.
- **C)** The standard deviations of data set X and data set Y are equal.
- **D)** There is not enough information to compare the standard deviations.

**Answer: A**

Choice A is correct. Standard deviation measures how far the values typically are from the mean. Both frequency patterns are symmetric about the value $3$, so both data sets have a mean of $3$. In data set X, $12$ of the $20$ values are $1$ or $5$, which are $2$ units from the mean, and only $4$ values equal the mean. In data set Y, $10$ of the $20$ values equal the mean, and only $2$ values are $2$ units away from it. The values in data set X are spread farther from the mean, so data set X has the greater standard deviation.

Choice B is incorrect. This compares how spread out the frequencies are ($6$, $2$, $4$, $2$, $6$ for X and $1$, $4$, $10$, $4$, $1$ for Y) instead of how spread out the values themselves are.

Choice C is incorrect. The two data sets have the same possible values, the same mean and the same range, but standard deviation also depends on how many values lie far from the mean.

Choice D is incorrect. The table tells you every value in both data sets, which is enough to compare their spread without calculating the standard deviations.

### M-0259 · One-variable data: distributions and measures of center and spread · medium

> At a community garden, the $12$ volunteers in the morning group harvested a mean of $8.5$ pounds of tomatoes each, and the $18$ volunteers in the afternoon group harvested a mean of $6$ pounds each. What is the mean number of pounds of tomatoes harvested per volunteer for all $30$ volunteers?

**Answer (grid-in): 7**

The morning group harvested a total of $12(8.5) = 102$ pounds, and the afternoon group harvested a total of $18(6) = 108$ pounds. Together the $30$ volunteers harvested $102 + 108 = 210$ pounds, so the mean is $\frac{210}{30} = 7$ pounds per volunteer. This isn't the mean of $8.5$ and $6$, which is $7.25$, because the afternoon group has more volunteers and so counts for more.

### M-0260 · One-variable data: distributions and measures of center and spread · medium

*Figure: Lengths of Steel Beams.* Box plot. The horizontal axis is labeled Length (meters) and runs from 4 to 22 in steps of 1, with a vertical grid line at each meter. The left whisker starts at the minimum, 6 meters. The box runs from the first quartile, 9 meters, to the third quartile, 14 meters, with the median line at 11 meters. The right whisker ends at the maximum, 20 meters.

> The box plot summarizes the lengths, in meters, of the $40$ steel beams delivered for a bridge construction project. How many meters greater is the range of the lengths than the interquartile range of the lengths?

**Answer (grid-in): 9**

The box plot shows a minimum length of $6$ meters, a first quartile of $9$ meters, a median of $11$ meters, a third quartile of $14$ meters and a maximum length of $20$ meters. The range is the maximum minus the minimum: $20 - 6 = 14$ meters. The interquartile range is the third quartile minus the first quartile: $14 - 9 = 5$ meters. So the range is $14 - 5 = 9$ meters greater than the interquartile range.

### M-0261 · One-variable data: distributions and measures of center and spread · hard

> A museum recorded its attendance on each of $8$ days. The mean daily attendance was $420$ visitors, and the median was $366$ visitors. When the $8$ values are listed from least to greatest, the fourth value is $360$. The greatest value, $840$ visitors, occurred on a holiday. If the holiday is removed from the data, what are the mean and the median of the remaining $7$ values?

- **A)** The mean is $315$ visitors, and the median is $360$ visitors.
- **B)** The mean is $360$ visitors, and the median is $360$ visitors.
- **C)** The mean is $315$ visitors, and the median is $366$ visitors.
- **D)** The mean is $360$ visitors, and the median is $366$ visitors.

**Answer: B**

Choice B is correct. The total attendance for the $8$ days is $8(420) = 3{,}360$ visitors. Removing the holiday leaves $3{,}360 - 840 = 2{,}520$ visitors over $7$ days, so the new mean is $\frac{2{,}520}{7} = 360$ visitors. For the median: with $8$ values, the median of $366$ is the mean of the $4$th and $5$th values. Because the holiday had the greatest attendance, removing it leaves the other $7$ values in the same order. The median of $7$ values is the $4$th value, which is $360$. So the mean is $360$ visitors, and the median is $360$ visitors.

Choice A is incorrect. This uses the correct median but divides the remaining total, $2{,}520$, by $8$ instead of by the $7$ days that remain.

Choice C is incorrect. This divides the remaining total by $8$ instead of $7$, and it also assumes the median stays $366$. Removing a value changes which values are in the middle.

Choice D is incorrect. This finds the mean correctly but assumes that removing the greatest value can't change the median. With $7$ values left, the median is the $4$th value, $360$, not the mean of the $4$th and $5$th values.

### M-0262 · One-variable data: distributions and measures of center and spread · hard

> A wind farm recorded its total energy output, in megawatt-hours (MWh), on each of $30$ days. The median daily output was $150$ MWh, and the mean daily output was $190$ MWh. Which of the following must be true?

- **A)** Exactly $15$ of the days had an output less than $150$ MWh.
- **B)** On at least one of the days, the output was exactly $150$ MWh.
- **C)** More than $15$ of the days had an output less than $190$ MWh.
- **D)** At least one of the days had an output greater than $190$ MWh.

**Answer: D**

Choice D is correct. Suppose no day had an output greater than $190$ MWh. Then every day's output would be at most $190$ MWh, and the only way for the mean to be $190$ MWh would be for every day's output to be exactly $190$ MWh. But then the median would also be $190$ MWh, not $150$ MWh. So at least one day must have had an output greater than $190$ MWh. In general, unless all the values in a data set are equal, some values are above the mean.

Choice A is incorrect. The median of $30$ values is the mean of the $15$th and $16$th values in order, but some values can equal the median. For example, if the $15$th and $16$th values were both exactly $150$ MWh, at most $14$ days would have had an output less than $150$ MWh.

Choice B is incorrect. The median of $30$ values is the mean of the $15$th and $16$th values, which doesn't have to be one of the values. For example, the $15$th and $16$th values could be $140$ MWh and $160$ MWh, with no day at exactly $150$ MWh.

Choice C is incorrect. Because the mean is greater than the median, the data are probably skewed to the right, and often more than half of the values are below the mean. But this doesn't have to happen. For example, the $15$th value could be $100$ MWh and the $16$th value $200$ MWh. Then only $15$ days had an output less than $190$ MWh, and a few very large values could still make the mean $190$ MWh.

### M-0263 · One-variable data: distributions and measures of center and spread · hard

*Figure: Trout Lengths in Two Tanks.* Two dot plots, each above a horizontal axis labeled Length (centimeters) with tick marks at every whole number from 1 to 11. Tank A: 6 dots at 4 and 6 dots at 8, for 12 dots in all. Tank B: 1 dot at 2, 10 dots at 6, and 1 dot at 10, for 12 dots in all.

> The dot plots show the lengths, to the nearest centimeter, of $12$ young trout from each of two tanks at a fish hatchery. Which statement correctly compares the ranges and the standard deviations of the lengths in the two tanks?

- **A)** Tank A has the greater range and the greater standard deviation.
- **B)** Tank B has the greater range and the greater standard deviation.
- **C)** Tank B has the greater range, and the two standard deviations are equal.
- **D)** Tank B has the greater range, but Tank A has the greater standard deviation.

**Answer: D**

Choice D is correct. The range is the greatest value minus the least value. For Tank A, the range is $8 - 4 = 4$ centimeters, and for Tank B, it is $10 - 2 = 8$ centimeters, so Tank B has the greater range. Standard deviation measures how far the values typically are from the mean. Both dot plots are symmetric about $6$, so both means are $6$ centimeters. In Tank A, every one of the $12$ lengths is $2$ centimeters from the mean. In Tank B, $10$ of the $12$ lengths are exactly at the mean, and only $2$ lengths are away from it. The lengths in Tank B are typically much closer to the mean, so Tank A has the greater standard deviation, even though Tank B has the greater range.

Choice A is incorrect. Tank A does have the greater standard deviation, but its range, $4$ centimeters, is less than Tank B's range, $8$ centimeters. This assumes the data set with the greater standard deviation must also have the greater range.

Choice B is incorrect. This assumes the data set with the greater range must have the greater standard deviation. The range depends only on the two most extreme values, but the standard deviation depends on all the values, and most of Tank B's lengths are exactly at the mean.

Choice C is incorrect. Having the same mean, or being symmetric about the same value, doesn't make two standard deviations equal. The lengths in Tank A are spread farther from the mean than most of the lengths in Tank B.

### M-0264 · One-variable data: distributions and measures of center and spread · hard

*Table: Cars per Ferry Trip*

| Number of cars | Number of trips |
|---|---|
| 10 | 3 |
| 12 | k |
| 14 | 7 |
| 16 | 6 |
| 18 | 4 |

> The frequency table shows the number of cars a ferry carried on each of its trips last month, where $k$ is a positive integer. The median number of cars per trip is $14$. What is the greatest possible value of $k$?

- **A)** $6$
- **B)** $7$
- **C)** $13$
- **D)** $14$

**Answer: C**

Choice C is correct. The ferry made $3 + k + 7 + 6 + 4 = 20 + k$ trips. The median is $14$ exactly when fewer than half of the trips carried fewer than $14$ cars and fewer than half carried more than $14$ cars, because then the middle value (or both middle values) must be $14$. There are $3 + k$ trips with fewer than $14$ cars, so $3 + k < \frac{20 + k}{2}$. Multiplying both sides by $2$ gives $6 + 2k < 20 + k$, so $k < 14$. There are $10$ trips with more than $14$ cars, and $10 < \frac{20 + k}{2}$ for every positive $k$. So the greatest possible value is $k = 13$. Check: with $k = 13$, there are $33$ trips, and the median is the $17$th value. The $1$st through $3$rd values are $10$, the $4$th through $16$th are $12$, and the $17$th through $23$rd are $14$, so the median is $14$.

Choice A is incorrect. This assumes that $12$ cars can't be more common than $14$ cars, so $k$ must be less than $7$. That is a condition on the mode, not the median.

Choice B is incorrect. This is the greatest $k$ for which the number of trips with fewer than $14$ cars, $3 + k$, is no more than the number of trips with more than $14$ cars, $10$. That isn't required, because the $7$ trips with exactly $14$ cars sit in the middle and can absorb the difference. For example, $k = 13$ also gives a median of $14$.

Choice D is incorrect. With $k = 14$, there are $34$ trips, and the median is the mean of the $17$th and $18$th values. The $17$th value is $12$ and the $18$th value is $14$, so the median is $13$, not $14$.

### M-0265 · One-variable data: distributions and measures of center and spread · hard

*Table: Fuel Efficiency of a Delivery Van*

| Fuel efficiency (miles per gallon) | Number of trips |
|---|---|
| 17 | 2 |
| 18 | 4 |
| 19 | 4 |
| 20 | 5 |
| 21 | 2 |
| 22 | 3 |

> The table shows the fuel efficiency, in miles per gallon, of a delivery van on each of $20$ trips. What is the mean fuel efficiency, in miles per gallon, of the trips with a fuel efficiency greater than the median fuel efficiency of all $20$ trips?

**Answer (grid-in): 104/5 (or 20.8)**

With $20$ trips, the median is the mean of the $10$th and $11$th values in order. From the table, the $1$st and $2$nd values are $17$, the $3$rd through $6$th are $18$, the $7$th through $10$th are $19$, and the $11$th through $15$th are $20$. So the median is $\frac{19 + 20}{2} = 19.5$ miles per gallon.

The trips with a fuel efficiency greater than $19.5$ miles per gallon are the $5$ trips at $20$, the $2$ trips at $21$, and the $3$ trips at $22$, which is $10$ trips in all. Their mean is $\frac{5(20) + 2(21) + 3(22)}{10} = \frac{100 + 42 + 66}{10} = \frac{208}{10} = 20.8$ miles per gallon. Each fuel efficiency has to be weighted by its number of trips; the plain average of $20$, $21$, and $22$, which is $21$, ignores those counts.

### M-0266 · One-variable data: distributions and measures of center and spread · hard

*Figure: Masses of 50 Apples.* A histogram with a horizontal axis labeled Mass (grams) from 120 to 240 in intervals of 20 grams and a vertical axis labeled Number of apples from 0 to 14 in steps of 2. Bar heights: 120 to 140 grams, 3; 140 to 160 grams, 7; 160 to 180 grams, 12; 180 to 200 grams, 9; 200 to 220 grams, 11; 220 to 240 grams, 8. A note says each interval includes its left endpoint but not its right endpoint.

> The histogram summarizes the masses of $50$ apples picked from an orchard. Later, $14$ more apples were picked, each with a mass between $120$ and $140$ grams. Which interval contains the median mass of all $64$ apples?

- **A)** $120$ to $140$ grams
- **B)** $160$ to $180$ grams
- **C)** $180$ to $200$ grams
- **D)** $200$ to $220$ grams

**Answer: B**

Choice B is correct. The $14$ new apples all belong in the lowest interval, so the numbers of apples in the intervals, from lightest to heaviest, become $3 + 14 = 17$, $7$, $12$, $9$, $11$, and $8$. With $64$ values, the median is the mean of the $32$nd and $33$rd values in order. Counting up from the lightest apples, the $120$ to $140$ interval holds the $1$st through $17$th values, the $140$ to $160$ interval holds the $18$th through $24$th values, and the $160$ to $180$ interval holds the $25$th through $36$th values. Both the $32$nd and $33$rd values are in the $160$ to $180$ interval, so the median is in that interval.

Choice A is incorrect. After the $14$ apples are added, this interval has the tallest bar, so it contains the mode, not the median.

Choice C is incorrect. This interval contains the median of the original $50$ apples (the $25$th and $26$th values). Adding $14$ apples that are among the lightest shifts the median down.

Choice D is incorrect. This is where the $32$nd and $33$rd values fall if the $14$ new apples are left out of the counts. The new apples are among the lightest, so they must be counted first.

### M-0267 · One-variable data: distributions and measures of center and spread · hard

> A paint store mixed $6$ batches of a custom color. The amounts of blue tint, in milliliters, used in the batches were $20$, $26$, $26$, $30$, $34$, and $x$. The mean of the $6$ amounts is $2$ milliliters greater than the median of the $6$ amounts. What is the value of $x$?

**Answer (grid-in): 44**

The median depends on where $x$ falls when the $6$ amounts are listed in order, so consider each possibility. The sum of the $5$ known amounts is $20 + 26 + 26 + 30 + 34 = 136$, so the mean of all $6$ amounts is $\frac{136 + x}{6}$. The median of $6$ values is the mean of the $3$rd and $4$th values in order.

If $x \le 26$, the $3$rd and $4$th values are $26$ and $26$, so the median is $26$ and the mean must be $28$. Then $136 + x = 168$, so $x = 32$. That contradicts $x \le 26$.

If $26 \le x \le 30$, the $3$rd and $4$th values are $26$ and $x$, so the median is $\frac{26 + x}{2}$. Then $\frac{136 + x}{6} = \frac{26 + x}{2} + 2$. Multiplying both sides by $6$ gives $136 + x = 90 + 3x$, so $x = 23$. That contradicts $26 \le x \le 30$.

If $x \ge 30$, the $3$rd and $4$th values are $26$ and $30$, so the median is $28$ and the mean must be $30$. Then $136 + x = 180$, so $x = 44$, which does satisfy $x \ge 30$.

Check: the amounts $20$, $26$, $26$, $30$, $34$, and $44$ have a mean of $\frac{180}{6} = 30$ and a median of $\frac{26 + 30}{2} = 28$, and $30$ is $2$ greater than $28$. So $x = 44$.

### M-0268 · One-variable data: distributions and measures of center and spread · hard

> A data set consists of $9$ numbers. The mean of the data set is $m$, and the median is $M$, where $m > M$. The numbers $m$ and $M$ are added to the data set, forming a new data set of $11$ numbers. Which of the following must be true about the new data set?

- **A)** Its mean is less than $m$, and its median is $M$.
- **B)** Its mean is $m$, and its median is $M$.
- **C)** Its mean is less than $m$, and its median is greater than $M$.
- **D)** Its mean is $m$, and its median is greater than $M$.

**Answer: A**

Choice A is correct. The sum of the original $9$ numbers is $9m$, so the sum of the $11$ numbers is $9m + m + M = 10m + M$, and the new mean is $\frac{10m + M}{11}$. Because $M < m$, $10m + M < 11m$, so the new mean is less than $m$. For the median: $M$ is the $5$th of the original $9$ numbers in order, so $5$ of the original numbers are less than or equal to $M$ and $5$ are greater than or equal to $M$. In the new data set, at least $6$ numbers are less than or equal to $M$ (those $5$ and the added $M$), so the $6$th number in order is at most $M$. Also, at least $7$ numbers are greater than or equal to $M$ (those $5$, the added $M$, and $m$), so at most $4$ numbers are less than $M$, and the $6$th number is at least $M$. The median of $11$ numbers is the $6$th number, so the new median is exactly $M$.

Choice B is incorrect. Adding a value equal to the mean, $m$, by itself would keep the mean at $m$. But $M$ is also added, and because $M$ is less than $m$, it pulls the mean below $m$.

Choice C is incorrect. The mean is less than $m$, but the median isn't greater than $M$. One added value, $M$, is at the middle and the other, $m$, is above it, so the middle value stays $M$.

Choice D is incorrect. This assumes that adding $m$ leaves the mean unchanged and that adding a value greater than $M$ pushes the median up. But the added $M$ lowers the mean, and the median stays $M$.

### M-0269 · One-variable data: distributions and measures of center and spread · hard

*Figure: Battery Life of 30 Phones.* A box plot titled Battery Life of 30 Phones above a horizontal axis labeled Battery life (hours), with tick marks every 3 hours from 6 to 27. The left whisker starts at 9, the box runs from 12 to 18 with a vertical line for the median at 15, and the right whisker ends at 24.

> The box plot summarizes the battery life, in hours, of $30$ phones of the same model. After a software update, the battery life of each of the phones increased by $20\%$. What is the interquartile range, in hours, of the battery lives after the update?

- **A)** $1.2$
- **B)** $6$
- **C)** $7.2$
- **D)** $18$

**Answer: C**

Choice C is correct. From the box plot, the first quartile is $12$ hours and the third quartile is $18$ hours, so the interquartile range (IQR) before the update is $18 - 12 = 6$ hours. Increasing every battery life by $20\%$ multiplies every value by $1.2$. Multiplying every value by the same positive number keeps the values in the same order, so the new quartiles are $1.2(12) = 14.4$ hours and $1.2(18) = 21.6$ hours. The new IQR is $21.6 - 14.4 = 7.2$ hours, which is $1.2$ times the original IQR.

Choice A is incorrect. This is the amount by which the IQR increases, $0.2(6) = 1.2$ hours, not the IQR after the update.

Choice B is incorrect. This is the IQR before the update. The IQR would stay the same if the same number of hours were added to every battery life, but a $20\%$ increase adds more hours to longer battery lives, which stretches the data.

Choice D is incorrect. This is the range after the update, $1.2(24 - 9) = 18$ hours, not the interquartile range.

### M-0270 · One-variable data: distributions and measures of center and spread · hard

> Every member of a robotics club is in either 10th grade or 11th grade. On a timed building challenge, the mean completion time was $72$ minutes for the 10th graders, $84$ minutes for the 11th graders, and $79$ minutes for all the members. What fraction of the club's members are 11th graders?

**Answer (grid-in): 7/12 (or .5833, 0.583)**

Let $p$ be the fraction of the members who are 11th graders, so $1 - p$ is the fraction who are 10th graders. The mean for all members is the average of the two group means, weighted by these fractions: $72(1 - p) + 84p = 79$. This simplifies to $72 + 12p = 79$, so $12p = 7$ and $p = \frac{7}{12}$.

Check: a club with $5$ tenth graders and $7$ eleventh graders has a mean time of $\frac{5(72) + 7(84)}{12} = \frac{948}{12} = 79$ minutes. So $\frac{7}{12}$ of the members, or about $0.583$, are 11th graders.

## Two-variable data: models and scatterplots (M-0271 to M-0300)

### M-0271 · Two-variable data: models and scatterplots · easy

> For a store, the line of best fit $y = 14x + 30$ relates the rainfall in a month, $x$, in inches, to the number of umbrellas the store sells that month, $y$. What is the best interpretation of $14$ in this context?

- **A)** In a month with no rainfall, the store is predicted to sell $14$ umbrellas.
- **B)** For each additional umbrella sold, the predicted rainfall for the month increases by $14$ inches.
- **C)** For each additional inch of rainfall in a month, the store is predicted to sell $14$ more umbrellas.
- **D)** In a month with $1$ inch of rainfall, the store is predicted to sell $14$ umbrellas.

**Answer: C**

Choice C is correct. In the equation $y = 14x + 30$, the number $14$ is the slope, the change in $y$ for each increase of $1$ in $x$. Here $x$ is the rainfall in inches and $y$ is the number of umbrellas sold, so each additional inch of rainfall in a month goes with $14$ more umbrellas sold, according to the model. For example, the model predicts $14(2) + 30 = 58$ umbrellas for $2$ inches and $14(3) + 30 = 72$ umbrellas for $3$ inches, a difference of $14$.

Choice A is incorrect. This describes the $y$-intercept. When $x = 0$, the model predicts $14(0) + 30 = 30$ umbrellas, not $14$.

Choice B is incorrect. This switches the roles of the variables. The slope tells how the number of umbrellas changes as rainfall changes, not how rainfall changes as umbrella sales change.

Choice D is incorrect. When $x = 1$, the model predicts $14(1) + 30 = 44$ umbrellas, not $14$. The slope is a rate of change, not the predicted value at $x = 1$.

### M-0272 · Two-variable data: models and scatterplots · easy

*Figure: Training Hours and Finishing Times.* Scatterplot titled Training and Race Times with 10 points and no line. The horizontal axis is Training (hours per week), from 0 to 16, labeled every 2 with grid lines every 1. The vertical axis is Finishing time (minutes), from 50 to 90, labeled every 5 with grid lines every 5. The points are (4, 87), (5, 83), (6, 82), (7, 78), (8, 77), (9, 72), (10, 71), (11, 69), (12, 66), (14, 61). The points fall from left to right and lie close to a line.

> The scatterplot shows the average number of hours per week each of $10$ cyclists trained and each cyclist's finishing time, in minutes, in a $40$-kilometer race. Which of the following best describes the association between training hours and finishing time?

- **A)** A strong negative association
- **B)** A weak negative association
- **C)** A strong positive association
- **D)** No association

**Answer: A**

Choice A is correct. As the number of training hours increases, the finishing time decreases: the points go down from left to right, so the association is negative. The points also lie close to a line, so the association is strong.

Choice B is incorrect. The direction is right, but the strength is wrong. The strength of an association depends on how closely the points follow a line, not on how steep the line is. These points follow a line closely, so the association is strong.

Choice C is incorrect. In a positive association, the values of $y$ tend to increase as $x$ increases. Here the finishing times decrease as training hours increase. A lower finishing time is a better result, but the association is still negative.

Choice D is incorrect. The points don't lie exactly on a line, but they show a clear downward trend. A scatterplot shows no association only when the points show no upward or downward trend.

### M-0273 · Two-variable data: models and scatterplots · easy

*Figure: Scatterplot With Line of Best Fit.* Scatterplot with 10 points and a line of best fit. The horizontal axis is x, from 0 to 18, labeled every 2 with grid lines every 1. The vertical axis is y, from 0 to 10, labeled every 2 with grid lines every 1. The line of best fit passes through (0, 9), (2, 8) and (18, 0). The points are (1, 9), (3, 7), (4, 8), (6, 5), (7, 6), (9, 4), (10, 3), (12, 4), (13, 2), (15, 2).

> The scatterplot shows $10$ data points and a line of best fit for the data. Which of the following is an equation of the line of best fit?

- **A)** $y = -9x + 0.5$
- **B)** $y = -2x + 9$
- **C)** $y = 0.5x + 9$
- **D)** $y = -0.5x + 9$

**Answer: D**

Choice D is correct. The line of best fit crosses the $y$-axis at $(0, 9)$, so its $y$-intercept is $9$. The line also passes through $(2, 8)$, so its slope is $\frac{8 - 9}{2 - 0} = \frac{-1}{2} = -0.5$. An equation of the line is $y = -0.5x + 9$.

Choice A is incorrect. This mixes up the two numbers, using $9$ for the size of the slope and $0.5$ for the $y$-intercept. This line would cross the $y$-axis at $0.5$, not at $9$, and would be much steeper than the line shown.

Choice B is incorrect. This uses the change in $x$ divided by the change in $y$, $\frac{2}{-1} = -2$, instead of the change in $y$ divided by the change in $x$.

Choice C is incorrect. This has the wrong sign for the slope. The line goes down from left to right, so its slope is negative.

### M-0274 · Two-variable data: models and scatterplots · easy

> In a city, the line of best fit $y = 0.4x + 41$ models the daily high temperature, $y$, in degrees Fahrenheit, $x$ days after March 1. Based on the line of best fit, what is the predicted daily high temperature, in degrees Fahrenheit, $25$ days after March 1?

**Answer (grid-in): 51**

Substitute $x = 25$ into the equation of the line of best fit: $y = 0.4(25) + 41 = 10 + 41 = 51$. The predicted daily high temperature $25$ days after March 1 is $51$ degrees Fahrenheit.

### M-0275 · Two-variable data: models and scatterplots · easy

> A scientist used the line of best fit $y = 12.4 - 0.03x$ to model the length, $y$, in kilometers, of a melting glacier $x$ years after 1990. What is the best interpretation of $12.4$ in this context?

- **A)** The predicted length of the glacier, in kilometers, in 1990
- **B)** The predicted decrease in the length of the glacier, in kilometers, each year
- **C)** The predicted length of the glacier, in kilometers, in 1991
- **D)** The predicted number of years after 1990 until the glacier disappears

**Answer: A**

Choice A is correct. The number $12.4$ is the $y$-intercept, the value of $y$ when $x = 0$: $y = 12.4 - 0.03(0) = 12.4$. Since $x$ is the number of years after 1990, $x = 0$ stands for the year 1990. So $12.4$ is the predicted length of the glacier, in kilometers, in 1990.

Choice B is incorrect. The predicted decrease in length each year is the slope, $0.03$ kilometer, not $12.4$.

Choice C is incorrect. The year 1991 is $x = 1$, and the predicted length then is $12.4 - 0.03(1) = 12.37$ kilometers. The $y$-intercept matches $x = 0$, not $x = 1$.

Choice D is incorrect. The glacier is predicted to disappear when $y = 0$, which is the $x$-intercept, not the $y$-intercept. Solving $12.4 - 0.03x = 0$ gives about $413$ years, not $12.4$.

### M-0276 · Two-variable data: models and scatterplots · easy

*Figure: River Depth and Flow Rate.* Scatterplot titled River Depth and Flow Rate with 9 points and a line of best fit. The horizontal axis is Depth (meters), from 0.5 to 3.5, labeled every 0.5 with grid lines every 0.25. The vertical axis is Flow rate (cubic meters per second), from 0 to 120, labeled every 20 with grid lines every 10. The line of best fit goes from (0.5, 0) to (3.5, 120). The points are (1, 24), (1.25, 26), (1.5, 43), (1.75, 46), (2, 63), (2.25, 65), (2.5, 90), (2.75, 86), (3, 97).

> The scatterplot shows a river's depth, $x$, in meters, and its flow rate, $y$, in cubic meters per second, on $9$ days, along with the line of best fit $y = 40x - 20$. On the day the depth was $2.5$ meters, how much greater was the actual flow rate than the predicted flow rate, in cubic meters per second?

**Answer (grid-in): 10**

On the day the depth was $2.5$ meters, the point on the scatterplot is $(2.5, 90)$, so the actual flow rate was $90$ cubic meters per second. The line of best fit predicts $y = 40(2.5) - 20 = 100 - 20 = 80$ cubic meters per second for a depth of $2.5$ meters. The actual flow rate was $90 - 80 = 10$ cubic meters per second greater than the predicted flow rate.

### M-0277 · Two-variable data: models and scatterplots · easy

*Table: Earthquakes by Magnitude*

| Magnitude | Number of earthquakes |
|---|---|
| 3 | 5,000 |
| 4 | 500 |
| 5 | 50 |
| 6 | 5 |

> A monitoring network recorded the earthquakes in a region over $20$ years. The table shows the number of earthquakes recorded for each magnitude. Which statement best describes the relationship between magnitude and the number of earthquakes?

- **A)** Linear: the number of earthquakes decreases by $4{,}500$ for each increase of $1$ in magnitude.
- **B)** Linear: the number of earthquakes decreases by $10$ for each increase of $1$ in magnitude.
- **C)** Exponential: the number of earthquakes is multiplied by $10$ for each increase of $1$ in magnitude.
- **D)** Exponential: the number of earthquakes is multiplied by $\frac{1}{10}$ for each increase of $1$ in magnitude.

**Answer: D**

Choice D is correct. Each time the magnitude increases by $1$, the number of earthquakes goes from $5{,}000$ to $500$ to $50$ to $5$. Each number is $\frac{1}{10}$ of the number before it, so the numbers change by the same factor, $\frac{1}{10}$, each time. A constant factor means the relationship is exponential, and because the factor is less than $1$, the number of earthquakes decreases.

Choice A is incorrect. The first decrease is $5{,}000 - 500 = 4{,}500$, but the next decreases are $450$ and $45$. The decreases aren't equal, so the relationship isn't linear.

Choice B is incorrect. This mixes up dividing by $10$ with subtracting $10$. For example, $500 - 10 = 490$, not $50$.

Choice C is incorrect. This reads the table from the bottom up. As magnitude increases, the number of earthquakes gets smaller, so it is multiplied by $\frac{1}{10}$, not by $10$.

### M-0278 · Two-variable data: models and scatterplots · easy

*Table: Election Poll Results*

| Week, w | Percent of students, p |
|---|---|
| 1 | 30 |
| 2 | 33 |
| 3 | 36 |
| 4 | 39 |
| 5 | 42 |

> Before a student council election, a weekly poll found the percent of students, $p$, who planned to vote for one candidate in week $w$ of the campaign. The table shows the results. Which equation models the data in the table?

- **A)** $p = 27w + 3$
- **B)** $p = 3w + 30$
- **C)** $p = 3w + 27$
- **D)** $p = 30(1.1)^w$

**Answer: C**

Choice C is correct. Each week, $p$ increases by $3$: from $30$ to $33$ to $36$ to $39$ to $42$. A constant change means the data are linear with slope $3$, so $p = 3w + b$. In week $1$, $p = 30$, so $30 = 3(1) + b$ and $b = 27$. The equation is $p = 3w + 27$. Check week $5$: $3(5) + 27 = 42$, which matches the table.

Choice A is incorrect. This switches the slope, $3$, and the constant term, $27$. In week $1$ it gives $27(1) + 3 = 30$, but in week $2$ it gives $57$, not $33$.

Choice B is incorrect. This uses the week $1$ value, $30$, as the starting value. But $30$ is the value when $w = 1$, not when $w = 0$. In week $1$ this equation gives $3(1) + 30 = 33$, not $30$.

Choice D is incorrect. This treats the data as exponential, using $\frac{33}{30} = 1.1$ as a growth factor. The data change by the same amount each week, not by the same factor, and this equation gives $33$, not $30$, in week $1$.

### M-0279 · Two-variable data: models and scatterplots · easy

*Figure: Weeks of Training and Longest Run.* Scatterplot titled Marathon Training with 10 points and a line of best fit. The horizontal axis is Weeks of training, from 6 to 20, labeled every 2 with grid lines every 1. The vertical axis is Longest run (miles), from 8 to 22, labeled every 2 with grid lines every 1. The line of best fit goes from (6, 8) to (20, 22). The points are (8, 9), (9, 13), (10, 10), (11, 12), (12, 17), (13, 14), (14, 16), (15, 15), (16, 21), (18, 19). Three points, (9, 13), (12, 17) and (16, 21), are above the line; the point (14, 16) is on the line; the other six points are below the line.

> The scatterplot shows the number of weeks of training, $x$, and the longest training run, $y$, in miles, for $10$ runners preparing for a marathon. A line of best fit is also shown. For how many of these runners is the longest training run greater than the distance predicted by the line of best fit?

- **A)** $1$
- **B)** $3$
- **C)** $4$
- **D)** $6$

**Answer: B**

Choice B is correct. A runner's longest training run is greater than the distance predicted by the line of best fit when the runner's point lies above the line. Exactly three points lie above the line: the points for the runners who trained $9$, $12$ and $16$ weeks. So the longest run is greater than the predicted distance for $3$ runners.

Choice A is incorrect. This is the number of points that lie exactly on the line, the runner with $14$ weeks of training and a $16$-mile run. For that runner, the actual distance equals the predicted distance, so it isn't greater.

Choice C is incorrect. This counts the point on the line together with the three points above it. A point on the line shows a run equal to the predicted distance, not greater than it.

Choice D is incorrect. This is the number of points below the line, which are the runners whose longest run is less than the predicted distance.

### M-0280 · Two-variable data: models and scatterplots · easy

> The number of subscribers, $S$, in thousands, to a video streaming service $t$ months after it launched can be modeled by $S = 40(1.15)^t$ for the first $12$ months. According to the model, by what percent does the number of subscribers increase each month?

- **A)** $1.15\%$
- **B)** $15\%$
- **C)** $40\%$
- **D)** $115\%$

**Answer: B**

Choice B is correct. In the model $S = 40(1.15)^t$, the number of subscribers is multiplied by the growth factor $1.15$ each month. Since $1.15 = 1 + 0.15$, each month the number of subscribers is the previous number plus $0.15$ of it, which is an increase of $15\%$.

Choice A is incorrect. This writes the growth factor $1.15$ as a percent without converting it. A growth factor of $1.15$ means $115\%$ of the previous amount, which is a $15\%$ increase.

Choice C is incorrect. The number $40$ is the initial number of subscribers, $40$ thousand, when $t = 0$. It doesn't describe the monthly percent increase.

Choice D is incorrect. Each month the number of subscribers is $115\%$ of the previous month's number. The increase is $115\% - 100\% = 15\%$, not $115\%$.

### M-0281 · Two-variable data: models and scatterplots · medium

*Table: Values of x and y*

| x | y |
|---|---|
| 1 | 12 |
| 2 | 36 |
| 3 | 108 |
| 4 | 324 |

> The table shows four values of $x$ and their corresponding values of $y$. Which equation relates $x$ and $y$ for every pair of values in the table?

- **A)** $y = 3(4)^x$
- **B)** $y = 12(3)^x$
- **C)** $y = 4(3)^x$
- **D)** $y = 24x - 12$

**Answer: C**

Choice C is correct. Each value of $y$ is $3$ times the one before it: $\frac{36}{12} = \frac{108}{36} = \frac{324}{108} = 3$. So the relationship is exponential with base $3$, and the equation has the form $y = a(3)^x$. Substituting the pair $(1, 12)$ gives $12 = a(3)$, so $a = 4$. Check the other pairs: $4(3)^2 = 36$, $4(3)^3 = 108$ and $4(3)^4 = 324$. All four pairs fit $y = 4(3)^x$.

Choice A is incorrect. This equation gives $y = 12$ when $x = 1$, but it gives $y = 48$ when $x = 2$, not $36$. It swaps the base and the starting coefficient.

Choice B is incorrect. This uses $12$, the value of $y$ when $x = 1$, as the starting coefficient. The coefficient is the value of $y$ when $x = 0$. This equation gives $y = 36$ when $x = 1$, not $12$.

Choice D is incorrect. This is the line through the first two pairs, $(1, 12)$ and $(2, 36)$. It gives $y = 60$ when $x = 3$, not $108$, because the values of $y$ do not increase by the same amount each time.

### M-0282 · Two-variable data: models and scatterplots · medium

> The number of members in an art supply store's rewards program $t$ months after the program began is modeled by $N(t) = 400(1.21)^{\frac{t}{2}}$. According to the model, by what percent does the number of members increase each month?

- **A)** $10\%$
- **B)** $10.5\%$
- **C)** $21\%$
- **D)** $121\%$

**Answer: A**

Choice A is correct. Because $1.1^2 = 1.21$, the model can be rewritten as $N(t) = 400\left(1.21^{\frac{1}{2}}\right)^t = 400(1.1)^t$. Each month the number of members is multiplied by $1.1$, which is an increase of $10\%$.

Choice B is incorrect. This splits the $21\%$ increase evenly over $2$ months. Percent growth compounds, so two monthly increases of $10.5\%$ multiply the number by $1.105^2 = 1.221025$, not $1.21$.

Choice C is incorrect. This is the increase every $2$ months. The exponent $\frac{t}{2}$ goes up by $1$ only when $t$ goes up by $2$.

Choice D is incorrect. This treats the growth factor $1.21$ as the percent increase. A growth factor of $1.21$ means the number becomes $121\%$ of what it was, an increase of $21\%$, and that happens every $2$ months, not every month.

### M-0283 · Two-variable data: models and scatterplots · medium

*Figure: Fertilizer and tomato plant height.* Scatterplot with a line of best fit. The horizontal axis, Fertilizer in grams per week, runs from 0 to 10 with grid lines every 1. The vertical axis, Height in centimeters, runs from 0 to 80 with grid lines every 10. Data points (x, y): (1, 36), (2, 35), (3, 43), (4, 49), (5, 48), (6, 51), (7, 60), (8, 63), (9, 63), (10, 72). The line of best fit passes through (0, 30), (5, 50) and (10, 70).

> In a fertilizer trial, each of $10$ tomato plants was given a different amount of fertilizer $x$, in grams per week, and each plant's height $y$, in centimeters, was measured after $8$ weeks. Based on the line of best fit shown, which statement best interprets the slope of the line?

- **A)** For each additional gram of fertilizer per week, the predicted height of a plant increases by $0.25$ centimeter.
- **B)** For each additional gram of fertilizer per week, the predicted height of a plant increases by $4$ centimeters.
- **C)** For each additional gram of fertilizer per week, the predicted height of a plant increases by $7$ centimeters.
- **D)** For each additional gram of fertilizer per week, the predicted height of a plant increases by $30$ centimeters.

**Answer: B**

Choice B is correct. The line of best fit passes through $(0, 30)$ and $(10, 70)$, so its slope is $\frac{70 - 30}{10 - 0} = \frac{40}{10} = 4$. The slope is the change in the predicted value of $y$ for each increase of $1$ in $x$. So for each additional gram of fertilizer per week, the predicted height of a plant increases by $4$ centimeters.

Choice A is incorrect. This is $\frac{10}{40}$, the change in $x$ divided by the change in $y$, which flips the slope upside down.

Choice C is incorrect. This is $\frac{70}{10}$, found by dividing the coordinates of one point on the line. That gives the slope only for a line through the origin, and this line crosses the $y$-axis at $30$.

Choice D is incorrect. This is the $y$-intercept of the line, the predicted height of a plant that gets no fertilizer, not the slope.

### M-0284 · Two-variable data: models and scatterplots · medium

*Figure: Sleep and memory test scores.* Scatterplot with a line of best fit. The horizontal axis, Hours of sleep, runs from 4 to 10 with grid lines every 0.5. The vertical axis, Memory test score, runs from 50 to 100 with grid lines every 5. Data points (x, y): (5, 57), (5.5, 69), (6, 64), (6.5, 76), (7, 73), (7, 81), (7.5, 76), (8, 88), (8, 81), (8.5, 85), (9, 97), (9, 89). The line of best fit passes through (4, 52) and (10, 100).

> The scatterplot shows the number of hours of sleep, $x$, and the score on a memory test, $y$, for each of $12$ participants in a sleep study, along with a line of best fit. How many participants who slept more than $7$ hours had a score lower than the score predicted by the line of best fit?

- **A)** $2$
- **B)** $4$
- **C)** $6$
- **D)** $7$

**Answer: B**

Choice B is correct. A participant slept more than $7$ hours if the point is to the right of $x = 7$. There are $6$ such points: one at $x = 7.5$, two at $x = 8$, one at $x = 8.5$ and two at $x = 9$. A participant's actual score is lower than the predicted score when the point lies below the line of best fit. Among these $6$ points, the point at $x = 7.5$, the lower point at $x = 8$, the point at $x = 8.5$ and the lower point at $x = 9$ lie below the line. The other $2$ points lie above it. So $4$ participants who slept more than $7$ hours scored lower than predicted.

Choice A is incorrect. This is the number of participants who slept more than $7$ hours and scored higher than predicted, which are the points above the line.

Choice C is incorrect. This is the number of participants who slept more than $7$ hours, without checking which of their points lie below the line.

Choice D is incorrect. This is the number of points below the line for all $12$ participants, including those who slept $7$ hours or less.

### M-0285 · Two-variable data: models and scatterplots · medium

> The equation $y = 18(25 - x)$ models the amount of clay $y$, in pounds, in a pottery studio's storeroom $x$ days after a delivery of clay. What is the best interpretation of the $y$-intercept of the graph of this equation in the $xy$-plane?

- **A)** The studio uses an estimated $18$ pounds of clay each day.
- **B)** The studio is estimated to run out of clay $25$ days after the delivery.
- **C)** The storeroom is estimated to hold $25$ pounds of clay right after the delivery.
- **D)** The storeroom is estimated to hold $450$ pounds of clay right after the delivery.

**Answer: D**

Choice D is correct. The $y$-intercept is the value of $y$ when $x = 0$, and $x = 0$ is the day of the delivery. Substituting $0$ for $x$ gives $y = 18(25 - 0) = 18 \cdot 25 = 450$. So the model estimates that the storeroom holds $450$ pounds of clay right after the delivery.

Choice A is incorrect. Expanding the equation gives $y = 450 - 18x$, so the amount of clay goes down by $18$ pounds each day. That describes the slope of the graph, not its $y$-intercept.

Choice B is incorrect. The value of $y$ is $0$ when $x = 25$, so $25$ days is the $x$-intercept of the graph, not the $y$-intercept.

Choice C is incorrect. The number $25$ appears in the equation, but it is not the value of $y$ when $x = 0$. The $25$ must be multiplied by $18$ to get the $y$-intercept.

### M-0286 · Two-variable data: models and scatterplots · medium

> A tutoring program found that the line of best fit for its students' quiz scores is $y = 2.4x + 62$, where $y$ is the quiz score, in points, and $x$ is the number of hours of tutoring. According to the line, how many hours of tutoring correspond to a predicted quiz score of $80$ points?

**Answer (grid-in): 15/2 (or 7.5)**

Substitute $80$ for $y$ in the equation of the line: $80 = 2.4x + 62$. Subtracting $62$ from both sides gives $18 = 2.4x$. Dividing both sides by $2.4$ gives $x = \frac{18}{2.4} = 7.5$. So the line predicts a quiz score of $80$ points for $7.5$, or $\frac{15}{2}$, hours of tutoring.

### M-0287 · Two-variable data: models and scatterplots · medium

*Figure: Days since restock and units in stock.* Scatterplot with a line of best fit. The horizontal axis, Days since last restock, runs from 0 to 12 with grid lines every 1. The vertical axis, Units in stock, runs from 0 to 500 with grid lines every 50. Data points (x, y): (1, 428), (2, 376), (3, 368), (4, 324), (5, 312), (6, 260), (7, 236), (8, 224), (9, 168), (10, 156), (11, 112), (12, 96). The line of best fit passes through (0, 450), (5, 300), (10, 150) and (12, 90).

> The scatterplot shows the number of days $x$ since a warehouse last restocked a product and the number of units $y$ of the product in stock on $12$ days, along with a line of best fit. Based on the line of best fit, how many units are predicted to be in stock $2$ weeks after the last restock?

- **A)** $30$
- **B)** $390$
- **C)** $420$
- **D)** $870$

**Answer: A**

Choice A is correct. The line of best fit starts at $(0, 450)$ on the vertical axis and passes through $(10, 150)$. Its slope is $\frac{150 - 450}{10 - 0} = -30$, so an equation of the line is $y = -30x + 450$. In this model $x$ is measured in days, and $2$ weeks is $2 \cdot 7 = 14$ days, so use $x = 14$. Then $y = -30(14) + 450 = -420 + 450 = 30$. So the line predicts about $30$ units in stock $2$ weeks after the last restock.

Choice B is incorrect. This is $-30(2) + 450 = 390$, which uses $x = 2$ without first converting $2$ weeks to $14$ days.

Choice C is incorrect. This is $30(14) = 420$, the number of units the line predicts will be used up in $14$ days. It stops one step early and doesn't subtract that amount from the $450$ units the line predicts right after the restock.

Choice D is incorrect. This is $30(14) + 450 = 870$, which uses a positive slope even though the line falls from left to right.

### M-0288 · Two-variable data: models and scatterplots · medium

*Figure: Practice rounds and reaction time.* Scatterplot with a line of best fit. The horizontal axis, Practice rounds, runs from 0 to 10 with grid lines every 1. The vertical axis, Reaction time in milliseconds, runs from 200 to 340 with grid lines every 10. Data points (x, y): (1, 330), (2, 310), (3, 300), (4, 300), (5, 270), (6, 290), (7, 250), (8, 240), (9, 230), (10, 220). The line of best fit passes through (0, 340) and (10, 220).

> The scatterplot shows the number of practice rounds $x$ and the reaction time $y$, in milliseconds, for $10$ participants in a reaction-time experiment. The line of best fit is $y = -12x + 340$. For the participant with $6$ practice rounds, by how many milliseconds does the actual reaction time exceed the predicted time?

**Answer (grid-in): 22**

From the scatterplot, the participant with $6$ practice rounds had an actual reaction time of $290$ milliseconds. The line of best fit predicts $y = -12(6) + 340 = -72 + 340 = 268$ milliseconds for $6$ practice rounds. The actual reaction time is $290 - 268 = 22$ milliseconds greater than the predicted reaction time.

### M-0289 · Two-variable data: models and scatterplots · medium

*Figure: Tabletop area and finishing time.* Scatterplot. The horizontal axis, Tabletop area in square feet, runs from 6 to 20 with grid lines every 1. The vertical axis, Finishing time in minutes, runs from 20 to 80 with grid lines every 5. Data points (x, y): (7, 33), (8, 32), (9, 38), (10, 37), (12, 49), (13, 48), (14, 54), (15, 53), (16, 55), (18, 65), (19, 69).

> The scatterplot shows the tabletop area $x$, in square feet, and the time $y$, in minutes, that a woodworking shop took to apply finish to each of $11$ tables. Which equation is the most appropriate model for a line of best fit for the data?

- **A)** $y = -3x + 10$
- **B)** $y = \frac{1}{3}x + 10$
- **C)** $y = 3x + 10$
- **D)** $y = 3x + 28$

**Answer: C**

Choice C is correct. The points rise from left to right, so the line of best fit has a positive slope. The trend of the data passes close to $(8, 34)$ and $(18, 64)$, so the slope is about $\frac{64 - 34}{18 - 8} = \frac{30}{10} = 3$. The horizontal axis starts at $6$, not $0$, so the $y$-intercept is not shown on the graph. At $x = 8$ the trend is at about $y = 34$, so the $y$-intercept is about $34 - 3(8) = 10$. The equation $y = 3x + 10$ fits: for example, it gives $y = 49$ when $x = 13$ and $y = 64$ when $x = 18$, close to the data.

Choice A is incorrect. This line has a negative slope, so it falls from left to right, but the data rise from left to right.

Choice B is incorrect. This slope is the change in $x$ divided by the change in $y$. The line rises far too slowly: at $x = 18$ it gives $y = 16$, while the data there are near $65$.

Choice D is incorrect. This uses $28$, the value of the trend at the left edge of the graph where $x = 6$, as the $y$-intercept. Because the horizontal axis starts at $6$, that value is not the $y$-intercept, and this line lies about $18$ minutes above all the data.

### M-0290 · Two-variable data: models and scatterplots · medium

*Table: Online ticket sales by week*

| Week | Tickets sold |
|---|---|
| 1 | 32 |
| 2 | 48 |
| 3 | 72 |
| 4 | 108 |
| 5 | 162 |

> The table shows the number of tickets a community theater sold online in each of the $5$ weeks before a play opened. Which statement best describes the relationship between the week number and the number of tickets sold that week?

- **A)** The relationship is linear, because each week the number of tickets sold is $16$ more than the week before.
- **B)** The relationship is linear, because each week the number of tickets sold is $50\%$ more than the week before.
- **C)** The relationship is exponential, because each week the number of tickets sold is $150\%$ more than the week before.
- **D)** The relationship is exponential, because each week the number of tickets sold is $50\%$ more than the week before.

**Answer: D**

Choice D is correct. The differences between consecutive weeks are $48 - 32 = 16$, $72 - 48 = 24$, $108 - 72 = 36$ and $162 - 108 = 54$. They are not constant, so the relationship is not linear. The ratios are $\frac{48}{32} = 1.5$, $\frac{72}{48} = 1.5$, $\frac{108}{72} = 1.5$ and $\frac{162}{108} = 1.5$. Multiplying by the same factor each week makes the relationship exponential, and multiplying by $1.5$ is the same as increasing by $50\%$.

Choice A is incorrect. The increase of $16$ is only from week $1$ to week $2$. The later increases are $24$, $36$ and $54$, so the amount added each week is not constant.

Choice B is incorrect. Increasing by the same percent each week means multiplying by the same factor, which makes the relationship exponential, not linear. A linear relationship adds the same amount each week.

Choice C is incorrect. Each week's number is $150\%$ of the week before, because the growth factor is $1.5$. That is an increase of $50\%$, not $150\%$. An increase of $150\%$ would multiply the number by $2.5$.

### M-0291 · Two-variable data: models and scatterplots · hard

*Figure: Scatterplot of 12 Data Points.* Scatterplot. The horizontal axis, x, runs from 0 to 13 with grid lines and labels every 1. The vertical axis, y, runs from 0 to 30 with grid lines every 1 and labels every 5. The 12 data points are (1, 25), (2, 22), (3, 22), (4, 19), (5, 17), (6, 16), (7, 13), (8, 12), (9, 10), (10, 8), (11, 7), and (12, 4).

> The scatterplot shows $12$ data points $(x, y)$. For each point, a new value $w = 60 - 2y$ is calculated. Which of the following best describes the association between $x$ and $w$?

- **A)** A strong negative association
- **B)** A weak negative association
- **C)** A weak positive association
- **D)** A strong positive association

**Answer: D**

Choice D is correct. In the scatterplot, $y$ decreases as $x$ increases and the points lie close to a line, so $x$ and $y$ have a strong negative association. The rule $w = 60 - 2y$ multiplies $y$ by a negative number, so it reverses order: a larger $y$ gives a smaller $w$. Since $y$ decreases as $x$ increases, $w$ increases as $x$ increases, so the association is positive. Also, if points $(x, y)$ lie close to a line $y = mx + c$, then the points $(x, w)$ lie close to the line $w = 60 - 2c - 2mx$, with every vertical distance doubled along with the spread of the data, so the association stays just as strong. For example, the points $(1, 25)$ and $(12, 4)$ become $(1, 10)$ and $(12, 52)$.

Choice A is incorrect. This keeps the direction of the original data. Because $w$ is $y$ multiplied by $-2$ and then shifted, large values of $y$ become small values of $w$, which reverses the direction of the association.

Choice B is incorrect. This keeps the original direction and also assumes that multiplying by $2$ weakens the association. Neither is true: the negative coefficient reverses the direction, and stretching every value by the same factor keeps the points just as close to a line, relative to their spread.

Choice C is incorrect. The direction is right, but the strength isn't. Multiplying by $2$ stretches every vertical distance by the same factor, so relative to their spread, the new points are exactly as tightly clustered around a line as the original points.

### M-0292 · Two-variable data: models and scatterplots · hard

*Figure: Payload Mass and Flight Time.* Scatterplot with a line of best fit. The horizontal axis, Payload mass (kilograms), runs from 0 to 6 with grid lines every 0.5 and labels every 1. The vertical axis, Flight time (minutes), runs from 10 to 40 with grid lines every 1 and labels every 5. The 10 data points are (1, 38), (1.5, 30), (2, 31), (2.5, 24), (3, 26), (3, 24), (3.5, 26), (4, 19), (4.5, 17), and (5, 12). The line of best fit, y = 40 - 5x, runs from (0, 40) to (6, 10).

> The scatterplot shows the payload mass $x$, in kilograms, and the flight time $y$, in minutes, for $10$ test flights of a delivery drone, along with the line of best fit $y = 40 - 5x$. For how many of the flights does the line of best fit overestimate the flight time by more than $2$ minutes?

- **A)** $2$
- **B)** $3$
- **C)** $5$
- **D)** $6$

**Answer: B**

Choice B is correct. The line overestimates a flight time when the predicted time is greater than the actual time, which happens for points below the line. The size of the overestimate is the predicted time minus the actual time. For each flight, the predicted time is $40 - 5x$: at $x = 1$ the prediction is $35$ and the actual time is $38$ ($3$ above); at $x = 1.5$ it is $32.5$ versus $30$ ($2.5$ below); at $x = 2$ it is $30$ versus $31$ ($1$ above); at $x = 2.5$ it is $27.5$ versus $24$ ($3.5$ below); at $x = 3$ it is $25$ versus $26$ ($1$ above) and versus $24$ ($1$ below); at $x = 3.5$ it is $22.5$ versus $26$ ($3.5$ above); at $x = 4$ it is $20$ versus $19$ ($1$ below); at $x = 4.5$ it is $17.5$ versus $17$ ($0.5$ below); and at $x = 5$ it is $15$ versus $12$ ($3$ below). The line overestimates by more than $2$ minutes only for the flights with payloads of $1.5$, $2.5$ and $5$ kilograms, so the answer is $3$ flights.

Choice A is incorrect. This counts the flights the line underestimates by more than $2$ minutes, the points more than $2$ minutes above the line (at $1$ and $3.5$ kilograms). An overestimate means the prediction is too high, so the point is below the line.

Choice C is incorrect. This counts every flight whose actual time is more than $2$ minutes away from the prediction in either direction. Two of those five flights are underestimates, not overestimates.

Choice D is incorrect. This counts all $6$ points below the line, ignoring the condition that the overestimate be more than $2$ minutes. Three of them are off by only $1$ minute or less.

### M-0293 · Two-variable data: models and scatterplots · hard

> A dairy farm recorded the average daily milk yield per cow, $y$, in liters, for its herd $x$ weeks after the herd's peak milk production. A line of best fit for the data is $3x + 4y = 156$. Which of the following is the best interpretation of the slope of this line in this context?

- **A)** For each additional week, the predicted average daily milk yield per cow decreases by $3$ liters.
- **B)** For every $3$ additional weeks, the predicted average daily milk yield per cow decreases by $4$ liters.
- **C)** For every $4$ additional weeks, the predicted average daily milk yield per cow increases by $3$ liters.
- **D)** For every $4$ additional weeks, the predicted average daily milk yield per cow decreases by $3$ liters.

**Answer: D**

Choice D is correct. Solve the equation for $y$: $4y = 156 - 3x$, so $y = 39 - \frac{3}{4}x$. The slope is $-\frac{3}{4}$, which means the predicted value of $y$ changes by $-3$ when $x$ increases by $4$. In context, for every $4$ additional weeks after peak production, the predicted average daily milk yield per cow decreases by $3$ liters (that's $0.75$ liter per week).

Choice A is incorrect. This treats the coefficient of $x$, $3$, as the slope. The equation isn't in slope-intercept form, so you first have to divide by $4$, the coefficient of $y$. The slope is $-\frac{3}{4}$ liter per week, not $-3$.

Choice B is incorrect. This mixes up the rise and the run. A decrease of $4$ liters every $3$ weeks is a slope of $-\frac{4}{3}$, but the slope is $-\frac{3}{4}$.

Choice C is incorrect. This has the right size but the wrong sign. Moving $3x$ to the other side gives $4y = 156 - 3x$, so $y$ decreases as $x$ increases.

### M-0294 · Two-variable data: models and scatterplots · hard

*Figure: Scatterplot With a Line of Best Fit.* Scatterplot with a line of best fit. The horizontal axis, x, runs from 20 to 60 with grid lines every 2 and labels every 10. The vertical axis, y, runs from 0 to 50 with grid lines every 2 and labels every 10. The vertical axis is drawn at x = 20, so the axes meet at the point (20, 0). The 10 data points are (22, 14), (26, 12), (30, 20), (34, 20), (38, 24), (42, 28), (46, 32), (50, 32), (54, 38), and (58, 40). The line of best fit passes through the grid points (20, 10), (30, 18), (40, 26), (50, 34), and (60, 42).

> The scatterplot shows $10$ data points and a line of best fit for the data. Which of the following is an equation of this line of best fit?

- **A)** $y = 0.8x + 26$
- **B)** $y = 0.8x + 10$
- **C)** $y = 0.8x - 6$
- **D)** $y = 1.25x - 15$

**Answer: C**

Choice C is correct. The line of best fit passes through the grid points $(20, 10)$ and $(60, 42)$. Its slope is $\frac{42 - 10}{60 - 20} = \frac{32}{40} = 0.8$. Substituting $(20, 10)$ into $y = 0.8x + b$ gives $10 = 16 + b$, so $b = -6$, and the equation is $y = 0.8x - 6$. Check with another grid point on the line: $0.8(40) - 6 = 26$, and the line does pass through $(40, 26)$.

Choice A is incorrect. This comes from a sign error when solving for $b$: from $10 = 0.8(20) + b$, you get $b = 10 - 16 = -6$, not $10 + 16 = 26$.

Choice B is incorrect. This uses $10$, the value where the line meets the vertical axis in the figure, as the $y$-intercept. But the horizontal axis starts at $x = 20$, so the vertical axis is drawn at $x = 20$, and $10$ is the value of $y$ when $x = 20$, not when $x = 0$.

Choice D is incorrect. This uses the reciprocal of the slope, $\frac{40}{32} = 1.25$, which is the change in $x$ divided by the change in $y$. This line passes through $(20, 10)$ but rises too steeply: at $x = 60$ it gives $y = 60$, not $42$.

### M-0295 · Two-variable data: models and scatterplots · hard

*Table: Electronic Toll Pass Registrations*

| Years after introduction, t | Vehicles registered, y (thousands) |
|---|---|
| 1 | 12 |
| 3 | 27 |
| 4 | 40.5 |

> The table shows the number of vehicles $y$, in thousands, registered for a toll road's electronic toll pass $t$ years after the pass was introduced. Which of the following equations is consistent with all of the values in the table?

- **A)** $y = 7.5t + 4.5$
- **B)** $y = 13.5t - 13.5$
- **C)** $y = 8(1.5)^{t}$
- **D)** $y = 12(1.5)^{t}$

**Answer: C**

Choice C is correct. Check each row: when $t = 1$, $8(1.5)^{1} = 12$; when $t = 3$, $8(1.5)^{3} = 8(3.375) = 27$; and when $t = 4$, $8(1.5)^{4} = 8(5.0625) = 40.5$. All three values match. You can also build this model from the table: from $t = 3$ to $t = 4$, $y$ is multiplied by $\frac{40.5}{27} = 1.5$, and from $t = 1$ to $t = 3$, it is multiplied by $\frac{27}{12} = 2.25 = 1.5^{2}$, so $y$ is multiplied by $1.5$ each year. Going back one year from $t = 1$ gives the starting value $\frac{12}{1.5} = 8$.

Choice A is incorrect. This line fits the first two rows (a rate of $\frac{27 - 12}{3 - 1} = 7.5$ per year), but at $t = 4$ it gives $7.5(4) + 4.5 = 34.5$, not $40.5$. A linear model needs the same rate between every pair of rows, and the rate from $t = 3$ to $t = 4$ is $13.5$.

Choice B is incorrect. This line fits only the last two rows (a rate of $13.5$ per year), but at $t = 1$ it gives $13.5(1) - 13.5 = 0$, not $12$.

Choice D is incorrect. This uses $12$, the value at $t = 1$, as the starting value. In $y = a(b)^{t}$, $a$ is the value when $t = 0$, so this equation gives $12(1.5) = 18$ at $t = 1$, not $12$.

### M-0296 · Two-variable data: models and scatterplots · hard

> A line of best fit predicts the number of cars in a parking garage on a Saturday from the attendance at a nearby stadium. On two Saturdays with equal attendance, the garage held $412$ cars and $328$ cars. The count of $412$ was above the line's prediction by twice as much as the count of $328$ was below it. How many cars does the line predict for that attendance?

**Answer (grid-in): 356**

The two Saturdays had the same attendance, so the line gives the same predicted number of cars, $p$, for both. The count of $412$ is $412 - p$ above the prediction, and the count of $328$ is $p - 328$ below it. So $412 - p = 2(p - 328)$. Expanding gives $412 - p = 2p - 656$, so $1{,}068 = 3p$ and $p = 356$. Check: $412 - 356 = 56$ and $356 - 328 = 28$, and $56 = 2(28)$. The line predicts $356$ cars.

### M-0297 · Two-variable data: models and scatterplots · hard

*Table: Filament Used During a Print Job*

| Hours since start, x | Filament used, y (grams) |
|---|---|
| 1 | 12 |
| 2 | 24 |
| 4 | 48 |
| 7 | 84 |

> A 3D printer is running a long print job. The table shows the total mass $y$, in grams, of filament the printer had used $x$ hours after the job started, for four values of $x$. Which of the following best describes the relationship between $x$ and $y$?

- **A)** Linear, because $y$ increases by the same amount from each row of the table to the next
- **B)** Linear, because $y$ increases by the same amount for each $1$-hour increase in $x$
- **C)** Exponential, because $y$ doubles from the first row to the second and from the second row to the third
- **D)** Neither linear nor exponential, because neither the differences nor the ratios of consecutive $y$-values are constant

**Answer: B**

Choice B is correct. The times in the table aren't equally spaced, so compare each change in $y$ with the matching change in $x$. From $x = 1$ to $x = 2$: $\frac{24 - 12}{2 - 1} = 12$. From $x = 2$ to $x = 4$: $\frac{48 - 24}{4 - 2} = 12$. From $x = 4$ to $x = 7$: $\frac{84 - 48}{7 - 4} = 12$. The rate of change is always $12$ grams per hour, so the relationship is linear: $y$ increases by $12$ for each $1$-hour increase in $x$. (In fact, $y = 12x$.)

Choice A is incorrect. The conclusion is right, but the reason is false: from row to row, $y$ increases by $12$, $24$ and $36$ grams, which aren't equal. The rows are $1$, $2$ and $3$ hours apart, so the row-to-row changes differ even though the rate per hour doesn't.

Choice C is incorrect. The value of $y$ does double from $12$ to $24$ and from $24$ to $48$, but the first doubling takes $1$ hour and the second takes $2$ hours. Exponential growth multiplies $y$ by the same factor over equal time intervals, and that doesn't happen here.

Choice D is incorrect. It's true that the row-to-row differences ($12$, $24$, $36$) and ratios ($2$, $2$, $1.75$) aren't constant, but that's because the rows aren't equally spaced in $x$. Dividing each change in $y$ by the matching change in $x$ gives a constant rate of $12$ grams per hour, so the relationship is linear.

### M-0298 · Two-variable data: models and scatterplots · hard

> A regional airline uses the model $y = 1.8(x - 300) + 1{,}000$ to estimate the mass of fuel $y$, in kilograms, that one of its turboprop airplanes burns on a flight of $x$ kilometers. Which of the following is the best interpretation of the $y$-intercept of the graph of this model in the $xy$-plane?

- **A)** The model estimates that the airplane burns $460$ kilograms of fuel on a flight of $0$ kilometers.
- **B)** The model estimates that the airplane burns $1{,}000$ kilograms of fuel on a flight of $0$ kilometers.
- **C)** The model estimates that the airplane burns $1{,}540$ kilograms of fuel on a flight of $0$ kilometers.
- **D)** The model estimates that the airplane burns $1{,}000$ kilograms of fuel on a flight of $300$ kilometers.

**Answer: A**

Choice A is correct. The $y$-intercept is the point on the graph where $x = 0$. Substituting $x = 0$ gives $y = 1.8(0 - 300) + 1{,}000 = -540 + 1{,}000 = 460$, so the $y$-intercept is $(0, 460)$. In context, the model estimates $460$ kilograms of fuel for a flight of $0$ kilometers: the part of each estimate that doesn't depend on the distance flown.

Choice B is incorrect. This treats $1{,}000$ as the $y$-intercept. In this form of the equation, $1{,}000$ is the value of $y$ when $x = 300$, not when $x = 0$.

Choice C is incorrect. This comes from a sign error: $1.8(0 - 300) = -540$, so $540$ is subtracted from $1{,}000$, not added to it.

Choice D is incorrect. This statement is true about the model, because $x = 300$ makes $x - 300 = 0$. But it describes the point $(300, 1{,}000)$, not the $y$-intercept, which is the point where $x = 0$.

### M-0299 · Two-variable data: models and scatterplots · hard

> A beekeeping cooperative's line of best fit, $y = kx + 10$, where $k$ is a constant, relates a member's number of hives, $x$, to the member's honey harvest, $y$, in kilograms. A member with $12$ hives harvested $242$ kilograms, which is $16$ kilograms more than the line predicts. What is the predicted harvest, in kilograms, for a member with $20$ hives?

**Answer (grid-in): 370**

The member with $12$ hives harvested $16$ kilograms more than predicted, so the predicted harvest for $12$ hives is $242 - 16 = 226$ kilograms. Substitute into the line: $226 = 12k + 10$, so $12k = 216$ and $k = 18$. The line of best fit is $y = 18x + 10$. For $20$ hives, the predicted harvest is $18(20) + 10 = 370$ kilograms.

### M-0300 · Two-variable data: models and scatterplots · hard

> In a vineyard, the number of vines showing signs of a fungal disease $w$ weeks after it was detected is modeled by $f(w) = a \cdot b^{w}$, where $a$ and $b$ are positive constants. The model gives $f(2) = 40$ and $f(5) = 135$. By what number is the model's estimate multiplied every $2$ weeks?

**Answer (grid-in): 9/4 (or 2.25)**

Divide the two values to eliminate $a$: $\frac{f(5)}{f(2)} = \frac{a \cdot b^{5}}{a \cdot b^{2}} = b^{3}$, so $b^{3} = \frac{135}{40} = \frac{27}{8}$. Since $b$ is positive, $b = \frac{3}{2}$, which means the estimate is multiplied by $\frac{3}{2}$ each week. Over $2$ weeks, it is multiplied by $b^{2} = \left(\frac{3}{2}\right)^{2} = \frac{9}{4}$, or $2.25$.

## Probability and conditional probability (M-0301 to M-0330)

### M-0301 · Probability and conditional probability · easy

> In a school recycling drive, grade 9 students collected $50$ bags of recyclables and grade 10 students collected $30$ bags. Of these, $20$ grade 9 bags and $18$ grade 10 bags contained mostly paper. If one grade 10 bag is selected at random, what is the probability that it contained mostly paper?

- **A)** $\frac{9}{40}$
- **B)** $\frac{2}{5}$
- **C)** $\frac{19}{40}$
- **D)** $\frac{3}{5}$

**Answer: D**

Choice D is correct. Only the grade 10 bags are being chosen from, so there are $30$ possible bags. Of these, $18$ contained mostly paper. The probability is $\frac{18}{30}$, which simplifies to $\frac{3}{5}$.

Choice A is incorrect. This is $\frac{18}{80}$, which divides by all $80$ bags from both grades instead of by the $30$ grade 10 bags.

Choice B is incorrect. This is $\frac{20}{50}$, the probability for a grade 9 bag instead of a grade 10 bag.

Choice C is incorrect. This is $\frac{20 + 18}{80} = \frac{38}{80}$, the probability that a bag selected from both grades contained mostly paper.

### M-0302 · Probability and conditional probability · easy

> Rangers at a wildlife reserve have fitted $120$ animals with tracking collars. If one of the collared animals is selected at random, the probability that it is an elk is $0.35$. How many of the collared animals are elk?

**Answer (grid-in): 42**

The probability of selecting an elk equals the number of collared elk divided by the $120$ collared animals. If $e$ is the number of collared elk, then $\frac{e}{120} = 0.35$. Multiplying both sides by $120$ gives $e = 0.35 \times 120 = 42$. So $42$ of the collared animals are elk.

### M-0303 · Probability and conditional probability · easy

*Table: Coral Colonies by Depth Zone and Bleaching*

| Depth zone | Bleached | Not bleached | Total |
|---|---|---|---|
| Shallow | 24 | 36 | 60 |
| Deep | 8 | 32 | 40 |
| Total | 32 | 68 | 100 |

> The table shows how a team surveying a coral reef classified $100$ coral colonies by depth zone and by whether each colony showed bleaching. If one of the colonies in the shallow zone is selected at random, what is the probability that it showed bleaching?

- **A)** $\frac{1}{5}$
- **B)** $\frac{6}{25}$
- **C)** $\frac{2}{5}$
- **D)** $\frac{3}{4}$

**Answer: C**

Choice C is correct. The question is about colonies in the shallow zone only, so use the Shallow row. There are $60$ shallow colonies, and $24$ of them showed bleaching. The probability is $\frac{24}{60}$, which simplifies to $\frac{2}{5}$.

Choice A is incorrect. This is $\frac{8}{40}$, the probability for a colony in the deep zone instead of the shallow zone.

Choice B is incorrect. This is $\frac{24}{100}$, which divides by all $100$ colonies. That is the probability that a colony from the whole survey is both shallow and bleached, not the probability for a shallow colony.

Choice D is incorrect. This is $\frac{24}{32}$, which divides by the $32$ bleached colonies. That is the probability that a bleached colony is in the shallow zone.

### M-0304 · Probability and conditional probability · easy

*Figure: Favorite Exhibits of Aquarium Visitors.* Bar graph titled Favorite Exhibits of Aquarium Visitors. The horizontal axis, Favorite exhibit, lists five exhibits. The vertical axis, Number of visitors, runs from 0 to 70 with grid lines every 10. Bar values: Penguins 40, Sharks 60, Jellyfish 50, Sea turtles 30, Octopus 20.

> The bar graph shows the results of a survey in which each of $200$ aquarium visitors chose exactly one favorite exhibit. If one of these visitors is selected at random, what is the probability that the visitor's favorite exhibit is the jellyfish or the octopus?

- **A)** $\frac{1}{40}$
- **B)** $\frac{1}{4}$
- **C)** $\frac{7}{20}$
- **D)** $\frac{7}{13}$

**Answer: C**

Choice C is correct. From the bar graph, $50$ visitors chose the jellyfish and $20$ visitors chose the octopus. Each visitor chose only one exhibit, so no visitor is counted twice, and $50 + 20 = 70$ visitors chose the jellyfish or the octopus. The probability is $\frac{70}{200}$, which simplifies to $\frac{7}{20}$.

Choice A is incorrect. This multiplies $\frac{50}{200}$ by $\frac{20}{200}$. Multiplying is for two independent events that both happen. Here each visitor has only one favorite exhibit, so the counts for the two exhibits should be added.

Choice B is incorrect. This is $\frac{50}{200}$, the probability for the jellyfish alone. It leaves out the visitors who chose the octopus.

Choice D is incorrect. This is $\frac{70}{130}$, which divides by the $130$ visitors who chose other exhibits instead of by all $200$ visitors.

### M-0305 · Probability and conditional probability · easy

> At closing time, a neighborhood bakery has $15$ blueberry muffins, $9$ lemon muffins, and $6$ bran muffins left. If one of these muffins is selected at random, what is the probability that it is a lemon muffin?

- **A)** $\frac{1}{5}$
- **B)** $\frac{3}{10}$
- **C)** $\frac{3}{7}$
- **D)** $\frac{1}{2}$

**Answer: B**

Choice B is correct. The bakery has $15 + 9 + 6 = 30$ muffins left, and $9$ of them are lemon muffins. So the probability of selecting a lemon muffin is $\frac{9}{30}$, which simplifies to $\frac{3}{10}$.

Choice A is incorrect. This is $\frac{6}{30}$, the probability of selecting a bran muffin, not a lemon muffin.

Choice C is incorrect. This is $\frac{9}{21}$, which compares the lemon muffins to the $21$ muffins that are not lemon. A probability divides by all $30$ muffins.

Choice D is incorrect. This is $\frac{15}{30}$, the probability of selecting a blueberry muffin, not a lemon muffin.

### M-0306 · Probability and conditional probability · easy

*Table: Preferred Boat Type by Experience Level*

| Experience level | Dinghy | Keelboat |
|---|---|---|
| Beginner | 18 | 12 |
| Advanced | 8 | 22 |

> The table shows the preferred boat type of each of the $60$ members of a sailing club, by experience level. Each member chose exactly one boat type. If one member is selected at random, what is the probability that the member prefers keelboats?

- **A)** $\frac{11}{30}$
- **B)** $\frac{13}{30}$
- **C)** $\frac{1}{2}$
- **D)** $\frac{17}{30}$

**Answer: D**

Choice D is correct. The number of members who prefer keelboats is the sum of the Keelboat column: $12 + 22 = 34$. Since there are $60$ members in all, the probability is $\frac{34}{60}$, which simplifies to $\frac{17}{30}$.

Choice A is incorrect. This is $\frac{22}{60}$, which counts only the advanced members who prefer keelboats and leaves out the $12$ beginners who also prefer keelboats.

Choice B is incorrect. This is $\frac{8 + 18}{60} = \frac{26}{60}$, the probability that a member prefers dinghies, not keelboats.

Choice C is incorrect. This is $\frac{8 + 22}{60} = \frac{30}{60}$, which adds across the Advanced row instead of down the Keelboat column. It is the probability that a member is an advanced sailor.

### M-0307 · Probability and conditional probability · easy

> A hot-air balloon company reports that $85\%$ of its scheduled rides take off as planned. If one of the company's scheduled rides is selected at random, what is the probability that it does not take off as planned?

- **A)** $0.15$
- **B)** $0.85$
- **C)** $1.85$
- **D)** $15$

**Answer: A**

Choice A is correct. Since $85\%$ of the rides take off as planned, the probability that a ride takes off as planned is $0.85$. A ride either takes off as planned or it does not, so the two probabilities add to $1$. The probability that a ride does not take off as planned is $1 - 0.85 = 0.15$.

Choice B is incorrect. This is the probability that a ride does take off as planned, not the probability that it does not.

Choice C is incorrect. This adds $0.85$ to $1$ instead of subtracting it from $1$. A probability can never be greater than $1$.

Choice D is incorrect. This finds $100 - 85 = 15$ but doesn't change the percent $15\%$ to the probability $0.15$. A probability can never be greater than $1$.

### M-0308 · Probability and conditional probability · easy

*Table: Observing Sessions by Telescope*

| Telescope | Completed | Canceled | Total |
|---|---|---|---|
| North | 42 | 18 | 60 |
| South | 30 | 10 | 40 |
| Total | 72 | 28 | 100 |

> The table shows the results of $100$ planned observing sessions with two telescopes. Let $p$ be the probability that a randomly selected north telescope session was canceled, and let $q$ be the probability that a randomly selected south telescope session was canceled. What is the value of $p - q$?

- **A)** $\frac{1}{20}$
- **B)** $\frac{2}{25}$
- **C)** $\frac{2}{7}$
- **D)** $\frac{3}{10}$

**Answer: A**

Choice A is correct. The north telescope had $60$ sessions, and $18$ were canceled, so $p = \frac{18}{60} = \frac{3}{10}$. The south telescope had $40$ sessions, and $10$ were canceled, so $q = \frac{10}{40} = \frac{1}{4}$. Then $p - q = \frac{3}{10} - \frac{1}{4} = \frac{6}{20} - \frac{5}{20} = \frac{1}{20}$.

Choice B is incorrect. This divides both canceled counts by all $100$ sessions: $\frac{18}{100} - \frac{10}{100} = \frac{8}{100} = \frac{2}{25}$. Each probability should use only that telescope's sessions.

Choice C is incorrect. This divides both canceled counts by the $28$ canceled sessions: $\frac{18}{28} - \frac{10}{28} = \frac{8}{28} = \frac{2}{7}$. Each probability should use that telescope's total number of sessions.

Choice D is incorrect. This is the value of $p$ alone. It doesn't subtract $q$.

### M-0309 · Probability and conditional probability · easy

> At a volcano monitoring station, the probability that the instruments record at least one small earthquake on any given day is $0.4$. Based on this probability, what is the expected number of days in a $30$-day period on which the instruments record at least one small earthquake?

**Answer (grid-in): 12**

The expected number of days is the number of days times the probability for each day: $30 \times 0.4 = 12$. So the station can expect to record at least one small earthquake on $12$ of the $30$ days.

### M-0310 · Probability and conditional probability · easy

> A fair coin is flipped and a fair six-sided number cube with faces numbered $1$ through $6$ is rolled. What is the probability that the coin lands heads up and the number cube lands with a number greater than $4$ facing up?

- **A)** $\frac{1}{12}$
- **B)** $\frac{1}{6}$
- **C)** $\frac{1}{3}$
- **D)** $\frac{5}{6}$

**Answer: B**

Choice B is correct. The probability that the coin lands heads up is $\frac{1}{2}$. The numbers greater than $4$ on the cube are $5$ and $6$, so the probability of rolling one of them is $\frac{2}{6} = \frac{1}{3}$. The coin and the cube don't affect each other, so the probability that both happen is the product: $\frac{1}{2} \cdot \frac{1}{3} = \frac{1}{6}$.

Choice A is incorrect. This counts only $6$ as greater than $4$, which gives $\frac{1}{2} \cdot \frac{1}{6} = \frac{1}{12}$. The number $5$ is also greater than $4$.

Choice C is incorrect. This is the probability for the number cube alone. It doesn't include the probability that the coin lands heads up.

Choice D is incorrect. This adds $\frac{1}{2} + \frac{1}{3}$. For two independent events that must both happen, multiply the probabilities instead of adding them.

### M-0311 · Probability and conditional probability · medium

> Last month, a solar company installed rooftop panels on $60$ homes. Of these homes, $21$ got $300$-watt panels, $27$ got $350$-watt panels, and the rest got $400$-watt panels. If one of the homes that did not get $300$-watt panels is selected at random, what is the probability that it got $400$-watt panels?

- **A)** $\frac{4}{13}$
- **B)** $\frac{4}{9}$
- **C)** $\frac{13}{20}$
- **D)** $\frac{9}{13}$

**Answer: A**

Choice A is correct. First find how many homes got $400$-watt panels: $60 - 21 - 27 = 12$. The home is chosen only from the homes that did not get $300$-watt panels, so the total to divide by is $60 - 21 = 39$ homes, not all $60$. Of these $39$ homes, $12$ got $400$-watt panels, so the probability is $\frac{12}{39} = \frac{4}{13}$.

Choice B is incorrect. This is $\frac{12}{27}$, which divides the $400$-watt homes by the $350$-watt homes instead of by all $39$ homes that did not get $300$-watt panels.

Choice C is incorrect. This is $\frac{39}{60}$, the probability that a home did not get $300$-watt panels. It finds the size of the group but never finds the $400$-watt share of it.

Choice D is incorrect. This is $\frac{27}{39}$, the probability that a home that did not get $300$-watt panels got $350$-watt panels, not $400$-watt panels.

### M-0312 · Probability and conditional probability · medium

> In a random sample of $90$ customers on a phone company's basic data plan, $18$ went over their monthly data limit last month. The basic plan has $2{,}400$ customers. Based on the sample, how many of the basic-plan customers would be expected to go over their data limit in a month?

- **A)** $432$
- **B)** $480$
- **C)** $600$
- **D)** $1{,}920$

**Answer: B**

Choice B is correct. In the sample, $\frac{18}{90} = \frac{1}{5}$ of the customers went over their data limit. Applying this proportion to all $2{,}400$ customers gives $\frac{1}{5} \cdot 2{,}400 = 480$ customers expected to go over the limit in a month.

Choice A is incorrect. This is $18\%$ of $2{,}400$. The $18$ is a number of customers out of $90$, not a percent.

Choice C is incorrect. This uses $\frac{18}{72} = \frac{1}{4}$, the ratio of customers who went over the limit to customers who did not, instead of the fraction of all $90$ sampled customers who went over.

Choice D is incorrect. This is $\frac{4}{5} \cdot 2{,}400$, the expected number of customers who stay within their data limit.

### M-0313 · Probability and conditional probability · medium

*Table: Farmers Market Vendors*

| Product | Cash only | Accepts cards |
|---|---|---|
| Produce | 14 | 22 |
| Baked goods | 6 | 18 |

> The table shows the vendors at a farmers market, classified by what they sell and how they accept payment. A vendor is selected at random. Given that the vendor accepts cards, what is the probability that the vendor sells baked goods?

- **A)** $\frac{3}{10}$
- **B)** $\frac{2}{5}$
- **C)** $\frac{9}{20}$
- **D)** $\frac{3}{4}$

**Answer: C**

Choice C is correct. Because the vendor is known to accept cards, only the vendors who accept cards matter. There are $22 + 18 = 40$ such vendors, and $18$ of them sell baked goods. So the probability is $\frac{18}{40} = \frac{9}{20}$.

Choice A is incorrect. This is $\frac{18}{60}$, which divides by all $60$ vendors instead of only the $40$ vendors who accept cards.

Choice B is incorrect. This is $\frac{24}{60}$, the probability that any vendor sells baked goods. It ignores the condition that the vendor accepts cards.

Choice D is incorrect. This is $\frac{18}{24}$, the probability that a vendor accepts cards given that the vendor sells baked goods. The condition is reversed.

### M-0314 · Probability and conditional probability · medium

*Table: Hikers on Two Trails*

| Trail | Reached the summit | Turned back |
|---|---|---|
| Creek Trail | 54 | 18 |
| Ridge Trail | 48 | 72 |

> The table shows the hikers counted on two trails to the same summit on one Saturday. For a hiker selected at random, the probability of reaching the summit given that the hiker took Creek Trail is how many times the probability of reaching the summit given that the hiker took Ridge Trail?

- **A)** $\frac{7}{20}$
- **B)** $\frac{8}{15}$
- **C)** $\frac{9}{8}$
- **D)** $\frac{15}{8}$

**Answer: D**

Choice D is correct. On Creek Trail, $54 + 18 = 72$ hikers were counted and $54$ reached the summit, so the probability given Creek Trail is $\frac{54}{72} = \frac{3}{4}$. On Ridge Trail, $48 + 72 = 120$ hikers were counted and $48$ reached the summit, so the probability given Ridge Trail is $\frac{48}{120} = \frac{2}{5}$. Dividing gives $\frac{3}{4} \div \frac{2}{5} = \frac{3}{4} \cdot \frac{5}{2} = \frac{15}{8}$.

Choice A is incorrect. This is $\frac{3}{4} - \frac{2}{5}$, the difference between the two probabilities. Asking how many times one value is another calls for division, not subtraction.

Choice B is incorrect. This is $\frac{2}{5} \div \frac{3}{4}$, which compares the two probabilities in the wrong order.

Choice C is incorrect. This is $\frac{54}{48}$, which compares the numbers of hikers who reached the summit without accounting for the different numbers of hikers on the two trails.

### M-0315 · Probability and conditional probability · medium

*Figure: Train Arrivals by Minutes Late.* Bar graph. The horizontal axis, titled Minutes late, has four bars labeled 0 (on time), 1 to 5, 6 to 10, and 11 or more. The vertical axis, titled Number of trains, runs from 0 to 140 with labeled ticks every 20 and grid lines every 10. Bar heights: 0 (on time), 130 trains; 1 to 5 minutes late, 40 trains; 6 to 10 minutes late, 20 trains; 11 or more minutes late, 10 trains.

> The bar graph shows how many minutes late each train on a commuter line arrived at the downtown station during one week. If one of these trains is selected at random, what is the probability that it did not arrive on time?

**Answer (grid-in): 7/20 (or .35, 0.35)**

Reading the bar graph, $130$ trains were $0$ minutes late (on time), $40$ were $1$ to $5$ minutes late, $20$ were $6$ to $10$ minutes late, and $10$ were $11$ or more minutes late. The total number of trains is $130 + 40 + 20 + 10 = 200$. The probability that a randomly selected train arrived on time is $\frac{130}{200} = \frac{13}{20}$. Not arriving on time is the complement of arriving on time, so its probability is $1 - \frac{13}{20} = \frac{7}{20}$, or $0.35$. Adding the late trains directly gives the same result: $\frac{40 + 20 + 10}{200} = \frac{70}{200} = \frac{7}{20}$.

### M-0316 · Probability and conditional probability · medium

*Table: Preferred Book Format by Age Group*

| Age group | Print | E-book |
|---|---|---|
| Teen | 34 | 46 |
| Adult | 72 | 48 |

> The table shows the results of a survey of library patrons about the format they prefer for borrowed books. If one of the patrons surveyed is selected at random, what is the probability that the patron is an adult who prefers e-books?

- **A)** $\frac{23}{100}$
- **B)** $\frac{6}{25}$
- **C)** $\frac{2}{5}$
- **D)** $\frac{24}{47}$

**Answer: B**

Choice B is correct. Add all four counts to find the number of patrons surveyed: $34 + 46 + 72 + 48 = 200$. Of these patrons, $48$ are adults who prefer e-books. So the probability is $\frac{48}{200} = \frac{6}{25}$.

Choice A is incorrect. This is $\frac{46}{200}$, the probability that the patron is a teen who prefers e-books.

Choice C is incorrect. This is $\frac{48}{120}$, the probability that the patron prefers e-books given that the patron is an adult. The patron is selected from everyone surveyed, not only from the adults.

Choice D is incorrect. This is $\frac{48}{94}$, the probability that the patron is an adult given that the patron prefers e-books.

### M-0317 · Probability and conditional probability · medium

*Table: Bacterial Colonies by Shape*

| Colony shape | Number of colonies |
|---|---|
| Circular | 88 |
| Irregular | 52 |
| Filamentous | 36 |
| Rhizoid | 24 |

> A lab technician grew bacteria from a soil sample on agar plates and classified each bacterial colony by its shape, as shown in the table. If one of these colonies is selected at random, what is the probability that its shape is irregular or rhizoid?

**Answer (grid-in): 19/50 (or .38, 0.38)**

The total number of colonies is $88 + 52 + 36 + 24 = 200$. Each colony has only one shape, so no colony is both irregular and rhizoid, and the two counts can be added: $52 + 24 = 76$ colonies are irregular or rhizoid. The probability is $\frac{76}{200} = \frac{19}{50}$, or $0.38$.

### M-0318 · Probability and conditional probability · medium

> A bag contains only red, blue, and green tiles. There are $12$ red tiles. If one tile is selected at random from the bag, the probability that it is blue is $\frac{1}{3}$ and the probability that it is green is $\frac{2}{5}$. How many tiles are in the bag?

- **A)** $18$
- **B)** $30$
- **C)** $36$
- **D)** $45$

**Answer: D**

Choice D is correct. The three probabilities add to $1$, so the probability of selecting a red tile is $1 - \frac{1}{3} - \frac{2}{5} = \frac{15}{15} - \frac{5}{15} - \frac{6}{15} = \frac{4}{15}$. If $n$ is the number of tiles in the bag, then $\frac{12}{n} = \frac{4}{15}$, so $4n = 180$ and $n = 45$.

Choice A is incorrect. This is the number of green tiles, $\frac{2}{5} \cdot 45 = 18$, not the total number of tiles.

Choice B is incorrect. This is $12 \div \frac{2}{5}$, which treats $\frac{2}{5}$ as the probability of selecting a red tile.

Choice C is incorrect. This is $12 \div \frac{1}{3}$, which treats $\frac{1}{3}$ as the probability of selecting a red tile.

### M-0319 · Probability and conditional probability · medium

> At a coffee roaster, a batch from Machine P passes a quality check with probability $0.9$, and a batch from Machine Q passes with probability $0.8$. The results for the two machines are independent. If one batch from each machine is checked, what is the probability that exactly one batch passes?

- **A)** $0.08$
- **B)** $0.18$
- **C)** $0.26$
- **D)** $0.72$

**Answer: C**

Choice C is correct. Exactly one batch can pass in two ways, and they can't both happen. Machine P's batch passes and Machine Q's fails with probability $0.9 \cdot (1 - 0.8) = 0.9 \cdot 0.2 = 0.18$. Machine P's batch fails and Machine Q's passes with probability $(1 - 0.9) \cdot 0.8 = 0.1 \cdot 0.8 = 0.08$. Each probability is a product because the results for the two machines are independent. Adding the two cases gives $0.18 + 0.08 = 0.26$.

Choice A is incorrect. This is $0.1 \cdot 0.8$, which counts only the case where Machine P's batch fails and Machine Q's passes.

Choice B is incorrect. This is $0.9 \cdot 0.2$, which counts only the case where Machine P's batch passes and Machine Q's fails.

Choice D is incorrect. This is $0.9 \cdot 0.8$, the probability that both batches pass.

### M-0320 · Probability and conditional probability · medium

> In a plant growth experiment, $48$ seedlings were grown under three kinds of light: $\frac{1}{4}$ of them under red light, $\frac{1}{3}$ under blue light, and the rest under white light. After $5$ weeks, $\frac{3}{4}$ of the white-light seedlings were taller than $20$ centimeters. If one of the $48$ seedlings is selected at random, what is the probability that it grew under white light and was not taller than $20$ centimeters?

- **A)** $\frac{5}{48}$
- **B)** $\frac{1}{4}$
- **C)** $\frac{5}{16}$
- **D)** $\frac{5}{12}$

**Answer: A**

Choice A is correct. There were $\frac{1}{4} \cdot 48 = 12$ seedlings under red light and $\frac{1}{3} \cdot 48 = 16$ under blue light, so $48 - 12 - 16 = 20$ seedlings grew under white light. Of these, $\frac{3}{4} \cdot 20 = 15$ were taller than $20$ centimeters, so $20 - 15 = 5$ were not. The probability is $\frac{5}{48}$.

Choice B is incorrect. This is $\frac{5}{20}$, the probability that a white-light seedling was not taller than $20$ centimeters. The seedling is selected from all $48$ seedlings, not only from the white-light seedlings.

Choice C is incorrect. This is $\frac{15}{48}$, the probability that a seedling grew under white light and was taller than $20$ centimeters.

Choice D is incorrect. This is $\frac{20}{48}$, the probability that a seedling grew under white light. It leaves out the height condition.

### M-0321 · Probability and conditional probability · hard

*Table: Community Garden Plots*

| Crop | Raised bed | In-ground | Total |
|---|---|---|---|
| Vegetable | 18 |  | 32 |
| Flower |  |  |  |
| Total |  |  | 60 |

> The table shows the $60$ plots in a community garden by crop and bed type, with some values missing. A plot chosen at random from all $60$ plots has a $\frac{2}{5}$ probability of being a raised bed. If an in-ground plot is chosen at random, what is the probability that it is a vegetable plot?

- **A)** $\frac{7}{18}$
- **B)** $\frac{7}{16}$
- **C)** $\frac{11}{18}$
- **D)** $\frac{7}{11}$

**Answer: A**

Choice A is correct. Since the probability that a plot is a raised bed is $\frac{2}{5}$, there are $\frac{2}{5}(60) = 24$ raised-bed plots, so there are $60 - 24 = 36$ in-ground plots. There are $32$ vegetable plots, and $18$ of them are raised beds, so $32 - 18 = 14$ vegetable plots are in-ground. Choosing only from the $36$ in-ground plots, the probability of a vegetable plot is $\frac{14}{36} = \frac{7}{18}$.

Choice B is incorrect. This is $\frac{14}{32}$, the probability that a vegetable plot is in-ground. The condition is reversed: the plot is chosen from the in-ground plots, not from the vegetable plots.

Choice C is incorrect. This is $\frac{22}{36}$, the probability that an in-ground plot is a flower plot, not a vegetable plot.

Choice D is incorrect. This is $\frac{14}{22}$, which compares the in-ground vegetable plots with the in-ground flower plots. A probability divides by all $36$ in-ground plots.

### M-0322 · Probability and conditional probability · hard

> A print shop runs a job on two presses at the same time. Press B is twice as likely as press A to jam during the job, and the presses jam independently of each other. The probability that neither press jams is $0.72$. What is the probability that exactly one of the presses jams during the job?

- **A)** $0.02$
- **B)** $0.26$
- **C)** $0.28$
- **D)** $0.30$

**Answer: B**

Choice B is correct. Let $p$ be the probability that press A jams, so press B jams with probability $2p$. Because the presses jam independently, the probability that neither jams is $(1 - p)(1 - 2p) = 0.72$. Expanding gives $1 - 3p + 2p^2 = 0.72$, or $2p^2 - 3p + 0.28 = 0$. Multiplying by $50$ gives $100p^2 - 150p + 14 = 0$, which factors as $(10p - 1)(10p - 14) = 0$. So $p = 0.1$ or $p = 1.4$, and since a probability can't be greater than $1$, $p = 0.1$. Press A jams with probability $0.1$ and press B with probability $0.2$. Exactly one press jams when A jams and B doesn't, with probability $0.1(0.8) = 0.08$, or when B jams and A doesn't, with probability $0.2(0.9) = 0.18$. So the probability is $0.08 + 0.18 = 0.26$.

Choice A is incorrect. This is $0.1(0.2) = 0.02$, the probability that both presses jam.

Choice C is incorrect. This is $1 - 0.72 = 0.28$, the probability that at least one press jams. That includes the $0.02$ probability that both presses jam.

Choice D is incorrect. This is $0.1 + 0.2 = 0.30$, the sum of the two jam probabilities. Adding them counts the case where both presses jam twice.

### M-0323 · Probability and conditional probability · hard

> At an independent bookstore, a book chosen at random from a display table has a $\frac{1}{4}$ probability of being a mystery. After the owner adds $15$ mysteries to the table and nothing else, that probability is $\frac{2}{5}$. How many books were on the table before the mysteries were added?

**Answer (grid-in): 60**

Let $n$ be the number of books on the table at first, so $\frac{1}{4}n$ of them are mysteries. After $15$ mysteries are added, there are $\frac{1}{4}n + 15$ mysteries out of $n + 15$ books, so $\frac{\frac{1}{4}n + 15}{n + 15} = \frac{2}{5}$. Cross-multiplying gives $5\left(\frac{1}{4}n + 15\right) = 2(n + 15)$, or $\frac{5}{4}n + 75 = 2n + 30$. Subtracting gives $45 = \frac{3}{4}n$, so $n = 60$. Check: $15$ of the $60$ books are mysteries at first, and after $15$ are added there are $30$ mysteries out of $75$ books, and $\frac{30}{75} = \frac{2}{5}$.

### M-0324 · Probability and conditional probability · hard

> An integer is selected at random from the integers $1$ through $90$, inclusive. What is the probability that the integer is a multiple of $4$ or a multiple of $6$?

**Answer (grid-in): 1/3 (or .3333, 0.333)**

The multiples of $4$ from $1$ through $90$ are $4, 8, \ldots, 88$, which is $22$ integers, since $88 = 4 \cdot 22$. The multiples of $6$ are $6, 12, \ldots, 90$, which is $15$ integers, since $90 = 6 \cdot 15$. Adding $22 + 15$ counts some integers twice: the multiples of both $4$ and $6$, which are the multiples of $12$. Those are $12, 24, \ldots, 84$, which is $7$ integers. So $22 + 15 - 7 = 30$ integers are multiples of $4$ or $6$, and the probability is $\frac{30}{90} = \frac{1}{3}$.

### M-0325 · Probability and conditional probability · hard

> In a bird migration study, $70\%$ of the hawks passing a ridge are adults and the rest are juveniles. Leg bands are worn by $30\%$ of the adults and $50\%$ of the juveniles. Based on these data, of the next $360$ hawks wearing leg bands that pass the ridge, how many would be expected to be juveniles?

**Answer (grid-in): 150**

Picture a group of $100$ hawks passing the ridge: $70$ adults and $30$ juveniles. The banded adults number $0.30(70) = 21$, and the banded juveniles number $0.50(30) = 15$. So $21 + 15 = 36$ of the $100$ hawks are banded, and $15$ of those $36$ are juveniles. The probability that a banded hawk is a juvenile is $\frac{15}{36} = \frac{5}{12}$. Of the next $360$ hawks wearing leg bands, the expected number of juveniles is $360 \cdot \frac{5}{12} = 150$.

### M-0326 · Probability and conditional probability · hard

*Table: Gym Members*

| Membership | Takes group classes | Does not take group classes |
|---|---|---|
| Annual | 90 | 50 |
| Monthly | 60 | 200 |

> The table shows the $400$ members of a gym by membership type and whether they take group classes. The probability that a member who takes group classes has an annual membership is how many times the probability that a member who does not take group classes has an annual membership?

- **A)** $\frac{2}{5}$
- **B)** $\frac{3}{5}$
- **C)** $\frac{9}{5}$
- **D)** $3$

**Answer: D**

Choice D is correct. Adding down each column, $90 + 60 = 150$ members take group classes and $50 + 200 = 250$ members do not. Of the $150$ members who take group classes, $90$ have an annual membership, so that probability is $\frac{90}{150} = \frac{3}{5}$. Of the $250$ members who do not take group classes, $50$ have an annual membership, so that probability is $\frac{50}{250} = \frac{1}{5}$. Since $\frac{3}{5} \div \frac{1}{5} = 3$, the first probability is $3$ times the second.

Choice A is incorrect. This is $\frac{3}{5} - \frac{1}{5}$, the difference between the two probabilities. Asking how many times as large one value is than another calls for division, not subtraction.

Choice B is incorrect. This is $\frac{3}{5}$, the first probability by itself. It still has to be compared with the second probability.

Choice C is incorrect. This is $\frac{90}{50}$, which compares the numbers of annual members in the two columns without dividing each by its column total. The two groups are different sizes, so comparing the counts doesn't compare the probabilities.

### M-0327 · Probability and conditional probability · hard

*Table: Swimming Pool Reservations*

| Reservation type | Morning | Evening |
|---|---|---|
| Lap swim | 2x | x + 40 |
| Swim lesson | x | 3x - 10 |

> The table shows the reservations at a public swimming pool last week, where $x$ is a constant. A swim lesson reservation chosen at random has an $\frac{8}{11}$ probability of being in the evening. What is the probability that a reservation chosen at random from all the reservations is for an evening swim lesson?

- **A)** $\frac{1}{8}$
- **B)** $\frac{55}{192}$
- **C)** $\frac{1}{3}$
- **D)** $\frac{8}{15}$

**Answer: C**

Choice C is correct. There are $x + (3x - 10) = 4x - 10$ swim lesson reservations, and $3x - 10$ of them are in the evening, so $\frac{3x - 10}{4x - 10} = \frac{8}{11}$. Cross-multiplying gives $11(3x - 10) = 8(4x - 10)$, or $33x - 110 = 32x - 80$, so $x = 30$. The table then shows $60$ morning and $70$ evening lap swim reservations and $30$ morning and $80$ evening swim lesson reservations, for a total of $60 + 70 + 30 + 80 = 240$. Since $80$ of the $240$ reservations are evening swim lessons, the probability is $\frac{80}{240} = \frac{1}{3}$.

Choice A is incorrect. This is $\frac{30}{240} = \frac{1}{8}$, which uses the value of $x$ as the number of evening swim lessons. The number of evening swim lessons is $3x - 10 = 80$.

Choice B is incorrect. This is $\frac{110}{240} \cdot \frac{150}{240} = \frac{55}{192}$, the probability of a swim lesson times the probability of an evening reservation. Multiplying works only for independent events; here the table gives the number of evening swim lessons directly.

Choice D is incorrect. This is $\frac{80}{150} = \frac{8}{15}$, the probability that an evening reservation is a swim lesson. The reservation is chosen from all $240$ reservations, not just the $150$ evening ones.

### M-0328 · Probability and conditional probability · hard

> In a town, there are twice as many residents ages $18$ to $64$ as residents under $18$, and the number of residents $65$ or older is $\frac{3}{4}$ the number of residents under $18$. If a resident who is at least $18$ years old is selected at random, what is the probability that the resident is $65$ or older?

- **A)** $\frac{1}{5}$
- **B)** $\frac{3}{11}$
- **C)** $\frac{3}{8}$
- **D)** $\frac{8}{11}$

**Answer: B**

Choice B is correct. Let $u$ be the number of residents under $18$. Then $2u$ residents are ages $18$ to $64$, and $\frac{3}{4}u$ residents are $65$ or older. The residents who are at least $18$ years old are in those last two groups, so there are $2u + \frac{3}{4}u = \frac{11}{4}u$ of them. The probability that one of them is $65$ or older is $\frac{\frac{3}{4}u}{\frac{11}{4}u} = \frac{3}{11}$. The value of $u$ doesn't matter, because it cancels.

Choice A is incorrect. This is $\frac{\frac{3}{4}u}{\frac{15}{4}u} = \frac{1}{5}$, the probability for a resident selected from the whole town. The residents under $18$ don't belong in the denominator.

Choice C is incorrect. This is $\frac{\frac{3}{4}u}{2u} = \frac{3}{8}$, which compares the residents $65$ or older with only the residents ages $18$ to $64$. The residents $65$ or older belong in the denominator too.

Choice D is incorrect. This is $\frac{2u}{\frac{11}{4}u} = \frac{8}{11}$, the probability that the resident is ages $18$ to $64$, not $65$ or older.

### M-0329 · Probability and conditional probability · hard

> Every ticket sold for a concert was for one of three sections: floor, lower bowl or balcony. Of the tickets sold, $15\%$ were floor tickets, and twice as many balcony tickets as lower bowl tickets were sold. If a ticket sold is selected at random, what is the probability that it is not a balcony ticket?

- **A)** $\frac{17}{60}$
- **B)** $\frac{1}{3}$
- **C)** $\frac{13}{30}$
- **D)** $\frac{17}{30}$

**Answer: C**

Choice C is correct. Since $15\%$ of the tickets were floor tickets, the other $85\%$, or $\frac{17}{20}$ of the tickets, were lower bowl or balcony tickets. There were twice as many balcony tickets as lower bowl tickets, so balcony tickets are $\frac{2}{3}$ of that $\frac{17}{20}$, which is $\frac{2}{3} \cdot \frac{17}{20} = \frac{17}{30}$ of all tickets. The probability that a ticket is not a balcony ticket is the complement, $1 - \frac{17}{30} = \frac{13}{30}$.

Choice A is incorrect. This is $\frac{1}{3} \cdot \frac{17}{20} = \frac{17}{60}$, the probability of a lower bowl ticket. Floor tickets are also not balcony tickets, so they must be included.

Choice B is incorrect. This comes from ignoring the floor tickets and treating balcony tickets as $\frac{2}{3}$ of all tickets, so that $1 - \frac{2}{3} = \frac{1}{3}$. Balcony tickets are $\frac{2}{3}$ of only the $85\%$ of tickets that are not floor tickets.

Choice D is incorrect. This is $\frac{17}{30}$, the probability that the ticket is a balcony ticket. The question asks for the complement.

### M-0330 · Probability and conditional probability · hard

*Table: Weld Inspection Grades*

| Grade | Number of welds |
|---|---|
| Excellent | 3k |
| Good | 2k |
| Fair | 60 |
| Poor | 20 |

> The table shows the grades of the welds inspected on a bridge construction project, where $k$ is a constant. A weld chosen at random has a $\frac{1}{6}$ probability of being graded fair or poor. What is the probability that a weld chosen at random is graded excellent or fair?

- **A)** $\frac{1}{16}$
- **B)** $\frac{7}{24}$
- **C)** $\frac{1}{2}$
- **D)** $\frac{5}{8}$

**Answer: D**

Choice D is correct. The total number of welds is $3k + 2k + 60 + 20 = 5k + 80$. Each weld gets only one grade, so $60 + 20 = 80$ welds are graded fair or poor, and $\frac{80}{5k + 80} = \frac{1}{6}$. Then $5k + 80 = 480$, so $k = 80$ and there are $480$ welds. There are $3(80) = 240$ excellent welds and $60$ fair welds, so $240 + 60 = 300$ welds are graded excellent or fair. The probability is $\frac{300}{480} = \frac{5}{8}$.

Choice A is incorrect. This is $\frac{1}{2} \cdot \frac{1}{8} = \frac{1}{16}$, the product of the probability of an excellent weld and the probability of a fair weld. For grades that can't happen together, the probability of one or the other is the sum, not the product.

Choice B is incorrect. This is $\frac{80 + 60}{480} = \frac{7}{24}$, which uses $k = 80$ as the number of excellent welds. The table shows $3k = 240$ excellent welds.

Choice C is incorrect. This is $\frac{240}{480} = \frac{1}{2}$, the probability that the weld is graded excellent. The $60$ fair welds also have to be counted.

## Inference from sample statistics and margin of error (M-0331 to M-0360)

### M-0331 · Inference from sample statistics and margin of error · easy

> A ranger timed a random sample of hikers who completed the Ridge Loop, a trail on the park's hiking map. The mean time for all hikers to complete the trail is estimated to be $2.5$ hours, with a margin of error of $0.3$ hour. What is the greatest plausible value, in hours, for this mean?

- **A)** $2.2$
- **B)** $2.5$
- **C)** $2.65$
- **D)** $2.8$

**Answer: D**

Choice D is correct. The plausible values for the mean time go from $2.5 - 0.3 = 2.2$ hours to $2.5 + 0.3 = 2.8$ hours. So the greatest plausible value is $2.8$ hours.

Choice A is incorrect. This is $2.5 - 0.3 = 2.2$, the smallest plausible value, not the greatest.

Choice B is incorrect. This is the estimate from the sample. Because of the margin of error, values up to $0.3$ hour greater than the estimate are also plausible.

Choice C is incorrect. This is $2.5 + 0.15$, which treats $0.3$ as the total width of the range. The margin of error is the distance from the estimate to each end of the range.

### M-0332 · Inference from sample statistics and margin of error · easy

> A cook made a large batch of soup from a new recipe. She measured the sodium in a random sample of $5$ bowls from the batch: $620$, $580$, $650$, $610$ and $590$ milligrams. Based on this sample, what is the best estimate of the mean amount of sodium, in milligrams, per bowl for the whole batch?

**Answer (grid-in): 610**

Because the bowls were chosen at random, the sample mean is the best estimate of the mean for the whole batch. The sum of the measurements is $620 + 580 + 650 + 610 + 590 = 3{,}050$ milligrams, so the sample mean is $\frac{3{,}050}{5} = 610$ milligrams. The best estimate of the mean amount of sodium per bowl for the whole batch is $610$ milligrams.

### M-0333 · Inference from sample statistics and margin of error · easy

> An apple orchard has $1{,}200$ trees. A worker checked a random sample of $60$ of the trees and found that $9$ of them had a leaf disease. Based on this sample, what is the best estimate of the number of trees in the orchard that have the leaf disease?

**Answer (grid-in): 180**

In the sample, $\frac{9}{60} = 0.15$, or $15\%$, of the trees had the leaf disease. Because the trees were chosen at random, the same proportion is a good estimate for the whole orchard. So the best estimate is $0.15 \cdot 1{,}200 = 180$ trees.

### M-0334 · Inference from sample statistics and margin of error · easy

> A ferry company chose $200$ passengers at random from all passengers who rode its morning ferries on weekdays in June. Of the passengers surveyed, $72\%$ said they ride the ferry to get to work. Which of the following is the largest group to which this result can be generalized?

- **A)** All passengers who rode the company's morning ferries on weekdays in June
- **B)** All passengers who rode the company's ferries at any time in June
- **C)** All people who live in the towns the ferry serves
- **D)** Only the $200$ passengers who were surveyed

**Answer: A**

Choice A is correct. The $200$ passengers were chosen at random from all passengers who rode the company's morning ferries on weekdays in June. A random sample represents the group it was chosen from, so the result can be generalized to that group, but not to people outside it.

Choice B is incorrect. This group includes passengers who rode in the afternoon, in the evening or on weekends. None of them could have been chosen for the sample, and their reasons for riding may be different.

Choice C is incorrect. This group includes people who never ride the ferry, and none of them could have been chosen for the sample.

Choice D is incorrect. Because the passengers were chosen at random, the result can be generalized beyond the $200$ passengers surveyed, to all passengers who rode the morning ferries on weekdays in June.

### M-0335 · Inference from sample statistics and margin of error · easy

> A museum asked a random sample of $400$ of last month's visitors whether it was their first visit, and $38\%$ said yes. This result has a margin of error of $5\%$. Which of the following conclusions is best supported by these results?

- **A)** It is plausible that between $33\%$ and $43\%$ of all of last month's visitors were on their first visit.
- **B)** Exactly $38\%$ of all of last month's visitors were on their first visit.
- **C)** Between $33\%$ and $43\%$ of the $400$ visitors in the sample said it was their first visit.
- **D)** It is plausible that between $33\%$ and $43\%$ of next year's visitors will be on their first visit.

**Answer: A**

Choice A is correct. The sample was chosen at random from last month's visitors, so its result can be used to estimate the percent for all of last month's visitors. With a margin of error of $5\%$, the plausible values for that percent go from $38\% - 5\% = 33\%$ to $38\% + 5\% = 43\%$.

Choice B is incorrect. The value $38\%$ is an estimate from a sample, not an exact value for all of last month's visitors. The margin of error shows that the true percent could plausibly be a little higher or lower.

Choice C is incorrect. The percent for the sample is known exactly: $38\%$ of the $400$ visitors said yes. The margin of error describes the uncertainty about all of last month's visitors, not about the sample.

Choice D is incorrect. The sample came only from last month's visitors, so the results can't be applied to visitors in a different time period, such as next year.

### M-0336 · Inference from sample statistics and margin of error · easy

> The organizers of a school science fair want to estimate the percent of the school's $600$ students who plan to enter the fair next year. Which of the following sampling methods is most likely to give an unbiased estimate?

- **A)** Surveying $50$ students who entered this year's science fair
- **B)** Surveying $50$ members of the school's science club
- **C)** Surveying the first $50$ students who answer a survey posted on the science fair's website
- **D)** Surveying $50$ students chosen at random from a list of all $600$ students

**Answer: D**

Choice D is correct. Choosing students at random from a list of all $600$ students gives every student the same chance of being picked. A random sample like this is likely to represent the whole school, so it is most likely to give an unbiased estimate.

Choice A is incorrect. Students who entered this year's fair are more likely than other students to plan to enter again, so this sample would likely overestimate the percent for the whole school.

Choice B is incorrect. Members of the science club are likely more interested in science than students in general, so this sample doesn't represent all $600$ students.

Choice C is incorrect. Students who visit the fair's website and choose to answer are likely more interested in the fair than other students. A sample of volunteers like this doesn't represent the whole school.

### M-0337 · Inference from sample statistics and margin of error · easy

*Table: Estimated Mean Fuel Efficiency by Van Model*

| Van model | Estimated mean (miles per gallon) | Margin of error (miles per gallon) |
|---|---|---|
| X | 17.8 | 1.1 |
| Y | 18.6 | 1.3 |

> A delivery company measured the fuel efficiency of a random sample of its vans of each of two models, X and Y. The table shows each model's estimated mean fuel efficiency for all of the company's vans of that model, with its margin of error. Which statement is best supported by the data?

- **A)** Every model Y van gets more miles per gallon than every model X van.
- **B)** The mean fuel efficiency of all the company's model Y vans is exactly $0.8$ mile per gallon greater than that of its model X vans.
- **C)** Because the plausible ranges overlap, the data do not show which model has the greater mean fuel efficiency for all of the company's vans.
- **D)** The mean fuel efficiency of all the company's model Y vans is greater than that of its model X vans.

**Answer: C**

Choice C is correct. For model X, the plausible values for the mean go from $17.8 - 1.1 = 16.7$ to $17.8 + 1.1 = 18.9$ miles per gallon. For model Y, they go from $18.6 - 1.3 = 17.3$ to $18.6 + 1.3 = 19.9$ miles per gallon. These ranges overlap from $17.3$ to $18.9$. For example, model X's true mean could be $18.5$ while model Y's is $17.5$. So the data do not show which model has the greater mean fuel efficiency.

Choice A is incorrect. The estimates are about the mean fuel efficiency of each model, not about individual vans. Even if model Y's mean were greater, some model X vans could still get more miles per gallon than some model Y vans.

Choice B is incorrect. The value $18.6 - 17.8 = 0.8$ is the difference between the two sample estimates. The true means for all the vans aren't known exactly, so the true difference could be different from $0.8$.

Choice D is incorrect. Model Y's estimate is greater, but the plausible ranges overlap, so it is also plausible that model X's true mean is greater. The margins of error must be considered, not just the estimates.

### M-0338 · Inference from sample statistics and margin of error · easy

> A robotics club tested a random sample of $50$ batteries from a large shipment to estimate the mean run time of all batteries in the shipment, with a margin of error of $4$ minutes. If the club used the same method with a random sample of $200$ batteries, which is most likely true about the new margin of error?

- **A)** It would be $0$ minutes.
- **B)** It would be less than $4$ minutes.
- **C)** It would be $4$ minutes.
- **D)** It would be greater than $4$ minutes.

**Answer: B**

Choice B is correct. A larger random sample gives more information about the shipment, so its mean tends to be closer to the true mean of all the batteries. When the same method is used, increasing the sample size from $50$ to $200$ makes the margin of error smaller, so it would most likely be less than $4$ minutes.

Choice A is incorrect. A margin of error of $0$ would mean the club knew the exact mean of the whole shipment. That would require testing every battery, and $200$ batteries is still only part of a large shipment.

Choice C is incorrect. The margin of error depends on the sample size. A larger sample makes the margin of error smaller, not the same.

Choice D is incorrect. This reverses the relationship. A larger sample makes the margin of error smaller, not greater.

### M-0339 · Inference from sample statistics and margin of error · easy

> A paint company mixed $2{,}000$ cans of a new color. An inspector chose $50$ of the cans at random and found that $3$ of them did not match the official color card. Based on this, what is the best estimate of the number of the $2{,}000$ cans that do not match the color card?

- **A)** $6$
- **B)** $40$
- **C)** $120$
- **D)** $1{,}880$

**Answer: C**

Choice C is correct. In the random sample, $\frac{3}{50} = 0.06$, or $6\%$, of the cans did not match the color card. Applying this proportion to all the cans gives $0.06 \cdot 2{,}000 = 120$ cans.

Choice A is incorrect. This is the percent of cans in the sample that did not match, $6\%$, not the estimated number of cans.

Choice B is incorrect. This is $\frac{2{,}000}{50} = 40$, the number of groups of $50$ cans in the batch. Each group of $50$ is expected to have $3$ cans that don't match, so this value still needs to be multiplied by $3$.

Choice D is incorrect. This is $2{,}000 - 120 = 1{,}880$, the estimated number of cans that do match the color card, not the number that don't.

### M-0340 · Inference from sample statistics and margin of error · easy

> Using a random sample of turbines at a wind farm, an engineer estimated that the mean daily energy output of all the farm's turbines is $21$ megawatt-hours, with a margin of error of $2$ megawatt-hours. Which of the following gives the range of plausible values for this mean, in megawatt-hours?

- **A)** From $19$ to $21$
- **B)** From $19$ to $23$
- **C)** From $20$ to $22$
- **D)** From $21$ to $23$

**Answer: B**

Choice B is correct. A margin of error tells how far the true mean could plausibly be from the estimate in either direction. So the plausible values go from $21 - 2 = 19$ to $21 + 2 = 23$ megawatt-hours.

Choice A is incorrect. This range only subtracts the margin of error from the estimate. Values above the estimate, up to $21 + 2 = 23$, are also plausible.

Choice C is incorrect. This range treats $2$ as the total width of the range, going only $1$ below and $1$ above the estimate. The margin of error is the distance from the estimate to each end of the range.

Choice D is incorrect. This range only adds the margin of error to the estimate. Values below the estimate, down to $21 - 2 = 19$, are also plausible.

### M-0341 · Inference from sample statistics and margin of error · medium

*Figure: Earthquakes Recorded on 20 Sampled Days.* Dot plot titled Earthquakes Recorded on 20 Sampled Days. Each dot represents one day. The horizontal axis, labeled Number of earthquakes recorded, has tick marks at 0, 1, 2, 3, 4, 5, 6 and 7. The number of dots above each value: 0 has 2 dots, 1 has 3 dots, 2 has 5 dots, 3 has 4 dots, 4 has 2 dots, 5 has 2 dots, 6 has 1 dot and 7 has 1 dot, for 20 dots in all.

> A scientist selected $20$ days at random from a $365$-day year. The dot plot shows the number of earthquakes a seismic station recorded on each selected day. Based on the sample mean, what is the best estimate of the total number of earthquakes the station recorded during the $365$ days?

**Answer (grid-in): 1022**

The dot plot shows $2$ days with $0$ earthquakes, $3$ days with $1$, $5$ days with $2$, $4$ days with $3$, $2$ days with $4$, $2$ days with $5$, $1$ day with $6$ and $1$ day with $7$. The total for the $20$ sampled days is $0(2) + 1(3) + 2(5) + 3(4) + 4(2) + 5(2) + 6(1) + 7(1) = 56$ earthquakes, so the sample mean is $\frac{56}{20} = 2.8$ earthquakes per day. Because the days were selected at random, $2.8$ earthquakes per day is a reasonable estimate of the mean for all $365$ days. The best estimate of the total is $2.8(365) = 1{,}022$ earthquakes.

### M-0342 · Inference from sample statistics and margin of error · medium

*Table: Sample Mean Speeds by Age Group*

| Age group | Riders sampled | Sample mean speed (km/h) | Margin of error (km/h) |
|---|---|---|---|
| 20 to 39 | 50 | 32.4 | 1.1 |
| 40 to 59 | 50 | 31.6 | 0.9 |

> Researchers selected a random sample of $50$ riders from each of two age groups in a cycling race and recorded each sampled rider's average speed. The table shows the sample mean speed and the margin of error for each group. Which statement is best supported by these data?

- **A)** The mean speed of all riders aged $20$ to $39$ in the race is greater than the mean speed of all riders aged $40$ to $59$.
- **B)** It is plausible that all riders aged $20$ to $39$ and all riders aged $40$ to $59$ in the race had the same mean speed.
- **C)** The mean speed of all riders aged $20$ to $39$ in the race is exactly $0.8$ kilometers per hour greater than that of all riders aged $40$ to $59$.
- **D)** Every sampled rider aged $20$ to $39$ was faster than every sampled rider aged $40$ to $59$.

**Answer: B**

Choice B is correct. For riders aged $20$ to $39$, the plausible values for the mean speed go from $32.4 - 1.1 = 31.3$ to $32.4 + 1.1 = 33.5$ kilometers per hour. For riders aged $40$ to $59$, they go from $31.6 - 0.9 = 30.7$ to $31.6 + 0.9 = 32.5$ kilometers per hour. These ranges overlap from $31.3$ to $32.5$, so a value such as $32$ kilometers per hour is plausible for both groups. It is plausible that the two groups had the same mean speed.

Choice A is incorrect. This compares only the sample means and ignores the margins of error. Because the ranges of plausible values overlap, the data don't show which group's mean speed is greater.

Choice C is incorrect. The difference $32.4 - 31.6 = 0.8$ is the difference between the sample means. The difference between the means of all riders in the two groups could be greater or less than $0.8$, or even $0$.

Choice D is incorrect. Means describe each group as a whole, not individual riders. Some sampled riders aged $40$ to $59$ could have been faster than some sampled riders aged $20$ to $39$.

### M-0343 · Inference from sample statistics and margin of error · medium

> A meteorologist recorded the high temperature on $40$ days selected at random from last summer. Based on this sample, the plausible values for the mean daily high temperature for all days last summer are from $27.4$ to $30.2$ degrees Celsius. What is the margin of error, in degrees Celsius?

**Answer (grid-in): 7/5 (or 1.4)**

The range of plausible values is centered on the sample mean, which is the midpoint of the range: $\frac{27.4 + 30.2}{2} = 28.8$ degrees Celsius. The margin of error is the distance from the sample mean to either end of the range: $30.2 - 28.8 = 1.4$. This is the same as half the width of the range, $\frac{30.2 - 27.4}{2} = 1.4$. The margin of error is $1.4$ degrees Celsius.

### M-0344 · Inference from sample statistics and margin of error · medium

> A video streaming service has $80{,}000$ subscribers. In a random sample of $400$ of them, $35\%$ said they watch mostly on a television, with a margin of error of $5$ percentage points. Which is the range of plausible values for the number of all $80{,}000$ subscribers who watch mostly on a television?

- **A)** $120$ to $160$
- **B)** $24{,}000$ to $32{,}000$
- **C)** $26{,}600$ to $29{,}400$
- **D)** $28{,}000$ to $32{,}000$

**Answer: B**

Choice B is correct. The plausible values for the percent of all subscribers who watch mostly on a television go from $35\% - 5\% = 30\%$ to $35\% + 5\% = 40\%$. Applying these percents to all $80{,}000$ subscribers gives $0.30(80{,}000) = 24{,}000$ and $0.40(80{,}000) = 32{,}000$. So the plausible values are from $24{,}000$ to $32{,}000$ subscribers.

Choice A is incorrect. This applies the range from $30\%$ to $40\%$ to the $400$ subscribers in the sample instead of to all $80{,}000$ subscribers.

Choice C is incorrect. This treats the margin of error as $5\%$ of the estimate $0.35(80{,}000) = 28{,}000$, which is $1{,}400$. The margin of error is $5$ percentage points, so it is added to and subtracted from $35\%$ before the percents are applied to $80{,}000$.

Choice D is incorrect. This uses only the values from $35\%$ up to $35\% + 5\% = 40\%$. The margin of error also gives plausible values below the estimate, down to $30\%$.

### M-0345 · Inference from sample statistics and margin of error · medium

> A climatologist wants to estimate the mean monthly rainfall in a city over the past $480$ months. She chose $60$ of these months at random and found a mean of $8.4$ centimeters, with a margin of error of $0.6$ centimeter. A colleague used only the most recent $60$ months and found a mean of $7.5$ centimeters. Which interval best gives the plausible values, in centimeters, for the mean monthly rainfall over all $480$ months?

- **A)** From $6.9$ to $8.1$
- **B)** From $7.35$ to $8.55$
- **C)** From $7.8$ to $9.0$
- **D)** From $8.1$ to $8.7$

**Answer: C**

Choice C is correct. Only the climatologist's sample was chosen at random from all $480$ months, so only her results can be used to estimate the mean for all $480$ months. The colleague's sample covers only the most recent $60$ months. If rainfall was different in earlier years, that sample won't represent all $480$ months. Using the random sample, the plausible values for the mean go from $8.4 - 0.6 = 7.8$ to $8.4 + 0.6 = 9.0$ centimeters.

Choice A is incorrect. This is $7.5 - 0.6 = 6.9$ to $7.5 + 0.6 = 8.1$, which uses the colleague's mean. The most recent $60$ months weren't chosen at random from all $480$ months, so that sample can't be used to estimate the mean for all $480$ months.

Choice B is incorrect. This averages the two sample means, $\frac{8.4 + 7.5}{2} = 7.95$, and then adds and subtracts $0.6$. Mixing in the colleague's sample, which doesn't represent all $480$ months, gives a misleading estimate.

Choice D is incorrect. This treats $0.6$ as the whole width of the interval and uses $8.4 - 0.3 = 8.1$ to $8.4 + 0.3 = 8.7$. The margin of error is added to and subtracted from the sample mean, so the interval is $2 \cdot 0.6 = 1.2$ centimeters wide.

### M-0346 · Inference from sample statistics and margin of error · medium

> A hydrologist measured the flow rate of a river at one gauging station on $50$ days selected at random from all the days in 2025. The mean flow rate for the sample was $42$ cubic meters per second. The result can most appropriately be generalized to which of the following?

- **A)** All days in 2025 at that gauging station
- **B)** All days in 2025 at every gauging station on rivers in the region
- **C)** All days in every year at that gauging station
- **D)** Only the $50$ days on which the flow rate was measured

**Answer: A**

Choice A is correct. The $50$ days were selected at random from all the days in 2025, and every measurement was taken at the same gauging station. So the population that was sampled is all days in 2025 at that station, and the sample mean can be generalized to that population.

Choice B is incorrect. Only one gauging station on one river was measured. Flow rates at other stations and on other rivers were never sampled, so the result can't be generalized to them.

Choice C is incorrect. Only days in 2025 could be selected. Flow rates in other years, which may have been wetter or drier, were never sampled.

Choice D is incorrect. Because the $50$ days were selected at random from all the days in 2025, the result can be generalized beyond the days that were measured, to all days in 2025 at that station.

### M-0347 · Inference from sample statistics and margin of error · medium

> A reviewer tested $60$ randomly selected phones of one model and found a mean battery life of $14.2$ hours, with a margin of error of $0.5$ hours. A second reviewer will test $240$ randomly selected phones of the same model. Which is most likely true about the second reviewer's results?

- **A)** The margin of error will be less than $0.5$ hours.
- **B)** The margin of error will be equal to $0.5$ hours.
- **C)** The margin of error will be greater than $0.5$ hours.
- **D)** The sample mean will be exactly $14.2$ hours.

**Answer: A**

Choice A is correct. Both reviewers select phones at random from the same population, but the second sample has $240$ phones, which is $4$ times as many as $60$. A larger random sample gives a sample mean that tends to be closer to the population mean, so its margin of error is most likely smaller than $0.5$ hours.

Choice B is incorrect. The margin of error depends on the sample size, not only on the phone model being tested. Changing the sample size from $60$ to $240$ most likely changes the margin of error.

Choice C is incorrect. This has the relationship backward. A larger sample gives more information about the population, so the margin of error most likely decreases, not increases.

Choice D is incorrect. Different random samples usually have different sample means, even when they come from the same population. There is no reason to expect the second sample mean to be exactly $14.2$ hours.

### M-0348 · Inference from sample statistics and margin of error · medium

> A fish hatchery is raising $24{,}000$ trout. A biologist selects $150$ of the trout at random and finds that $18$ of them are longer than $12$ centimeters. Based on this sample, what is the best estimate of the number of trout at the hatchery that are no longer than $12$ centimeters?

- **A)** $132$
- **B)** $2{,}880$
- **C)** $21{,}120$
- **D)** $23{,}982$

**Answer: C**

Choice C is correct. In the sample, $18$ of the $150$ trout are longer than $12$ centimeters, so $150 - 18 = 132$ trout are no longer than $12$ centimeters. That is $\frac{132}{150} = 0.88$, or $88\%$, of the sample. Because the sample was selected at random, about $88\%$ of all the trout at the hatchery are expected to be no longer than $12$ centimeters. The best estimate is $0.88(24{,}000) = 21{,}120$ trout.

Choice A is incorrect. This is the number of trout in the sample that are no longer than $12$ centimeters, not an estimate for all $24{,}000$ trout at the hatchery.

Choice B is incorrect. This is $\frac{18}{150}(24{,}000)$, the estimated number of trout that are longer than $12$ centimeters, not no longer than $12$ centimeters.

Choice D is incorrect. This is $24{,}000 - 18$, which subtracts only the $18$ longer trout found in the sample. The sample proportion has to be applied to all $24{,}000$ trout instead.

### M-0349 · Inference from sample statistics and margin of error · medium

> Organizers of a city marathon selected $100$ of the $8{,}000$ registered runners at random and asked each one how many weeks they had trained for the race. The sample mean was $18$ weeks, with a margin of error of $1.2$ weeks. Which conclusion is best supported by these results?

- **A)** Every registered runner trained for between $16.8$ and $19.2$ weeks.
- **B)** The mean training time for all $8{,}000$ registered runners is exactly $18$ weeks.
- **C)** It is plausible that the mean training time for all marathon runners in the country is between $16.8$ and $19.2$ weeks.
- **D)** It is plausible that the mean training time for all $8{,}000$ registered runners is between $16.8$ and $19.2$ weeks.

**Answer: D**

Choice D is correct. The plausible values for the mean of the population go from $18 - 1.2 = 16.8$ weeks to $18 + 1.2 = 19.2$ weeks. The runners were selected at random from the $8{,}000$ registered runners, so the conclusion applies to the mean training time of those $8{,}000$ runners.

Choice A is incorrect. The margin of error describes the plausible values of the mean training time, not the training time of each runner. Individual runners could have trained for many more or many fewer weeks.

Choice B is incorrect. The sample mean of $18$ weeks is only an estimate. The mean for all $8{,}000$ registered runners could be any value from $16.8$ to $19.2$ weeks.

Choice C is incorrect. The sample was selected only from the runners registered for this marathon, so the results can't be generalized to all marathon runners in the country.

### M-0350 · Inference from sample statistics and margin of error · medium

> A glacier was divided into $500$ sections of equal area. In a random sample of $30$ of the sections, the mean decrease in ice thickness over one year was $2.6$ meters, with a margin of error of $0.4$ meters. Which conclusion is best supported by these results?

- **A)** The decrease in ice thickness was greater than $2$ meters in every one of the $500$ sections.
- **B)** The mean decrease in ice thickness for all $500$ sections is likely between $2.6$ and $3.0$ meters.
- **C)** The mean decrease in ice thickness for all glaciers in the region is likely greater than $2$ meters.
- **D)** The mean decrease in ice thickness for all $500$ sections is likely greater than $2$ meters.

**Answer: D**

Choice D is correct. The plausible values for the mean decrease in ice thickness for all $500$ sections go from $2.6 - 0.4 = 2.2$ meters to $2.6 + 0.4 = 3.0$ meters. Every value in this range is greater than $2$ meters, so the mean decrease for all $500$ sections is likely greater than $2$ meters.

Choice A is incorrect. The margin of error describes the mean decrease, not the decrease in each section. Some sections could have lost less than $2$ meters of ice even though the mean is likely greater than $2$ meters.

Choice B is incorrect. This adds the margin of error to the sample mean but doesn't subtract it. The plausible values also include values below the sample mean, down to $2.2$ meters.

Choice C is incorrect. The sections were selected only from this glacier, so the results can't be generalized to all glaciers in the region.

### M-0351 · Inference from sample statistics and margin of error · hard

*Figure: Paint Tubes Bought by 20 Customers.* Dot plot of the number of paint tubes bought last month by each of 20 customers. The horizontal axis is labeled Number of paint tubes bought and runs from 0 to 5 in steps of 1. Each dot represents one customer. 0 tubes: 4 dots. 1 tube: 4 dots. 2 tubes: 5 dots. 3 tubes: 3 dots. 4 tubes: 2 dots. 5 tubes: 2 dots.

> The dot plot shows the number of paint tubes bought last month by each of $20$ customers selected at random from an art supply store's $1{,}200$ customers last month. Based on the sample, what is the best estimate of the total number of paint tubes the $1{,}200$ customers bought last month?

- **A)** $960$
- **B)** $2{,}400$
- **C)** $2{,}460$
- **D)** $3{,}075$

**Answer: C**

Choice C is correct. From the dot plot, $4$ customers bought $0$ tubes, $4$ bought $1$, $5$ bought $2$, $3$ bought $3$, $2$ bought $4$, and $2$ bought $5$. Together they bought $4(0) + 4(1) + 5(2) + 3(3) + 2(4) + 2(5) = 41$ tubes, so the sample mean is $\frac{41}{20} = 2.05$ tubes per customer. Because the sample was selected at random, $2.05$ is the best estimate of the mean for all $1{,}200$ customers, and the best estimate of the total is $2.05(1{,}200) = 2{,}460$ tubes.

Choice A is incorrect. This is $\frac{16}{20}(1{,}200)$, an estimate of the number of customers who bought at least one tube, not the number of tubes they bought.

Choice B is incorrect. This uses $2$, the median (and the most common value) of the sample, in place of the mean, $2.05$.

Choice D is incorrect. This leaves out the $4$ customers who bought $0$ tubes when finding the mean, using $\frac{41}{16}$, and then applies that mean to all $1{,}200$ customers. Customers who bought no tubes are part of the population too, so they belong in the mean.

### M-0352 · Inference from sample statistics and margin of error · hard

> In a random sample of $160$ of a school's students, $120$ plan to vote in the student council election, and $45$ of those $120$ plan to vote for Rivera. Based on the sample, an estimated $405$ students at the school plan to vote for Rivera. How many students attend the school?

**Answer (grid-in): 1440**

The estimate of $405$ is a number of students out of the whole school, so it comes from the proportion of the whole sample who plan to vote for Rivera. That proportion is $\frac{45}{160} = \frac{9}{32}$, out of all $160$ students in the sample, not just the $120$ who plan to vote. If the school has $N$ students, then $\frac{9}{32}N = 405$, so $N = 405 \cdot \frac{32}{9} = 45 \cdot 32 = 1{,}440$. The school has $1{,}440$ students.

### M-0353 · Inference from sample statistics and margin of error · hard

*Table: Seedling Heights by Fertilizer*

| Fertilizer | Sample mean height (cm) | Margin of error (cm) |
|---|---|---|
| P | 30.5 | 2.0 |
| Q | 34.0 | 1.2 |
| R | 32.0 | 2.5 |

> A garden center randomly assigned $150$ tomato seedlings to three fertilizers, $50$ per fertilizer. The table shows each fertilizer's sample mean height after six weeks and the margin of error for estimating the mean height of all such seedlings given that fertilizer. Which conclusion is supported by the data?

- **A)** The mean height with fertilizer Q is greater than the mean height with fertilizer P.
- **B)** The mean height with fertilizer Q is greater than the mean height with fertilizer R.
- **C)** The mean height with fertilizer R is greater than the mean height with fertilizer P.
- **D)** It is plausible that the mean heights with all three fertilizers are equal.

**Answer: A**

Choice A is correct. Each mean height plausibly lies within the margin of error of its sample mean. For fertilizer P, the plausible values run from $30.5 - 2.0 = 28.5$ to $30.5 + 2.0 = 32.5$ centimeters. For fertilizer Q, they run from $34.0 - 1.2 = 32.8$ to $34.0 + 1.2 = 35.2$ centimeters. For fertilizer R, they run from $32.0 - 2.5 = 29.5$ to $32.0 + 2.5 = 34.5$ centimeters. Because $32.8 > 32.5$, every plausible value for fertilizer Q is greater than every plausible value for fertilizer P. So the data support the conclusion that the mean height with fertilizer Q is greater than with fertilizer P.

Choice B is incorrect. The ranges for Q ($32.8$ to $35.2$) and R ($29.5$ to $34.5$) overlap, so a mean of $33$ centimeters, for example, is plausible for both. This choice compares the difference in sample means, $34.0 - 32.0 = 2.0$, with Q's margin of error of $1.2$ only and ignores R's margin of error of $2.5$.

Choice C is incorrect. This compares only the sample means, $32.0 > 30.5$. The ranges for R ($29.5$ to $34.5$) and P ($28.5$ to $32.5$) overlap, so the data don't show which of these mean heights is greater.

Choice D is incorrect. The range for R overlaps the ranges for both P and Q, but the ranges for P and Q don't overlap each other. A common mean height would have to be at most $32.5$ to be plausible for P and at least $32.8$ to be plausible for Q, which is impossible.

### M-0354 · Inference from sample statistics and margin of error · hard

> The margin of error of an estimate from a random sample is approximately inversely proportional to the square root of the sample size. A random sample of size $n$ gives an estimate with a margin of error of $m$. Based on this relationship, what size of random sample from the same population would give an estimate of the same quantity with a margin of error of $\frac{2}{3}m$?

- **A)** $\frac{4}{9}n$
- **B)** $\sqrt{\frac{3}{2}}\,n$
- **C)** $\frac{3}{2}n$
- **D)** $\frac{9}{4}n$

**Answer: D**

Choice D is correct. Because the margin of error is inversely proportional to the square root of the sample size, $m = \frac{k}{\sqrt{n}}$ for some constant $k$. If $s$ is the new sample size, then $\frac{2}{3}m = \frac{k}{\sqrt{s}}$. Dividing this equation by $m = \frac{k}{\sqrt{n}}$ gives $\frac{2}{3} = \frac{\sqrt{n}}{\sqrt{s}}$, so $\sqrt{s} = \frac{3}{2}\sqrt{n}$. Squaring both sides gives $s = \frac{9}{4}n$. A smaller margin of error needs a larger sample, and because of the square root, the sample size has to grow by the square of $\frac{3}{2}$.

Choice A is incorrect. This squares $\frac{2}{3}$ instead of its reciprocal, which makes the sample smaller. A smaller sample gives a larger margin of error, not a smaller one.

Choice B is incorrect. This takes the square root of $\frac{3}{2}$ instead of squaring it. The margin of error depends on the square root of the sample size, so to undo the square root, the ratio $\frac{3}{2}$ has to be squared.

Choice C is incorrect. This treats the margin of error as inversely proportional to the sample size itself rather than to its square root.

### M-0355 · Inference from sample statistics and margin of error · hard

> A cafeteria manager surveyed a random sample of $200$ of a school's $1{,}500$ students. Based on the sample percent who prefer a new vegetarian lunch and its margin of error, between $345$ and $465$ of the school's students plausibly prefer it. How many students in the sample prefer the new lunch?

**Answer (grid-in): 54**

The range of plausible values is centered at the estimate, so the estimate for the school is $\frac{345 + 465}{2} = 405$ students. This estimate is the sample percent applied to all $1{,}500$ students, so the sample percent is $\frac{405}{1{,}500} = 0.27$, or $27\%$. (The margin of error is $\frac{465 - 405}{1{,}500} = 0.04$, or $4$ percentage points.) In the sample of $200$ students, $0.27(200) = 54$ students prefer the new vegetarian lunch.

### M-0356 · Inference from sample statistics and margin of error · hard

> A woodworking shop has $300$ oak and $200$ maple cutting boards in stock. Random samples of $24$ oak boards and $6$ maple boards had mean masses of $1.9$ kilograms and $1.4$ kilograms, respectively. Based on these samples, what is the best estimate of the mean mass, in kilograms, of all $500$ boards?

- **A)** $1.6$
- **B)** $1.65$
- **C)** $1.7$
- **D)** $1.8$

**Answer: C**

Choice C is correct. Each sample mean estimates the mean mass of its kind of board: $1.9$ kilograms for the $300$ oak boards and $1.4$ kilograms for the $200$ maple boards. So the estimated total mass is $300(1.9) = 570$ kilograms for the oak boards and $200(1.4) = 280$ kilograms for the maple boards. The estimated mean mass of all $500$ boards is $\frac{570 + 280}{500} = \frac{850}{500} = 1.7$ kilograms.

Choice A is incorrect. This swaps the counts, using $200$ for the oak boards and $300$ for the maple boards: $\frac{200(1.9) + 300(1.4)}{500} = 1.6$.

Choice B is incorrect. This is the average of the two sample means, $\frac{1.9 + 1.4}{2} = 1.65$. It ignores that the shop has more oak boards than maple boards.

Choice D is incorrect. This combines the two samples, $\frac{24(1.9) + 6(1.4)}{30} = 1.8$, which weights each kind of board by its sample size. Oak boards make up $80\%$ of the combined sample but only $60\%$ of the boards in stock, so this overstates the mean.

### M-0357 · Inference from sample statistics and margin of error · hard

> In a reaction-time experiment, $80$ adults selected at random from a city had a mean reaction time of $252$ milliseconds. Using a margin of error of $m$ milliseconds, researchers concluded that a mean of $245$ milliseconds for all the city's adults is plausible, but a mean of $262$ milliseconds is not. Which of the following could be $m$?

- **A)** $5$
- **B)** $8$
- **C)** $12$
- **D)** $16$

**Answer: B**

Choice B is correct. The plausible values for the mean reaction time of all adults in the city run from $252 - m$ to $252 + m$ milliseconds. For $245$ to be plausible, the range has to reach down to $245$, so $252 - m \le 245$, which means $m \ge 7$. For $262$ not to be plausible, the range has to stop below $262$, so $252 + m < 262$, which means $m < 10$. Of the choices, only $8$ is at least $7$ and less than $10$. With $m = 8$, the plausible values run from $244$ to $260$, which includes $245$ but not $262$.

Choice A is incorrect. With $m = 5$, the plausible values run from $247$ to $257$. This range leaves out $262$, but it also leaves out $245$. This value comes from checking only the condition about $262$.

Choice C is incorrect. With $m = 12$, the plausible values run from $240$ to $264$. This range includes $245$, but it also includes $262$. This value comes from checking only the condition about $245$.

Choice D is incorrect. This treats $m$ as the width of the whole range, as if the plausible values ran from $252 - \frac{m}{2}$ to $252 + \frac{m}{2}$. The margin of error is the distance from the estimate to each end of the range, so $m = 16$ gives plausible values from $236$ to $268$, which includes $262$.

### M-0358 · Inference from sample statistics and margin of error · hard

> A community theater surveyed $120$ people selected at random from its mailing list of past ticket buyers, and $84$ said they would attend a summer musical. From this, the director estimated that $6{,}300$ of the town's $9{,}000$ adults would attend. Which statement about this estimate is most accurate?

- **A)** The estimate is reasonable, because the people surveyed were selected at random.
- **B)** The estimate is likely too low, because people on the mailing list are more likely than other adults in the town to attend.
- **C)** The estimate would be reasonable if the director had surveyed $1{,}200$ people selected at random from the mailing list instead of $120$.
- **D)** The estimate is likely too high, because people on the mailing list are more likely than other adults in the town to attend.

**Answer: D**

Choice D is correct. A sample supports an estimate about a population only if the sample was selected at random from that population. The estimate is about the town's $9{,}000$ adults, but the sample was selected only from the theater's mailing list of past ticket buyers. People who have bought tickets before are more likely than other adults in the town to attend a show, so the percent who would attend is likely higher in the sample, $\frac{84}{120} = 70\%$, than among all the town's adults. Applying $70\%$ to all $9{,}000$ adults is therefore likely to give an estimate that is too high.

Choice A is incorrect. The people were selected at random, but only from the mailing list. A random sample represents only the group it was drawn from, and the people on the mailing list don't represent all adults in the town.

Choice B is incorrect. This gets the direction of the bias backward. Because people on the mailing list are more likely to attend, a sample drawn from them overstates attendance, so the estimate is likely too high, not too low.

Choice C is incorrect. A larger sample from the same mailing list would make the estimate more precise for people on the mailing list, but it would still leave out adults who aren't on the list. A larger sample doesn't fix a sample that was drawn from the wrong group.

### M-0359 · Inference from sample statistics and margin of error · hard

> Of a district's $1{,}500$ ninth graders, $400$ signed up for math tutoring. The district randomly selected $80$ of the $400$ and randomly assigned half to in-person tutoring and half to online tutoring. The in-person group's mean score gain was significantly greater than the online group's. Which conclusion is most appropriate?

- **A)** For ninth graders in the district who signed up for tutoring, in-person tutoring is likely to cause greater score gains than online tutoring.
- **B)** For all ninth graders in the district, in-person tutoring is likely to cause greater score gains than online tutoring.
- **C)** In-person tutoring is likely to cause greater score gains than online tutoring, but only for the $80$ students in the study.
- **D)** No conclusion about cause can be drawn, because the $80$ students weren't selected at random from all of the district's ninth graders.

**Answer: A**

Choice A is correct. Two features of the study matter. First, the $80$ students were randomly assigned to the two kinds of tutoring, so a significant difference in mean gains can be attributed to the kind of tutoring, and a cause-and-effect conclusion is appropriate. Second, the $80$ students were selected at random from the $400$ students who signed up, so the results can be generalized to those $400$ students but not beyond them. So the conclusion applies to ninth graders in the district who signed up for tutoring.

Choice B is incorrect. The sample was drawn only from the $400$ students who signed up, not from all $1{,}500$ ninth graders. Students who chose to sign up might respond to tutoring differently from students who didn't, so the results can't be generalized to all ninth graders in the district.

Choice C is incorrect. This is too narrow. Because the $80$ students were selected at random from the $400$ who signed up, the results can be generalized to all $400$, not just to the $80$ in the study.

Choice D is incorrect. This confuses random selection with random assignment. Random assignment to the two kinds of tutoring is what allows a conclusion about cause; random selection only determines which population the conclusion applies to.

### M-0360 · Inference from sample statistics and margin of error · hard

> In a sleep study, $60$ of $250$ adults selected at random from a town's $5{,}000$ adults sleep less than $6$ hours a night. The estimated percent of the town's adults who do so has a margin of error of $4$ percentage points. What is the range of plausible values for the number of such adults in the town?

- **A)** $50$ to $70$
- **B)** $1{,}000$ to $1{,}400$
- **C)** $1{,}152$ to $1{,}248$
- **D)** $1{,}196$ to $1{,}204$

**Answer: B**

Choice B is correct. The sample percent is $\frac{60}{250} = 0.24$, or $24\%$. With a margin of error of $4$ percentage points, the plausible values for the percent of the town's adults who sleep less than $6$ hours a night run from $24\% - 4\% = 20\%$ to $24\% + 4\% = 28\%$. Applying these percents to the town's $5{,}000$ adults gives $0.20(5{,}000) = 1{,}000$ and $0.28(5{,}000) = 1{,}400$. So the plausible values for the number of these adults run from $1{,}000$ to $1{,}400$.

Choice A is incorrect. This applies the percents from $20\%$ to $28\%$ to the $250$ adults in the sample instead of to the town's $5{,}000$ adults. The number in the sample isn't uncertain: it is exactly $60$.

Choice C is incorrect. This takes $4\%$ of the estimate $0.24(5{,}000) = 1{,}200$, which is $48$, and adds and subtracts it. A margin of error of $4$ percentage points is $4\%$ of the whole town, or $0.04(5{,}000) = 200$ adults.

Choice D is incorrect. This adds $4$ to and subtracts $4$ from the estimate of $1{,}200$, treating the margin of error as a number of adults instead of a number of percentage points.

## Evaluating statistical claims: observational studies and experiments (M-0361 to M-0390)

### M-0361 · Evaluating statistical claims: observational studies and experiments · easy

> A vineyard owner's records show that her vines watered by drip irrigation produced more grapes per vine, on average, than her vines watered by sprinklers. All the drip-irrigated vines grow on a sunny hillside, and all the others grow in a shaded valley. Which is a possible confounding variable?

- **A)** The type of irrigation used
- **B)** The amount of sunlight the vines receive
- **C)** The number of grapes the vines produce
- **D)** The number of vines in each group

**Answer: B**

Choice B is correct. A confounding variable is a variable other than the one being studied that is related to both the explanatory variable and the response variable. Here, the drip-irrigated vines also get more sunlight, and sunlight affects how many grapes a vine produces. So the extra grapes could be caused by the sunlight, the irrigation or both, and this observational study can't separate the two.

Choice A is incorrect. The type of irrigation is the explanatory variable, the one whose possible effect is being studied. It isn't a confounding variable.

Choice C is incorrect. The number of grapes is the response variable, the outcome being measured. It isn't a confounding variable.

Choice D is incorrect. The number of vines in each group is about the size of the study. Because grapes were compared per vine, it doesn't explain why the vines in one group produced more grapes than the vines in the other.

### M-0362 · Evaluating statistical claims: observational studies and experiments · easy

> A parking garage posted a sign inviting drivers to take an online survey about its new pay-by-phone system. Of the $210$ drivers who responded, $70\%$ said they disliked the system. Which is the best reason this result may not represent all drivers who use the garage?

- **A)** Only $210$ drivers responded, which is too few to draw any conclusion.
- **B)** The drivers were not randomly assigned to use the pay-by-phone system.
- **C)** The survey should have included drivers who never use the garage.
- **D)** The drivers chose whether to respond, so drivers with strong opinions may have been more likely to respond.

**Answer: D**

Choice D is correct. The sample was made up of volunteers: each driver decided whether to take the survey. Drivers who feel strongly about the system, especially those who dislike it, may be more likely to respond than other drivers. A self-selected sample like this may not represent all drivers who use the garage, so $70\%$ may not be a good estimate for that population.

Choice A is incorrect. A sample of $210$ drivers can be large enough to give a useful estimate. The problem is how the drivers were chosen, not how many there were.

Choice B is incorrect. Random assignment matters when a study tries to show cause and effect. This survey only estimates the percent of drivers who dislike the system, so random selection, not random assignment, is what matters.

Choice C is incorrect. The population of interest is drivers who use the garage. Drivers who never use the garage aren't part of that population, so including them would make the results less useful, not more.

### M-0363 · Evaluating statistical claims: observational studies and experiments · easy

> A dairy farm has $120$ cows. The farmer randomly assigned $60$ of the cows to eat a new feed and the other $60$ to eat the usual feed. After $8$ weeks, the cows eating the new feed produced significantly more milk, on average. Which conclusion is best supported by this study?

- **A)** The new feed causes an increase in milk production for the cows on this farm.
- **B)** The new feed causes an increase in milk production for all dairy cows.
- **C)** The new feed is associated with more milk production, but it cannot be concluded that the feed causes the increase.
- **D)** Cows that produce more milk are more likely to be given the new feed.

**Answer: A**

Choice A is correct. The farmer used random assignment to decide which cows ate the new feed. Random assignment makes the two groups alike, on average, in every other way, such as age and health. So the significant difference in milk production can be attributed to the feed, and a cause-and-effect conclusion is supported. The study used the farm's own $120$ cows, not a random sample of cows from other farms, so the conclusion applies to the cows on this farm.

Choice B is incorrect. The cows were not randomly selected from all dairy cows, so the result can't be generalized beyond the cows on this farm.

Choice C is incorrect. This would be the right conclusion for an observational study. Because the cows were randomly assigned to the two feeds, a cause-and-effect conclusion is supported.

Choice D is incorrect. This reverses cause and effect. The cows didn't get the new feed because of how much milk they produced; which feed each cow got was decided at random.

### M-0364 · Evaluating statistical claims: observational studies and experiments · easy

> A textile mill selected $100$ spools of cotton yarn at random from its stock of cotton yarn. It randomly assigned $50$ spools to be treated with a new coating and left the other $50$ untreated. The coated yarn broke significantly less often, on average. Which is the most appropriate conclusion?

- **A)** The coating causes the mill's cotton yarn to break less often, on average.
- **B)** The coating is associated with less breakage of the mill's cotton yarn, but it cannot be concluded that the coating is the cause.
- **C)** The coating causes all types of yarn to break less often, on average.
- **D)** The coating prevents the mill's cotton yarn from ever breaking.

**Answer: A**

Choice A is correct. The spools were randomly assigned to be coated or not, so this is an experiment, and the significant difference in breakage can be attributed to the coating. The spools were also selected at random from the mill's stock of cotton yarn, so the conclusion can be generalized to the mill's cotton yarn. The words "on average" match what the study measured.

Choice B is incorrect. This would be the right conclusion for an observational study. Because the spools were randomly assigned to the two groups, a cause-and-effect conclusion is supported.

Choice C is incorrect. Only cotton yarn from this mill was tested, so the conclusion can't be generalized to other types of yarn, such as wool or nylon.

Choice D is incorrect. The study found that the coated yarn broke less often on average, not that it never broke. This conclusion overstates the result.

### M-0365 · Evaluating statistical claims: observational studies and experiments · easy

> A beekeeping cooperative manages $2{,}400$ hives in one county. An inspector randomly selected $150$ of the cooperative's hives and found mites in $12\%$ of them. What is the largest group to which this result can be appropriately generalized?

- **A)** Only the $150$ hives that were inspected
- **B)** All $2{,}400$ hives managed by the cooperative
- **C)** All hives in the county, including hives kept by other beekeepers
- **D)** All hives in the country

**Answer: B**

Choice B is correct. The inspector selected the $150$ hives at random from the cooperative's hives. A random sample can be generalized to the population it was drawn from, so the result applies to all $2{,}400$ hives the cooperative manages: about $12\%$ of them are likely to have mites.

Choice A is incorrect. Because the hives were selected at random, the result can be generalized beyond the hives that were inspected, to the whole population they were drawn from. So the $150$ inspected hives are not the largest group.

Choice C is incorrect. Hives kept by other beekeepers in the county had no chance of being selected, so the result can't be generalized to them.

Choice D is incorrect. Hives outside the cooperative had no chance of being selected, so the result can't be generalized to all hives in the country.

### M-0366 · Evaluating statistical claims: observational studies and experiments · easy

> A warehouse holds $6{,}000$ boxes of light bulbs. To estimate the percent of boxes with a broken bulb, a manager checked the $50$ boxes closest to the loading dock and found a broken bulb in $4$ of them. Which is the best reason this estimate may not be accurate for all $6{,}000$ boxes?

- **A)** Only $4$ of the boxes checked had a broken bulb, which is too few to use.
- **B)** The manager should also have checked boxes in other warehouses.
- **C)** The boxes were not randomly assigned to two different treatments.
- **D)** The boxes checked were not selected at random, so they may not represent all the boxes in the warehouse.

**Answer: D**

Choice D is correct. The manager checked the boxes that were easiest to reach, which is a convenience sample. Boxes near the loading dock may be moved more often than other boxes, so they may be more likely to contain a broken bulb. Because the sample wasn't selected at random, the estimate of $\frac{4}{50} = 8\%$ may not represent all $6{,}000$ boxes.

Choice A is incorrect. Finding a broken bulb in only $4$ boxes is part of the result, not a flaw. A small count can still give a useful estimate if the sample is chosen well.

Choice B is incorrect. The population of interest is the boxes in this warehouse, so boxes in other warehouses aren't needed.

Choice C is incorrect. Random assignment to treatments is needed to show cause and effect. This study only estimates a percent, so what matters is random selection of the boxes, not random assignment.

### M-0367 · Evaluating statistical claims: observational studies and experiments · easy

> A toll road company selected $500$ drivers at random from all drivers who used its electronic toll lanes in May. Of these drivers, $85\%$ said they were satisfied with the lanes. Which conclusion is best supported by this survey?

- **A)** About $85\%$ of all drivers in the state are satisfied with the company's electronic toll lanes.
- **B)** Exactly $85\%$ of the drivers who used the electronic toll lanes in May were satisfied with the lanes.
- **C)** About $85\%$ of the drivers who used the electronic toll lanes in May were satisfied with the lanes.
- **D)** No conclusion can be made about any drivers other than the $500$ drivers surveyed.

**Answer: C**

Choice C is correct. The $500$ drivers were selected at random from all drivers who used the company's electronic toll lanes in May. A random sample tends to represent the population it was drawn from, so the result can be generalized to that population: about $85\%$ of the drivers who used the lanes in May were satisfied. The word "about" is needed because a sample percent is an estimate.

Choice A is incorrect. Many drivers in the state didn't use the lanes in May, and they had no chance of being selected. The result can be generalized only to the population the sample was drawn from.

Choice B is incorrect. A sample percent is an estimate of the population percent, not an exact value. A different random sample of $500$ drivers would likely give a slightly different percent.

Choice D is incorrect. Because the drivers were selected at random, the result can be generalized to all drivers who used the lanes in May, not only the $500$ drivers surveyed.

### M-0368 · Evaluating statistical claims: observational studies and experiments · easy

> A delivery company wants to know whether a new propeller design causes its delivery drones to use less battery power. The company has $80$ drones. Which study design is most appropriate for answering this question?

- **A)** Put the new propellers on all $80$ drones, and compare their battery use this month with their battery use last month.
- **B)** Let the operator of each drone choose whether to install the new propellers, and compare the battery use of the two groups.
- **C)** Randomly assign $40$ drones to get the new propellers and $40$ to keep the old propellers, and compare the battery use of the two groups.
- **D)** Ask the drone operators which propellers they think use less battery power.

**Answer: C**

Choice C is correct. To show cause and effect, the study must be an experiment with random assignment to treatments. Randomly assigning half of the drones to each type of propeller makes the two groups alike, on average, in every other way, such as age, battery condition and delivery routes. If the drones with the new propellers use less battery power, the difference can be attributed to the propellers.

Choice A is incorrect. With no comparison group this month, any change could be caused by something else that changed between the two months, such as the weather or the number of deliveries.

Choice B is incorrect. When operators choose, the two groups may differ in other ways. For example, operators who fly shorter routes might be more likely to try the new propellers. Without random assignment, a cause-and-effect conclusion isn't supported.

Choice D is incorrect. Operators' opinions don't measure battery use, so this method can't show whether the new propellers actually reduce it.

### M-0369 · Evaluating statistical claims: observational studies and experiments · easy

> A researcher surveyed $300$ adults selected at random from a town with heavy winter snowfall. The adults who shoveled snow by hand reported significantly more back pain, on average, than the adults who did not. Which conclusion is best supported by this study?

- **A)** Shoveling snow by hand causes more back pain for adults in the town.
- **B)** Among adults in the town, shoveling snow by hand is associated with more back pain.
- **C)** Among all adults in the country, shoveling snow by hand is associated with more back pain.
- **D)** Shoveling snow by hand causes more back pain for all adults in the country.

**Answer: B**

Choice B is correct. The adults were selected at random from the town, so the results can be generalized to all adults in the town. However, the researcher didn't assign anyone to shovel or not shovel; the adults made that choice themselves. This makes the study observational, so it shows an association between shoveling snow by hand and back pain, but not that shoveling causes the pain. For example, adults who shovel by hand may also do other heavy physical work.

Choice A is incorrect. A cause-and-effect conclusion requires random assignment to groups. The adults chose for themselves whether to shovel by hand, so the study shows only an association.

Choice C is incorrect. The sample was drawn only from adults in one town, so the results can't be generalized to all adults in the country.

Choice D is incorrect. This conclusion makes two errors: it claims cause and effect without random assignment, and it generalizes to all adults in the country even though the sample came from one town.

### M-0370 · Evaluating statistical claims: observational studies and experiments · easy

> A shipping company wants to estimate the percent of all its customers who would pay extra for recyclable shipping boxes. Which survey method is most appropriate?

- **A)** Survey $100$ customers selected at random from a list of all the company's customers.
- **B)** Survey the first $100$ customers who visit the company's website on a Monday.
- **C)** Email all customers, and survey the first $100$ customers who choose to reply.
- **D)** Survey $100$ people selected at random from all residents of the city where the company is based.

**Answer: A**

Choice A is correct. To estimate a percent for all of the company's customers, the sample should be selected at random from that population. Choosing $100$ customers at random from a list of all customers gives every customer the same chance of being selected, so the sample is likely to represent all the customers.

Choice B is incorrect. This is a convenience sample. Customers who visit the website on a Monday may differ from other customers, so they may not represent all the customers.

Choice C is incorrect. Customers who choose to reply are volunteers, and they may care more about recyclable boxes than other customers do. A self-selected sample may not represent all the customers.

Choice D is incorrect. This sample is random, but it's drawn from the wrong population. Many city residents aren't customers, and many customers may live in other places.

### M-0371 · Evaluating statistical claims: observational studies and experiments · medium

> An engineer wants to know whether printing at a slower speed causes 3D-printed brackets to be stronger. She has $60$ print jobs for brackets of the same design and material, all to be printed on one printer. Which study design would best answer her question?

- **A)** Print all $60$ brackets at the slower speed and measure the strength of each bracket.
- **B)** Compare the strengths of brackets printed at the slower speed last year with those of brackets printed at normal speed last year.
- **C)** Randomly assign $30$ of the print jobs to the slower speed and the other $30$ to normal speed, and compare the mean strengths.
- **D)** Let each of $6$ technicians choose a speed for $10$ of the print jobs, and compare the mean strengths for the two speeds.

**Answer: C**

Choice C is correct. To show that printing speed causes a difference in strength, the engineer needs an experiment that compares two groups that differ only in speed. Randomly assigning $30$ of the $60$ print jobs to each speed tends to balance out other differences between the groups, such as the order in which the brackets are printed, so a significant difference in mean strength can be attributed to the speed.

Choice A is incorrect. If every bracket is printed at the slower speed, there is no normal-speed group to compare with, so there's no way to tell whether the slower speed made a difference.

Choice B is incorrect. This is an observational study. Brackets printed slowly last year might differ from the others in other ways, such as their design or material, so the comparison can't show cause and effect.

Choice D is incorrect. Letting technicians choose the speed is not random assignment. A technician who chooses the slower speed might also handle the printing differently, so a difference in strength can't be attributed to speed alone.

### M-0372 · Evaluating statistical claims: observational studies and experiments · medium

> A hot-air balloon company wanted to estimate the percent of adults in its town who would like to take a balloon ride. At a balloon festival, an employee surveyed $150$ adults who stopped by the company's booth, and $62\%$ said yes. Which change would most likely give a better estimate?

- **A)** Survey $300$ adults who stop by the booth instead of $150$.
- **B)** Survey adults who stop by the booth on every day of the festival.
- **C)** Survey $150$ adults selected at random from a list of all adults who live in the town.
- **D)** Survey $150$ adults who have taken a balloon ride with the company before.

**Answer: C**

Choice C is correct. The original survey used a convenience sample. Adults who stop by a balloon company's booth at a balloon festival are likely more interested in balloon rides than adults in the town in general, so the $62\%$ probably overestimates the true percent. Selecting $150$ adults at random from a list of all adults who live in the town gives every adult in the town a chance to be chosen, so the sample is likely to represent the town.

Choice A is incorrect. Surveying more adults at the booth makes the sample larger, but it is still made up of people who are especially interested in balloons, so the estimate would still be too high.

Choice B is incorrect. Surveying on more days adds more people from the same kind of group, festival visitors at the booth, so the bias remains.

Choice D is incorrect. People who have already taken a ride with the company are even more likely to want a balloon ride than adults in general, so this sample would not represent the town.

### M-0373 · Evaluating statistical claims: observational studies and experiments · medium

> For $90$ days, scientists at a volcano monitoring station recorded the number of small earthquakes and the amount of sulfur dioxide gas released each day. On days with more earthquakes, more gas tended to be released. Which statement about this study is best supported?

- **A)** During the $90$ days, earthquake counts and gas release were associated, but the study does not show that the earthquakes caused the gas release.
- **B)** During the $90$ days, the earthquakes caused more gas to be released, because data were collected on many different days.
- **C)** Earthquakes cause more gas to be released at all volcanoes, not only at the one that was studied.
- **D)** No association between earthquakes and gas release can be described, because the $90$ days were not selected at random.

**Answer: A**

Choice A is correct. The scientists only observed and recorded what happened; they did not randomly assign numbers of earthquakes to days. So this is an observational study, and it can show only that the two variables were associated during the $90$ days. Another variable, such as magma rising beneath the volcano, could lead to both more earthquakes and more gas release, so the study does not show that the earthquakes caused the gas release.

Choice B is incorrect. Collecting data on many days does not turn an observational study into an experiment. Without random assignment, a cause-and-effect conclusion is not supported, no matter how many days are recorded.

Choice C is incorrect. This claims cause and effect, which the study can't support, and it also generalizes from one volcano to all volcanoes.

Choice D is incorrect. The association was observed in the data from the $90$ days, so it can be described for those days. Random selection affects whether results can be generalized to a larger population, not whether an association can be seen in the data that were collected.

### M-0374 · Evaluating statistical claims: observational studies and experiments · medium

> A bike-share program selected $300$ of its $12{,}000$ annual members at random. Half of them were randomly assigned to get weekly text reminders to ride, and the other half got none. After $8$ weeks, the reminder group had taken significantly more rides on average. Which conclusion is best supported?

- **A)** Weekly text reminders likely cause members to take more rides, but this applies only to the $300$ members in the study.
- **B)** Members who get weekly text reminders take more rides, but the study does not show that the reminders cause the increase.
- **C)** Weekly text reminders likely cause the program's annual members to take more rides.
- **D)** Weekly text reminders likely cause riders of any bike-share program to take more rides.

**Answer: C**

Choice C is correct. Two features of the study matter. First, the $300$ members were selected at random from all $12{,}000$ annual members, so the results can be generalized to the program's annual members. Second, the reminders were randomly assigned, so the two groups should be alike in every way except the reminders. That means the difference in rides can be attributed to the reminders, which supports a cause-and-effect conclusion. Putting these together, weekly text reminders likely cause the program's annual members to take more rides.

Choice A is incorrect. The members in the study were selected at random from all annual members, so the conclusion is not limited to the $300$ members in the study.

Choice B is incorrect. This would be the right conclusion for an observational study. Here the reminders were randomly assigned, so the study is an experiment and a cause-and-effect conclusion is supported.

Choice D is incorrect. The members were selected only from this program's annual members, so the results can't be generalized to riders of other bike-share programs.

### M-0375 · Evaluating statistical claims: observational studies and experiments · medium

> A sailing club with $800$ members wanted to estimate the percent of members who support building a new dock. The club posted a poll on its website, and $140$ members chose to respond. Of those, $85\%$ supported the dock. Which is the best reason the $85\%$ may not be a good estimate?

- **A)** Members who chose to respond may have different opinions about the dock than members who did not respond.
- **B)** A sample of $140$ members is too small to estimate a percent for a club of $800$ members.
- **C)** The poll did not include people who are not members of the club.
- **D)** The poll was not an experiment, so its results cannot be used to estimate a percent.

**Answer: A**

Choice A is correct. The club did not choose the members in the poll; the members chose themselves by deciding to respond. Members who care a lot about the dock are more likely to take the time to respond, so the $140$ respondents may not represent all $800$ members. This flaw is called self-selection (or voluntary response), and it can make the $85\%$ quite different from the true percent for all members.

Choice B is incorrect. A sample of $140$ members chosen at random would give a reasonable estimate for $800$ members. The problem is how the respondents were selected, not how many there were.

Choice C is incorrect. The club wants to know what its own members think, so people who are not members are not part of the population of interest.

Choice D is incorrect. An experiment is needed to show cause and effect. Estimating a percent of a population only requires a sample that represents the population, such as a random sample.

### M-0376 · Evaluating statistical claims: observational studies and experiments · medium

*Table: Pastry Spending by Order Type*

| Order type | Number of orders | Mean pastry spending (dollars) |
|---|---|---|
| With coffee | 160 | 6.80 |
| Without coffee | 240 | 4.90 |

> A bakery owner randomly selected $400$ of the bakery's orders from last year and compared pastry spending for orders with and without coffee. The table shows the results; the difference in means is statistically significant. Which conclusion is best supported?

- **A)** Ordering coffee caused higher pastry spending, and this applies to all of the bakery's orders last year.
- **B)** Ordering coffee was associated with higher pastry spending, but this applies only to the $400$ orders in the sample.
- **C)** Ordering coffee was associated with higher pastry spending, and this applies to orders at all bakeries.
- **D)** Ordering coffee was associated with higher pastry spending for all of the bakery's orders last year, but it did not necessarily cause the higher spending.

**Answer: D**

Choice D is correct. The table shows that orders with coffee had a higher mean pastry spending, $6.80$ dollars, than orders without coffee, $4.90$ dollars. Because the $400$ orders were selected at random from all of last year's orders, this result can be generalized to all of the bakery's orders last year. However, the owner only observed which orders included coffee; customers were not randomly assigned to order coffee or not. Customers who order coffee may differ in other ways, for example by staying to eat breakfast, so the study shows an association, not cause and effect.

Choice A is incorrect. A cause-and-effect conclusion requires random assignment. No customer was assigned to order coffee, so this is an observational study.

Choice B is incorrect. The orders were selected at random from all of last year's orders, so the association can be generalized beyond the $400$ orders in the sample.

Choice C is incorrect. The orders came only from this bakery, so the results can't be generalized to orders at all bakeries.

### M-0377 · Evaluating statistical claims: observational studies and experiments · medium

> A research team divided the northern section of a coral reef into $600$ plots of equal area and selected $45$ of the plots at random. In $16$ of the selected plots, more than half of the coral was bleached. What is the largest population to which these results can be generalized?

- **A)** Only the $45$ plots that were surveyed
- **B)** All $600$ plots in the reef's northern section
- **C)** All plots in the entire reef
- **D)** All coral reefs in the same ocean

**Answer: B**

Choice B is correct. The team selected its $45$ plots at random from the $600$ plots in the northern section of the reef. A random sample represents the population it was drawn from, so the results (about $\frac{16}{45} \approx 36\%$ of plots with more than half of their coral bleached) can be generalized to all $600$ plots in the northern section, but no further.

Choice A is incorrect. Because the plots were chosen at random, the results are not limited to the $45$ plots surveyed. They can be generalized to the population the sample was drawn from.

Choice C is incorrect. Plots outside the northern section had no chance of being selected, so the results can't be generalized to the entire reef. Other sections may have different conditions, such as water depth.

Choice D is incorrect. The sample came from one section of one reef, so the results can't be generalized to other reefs.

### M-0378 · Evaluating statistical claims: observational studies and experiments · medium

> A regional airline wants to know what percent of all its passengers would use a new mobile check-in feature. It selected $400$ passengers at random from those on its busiest route, and $68\%$ of them said they would use it. Can the airline conclude that about $68\%$ of all its passengers would use the feature?

- **A)** Yes, because the passengers were selected at random.
- **B)** Yes, because a sample of $400$ passengers is large.
- **C)** No, because the airline did not randomly assign passengers to use the feature.
- **D)** No, because the passengers were selected only from those on the busiest route.

**Answer: D**

Choice D is correct. A random sample supports generalizing only to the population it was drawn from. The $400$ passengers were selected at random from passengers on the busiest route only, so the $68\%$ can be generalized to passengers on that route but not to all of the airline's passengers. Passengers on other routes may differ, for example in how often they fly, so they may be more or less likely to use the feature.

Choice A is incorrect. The selection was random, but only from passengers on one route. Passengers on other routes had no chance of being selected, so the result can't be generalized to them.

Choice B is incorrect. A larger sample gives a more precise estimate for the population that was sampled, but it doesn't fix the problem that passengers on other routes could not be selected.

Choice C is incorrect. Random assignment is needed to show cause and effect. The airline only wants to estimate a percent, which requires random selection from the right population, not random assignment.

### M-0379 · Evaluating statistical claims: observational studies and experiments · medium

> Staff at a wildlife reserve reviewed records of $500$ visits. Visitors who hired a guide saw an average of $14$ bird species, and visitors who did not hire a guide saw an average of $9$ bird species. Which of the following is most likely a confounding variable in this comparison?

- **A)** Whether the visitor hired a guide
- **B)** The number of hours the visitor spent in the reserve
- **C)** The number of bird species the visitor saw
- **D)** The total number of bird species that live in the reserve

**Answer: B**

Choice B is correct. A confounding variable is related to both the explanatory variable (whether a guide was hired) and the response variable (the number of bird species seen). Visitors who hire a guide might also spend more hours in the reserve, and more hours give a visitor more chances to see different species. So the difference of $14 - 9 = 5$ species might be explained, at least partly, by time spent rather than by the guide. Because the staff only observed the visits, this possibility can't be ruled out.

Choice A is incorrect. Whether the visitor hired a guide is the explanatory variable being compared, not a confounding variable.

Choice C is incorrect. The number of bird species seen is the response variable being measured, not a confounding variable.

Choice D is incorrect. The total number of species living in the reserve is the same for every visitor, so it can't explain a difference between the two groups.

### M-0380 · Evaluating statistical claims: observational studies and experiments · medium

*Table: Star Cluster Search Results*

| Tool | Found the cluster | Did not find the cluster | Total |
|---|---|---|---|
| Star chart | 44 | 36 | 80 |
| Phone app | 34 | 6 | 40 |

> At a public observatory, $120$ first-time visitors volunteered for a study. Each was randomly assigned to use a printed star chart or a phone app to find a certain star cluster. The table shows the results; the difference in success rates is statistically significant. Which conclusion is best supported?

- **A)** For visitors like those in the study, using the app instead of the chart likely increases the chance of finding the cluster.
- **B)** For visitors like those in the study, using the chart instead of the app likely increases the chance of finding the cluster.
- **C)** Using the app is associated with finding the cluster, but the study does not show that the app increases the chance of finding it.
- **D)** For all stargazers, using the app instead of the chart likely increases the chance of finding the cluster.

**Answer: A**

Choice A is correct. Because the groups are different sizes, compare success rates, not counts. With the star chart, $\frac{44}{80} = 55\%$ of visitors found the cluster. With the phone app, $\frac{34}{40} = 85\%$ found it. So the app group had the higher success rate. The visitors were randomly assigned to a tool and the difference is statistically significant, so the difference can be attributed to the tool. However, the visitors were volunteers, not a random sample, so the conclusion applies only to visitors like those in the study.

Choice B is incorrect. This comes from comparing the counts $44$ and $34$ instead of the rates. The star chart group was twice as large, so it had more successes even though its success rate was lower.

Choice C is incorrect. The visitors were randomly assigned to the tools, so the study is an experiment, and a cause-and-effect conclusion is supported.

Choice D is incorrect. The visitors were volunteers at one observatory, not a random sample of all stargazers, so the result can't be generalized to all stargazers.

### M-0381 · Evaluating statistical claims: observational studies and experiments · hard

> A study of $500$ homes in one city found that, on average, homes with rooftop solar panels used less total electricity per month (from the panels and the power grid combined) than homes without panels. Which of the following could be a confounding variable that helps explain this association?

- **A)** Whether the household had already made energy-saving upgrades, such as better insulation, before the study
- **B)** The number of hours of sunlight the city received during the study
- **C)** The average monthly electricity use of all $500$ homes in the study
- **D)** The number of solar panels on each home that has panels

**Answer: A**

Choice A is correct. A confounding variable is related to both variables in the association, so it offers another explanation for the pattern. Households that care about saving energy are more likely to install solar panels, and their earlier upgrades, such as better insulation, also lower their electricity use. So the panel homes might use less electricity because of those upgrades, not because of the panels.

Choice B is incorrect. Every home in the study is in the same city, so the city's hours of sunlight are the same for homes with panels and homes without them. A variable that is the same for both groups can't explain a difference between them.

Choice C is incorrect. This is a single summary of the outcome being measured, electricity use, not a separate variable. It describes all $500$ homes together, so it can't explain why one group used less than the other.

Choice D is incorrect. This variable exists only for homes that have panels; homes without panels have no value for it. It describes the panels themselves, so it can't be an outside variable that explains the difference between homes with and without panels.

### M-0382 · Evaluating statistical claims: observational studies and experiments · hard

> Park staff randomly selected $400$ of the people who bought a Ridge Trail day pass last summer and emailed each of them a survey about a new parking fee. Only $160$ of them responded, and $120$ of those $160$ opposed the fee. Which statement must be true?

- **A)** About $75\%$ of all of last summer's day-pass buyers oppose the fee, because the $400$ people were selected at random.
- **B)** About $30\%$ of all of last summer's day-pass buyers oppose the fee, because $120$ of the $400$ people selected opposed it.
- **C)** At least $30\%$ and at most $75\%$ of the $400$ people selected oppose the fee.
- **D)** At least $30\%$ and at most $90\%$ of the $400$ people selected oppose the fee.

**Answer: D**

Choice D is correct. The $400$ people were chosen at random, but only the $160$ who chose to respond gave an answer. People who respond can differ from people who don't (for example, people with strong feelings about the fee may be more likely to reply), so the $75\%$ among the responders may not hold for the whole group. What the data do pin down is a range. Of the $400$ people, $120$ are known to oppose the fee, $160 - 120 = 40$ are known not to, and $400 - 160 = 240$ gave no answer. If none of the $240$ oppose the fee, $120$ of the $400$ do, which is $\frac{120}{400} = 30\%$. If all $240$ oppose it, $120 + 240 = 360$ of the $400$ do, which is $\frac{360}{400} = 90\%$. So no matter what the nonresponders think, at least $30\%$ and at most $90\%$ of the $400$ people oppose the fee.

Choice A is incorrect. Random selection makes the $400$ people a fair sample, but the $75\%$ comes only from the $160$ who chose to respond. With $240$ of the $400$ not answering, the responders may differ from the rest, so the percent among the $400$ could be anywhere from $30\%$ to $90\%$, not necessarily about $75\%$.

Choice B is incorrect. This treats every person who didn't respond as not opposing the fee. The $240$ nonresponders might oppose it, so $30\%$ is only the smallest possible percent among the $400$, not an estimate.

Choice C is incorrect. This assumes the nonresponders oppose the fee no more often than the responders did. Nothing in the data says that. If all $240$ nonresponders oppose the fee, the percent among the $400$ is $90\%$, which is greater than $75\%$.

### M-0383 · Evaluating statistical claims: observational studies and experiments · hard

> A phone company has $90{,}000$ customers, $30{,}000$ of whom are on its Basic plan. In a random sample of $600$ Basic plan customers, $70\%$ said they often run out of data before the end of the month. Which conclusion is best supported by the survey?

- **A)** About $70\%$ of the company's $90{,}000$ customers often run out of data before the end of the month.
- **B)** The result applies only to the $600$ customers surveyed, because they make up just $2\%$ of the Basic plan customers.
- **C)** Being on the Basic plan causes customers to run out of data more often than customers on the company's other plans.
- **D)** About $70\%$ of the company's Basic plan customers often run out of data before the end of the month.

**Answer: D**

Choice D is correct. The $600$ customers were chosen at random from the company's Basic plan customers, so the sample result can be generalized to all Basic plan customers. That is, about $70\%$ of the $30{,}000$ Basic plan customers often run out of data before the end of the month.

Choice A is incorrect. Only Basic plan customers could be chosen for the sample. The other $60{,}000$ customers are on other plans and may use data very differently, so the result can't be generalized to all $90{,}000$ customers.

Choice B is incorrect. A sample doesn't need to include a large share of the population. What matters is that it was chosen at random, and a random sample of $600$ is enough to estimate a percent for all Basic plan customers.

Choice C is incorrect. The survey included no customers on other plans, so it can't compare plans at all. Also, customers chose their own plans rather than being randomly assigned, so a cause-and-effect conclusion isn't supported.

### M-0384 · Evaluating statistical claims: observational studies and experiments · hard

*Table: Four Proposed Studies*

| Study | Students in the study | Students who get the reminder |
|---|---|---|
| 1 | 100 students who volunteer | 50 of the 100, chosen at random |
| 2 | 100 students chosen at random from all 1,200 | 50 of the 100, chosen at random |
| 3 | 100 students chosen at random from all 1,200 | The students among the 100 who sign up for it |
| 4 | All 300 students in grade 9 | 150 of the 300, chosen at random |

> A school of $1{,}200$ students wants to know whether a text reminder causes students to bring more recyclables to its recycling drive. The table describes four proposed studies. Which study would support a cause-and-effect conclusion that applies to all $1{,}200$ students?

- **A)** Study 1
- **B)** Study 2
- **C)** Study 3
- **D)** Study 4

**Answer: B**

Choice B is correct. Two things are needed. To conclude that the reminder causes a change, chance must decide who gets the reminder (random assignment). To apply that conclusion to all $1{,}200$ students, the students in the study must be chosen at random from all $1{,}200$ (random selection). Study 2 is the only study that does both: its $100$ students are a random sample of the whole school, and $50$ of them are randomly assigned to get the reminder.

Choice A is incorrect. Study 1 uses random assignment, so it could show cause and effect, but only for students who volunteer. Volunteers may care more about recycling than other students, so the conclusion can't be extended to the whole school.

Choice C is incorrect. Study 3 uses a random sample, but students choose whether to get the reminder. Students who sign up may already be more eager to recycle, so this study can show only an association, not cause and effect.

Choice D is incorrect. Study 4 uses random assignment, but only grade 9 students take part. The cause-and-effect conclusion applies to grade 9 students, not to all $1{,}200$ students at the school.

### M-0385 · Evaluating statistical claims: observational studies and experiments · hard

> A botanist ran two studies, each with $80$ basil seedlings. In Study 1, a gardener chose which $40$ seedlings would grow under a new lamp; the other $40$ grew under a standard lamp. In Study 2, a computer randomly chose the $40$ seedlings for the new lamp. In both studies, the seedlings under the new lamp grew taller on average. Which conclusion is supported?

- **A)** Only Study 2 supports the conclusion that the new lamp caused greater growth, and that conclusion applies only to the seedlings in Study 2.
- **B)** Both studies support the conclusion that the new lamp causes greater growth, because the two studies found the same result.
- **C)** Neither study supports a cause-and-effect conclusion, because neither study used a random sample of all basil seedlings.
- **D)** Only Study 2 supports the conclusion that the new lamp causes greater growth, and that conclusion applies to all basil seedlings.

**Answer: A**

Choice A is correct. A cause-and-effect conclusion needs random assignment: chance, not a person, decides which subjects get the treatment. Then the two groups are alike, on average, in every way except the treatment. In Study 2, a computer randomly chose which seedlings got the new lamp, so differences such as size or health were spread about evenly between the groups, and the extra growth can be credited to the lamp. In Study 1, the gardener chose the seedlings and may have (even without meaning to) given the new lamp to seedlings that were already healthier, so Study 1 shows only an association. To extend a result beyond the subjects in a study, the subjects must be randomly selected from a larger population. The seedlings in Study 2 weren't randomly selected from any larger group, so the conclusion applies only to those seedlings.

Choice B is incorrect. Getting the same result twice doesn't fix the problem in Study 1. Because the gardener chose which seedlings got the new lamp, Study 1 can show only an association, no matter what Study 2 found.

Choice C is incorrect. This mixes up random selection with random assignment. Random selection is what lets you generalize to a larger population, but random assignment is what supports a cause-and-effect conclusion, and Study 2 used random assignment.

Choice D is incorrect. Study 2 does support a cause-and-effect conclusion, but its seedlings weren't a random sample of all basil seedlings, so the conclusion can't be extended to all basil seedlings.

### M-0386 · Evaluating statistical claims: observational studies and experiments · hard

> A library has $12{,}000$ cardholders, and $3{,}000$ of them visited its east branch last month. A random sample of $150$ of those $3{,}000$ cardholders was surveyed, and $48$ said they would attend evening workshops. Which statement is best supported by the survey?

- **A)** About $3{,}840$ of the library's $12{,}000$ cardholders would attend evening workshops.
- **B)** About $960$ of the $3{,}000$ cardholders who visited the east branch last month would attend evening workshops.
- **C)** About $960$ of the library's $12{,}000$ cardholders would attend evening workshops.
- **D)** About $32\%$ of the adults who live in the library's town would attend evening workshops.

**Answer: B**

Choice B is correct. The sample was chosen at random from the $3{,}000$ cardholders who visited the east branch last month, so the results can be generalized to that group, and only that group. In the sample, $\frac{48}{150} = 0.32$, or $32\%$, said they would attend. Applying this to the whole group gives $0.32 \cdot 3{,}000 = 960$ cardholders.

Choice A is incorrect. This is $0.32 \cdot 12{,}000 = 3{,}840$, which applies the sample's rate to all cardholders. The $9{,}000$ cardholders who didn't visit the east branch had no chance of being surveyed, and their interest could be quite different.

Choice C is incorrect. The estimate of $960$ is for the east branch visitors only. Calling it the total for all $12{,}000$ cardholders assumes none of the other $9{,}000$ cardholders would attend, but the survey tells us nothing about them.

Choice D is incorrect. Only east branch visitors were sampled. Many adults in the town aren't cardholders or didn't visit the east branch last month, so the result can't be generalized to all adults in the town.

### M-0387 · Evaluating statistical claims: observational studies and experiments · hard

> A town's farmers market is open on Saturdays. To estimate the percent of the town's adults who would shop at a new Wednesday market, the manager surveyed the first $200$ adult shoppers at one Saturday market, and $62\%$ said they would. Which statement about this estimate is most likely true?

- **A)** It probably overestimates the percent for all of the town's adults, because people already shopping at the market are likely more interested in a farmers market than other adults are.
- **B)** It is probably accurate, because $200$ adults is a large enough sample to represent the town's adults.
- **C)** It is probably accurate, because the shoppers were picked in the order they arrived rather than by the manager, so the sample is random.
- **D)** It can't be used to estimate anything, because the shoppers weren't randomly assigned to a Wednesday market or a Saturday market.

**Answer: A**

Choice A is correct. The manager surveyed a convenience sample: only adults who were already shopping at the farmers market could be chosen. These adults have shown they like farmers markets, so they are more likely than a typical adult in the town to say they would shop at a new one. Adults who never come to the market had no chance of being surveyed. So $62\%$ is probably higher than the true percent for all of the town's adults.

Choice B is incorrect. A larger sample doesn't fix a sample that was chosen in a biased way. Surveying more market shoppers would still leave out the adults who don't shop at the market.

Choice C is incorrect. Taking the first $200$ shoppers to arrive isn't a random sample of the town's adults. Only people at the market that morning could be chosen, and everyone else in the town had no chance.

Choice D is incorrect. Random assignment is needed to show cause and effect in an experiment. Estimating a percent calls for a random sample, not random assignment, so the problem with this survey is how the shoppers were selected.

### M-0388 · Evaluating statistical claims: observational studies and experiments · hard

> A transit agency surveyed a random sample of $400$ riders of its Blue Line. On average, riders who used the agency's trip-planning app reported waiting less time on platforms than riders who did not use the app. Which conclusion is best supported by the survey?

- **A)** Using the app causes Blue Line riders to wait less time on platforms.
- **B)** Using the app is associated with waiting less time on platforms, but only among the $400$ riders surveyed.
- **C)** Among all Blue Line riders, using the app is associated with waiting less time on platforms.
- **D)** Using the app causes the $400$ riders surveyed to wait less time on platforms, but the result doesn't apply to other Blue Line riders.

**Answer: C**

Choice C is correct. The agency didn't assign anyone to use the app; riders decided for themselves. That makes this an observational study, so it can show an association between using the app and waiting less, but not that the app causes the shorter waits. For example, riders who use the app might also plan their trips more carefully in other ways. Because the $400$ riders were a random sample of Blue Line riders, the association seen in the sample can be generalized to all Blue Line riders.

Choice A is incorrect. A cause-and-effect conclusion needs random assignment to use or not use the app. Here riders chose for themselves, so the survey shows only an association.

Choice B is incorrect. The riders were a random sample of Blue Line riders, so the association can be generalized to all Blue Line riders, not just the $400$ who were surveyed.

Choice D is incorrect. This reverses what each design feature allows. Being randomly sampled lets the result be generalized to all Blue Line riders, and without random assignment, no cause-and-effect conclusion is supported, even for the riders who were surveyed.

### M-0389 · Evaluating statistical claims: observational studies and experiments · hard

> An aquarium raises $120$ young clownfish in separate tanks: $60$ in Room 1 and $60$ in Room 2. Room 1 is kept slightly warmer, which may affect growth. Staff want to know whether a new food causes faster growth than the current food. Which plan is most appropriate?

- **A)** In each room, staff choose $30$ fish to get the new food, and the other $30$ get the current food. Compare mean growth of the two food groups.
- **B)** Flip a coin to decide which room gets the new food. All $60$ fish in that room get the new food, and all $60$ in the other room get the current food. Compare mean growth.
- **C)** In each room, randomly assign $30$ fish to the new food and $30$ to the current food, with all other care the same. Compare mean growth of the two food groups.
- **D)** Randomly select $30$ fish from each room and switch them to the new food for a month. Compare their growth that month with their own growth the month before.

**Answer: C**

Choice C is correct. A cause-and-effect conclusion needs two things: the food must be the only planned difference between the groups, and chance, not people, must decide which fish get which food. In this plan, each room puts $30$ fish in each food group, so the warmer room adds the same number of fish to both groups and room temperature can't create a difference between them. Within each room, random assignment makes the two groups alike, on average, in size, health and everything else. So if the new-food group grows faster, the difference can be credited to the food.

Choice A is incorrect. Splitting each room evenly handles the temperature, but the staff choose the fish. Even without meaning to, they might pick fish that are healthier or more active, which could grow faster on any food. Random assignment is needed to rule that out.

Choice B is incorrect. The coin flip is random, but it makes only one choice: which room. However the coin lands, every new-food fish is in one room and every current-food fish is in the other, so food and room temperature are completely tied together. A difference in growth could come from the temperature instead of the food. Random assignment balances the groups only when chance decides for many separate fish.

Choice D is incorrect. Using each fish as its own comparison seems to remove differences between fish, but young fish grow at different rates as they age, and other things can change from one month to the next. With no group on the current food during the same month, a difference could come from the timing instead of the food.

### M-0390 · Evaluating statistical claims: observational studies and experiments · hard

> A lab has $600$ dishes of one strain of bacteria. A technician randomly selected $80$ of the dishes and randomly assigned $40$ of them to be kept at $37^\circ\text{C}$ and the other $40$ at $30^\circ\text{C}$. After $18$ hours, the $37^\circ\text{C}$ dishes had more colonies, on average. Which conclusion is most appropriate?

- **A)** Keeping dishes at $37^\circ\text{C}$ rather than $30^\circ\text{C}$ causes more colony growth for all strains of bacteria.
- **B)** Keeping dishes at $37^\circ\text{C}$ rather than $30^\circ\text{C}$ causes more colony growth, on average, for the lab's $600$ dishes of this strain.
- **C)** Keeping dishes at $37^\circ\text{C}$ is associated with more colony growth for the lab's $600$ dishes of this strain, but it can't be concluded that the temperature causes the growth.
- **D)** Keeping dishes at $37^\circ\text{C}$ rather than $30^\circ\text{C}$ causes more colony growth, but only for the $80$ dishes in the study.

**Answer: B**

Choice B is correct. The study used chance twice. First, the $80$ dishes were randomly selected from the lab's $600$ dishes, so the results can be generalized to all $600$ dishes. Second, the dishes were randomly assigned to the two temperatures, so the extra colony growth can be credited to the temperature. Together, these support the conclusion that keeping dishes at $37^\circ\text{C}$ rather than $30^\circ\text{C}$ causes more growth, on average, for the lab's $600$ dishes of this strain.

Choice A is incorrect. Only one strain was studied, and only the lab's dishes of that strain could be selected. The result can't be extended to all strains of bacteria, which may respond to temperature differently.

Choice C is incorrect. This ignores the random assignment. Because chance decided which dishes were kept at each temperature, a cause-and-effect conclusion is supported.

Choice D is incorrect. This ignores the random selection. Because the $80$ dishes were a random sample of the $600$, the conclusion applies to all $600$ dishes, not just the $80$ in the study.

## Area and volume (M-0391 to M-0420)

### M-0391 · Area and volume · easy

> A right circular cylinder has a volume of $72\pi$ cubic centimeters and a radius of $3$ centimeters. What is the height of the cylinder, in centimeters?

**Answer (grid-in): 8**

The volume of a cylinder is $V = \pi r^2 h$. Substituting the given values gives $72\pi = \pi(3)^2 h$, or $72\pi = 9\pi h$. Dividing both sides by $9\pi$ gives $h = 8$. The height of the cylinder is $8$ centimeters.

### M-0392 · Area and volume · easy

*Figure: Triangle ABC with height AD.* Triangle ABC with base BC along the bottom and vertex A at the top. Sides AB and AC are each labeled 10, and base BC is labeled 12. A dashed segment AD goes from A straight down to point D on BC, with a right-angle mark at D, and AD is labeled 8.

> In the figure, $AB = AC = 10$, $BC = 12$, and $\overline{AD}$ is perpendicular to $\overline{BC}$, with $AD = 8$. What is the area of triangle $ABC$?

- **A)** $40$
- **B)** $48$
- **C)** $60$
- **D)** $96$

**Answer: B**

Choice B is correct. The area of a triangle is $\frac{1}{2}bh$, where $b$ is the length of a base and $h$ is the height drawn to that base. Segment $\overline{AD}$ is perpendicular to $\overline{BC}$, so it is the height to base $\overline{BC}$. With $b = BC = 12$ and $h = AD = 8$, the area is $\frac{1}{2}(12)(8) = 48$ square units.

Choice A is incorrect. This is $\frac{1}{2}(10)(8)$, which uses side $AB = 10$ as the base. The height $AD$ is drawn to side $\overline{BC}$, so the base that goes with it is $BC = 12$.

Choice C is incorrect. This is $\frac{1}{2}(12)(10)$, which uses the slanted side $AB = 10$ as the height. The height must be perpendicular to the base, so it is $AD = 8$.

Choice D is incorrect. This is $(12)(8)$, the base times the height without the factor of $\frac{1}{2}$. That product is the area of a rectangle, which is twice the area of the triangle.

### M-0393 · Area and volume · easy

*Figure: Trapezoid-shaped flower bed.* A trapezoid with a top side labeled 8 m and a parallel bottom side labeled 14 m. A dashed vertical segment from the left end of the top side down to the bottom side, with a right-angle mark, is labeled 5 m.

> A community garden has a flower bed shaped like the trapezoid shown. Its parallel sides are $8$ meters and $14$ meters long, and the distance between them is $5$ meters. What is the area of the flower bed, in square meters?

**Answer (grid-in): 55**

The area of a trapezoid is $\frac{1}{2}(b_1 + b_2)h$, where $b_1$ and $b_2$ are the lengths of the parallel sides and $h$ is the distance between them. The area is $\frac{1}{2}(8 + 14)(5) = \frac{1}{2}(22)(5) = 55$ square meters. Another way to see this: the trapezoid splits into an $8$ by $5$ rectangle with area $40$ square meters and two right triangles, each $5$ meters tall, whose bases add up to $14 - 8 = 6$ meters. Together the triangles have area $\frac{1}{2}(6)(5) = 15$ square meters, and $40 + 15 = 55$ square meters.

### M-0394 · Area and volume · easy

> A rectangle has an area of $54$ square centimeters and a length of $9$ centimeters. What is the perimeter of the rectangle, in centimeters?

- **A)** $6$
- **B)** $15$
- **C)** $30$
- **D)** $108$

**Answer: C**

Choice C is correct. The area of a rectangle is its length times its width, so $9w = 54$. Dividing both sides by $9$ gives $w = 6$ centimeters. The perimeter is $2(9) + 2(6) = 18 + 12 = 30$ centimeters.

Choice A is incorrect. This is the width of the rectangle. The question asks for the perimeter, which takes one more step.

Choice B is incorrect. This is $9 + 6$, the sum of one length and one width. A rectangle has two lengths and two widths, so this sum must be doubled.

Choice D is incorrect. This comes from subtracting instead of dividing to find the width: $54 - 9 = 45$, and then $2(9) + 2(45) = 108$. The width is the area divided by the length.

### M-0395 · Area and volume · easy

*Figure: Rectangle with a square removed.* A shaded rectangle with its top side labeled 12 and its left side labeled 8. Inside the rectangle is an unshaded square whose top side and right side are each labeled 4. The shaded region is the part of the rectangle outside the square.

> The figure shows a square with side length $4$ inside a rectangle that is $12$ units long and $8$ units wide. What is the area of the shaded region?

- **A)** $80$
- **B)** $92$
- **C)** $96$
- **D)** $112$

**Answer: A**

Choice A is correct. The area of the rectangle is $(12)(8) = 96$ square units, and the area of the square is $4^2 = 16$ square units. The shaded region is the rectangle with the square removed, so its area is $96 - 16 = 80$ square units.

Choice B is incorrect. This is $96 - 4$, which subtracts the side length of the square instead of its area.

Choice C is incorrect. This is the area of the whole rectangle. The area of the unshaded square must be subtracted.

Choice D is incorrect. This is $96 + 16$, which adds the area of the square instead of subtracting it.

### M-0396 · Area and volume · easy

> A rectangular swimming pool is $25$ meters long and $10$ meters wide and has a uniform depth of $2$ meters. One cubic meter holds $1{,}000$ liters of water. How many liters of water are needed to fill the pool completely?

- **A)** $500$
- **B)** $250{,}000$
- **C)** $500{,}000$
- **D)** $640{,}000$

**Answer: C**

Choice C is correct. The volume of the pool is its length times its width times its depth: $(25)(10)(2) = 500$ cubic meters. Each cubic meter holds $1{,}000$ liters, so filling the pool takes $500 \cdot 1{,}000 = 500{,}000$ liters of water.

Choice A is incorrect. This is the volume of the pool in cubic meters. It still has to be converted to liters by multiplying by $1{,}000$.

Choice B is incorrect. This is $(25)(10)(1{,}000)$, which uses the area of the bottom of the pool and leaves out the depth of $2$ meters.

Choice D is incorrect. This is $1{,}000$ times $2(250 + 50 + 20) = 640$, the total area of all six faces of a box with these dimensions. The amount of water depends on the volume of the pool, not on surface area.

### M-0397 · Area and volume · easy

*Figure: Rectangular prism.* A rectangular box drawn in three dimensions. The bottom front edge is labeled 5 cm, the vertical front edge is labeled 3 cm, and the bottom edge going back from the front right corner is labeled 4 cm. Hidden edges are dashed.

> The figure shows a right rectangular prism that is $5$ centimeters long, $4$ centimeters deep, and $3$ centimeters tall. What is the total surface area of the prism, in square centimeters?

- **A)** $47$
- **B)** $54$
- **C)** $60$
- **D)** $94$

**Answer: D**

Choice D is correct. A rectangular prism has $6$ faces that come in $3$ matching pairs. The top and bottom are $5$ by $4$, the front and back are $5$ by $3$, and the two ends are $4$ by $3$, so the pairs have face areas of $20$, $15$, and $12$ square centimeters. The total surface area is $2(20) + 2(15) + 2(12) = 40 + 30 + 24 = 94$ square centimeters.

Choice A is incorrect. This is $20 + 15 + 12$, the area of only one face from each pair. Each pair has two matching faces, so this sum must be doubled.

Choice B is incorrect. This is $2(15) + 2(12)$, the area of the four side faces only. It leaves out the top and bottom faces, which have a combined area of $2(20) = 40$ square centimeters.

Choice C is incorrect. This is $(5)(4)(3)$, the volume of the prism in cubic centimeters, not its surface area.

### M-0398 · Area and volume · easy

> A right rectangular prism has a length of $6$ inches, a width of $4$ inches, and a height of $2.5$ inches. What is the volume of the prism, in cubic inches?

**Answer (grid-in): 60**

The volume of a right rectangular prism is its length times its width times its height: $V = (6)(4)(2.5) = (24)(2.5) = 60$. The volume of the prism is $60$ cubic inches.

### M-0399 · Area and volume · easy

> Each edge of a cube is doubled in length to make a larger cube. The volume of the larger cube is how many times the volume of the original cube?

- **A)** $2$
- **B)** $4$
- **C)** $6$
- **D)** $8$

**Answer: D**

Choice D is correct. If the original cube has edge length $s$, its volume is $s^3$. The larger cube has edge length $2s$, so its volume is $(2s)^3 = 8s^3$. The volume of the larger cube is $8$ times the volume of the original cube.

Choice A is incorrect. This is the factor by which each edge length changes. Volume depends on three dimensions, so the factor of $2$ is applied three times.

Choice B is incorrect. This is $2^2$, the factor by which the area of each face changes. Volume adds a third dimension, so the factor is $2^3$.

Choice C is incorrect. This is $2 \cdot 3$, which multiplies the scale factor by the number of dimensions instead of raising it to the third power.

### M-0400 · Area and volume · easy

> A right circular cone has a base with a diameter of $6$ centimeters and a height of $10$ centimeters. What is the volume of the cone, in cubic centimeters?

- **A)** $30\pi$
- **B)** $90\pi$
- **C)** $100\pi$
- **D)** $120\pi$

**Answer: A**

Choice A is correct. The volume of a cone is $V = \frac{1}{3}\pi r^2 h$. The diameter of the base is $6$ centimeters, so the radius is $r = \frac{6}{2} = 3$ centimeters. Then $V = \frac{1}{3}\pi(3)^2(10) = \frac{1}{3}\pi(90) = 30\pi$ cubic centimeters.

Choice B is incorrect. This is $\pi(3)^2(10)$, the volume of a cylinder with the same radius and height. The volume of a cone includes a factor of $\frac{1}{3}$.

Choice C is incorrect. This is $\frac{1}{3}\pi(10)^2(3)$, which switches the radius and the height.

Choice D is incorrect. This is $\frac{1}{3}\pi(6)^2(10)$, which uses the diameter, $6$, as the radius. The radius is half the diameter.

### M-0401 · Area and volume · medium

> A solid is made by joining a right circular cone and a hemisphere so that the flat face of the hemisphere exactly covers the base of the cone. The cone has a base radius of $3$ centimeters and a height of $7$ centimeters. What is the volume, in cubic centimeters, of the solid?

- **A)** $21\pi$
- **B)** $39\pi$
- **C)** $57\pi$
- **D)** $81\pi$

**Answer: B**

Choice B is correct. The solid is a cone plus a hemisphere, and both have a radius of $3$ centimeters. The volume of the cone is $\frac{1}{3}\pi r^2 h = \frac{1}{3}\pi(3)^2(7) = 21\pi$ cubic centimeters. A hemisphere is half of a sphere, so its volume is $\frac{1}{2} \cdot \frac{4}{3}\pi r^3 = \frac{2}{3}\pi(3)^3 = 18\pi$ cubic centimeters. The volume of the solid is $21\pi + 18\pi = 39\pi$ cubic centimeters.

Choice A is incorrect. This is the volume of the cone alone. It leaves out the hemisphere.

Choice C is incorrect. This adds the volume of a whole sphere, $\frac{4}{3}\pi(3)^3 = 36\pi$, to the cone instead of the volume of half a sphere.

Choice D is incorrect. This leaves out the $\frac{1}{3}$ in the cone formula, using $\pi(3)^2(7) = 63\pi$ for the cone, and then adds the hemisphere's $18\pi$.

### M-0402 · Area and volume · medium

*Figure: L-shaped figure.* An L-shaped figure in which every pair of adjacent sides is perpendicular. The bottom side is labeled 14, the right side is labeled 6, the top side is labeled 8, and the left side is labeled 10. The right side is shorter than the left side, so a rectangular corner is missing from the upper right. The two sides that form the missing corner are not labeled.

> In the figure shown, every pair of adjacent sides is perpendicular. The side lengths shown are in centimeters. What is the area, in square centimeters, of the figure?

- **A)** $104$
- **B)** $116$
- **C)** $140$
- **D)** $164$

**Answer: B**

Choice B is correct. Draw a horizontal segment that splits the figure into two rectangles. The bottom rectangle is $14$ cm long and $6$ cm tall, so its area is $14 \cdot 6 = 84$ square centimeters. The top rectangle is $8$ cm wide, and its height is the left side minus the right side, $10 - 6 = 4$ cm, so its area is $8 \cdot 4 = 32$ square centimeters. The total area is $84 + 32 = 116$ square centimeters. You can check this another way: the $14$ by $10$ rectangle around the figure has area $140$, and the missing corner is $14 - 8 = 6$ cm wide and $10 - 6 = 4$ cm tall, so the area is $140 - 24 = 116$.

Choice A is incorrect. This is $140 - 36$, which treats the missing corner as a $6$ by $6$ square. The corner is $6$ cm wide, but it is only $10 - 6 = 4$ cm tall.

Choice C is incorrect. This is the area of the whole $14$ by $10$ rectangle around the figure. The missing corner was never subtracted.

Choice D is incorrect. This is $14 \cdot 6 + 8 \cdot 10 = 84 + 80$. Those two rectangles overlap in an $8$ by $6$ region, so that region was counted twice.

### M-0403 · Area and volume · medium

*Figure: Shaded region between two circles.* Two circles with the same center. The region between the two circles is shaded, and the inside of the smaller circle is not shaded. A radius of the larger circle is drawn and labeled 6. A diameter of the smaller circle is drawn and labeled 4.

> The figure shows two circles with the same center. The larger circle has a radius of $6$ inches, and the smaller circle has a diameter of $4$ inches. What is the area, in square inches, of the shaded region?

- **A)** $8\pi$
- **B)** $16\pi$
- **C)** $20\pi$
- **D)** $32\pi$

**Answer: D**

Choice D is correct. The shaded region is the larger circle with the smaller circle removed. The larger circle has area $\pi(6)^2 = 36\pi$ square inches. The smaller circle has radius $\frac{4}{2} = 2$ inches, so its area is $\pi(2)^2 = 4\pi$ square inches. The area of the shaded region is $36\pi - 4\pi = 32\pi$ square inches.

Choice A is incorrect. This is $12\pi - 4\pi$, the difference of the two circumferences, not the two areas.

Choice B is incorrect. This is $\pi(6 - 2)^2$, which subtracts the radii before squaring. Each circle's area must be found first, and then the areas are subtracted.

Choice C is incorrect. This is $36\pi - 16\pi$, which uses the diameter of the smaller circle, $4$ inches, as its radius.

### M-0404 · Area and volume · medium

> Right circular cylinders P and Q are similar. The total surface area of cylinder Q is $9$ times the total surface area of cylinder P. The volume of cylinder P is $40$ cubic centimeters. What is the volume, in cubic centimeters, of cylinder Q?

- **A)** $120$
- **B)** $360$
- **C)** $1{,}080$
- **D)** $3{,}240$

**Answer: C**

Choice C is correct. When every length of a solid is multiplied by a scale factor $k$, its surface area is multiplied by $k^2$ and its volume is multiplied by $k^3$. Here $k^2 = 9$, so $k = 3$. The volume of cylinder Q is $3^3 = 27$ times the volume of cylinder P, which is $27 \cdot 40 = 1{,}080$ cubic centimeters.

Choice A is incorrect. This multiplies the volume by the length scale factor, $3$, instead of by $3^3 = 27$.

Choice B is incorrect. This multiplies the volume by $9$, the surface area ratio. Volume grows faster than surface area when lengths are scaled up.

Choice D is incorrect. This multiplies the volume by $9^2 = 81$, squaring the surface area ratio instead of cubing the length scale factor.

### M-0405 · Area and volume · medium

> The radius of a sphere is increased by $50\%$. By what percent does the volume of the sphere increase?

- **A)** $50\%$
- **B)** $125\%$
- **C)** $237.5\%$
- **D)** $337.5\%$

**Answer: C**

Choice C is correct. Increasing the radius by $50\%$ multiplies it by $1.5$. The volume of a sphere is $V = \frac{4}{3}\pi r^3$, so the new volume is $\frac{4}{3}\pi(1.5r)^3 = 1.5^3 \cdot \frac{4}{3}\pi r^3 = 3.375 \cdot \frac{4}{3}\pi r^3$. The new volume is $3.375$ times the original volume, which is an increase of $3.375 - 1 = 2.375$, or $237.5\%$.

Choice A is incorrect. This assumes the volume increases by the same percent as the radius. Volume depends on the cube of the radius, so it grows much faster.

Choice B is incorrect. This uses $1.5^2 = 2.25$, an increase of $125\%$. That is how an area changes when lengths are multiplied by $1.5$, not how a volume changes.

Choice D is incorrect. The new volume is $337.5\%$ of the original volume, but the increase is $337.5\% - 100\% = 237.5\%$.

### M-0406 · Area and volume · medium

*Figure: Trapezoid with two right angles.* A trapezoid with a horizontal top side, a horizontal bottom side, and a vertical left side. Right-angle marks are at the top left and bottom left corners. The top side is labeled 10, the bottom side is labeled 16, and the slanted right side is labeled 10. The left side is not labeled.

> The figure shows a trapezoid with two right angles. The side lengths shown are in inches. What is the area, in square inches, of the trapezoid?

- **A)** $104$
- **B)** $128$
- **C)** $130$
- **D)** $208$

**Answer: A**

Choice A is correct. The two right angles show that the left side is perpendicular to both the top and bottom sides. So the top and bottom sides are the parallel bases, and the left side is the height. Draw a vertical segment down from the top right corner. This makes a right triangle whose hypotenuse is the slanted side, $10$ inches, and whose horizontal leg is $16 - 10 = 6$ inches. By the Pythagorean theorem, the height is $\sqrt{10^2 - 6^2} = \sqrt{64} = 8$ inches. The area of the trapezoid is $\frac{1}{2}(10 + 16)(8) = 104$ square inches.

Choice B is incorrect. This is $10 \cdot 8 + 6 \cdot 8 = 80 + 48$. The trapezoid was split into a rectangle and a right triangle, but the triangle's area was not multiplied by $\frac{1}{2}$.

Choice C is incorrect. This uses the slanted side, $10$ inches, as the height: $\frac{1}{2}(10 + 16)(10) = 130$. The height must be perpendicular to the bases.

Choice D is incorrect. This is $(10 + 16)(8)$, which leaves out the factor of $\frac{1}{2}$ in the area formula for a trapezoid.

### M-0407 · Area and volume · medium

> A right rectangular prism has a length of $8$ inches, a width of $5$ inches, and a volume of $120$ cubic inches. What is the total surface area, in square inches, of the prism?

**Answer (grid-in): 158**

The volume of a rectangular prism is length times width times height, so $8 \cdot 5 \cdot h = 120$. This gives $40h = 120$, so the height is $h = 3$ inches. The prism has three pairs of matching faces: two $8$ by $5$ faces, two $8$ by $3$ faces, and two $5$ by $3$ faces. The total surface area is $2(8 \cdot 5) + 2(8 \cdot 3) + 2(5 \cdot 3) = 80 + 48 + 30 = 158$ square inches.

### M-0408 · Area and volume · medium

*Figure: Right circular cone.* A right circular cone. A dashed diameter across the circular base is labeled 12. The slanted side from the tip of the cone to the edge of the base is labeled 10. A dashed segment from the tip straight down to the center of the base meets the diameter at a right angle and is not labeled.

> The right circular cone shown has a base diameter of $12$ centimeters and a slant height of $10$ centimeters. What is the volume, in cubic centimeters, of the cone?

- **A)** $96\pi$
- **B)** $120\pi$
- **C)** $288\pi$
- **D)** $384\pi$

**Answer: A**

Choice A is correct. The radius is half the diameter, $\frac{12}{2} = 6$ centimeters. The height, the radius, and the slant height form a right triangle with the slant height as the hypotenuse, so the height is $\sqrt{10^2 - 6^2} = \sqrt{64} = 8$ centimeters. The volume of a cone is $V = \frac{1}{3}\pi r^2 h = \frac{1}{3}\pi(6)^2(8) = 96\pi$ cubic centimeters.

Choice B is incorrect. This uses the slant height, $10$ centimeters, as the height: $\frac{1}{3}\pi(6)^2(10) = 120\pi$. The height of a cone is measured straight up from the center of the base to the tip.

Choice C is incorrect. This is $\pi(6)^2(8)$, which leaves out the factor of $\frac{1}{3}$ in the volume formula for a cone.

Choice D is incorrect. This uses the diameter, $12$ centimeters, in place of the radius in the volume formula: $\frac{1}{3}\pi(12)^2(8) = 384\pi$.

### M-0409 · Area and volume · medium

> A cylindrical water storage tank has an inside diameter of $6$ meters and an inside height of $4$ meters. One cubic meter is equal to $1{,}000$ liters. Which of the following is closest to the number of liters of water the tank holds when it is full?

- **A)** $113$
- **B)** $37{,}700$
- **C)** $75{,}400$
- **D)** $113{,}100$

**Answer: D**

Choice D is correct. The radius of the tank is half its diameter, $\frac{6}{2} = 3$ meters. The volume of a cylinder is $V = \pi r^2 h$, so the tank holds $\pi(3)^2(4) = 36\pi \approx 113.1$ cubic meters. Each cubic meter is $1{,}000$ liters, so the tank holds about $113.1 \cdot 1{,}000 = 113{,}100$ liters.

Choice A is incorrect. This is the volume in cubic meters, about $113$. It was never converted to liters.

Choice B is incorrect. This uses the cone formula, $\frac{1}{3}\pi r^2 h = 12\pi \approx 37.7$ cubic meters, or about $37{,}700$ liters. The tank is a cylinder, so there is no factor of $\frac{1}{3}$.

Choice C is incorrect. This starts from $2\pi r h = 24\pi \approx 75.4$, which is the area of the curved side of the tank in square meters, not its volume, and then multiplies by $1{,}000$.

### M-0410 · Area and volume · medium

> A crew building a bridge pours a concrete deck section shaped like a rectangular prism. The section is $30$ meters long, $8$ meters wide, and $20$ centimeters thick. How many cubic meters of concrete are needed for this section?

**Answer (grid-in): 48**

All three dimensions must be in the same unit. Since $1$ meter is $100$ centimeters, a thickness of $20$ centimeters is $\frac{20}{100} = 0.2$ meter. The section is a rectangular prism, so its volume is $30 \cdot 8 \cdot 0.2 = 48$ cubic meters.

### M-0411 · Area and volume · hard

*Table: Monthly rainfall at a farm*

| Month | Rainfall (millimeters) |
|---|---|
| March | 38 |
| April | 45 |
| May | 52 |
| June | 25 |

> The table shows a farm's rainfall from March through June. All rain on a flat $40$-square-meter roof drained into a tank shaped like a rectangular prism with a $5$-square-meter base. The tank was empty on March 1, and no water left it. How deep, in centimeters, was the water at the end of June?

- **A)** $1.28$
- **B)** $12.8$
- **C)** $16$
- **D)** $128$

**Answer: D**

Choice D is correct. The total rainfall over the four months is $38 + 45 + 52 + 25 = 160$ millimeters, which is $0.16$ meter. Rain that falls to a depth of $0.16$ meter on a roof with an area of $40$ square meters has a volume of $40 \cdot 0.16 = 6.4$ cubic meters. In the tank, that water spreads over a base of $5$ square meters, so its depth $d$, in meters, satisfies $5d = 6.4$, which gives $d = 1.28$. That is $1.28 \cdot 100 = 128$ centimeters.

Choice A is incorrect. This is the depth in meters; it wasn't converted to centimeters.

Choice B is incorrect. This comes from converting $160$ millimeters to centimeters by dividing by $100$ instead of by $10$.

Choice C is incorrect. This is the total rainfall in centimeters. The water would be this deep only if the tank's base were as large as the roof; the roof is $8$ times as large as the base, so the water is $8$ times as deep.

### M-0412 · Area and volume · hard

> A right circular cylinder has a height of $6$ centimeters. Its volume, in cubic centimeters, is numerically equal to its total surface area, in square centimeters, including both bases. The volume of the cylinder is $k\pi$ cubic centimeters. What is the value of $k$?

**Answer (grid-in): 54**

Let $r$ be the radius of the cylinder, in centimeters. The volume is $\pi r^2(6) = 6\pi r^2$. The total surface area is the two circular bases plus the lateral surface: $2\pi r^2 + 2\pi r(6) = 2\pi r^2 + 12\pi r$. Since these are numerically equal, $6\pi r^2 = 2\pi r^2 + 12\pi r$, so $4\pi r^2 = 12\pi r$. The radius is positive, so dividing both sides by $4\pi r$ gives $r = 3$. The volume is then $\pi(3^2)(6) = 54\pi$ cubic centimeters, so $k = 54$. To check, the total surface area is $2\pi(3^2) + 12\pi(3) = 18\pi + 36\pi = 54\pi$ square centimeters, which matches the volume.

### M-0413 · Area and volume · hard

> Two square pyramids are similar. The total surface area of the larger pyramid is $2.25$ times the total surface area of the smaller pyramid. The volume of the larger pyramid is $162$ cubic centimeters. What is the volume, in cubic centimeters, of the smaller pyramid?

- **A)** $32$
- **B)** $48$
- **C)** $72$
- **D)** $108$

**Answer: B**

Choice B is correct. When every length of a solid is multiplied by a scale factor $s$, its surface area is multiplied by $s^2$ and its volume is multiplied by $s^3$. The larger pyramid's surface area is $2.25$ times the smaller one's, so $s^2 = 2.25$ and $s = 1.5$. That means the larger pyramid's volume is $1.5^3 = 3.375$ times the smaller pyramid's volume. If $V$ is the smaller pyramid's volume, then $3.375V = 162$, so $V = \frac{162}{3.375} = 48$ cubic centimeters.

Choice A is incorrect. This divides $162$ by $2.25^2 = 5.0625$, squaring the surface area factor instead of cubing the length factor.

Choice C is incorrect. This divides $162$ by $2.25$, treating volume as if it changes by the same factor as surface area.

Choice D is incorrect. This divides $162$ by $1.5$, the scale factor for lengths, instead of by $1.5^3$.

### M-0414 · Area and volume · hard

> A right circular cone and a sphere have equal volumes. The radius of the base of the cone is twice the radius of the sphere. If $h$ is the height of the cone and $r$ is the radius of the base of the cone, what is the value of $\frac{h}{r}$?

**Answer (grid-in): 1/2 (or .5, 0.5)**

Let $s$ be the radius of the sphere, so the radius of the cone's base is $r = 2s$. The volume of the cone is $\frac{1}{3}\pi r^2 h = \frac{1}{3}\pi (2s)^2 h = \frac{4}{3}\pi s^2 h$. The volume of the sphere is $\frac{4}{3}\pi s^3$. Setting the two volumes equal gives $\frac{4}{3}\pi s^2 h = \frac{4}{3}\pi s^3$, and dividing both sides by $\frac{4}{3}\pi s^2$ gives $h = s$. So the height of the cone equals the radius of the sphere, which is half the radius of the cone's base: $\frac{h}{r} = \frac{s}{2s} = \frac{1}{2}$, or $0.5$.

### M-0415 · Area and volume · hard

> A right triangle has a hypotenuse of length $10$ and an area of $12$. What is the perimeter of the triangle?

- **A)** $2\sqrt{37}$
- **B)** $20$
- **C)** $10 + 2\sqrt{31}$
- **D)** $10 + 2\sqrt{37}$

**Answer: D**

Choice D is correct. Let $a$ and $b$ be the lengths of the legs. By the Pythagorean theorem, $a^2 + b^2 = 10^2 = 100$. The legs are a base and height of the triangle, so its area is $\frac{1}{2}ab = 12$, which gives $ab = 24$. You don't need $a$ and $b$ separately, only their sum: $(a + b)^2 = a^2 + 2ab + b^2 = 100 + 2(24) = 148$. Since $a + b$ is positive, $a + b = \sqrt{148} = 2\sqrt{37}$. The perimeter is $a + b + 10 = 10 + 2\sqrt{37}$.

Choice A is incorrect. This is $a + b$, the sum of the two legs; it leaves out the hypotenuse.

Choice B is incorrect. This assumes $(a + b)^2 = a^2 + b^2$, which leaves out the $2ab$ term and gives $a + b = 10$.

Choice C is incorrect. This uses $ab = 12$, leaving out the $\frac{1}{2}$ in the area formula, so $(a + b)^2 = 100 + 24 = 124$ and $a + b = 2\sqrt{31}$.

### M-0416 · Area and volume · hard

*Figure: Trapezoid ABCD with diagonal AC.* Trapezoid ABCD. Vertices A and B are on the shorter top side, and vertices D and C are on the longer bottom side, with A above and to the right of D and B above and to the left of C. Top side AB is labeled k, and bottom side DC is labeled 3k. Diagonal AC is drawn from vertex A to vertex C.

> In the figure, $ABCD$ is a trapezoid with $\overline{AB}$ parallel to $\overline{DC}$, where $AB = k$ and $DC = 3k$ for some positive constant $k$. Diagonal $\overline{AC}$ divides the trapezoid into two triangles. The area of triangle $ACD$ is $36$ square units. What is the area of trapezoid $ABCD$, in square units?

- **A)** $12$
- **B)** $48$
- **C)** $72$
- **D)** $96$

**Answer: B**

Choice B is correct. Let $h$ be the distance between the parallel sides $\overline{AB}$ and $\overline{DC}$. In triangle $ACD$, use $\overline{DC}$ as the base. Vertex $A$ lies on $\overline{AB}$, so the height of the triangle is also $h$. Its area is $\frac{1}{2}(3k)h = 36$, so $kh = 24$. The area of the trapezoid is $\frac{1}{2}(AB + DC)h = \frac{1}{2}(k + 3k)h = 2kh = 2(24) = 48$. Another way to see it: triangle $ABC$ has the same height as triangle $ACD$ and a base one-third as long, so its area is $\frac{36}{3} = 12$, and the trapezoid's area is $36 + 12 = 48$.

Choice A is incorrect. This is the area of triangle $ABC$ alone, the other piece of the trapezoid.

Choice C is incorrect. This assumes the diagonal splits the trapezoid into two triangles with equal areas, as it would in a parallelogram, and doubles $36$.

Choice D is incorrect. This leaves out the factor $\frac{1}{2}$ in the trapezoid area formula, giving $(k + 3k)h = 4kh = 96$.

### M-0417 · Area and volume · hard

> The lateral surface area of a right circular cylinder (the area of its curved side) is $3$ times the combined area of its two circular bases. The total surface area of the cylinder is $128\pi$ square centimeters. What is the volume, in cubic centimeters, of the cylinder?

- **A)** $48\pi$
- **B)** $64\pi$
- **C)** $192\pi$
- **D)** $768\pi$

**Answer: C**

Choice C is correct. Let $r$ be the radius and $h$ the height, in centimeters. The lateral surface area is $2\pi rh$, and the two bases have a combined area of $2\pi r^2$. Since $2\pi rh = 3(2\pi r^2)$, dividing both sides by $2\pi r$ gives $h = 3r$. The total surface area is the lateral area plus the bases: $3(2\pi r^2) + 2\pi r^2 = 8\pi r^2$. So $8\pi r^2 = 128\pi$, which gives $r^2 = 16$ and $r = 4$. Then $h = 3(4) = 12$, and the volume is $\pi r^2 h = \pi(16)(12) = 192\pi$ cubic centimeters.

Choice A is incorrect. This is $\pi rh = \pi(4)(12)$, which leaves out the square on the radius in the volume formula.

Choice B is incorrect. This is $\frac{1}{3}\pi r^2 h$, the volume of a cone with the same radius and height, not the volume of the cylinder.

Choice D is incorrect. This uses the diameter, $8$, in place of the radius: $\pi(8^2)(12) = 768\pi$.

### M-0418 · Area and volume · hard

*Figure: Three circles in a rectangle.* A rectangle with three congruent circles inside it, side by side in a row. Each circle touches the top and bottom sides of the rectangle, neighboring circles touch each other, and the left and right circles touch the left and right sides of the rectangle. The region inside the rectangle but outside the three circles is shaded. No lengths are labeled.

> In the figure, three congruent circles lie in a row inside a rectangle. Each circle is tangent to the top and bottom sides of the rectangle, neighboring circles are tangent to each other, and the two outer circles are tangent to the left and right sides. The area of the rectangle is $147$ square units. What is the area of the shaded region, in square units?

- **A)** $147 - \frac{147\pi}{4}$
- **B)** $147 - 21\pi$
- **C)** $147 - \frac{49\pi}{4}$
- **D)** $147 - \frac{21\pi}{2}$

**Answer: A**

Choice A is correct. Let $r$ be the radius of each circle. Each circle touches the top and bottom of the rectangle, so the rectangle's height is one diameter, $2r$. The three circles sit side by side and reach both ends, so the rectangle's length is three diameters, $6r$. The rectangle's area is $(6r)(2r) = 12r^2$, so $12r^2 = 147$ and $r^2 = \frac{147}{12} = \frac{49}{4}$. You don't need $r$ itself: the three circles have a combined area of $3\pi r^2 = 3\pi \cdot \frac{49}{4} = \frac{147\pi}{4}$. The shaded region is the part of the rectangle outside the circles, so its area is $147 - \frac{147\pi}{4}$.

Choice B is incorrect. This subtracts $21\pi$, the combined circumference of the three circles ($3 \cdot 2\pi \cdot \frac{7}{2}$), instead of their combined area.

Choice C is incorrect. This subtracts the area of only one circle, $\frac{49\pi}{4}$, instead of all three.

Choice D is incorrect. This subtracts $3\pi r = \frac{21\pi}{2}$, which comes from forgetting to square the radius in the area formula $\pi r^2$.

### M-0419 · Area and volume · hard

> A fish hatchery pumps water at a constant rate of $18$ liters per minute into a tank shaped like a rectangular prism. The tank's inside base is $2.5$ meters by $1.2$ meters. Given that $1$ cubic meter equals $1{,}000$ liters, by how many centimeters does the water level rise in $25$ minutes?

**Answer (grid-in): 15**

In $25$ minutes, the pump adds $18 \cdot 25 = 450$ liters of water. Since $1$ cubic meter is $1{,}000$ liters, that is $\frac{450}{1{,}000} = 0.45$ cubic meter. The tank's base has an area of $2.5 \cdot 1.2 = 3$ square meters. The added water forms a layer shaped like a rectangular prism on that base, so its depth $d$, in meters, satisfies $3d = 0.45$, which gives $d = 0.15$. Since $1$ meter is $100$ centimeters, the water level rises $0.15 \cdot 100 = 15$ centimeters.

### M-0420 · Area and volume · hard

*Figure: Cube with a cylindrical hole.* A cube with two edges labeled 2k. A circular hole goes straight through the cube from the center of the front face to the center of the back face. The front opening of the hole has a diameter labeled k. The hidden back opening, the sides of the hole and the hidden edges of the cube are drawn with dashed lines.

> The figure shows a solid cube with edge length $2k$ centimeters. A cylindrical hole with a diameter of $k$ centimeters is drilled straight through the cube, from the center of one face to the center of the opposite face. Which expression gives the volume, in cubic centimeters, of the solid that remains?

- **A)** $2k^3 - \frac{\pi k^3}{2}$
- **B)** $8k^3 - 2\pi k^3$
- **C)** $8k^3 - \frac{\pi k^3}{2}$
- **D)** $8k^3 - \frac{\pi k^3}{4}$

**Answer: C**

Choice C is correct. The cube has volume $(2k)^3 = 8k^3$. The hole is a cylinder with radius $\frac{k}{2}$, half its diameter. It goes all the way through the cube, so its length is the edge length, $2k$. Its volume is $\pi \left(\frac{k}{2}\right)^2 (2k) = \pi \cdot \frac{k^2}{4} \cdot 2k = \frac{\pi k^3}{2}$. The solid that remains has volume $8k^3 - \frac{\pi k^3}{2}$.

Choice A is incorrect. This uses $2k^3$ for the cube's volume, but $(2k)^3 = 8k^3$ because the $2$ is cubed too.

Choice B is incorrect. This uses the diameter, $k$, as the radius of the hole: $\pi k^2 (2k) = 2\pi k^3$.

Choice D is incorrect. This uses $k$ for the length of the hole instead of $2k$: $\pi \left(\frac{k}{2}\right)^2 k = \frac{\pi k^3}{4}$.

## Lines, angles, and triangles (M-0421 to M-0450)

### M-0421 · Lines, angles, and triangles · easy

*Figure: Triangle with an exterior angle.* Triangle ABC with vertex A at the top, B at the bottom left and C at the bottom right. Side BC is extended to the right past C to point D. The angle at A is labeled 52 degrees, the angle at B is labeled 71 degrees, and angle ACD, outside the triangle between segment CD and side CA, is labeled x degrees.

> In the figure, side $\overline{BC}$ of triangle $ABC$ is extended to point $D$. What is the value of $x$?

- **A)** $19$
- **B)** $57$
- **C)** $109$
- **D)** $123$

**Answer: D**

Choice D is correct. Angle $ACD$, marked $x^\circ$, is an exterior angle of triangle $ABC$. An exterior angle of a triangle equals the sum of the two interior angles that are not next to it, which here are the $52^\circ$ angle and the $71^\circ$ angle. So $x = 52 + 71 = 123$. You can check this another way: angle $ACB$ is $180 - 52 - 71 = 57$ degrees, and $57 + 123 = 180$ along line $BD$.

Choice A is incorrect. This is $71 - 52$. The exterior angle is the sum of the two far interior angles, not their difference.

Choice B is incorrect. This is the measure of angle $ACB$, the interior angle at $C$. Angle $x^\circ$ is the exterior angle next to it, which is the supplement of $57^\circ$.

Choice C is incorrect. This is $180 - 71$, which treats angle $x^\circ$ as supplementary to angle $B$. Angle $x^\circ$ is supplementary to angle $ACB$, the interior angle at $C$, not to angle $B$.

### M-0422 · Lines, angles, and triangles · easy

> A pottery studio makes flat ceramic tiles, each shaped like a regular hexagon. What is the measure, in degrees, of one interior angle of a tile?

**Answer (grid-in): 120**

The interior angles of a polygon with $n$ sides add up to $(n - 2) \cdot 180^\circ$. A hexagon has $6$ sides, so its interior angles add up to $(6 - 2) \cdot 180 = 720$ degrees. In a regular hexagon all $6$ interior angles are equal, so each one measures $\frac{720}{6} = 120$ degrees.

### M-0423 · Lines, angles, and triangles · easy

*Figure: Triangle ABC with segment DE parallel to BC.* Triangle ABC with A at the top, B at the bottom left and C at the bottom right. Point D is on side AB and point E is on side AC, and segment DE is drawn parallel to side BC. Segment AD is labeled 3, segment DB is labeled 6, and segment DE is labeled 4. Side BC is not labeled.

> In the figure, point $D$ lies on $\overline{AB}$, point $E$ lies on $\overline{AC}$, and $\overline{DE}$ is parallel to $\overline{BC}$. If $AD = 3$, $DB = 6$, and $DE = 4$, what is the length of $\overline{BC}$?

**Answer (grid-in): 12**

Because $\overline{DE}$ is parallel to $\overline{BC}$, angle $ADE$ and angle $ABC$ are corresponding angles, so they are equal. The two triangles also share angle $A$, so triangle $ADE$ is similar to triangle $ABC$, and their corresponding sides are proportional. Side $\overline{AB}$ is the whole side: $AB = AD + DB = 3 + 6 = 9$. Then $\frac{BC}{DE} = \frac{AB}{AD}$, so $\frac{BC}{4} = \frac{9}{3} = 3$, and $BC = 4 \cdot 3 = 12$.

### M-0424 · Lines, angles, and triangles · easy

*Figure: Parallel lines crossed by a transversal.* Two horizontal parallel lines, j on top and k below, are crossed by line t, which slants up to the right. At line j, the angle above line j and to the left of line t is labeled 112 degrees. At line k, the angle above line k and to the right of line t is labeled x degrees.

> In the figure, line $j$ is parallel to line $k$, and both lines are crossed by line $t$. What is the value of $x$?

- **A)** $22$
- **B)** $68$
- **C)** $112$
- **D)** $248$

**Answer: B**

Choice B is correct. When parallel lines are crossed by a transversal, the angles at one crossing match the angles in the same positions at the other crossing. The $112^\circ$ angle is above line $j$ and to the left of line $t$, so the angle above line $k$ and to the left of line $t$ is also $112^\circ$. The angle marked $x^\circ$ is next to that angle along line $k$, so the two angles add up to $180^\circ$: $x + 112 = 180$, so $x = 68$.

Choice A is incorrect. This is $112 - 90$, which treats the angles as if they made a right angle instead of a straight angle.

Choice C is incorrect. This assumes the angle marked $x^\circ$ is equal to the $112^\circ$ angle. The angle equal to $112^\circ$ at line $k$ is on the other side of line $t$; the angle marked $x^\circ$ is its supplement.

Choice D is incorrect. This is $360 - 112$. Angles that form a straight angle add up to $180^\circ$, not $360^\circ$.

### M-0425 · Lines, angles, and triangles · easy

> In triangle $ABC$, the measures of angles $A$, $B$, and $C$ are $x^\circ$, $(2x)^\circ$, and $(3x)^\circ$, respectively. What is the measure of angle $C$?

- **A)** $30^\circ$
- **B)** $60^\circ$
- **C)** $90^\circ$
- **D)** $180^\circ$

**Answer: C**

Choice C is correct. The angles of a triangle add up to $180^\circ$, so $x + 2x + 3x = 180$. That gives $6x = 180$, so $x = 30$. Angle $C$ measures $3x = 3(30) = 90$ degrees.

Choice A is incorrect. This is the value of $x$, which is the measure of angle $A$, not angle $C$.

Choice B is incorrect. This is $2x$, the measure of angle $B$, not angle $C$.

Choice D is incorrect. This comes from setting the sum of the angles equal to $360^\circ$, which gives $x = 60$ and $3x = 180$. The angles of a triangle add up to $180^\circ$, not $360^\circ$.

### M-0426 · Lines, angles, and triangles · easy

*Figure: Two congruent triangles.* Two triangles. Triangle ABC has vertex B at the top, A at the bottom left and C at the bottom right; the angle at A is labeled 35 degrees and the angle at C is labeled 50 degrees. Triangle DEF is the same size and shape but turned upside down, with E at the bottom, F at the top left and D at the top right. No angles are labeled in triangle DEF.

> In the figure, triangle $ABC$ is congruent to triangle $DEF$, with vertices $A$, $B$, and $C$ corresponding to vertices $D$, $E$, and $F$, respectively. What is the measure of angle $E$?

- **A)** $35^\circ$
- **B)** $50^\circ$
- **C)** $85^\circ$
- **D)** $95^\circ$

**Answer: D**

Choice D is correct. The angles of triangle $ABC$ add up to $180^\circ$, so angle $B$ measures $180 - 35 - 50 = 95$ degrees. Corresponding parts of congruent triangles are equal, and vertex $B$ corresponds to vertex $E$, so angle $E$ also measures $95^\circ$.

Choice A is incorrect. This is the measure of angle $A$, which corresponds to angle $D$, not angle $E$.

Choice B is incorrect. This is the measure of angle $C$, which corresponds to angle $F$, not angle $E$.

Choice C is incorrect. This is $35 + 50$, the sum of the two given angles. The third angle is what is left after subtracting both from $180^\circ$.

### M-0427 · Lines, angles, and triangles · easy

> In triangle $PQR$, $PQ = PR$ and the measure of angle $Q$ is $70^\circ$. What is the measure of angle $P$?

- **A)** $40^\circ$
- **B)** $55^\circ$
- **C)** $70^\circ$
- **D)** $110^\circ$

**Answer: A**

Choice A is correct. Because $PQ = PR$, the triangle is isosceles, and the angles across from the equal sides are equal. Angle $R$ is across from side $PQ$ and angle $Q$ is across from side $PR$, so angle $R$ also measures $70^\circ$. The three angles add up to $180^\circ$, so angle $P$ measures $180 - 70 - 70 = 40$ degrees.

Choice B is incorrect. This is $\frac{180 - 70}{2}$, which treats the $70^\circ$ angle as the angle between the two equal sides. Angle $P$ is the angle between the equal sides, and angle $Q$ is one of the two equal base angles.

Choice C is incorrect. This is the measure of angle $Q$ (and angle $R$). Angle $P$ is the third angle, which is not one of the equal angles.

Choice D is incorrect. This is $180 - 70$, which subtracts only one $70^\circ$ angle. Both angle $Q$ and angle $R$ measure $70^\circ$, so both must be subtracted from $180^\circ$.

### M-0428 · Lines, angles, and triangles · easy

> In a woodworking shop, a student is making a triangular frame from three boards, one board for each side. Two of the boards are $4$ feet and $7$ feet long. Which of the following could be the length, in feet, of the third board?

- **A)** $3$
- **B)** $9$
- **C)** $11$
- **D)** $12$

**Answer: B**

Choice B is correct. In any triangle, each side must be shorter than the sum of the other two sides. So the third board must be shorter than $4 + 7 = 11$ feet and longer than $7 - 4 = 3$ feet. Of the choices, only $9$ is between $3$ and $11$.

Choice A is incorrect. A $3$-foot board is exactly $7 - 4$ feet. The $4$-foot and $3$-foot boards together would only reach $7$ feet, so the three boards would lie flat in a line instead of forming a triangle.

Choice C is incorrect. An $11$-foot board is exactly $4 + 7$ feet. The other two boards would reach just from one end to the other, lying flat along it, so they would not form a triangle.

Choice D is incorrect. A $12$-foot board is longer than $4 + 7 = 11$ feet, so the other two boards are too short to reach both of its ends. This choice reverses the rule: the third side must be less than the sum of the other two, not greater.

### M-0429 · Lines, angles, and triangles · easy

*Figure: Two intersecting lines.* Two lines, labeled l and m, intersect at a point. Line l is horizontal and line m slants up to the right. Above line l, line m splits the space into two angles: the angle on the right, between line l and line m, is labeled 58 degrees, and the angle on the left, between line m and line l, is labeled x degrees.

> In the figure, lines $\ell$ and $m$ intersect. What is the value of $x$?

- **A)** $32$
- **B)** $58$
- **C)** $122$
- **D)** $302$

**Answer: C**

Choice C is correct. The angle marked $x^\circ$ and the $58^\circ$ angle sit side by side along line $\ell$, so together they make a straight angle. Angles that form a straight angle add up to $180^\circ$: $x + 58 = 180$, so $x = 122$.

Choice A is incorrect. This is $90 - 58$. The two angles add up to $180^\circ$, a straight angle, not $90^\circ$.

Choice B is incorrect. This assumes the two angles are equal. Vertical angles, which sit across from each other, are equal, but these two angles are next to each other, so they add up to $180^\circ$.

Choice D is incorrect. This is $360 - 58$. All four angles around the intersection add up to $360^\circ$, but these two angles alone add up to $180^\circ$.

### M-0430 · Lines, angles, and triangles · easy

> In right triangle $RST$, angle $S$ is a right angle and the measure of angle $R$ is $38^\circ$. What is the measure, in degrees, of angle $T$?

**Answer (grid-in): 52**

The three angles of a triangle add up to $180^\circ$, and angle $S$ is a right angle, so it measures $90^\circ$. That leaves $180 - 90 - 38 = 52$, so angle $T$ measures $52^\circ$.

### M-0431 · Lines, angles, and triangles · medium

> In triangle $ABC$, $AB = BC$. The measure of angle $A$ is $(3x - 6)^\circ$, and the measure of angle $B$ is $(2x + 24)^\circ$. What is the measure, in degrees, of angle $C$?

- **A)** $12$
- **B)** $21$
- **C)** $57$
- **D)** $66$

**Answer: C**

Choice C is correct. In a triangle, the angles opposite equal sides are equal. Side $\overline{AB}$ is opposite angle $C$, and side $\overline{BC}$ is opposite angle $A$, so angle $C$ has the same measure as angle $A$, $(3x - 6)^\circ$. The three angle measures add to $180^\circ$: $(3x - 6) + (2x + 24) + (3x - 6) = 180$. This simplifies to $8x + 12 = 180$, so $8x = 168$ and $x = 21$. Angle $C$ measures $3(21) - 6 = 57$ degrees. As a check, $57 + 66 + 57 = 180$.

Choice A is incorrect. This results from assuming angles $A$ and $B$ are equal. Solving $3x - 6 = 2x + 24$ gives $x = 30$, so both angles would be $84^\circ$ and angle $C$ would be $180 - 168 = 12$ degrees. The equal angles are the ones opposite the equal sides, which are angles $A$ and $C$.

Choice B is incorrect. This is the value of $x$, not the measure of angle $C$.

Choice D is incorrect. This is the measure of angle $B$, $2(21) + 24 = 66$ degrees, not angle $C$.

### M-0432 · Lines, angles, and triangles · medium

*Table: Side Lengths of Two Similar Scenery Panels*

| Side | Panel P (feet) | Panel Q (feet) |
|---|---|---|
| Shortest side | 4 | ? |
| Middle side | 6 | 9 |
| Longest side | 7 | ? |

> A community theater builds two triangular scenery panels, P and Q, that are similar. The table shows some of their side lengths. What is the perimeter, in feet, of panel Q?

- **A)** $10.5$
- **B)** $17$
- **C)** $25.5$
- **D)** $26$

**Answer: C**

Choice C is correct. Because the panels are similar, each side of panel Q is the same multiple of the matching side of panel P. The middle sides give the scale factor: $\frac{9}{6} = 1.5$. The perimeter of panel P is $4 + 6 + 7 = 17$ feet, so the perimeter of panel Q is $1.5 \cdot 17 = 25.5$ feet. As a check, the sides of panel Q are $6$, $9$ and $10.5$ feet, and $6 + 9 + 10.5 = 25.5$.

Choice A is incorrect. This is the length of the longest side of panel Q, $1.5 \cdot 7 = 10.5$ feet, not the perimeter.

Choice B is incorrect. This is the perimeter of panel P, $4 + 6 + 7 = 17$ feet. The perimeter of panel Q is $1.5$ times as long, because every side of panel Q is $1.5$ times the matching side of panel P.

Choice D is incorrect. This adds $3$ feet to each side of panel P, giving $7 + 9 + 10 = 26$. Similar figures are related by multiplying by a scale factor, not by adding the same length to each side.

### M-0433 · Lines, angles, and triangles · medium

*Figure: Parallel lines p and q cut by line t.* Two horizontal parallel lines, p on top and q below, are crossed by a slanted line t. At the point where t meets line p, the angle below line p and to the right of line t is labeled (4x + 8) degrees. At the point where t meets line q, the angle above line q and to the right of line t is labeled (2x + 22) degrees. Both labeled angles lie between the parallel lines on the same side of line t.

> In the figure, line $p$ is parallel to line $q$, and line $t$ intersects both lines. What is the measure, in degrees, of the angle labeled $(4x + 8)^\circ$?

- **A)** $25$
- **B)** $36$
- **C)** $72$
- **D)** $108$

**Answer: D**

Choice D is correct. The two labeled angles are on the same side of line $t$ and between the parallel lines $p$ and $q$. Same-side interior angles formed by parallel lines and a transversal are supplementary, so $(4x + 8) + (2x + 22) = 180$. Combining like terms gives $6x + 30 = 180$, so $6x = 150$ and $x = 25$. The angle labeled $(4x + 8)^\circ$ measures $4(25) + 8 = 108$ degrees.

Choice A is incorrect. This is the value of $x$, not the measure of the angle.

Choice B is incorrect. This results from setting the two angle measures equal, $4x + 8 = 2x + 22$, which gives $x = 7$ and $4(7) + 8 = 36$. Same-side interior angles add to $180^\circ$; they are not equal.

Choice C is incorrect. This is the measure of the other labeled angle, $2(25) + 22 = 72$ degrees.

### M-0434 · Lines, angles, and triangles · medium

*Figure: Equilateral triangle ABC with point D.* Triangle ABC has vertex A at the top, B at the lower left and C at the lower right. Side BC is extended to the right past C to point D, so B, C and D lie on a line, and segment AD is drawn. No lengths or angle measures are labeled.

> In the figure, triangle $ABC$ is equilateral, point $D$ lies on $\overline{BC}$ extended beyond $C$, and $CD = CA$. What is the measure, in degrees, of angle $ADB$?

- **A)** $30$
- **B)** $60$
- **C)** $90$
- **D)** $120$

**Answer: A**

Choice A is correct. Each angle of an equilateral triangle measures $60^\circ$, so angle $ACB$ measures $60^\circ$. Points $B$, $C$ and $D$ lie on a line, so angles $ACB$ and $ACD$ are supplementary, and angle $ACD$ measures $180 - 60 = 120$ degrees. In triangle $ACD$, $CD = CA$, so the angles opposite those sides, angles $CAD$ and $CDA$, are equal. Together they measure $180 - 120 = 60$ degrees, so each measures $30$ degrees. Angle $ADB$ is the same angle as angle $CDA$, so it measures $30$ degrees.

Choice B is incorrect. This treats triangle $ACD$ as equilateral, with every angle $60^\circ$. Angle $ACD$ measures $120^\circ$, so triangle $ACD$ is isosceles but not equilateral.

Choice C is incorrect. This is the measure of angle $BAD$, which is $60 + 30 = 90$ degrees, not angle $ADB$.

Choice D is incorrect. This is the measure of angle $ACD$, $180 - 60 = 120$ degrees, which is only a step toward finding angle $ADB$.

### M-0435 · Lines, angles, and triangles · medium

*Figure: Triangle PQR with side QR extended to S.* Triangle PQR has vertex P at the top, Q at the lower left and R at the lower right. Side QR is extended to the right past R to point S, so Q, R and S lie on a line. The angle at Q, angle PQR, is labeled 48 degrees. The angle at P, angle QPR, is labeled (2x + 10) degrees. The exterior angle at R between segment RP and segment RS, angle PRS, is labeled (5x − 2) degrees.

> In the figure, side $\overline{QR}$ of triangle $PQR$ is extended to point $S$. What is the measure, in degrees, of angle $QPR$?

- **A)** $20$
- **B)** $50$
- **C)** $82$
- **D)** $98$

**Answer: B**

Choice B is correct. Angle $PRS$ is an exterior angle of triangle $PQR$, so its measure equals the sum of the measures of the two interior angles that are not next to it, angles $QPR$ and $PQR$. So $5x - 2 = (2x + 10) + 48$, or $5x - 2 = 2x + 58$. Subtracting $2x$ from both sides and adding $2$ to both sides gives $3x = 60$, so $x = 20$. Angle $QPR$ measures $2(20) + 10 = 50$ degrees.

Choice A is incorrect. This is the value of $x$, not the measure of angle $QPR$.

Choice C is incorrect. This is the measure of angle $PRQ$, which is $180 - 98 = 82$ degrees, not angle $QPR$.

Choice D is incorrect. This is the measure of the exterior angle $PRS$, $5(20) - 2 = 98$ degrees, not angle $QPR$.

### M-0436 · Lines, angles, and triangles · medium

*Figure: Quadrilateral ABCD with diagonal AC.* Quadrilateral ABCD has A at the left, B at the top, C at the right and D at the bottom, with diagonal AC drawn horizontally from A to C. Sides AB and AD each have one tick mark, showing they are equal. Sides BC and DC each have two tick marks, showing they are equal. Angle BAC, between side AB and diagonal AC, is labeled 28 degrees. Angle ABC, at vertex B, is labeled 107 degrees.

> In the figure, $AB = AD$ and $BC = DC$. What is the measure, in degrees, of angle $ACD$?

- **A)** $45$
- **B)** $73$
- **C)** $90$
- **D)** $107$

**Answer: A**

Choice A is correct. Triangles $ABC$ and $ADC$ have $AB = AD$, $BC = DC$ and the shared side $\overline{AC}$, so they are congruent by side-side-side, with $A$ matching $A$, $B$ matching $D$, and $C$ matching $C$. Corresponding angles of congruent triangles are equal, so angle $ACD$ has the same measure as angle $ACB$. In triangle $ABC$, angle $ACB$ measures $180 - 28 - 107 = 45$ degrees, so angle $ACD$ also measures $45$ degrees.

Choice B is incorrect. This is $180 - 107 = 73$, which leaves out the $28^\circ$ angle at $A$ when using the triangle angle sum.

Choice C is incorrect. This is the measure of the whole angle $BCD$, $45 + 45 = 90$ degrees, not angle $ACD$.

Choice D is incorrect. This matches angle $ACD$ with angle $ABC$. In the congruent triangles, angle $ABC$ corresponds to angle $ADC$, not angle $ACD$.

### M-0437 · Lines, angles, and triangles · medium

*Figure: Segments PS and QT crossing at R.* Segments PS and QT cross at point R, forming two triangles that meet at R. Triangle PQR is on the left, with P at the upper left and Q at the lower left. Triangle RST is on the right, with T at the upper right and S at the lower right. Angle QPR, at vertex P, is labeled 35 degrees. Angle PQR, at vertex Q, is labeled 47 degrees. Angle RTS, at vertex T, is labeled 40 degrees. No other angles or lengths are labeled.

> In the figure, $\overline{PS}$ and $\overline{QT}$ intersect at point $R$. What is the measure, in degrees, of angle $RST$?

- **A)** $35$
- **B)** $42$
- **C)** $58$
- **D)** $98$

**Answer: B**

Choice B is correct. The angles of triangle $PQR$ add up to $180^\circ$, so angle $PRQ$ measures $180 - 35 - 47 = 98$ degrees. Angles $PRQ$ and $SRT$ are vertical angles, so angle $SRT$ also measures $98$ degrees. The angles of triangle $RST$ also add up to $180^\circ$, so angle $RST$ measures $180 - 98 - 40 = 42$ degrees.

Choice A is incorrect. This assumes angle $RST$ equals angle $RPQ$, as if they were alternate interior angles formed by parallel segments $\overline{PQ}$ and $\overline{TS}$. Nothing says these segments are parallel, and they can't be: angles $PQR$ and $RTS$, which would then also be equal, measure $47^\circ$ and $40^\circ$.

Choice C is incorrect. This treats angles $PRQ$ and $SRT$ as supplementary, using $180 - 98 = 82$ degrees for angle $SRT$ and getting $180 - 82 - 40 = 58$. Angles $PRQ$ and $SRT$ are vertical angles, so they are equal, not supplementary.

Choice D is incorrect. This is the measure of angle $PRQ$, and of angle $SRT$, which is only a step toward finding angle $RST$.

### M-0438 · Lines, angles, and triangles · medium

*Figure: Three lines intersecting at point O.* Three lines pass through point O, forming six angles around it. One line is horizontal. Going counterclockwise from the right half of the horizontal line, the first angle, above the horizontal line on the right, is labeled (2x − 5) degrees. The second angle, at the top, is unlabeled. The third angle, above the horizontal line on the left, is labeled (x + 13) degrees. Below the horizontal line, the angle directly opposite the unlabeled top angle is labeled 64 degrees. The other two angles below the horizontal line are unlabeled.

> In the figure, three lines intersect at point $O$. What is the measure, in degrees, of the angle labeled $(2x - 5)^\circ$?

- **A)** $31$
- **B)** $36$
- **C)** $49$
- **D)** $67$

**Answer: D**

Choice D is correct. The angle labeled $64^\circ$ and the unlabeled angle between the angles labeled $(2x - 5)^\circ$ and $(x + 13)^\circ$ are vertical angles, so that unlabeled angle also measures $64^\circ$. That angle and the two labeled angles next to it together form a straight angle, so $(2x - 5) + 64 + (x + 13) = 180$. This simplifies to $3x + 72 = 180$, so $3x = 108$ and $x = 36$. The angle labeled $(2x - 5)^\circ$ measures $2(36) - 5 = 67$ degrees.

Choice A is incorrect. This results from setting $2x - 5$ equal to $x + 13$, which gives $x = 18$ and $2(18) - 5 = 31$. Those two angles are not vertical angles, so they don't have to be equal.

Choice B is incorrect. This is the value of $x$, not the measure of the angle.

Choice C is incorrect. This is the measure of the angle labeled $(x + 13)^\circ$, which is $36 + 13 = 49$ degrees.

### M-0439 · Lines, angles, and triangles · medium

*Table: Interior Angles of Pentagon ABCDE*

| Angle | Measure (degrees) |
|---|---|
| A | 2x |
| B | 2x |
| C | 3x − 10 |
| D | 3x − 10 |
| E | 4x |

> The table shows the measures, in degrees, of the five interior angles of pentagon $ABCDE$. What is the measure, in degrees, of the largest interior angle of the pentagon?

**Answer (grid-in): 160**

The sum of the interior angle measures of a polygon with $n$ sides is $(n - 2) \cdot 180^\circ$. A pentagon has $5$ sides, so its interior angles add to $(5 - 2) \cdot 180 = 540$ degrees. Adding the expressions in the table gives $2x + 2x + (3x - 10) + (3x - 10) + 4x = 14x - 20$. So $14x - 20 = 540$, which gives $14x = 560$ and $x = 40$. The angles measure $80^\circ$, $80^\circ$, $110^\circ$, $110^\circ$ and $160^\circ$, so the largest interior angle, angle $E$, measures $4(40) = 160$ degrees.

### M-0440 · Lines, angles, and triangles · medium

> A delivery drone flies a triangular route in straight lines: $3$ kilometers from its base to stop A, $5$ kilometers from stop A to stop B, and then from stop B back to its base. The return leg is a whole number of kilometers. What is the greatest possible total length of the route, in kilometers?

**Answer (grid-in): 15**

The base, stop A and stop B are the vertices of a triangle. By the triangle inequality, each side of a triangle is shorter than the sum of the other two sides and longer than their difference. So the return leg, $d$ kilometers, satisfies $5 - 3 < d < 5 + 3$, or $2 < d < 8$. The greatest whole number less than $8$ is $7$, so the longest possible return leg is $7$ kilometers. The greatest possible total length of the route is $3 + 5 + 7 = 15$ kilometers.

### M-0441 · Lines, angles, and triangles · hard

*Figure: Congruent triangles ABC and EDC.* Two triangles that meet at a shared vertex C, forming a bowtie shape. Segment AD passes through C, with A at the upper left and D at the lower right. Segment BE passes through C, with B at the lower left and E at the upper right. Triangle ABC is on the left, with side AB drawn, and triangle EDC is on the right, with side ED drawn. Segment AC is shorter than segment CD, and segment CE is shorter than segment BC.

> In the figure, $\overline{AD}$ and $\overline{BE}$ intersect at point $C$, and $\triangle ABC \cong \triangle EDC$. If $AC = 2x + 1$, $CE = 4x - 7$, and $CD = x + 8$, what is the length of $\overline{BE}$?

- **A)** $12$
- **B)** $18$
- **C)** $21$
- **D)** $42$

**Answer: C**

Choice C is correct. A congruence statement lists corresponding vertices in the same order, so in $\triangle ABC \cong \triangle EDC$, $A$ corresponds to $E$, $B$ corresponds to $D$, and $C$ corresponds to $C$. So $\overline{AC}$ corresponds to $\overline{EC}$, and $\overline{BC}$ corresponds to $\overline{DC}$. Corresponding parts of congruent triangles are congruent, so $2x + 1 = 4x - 7$, which gives $x = 4$. Then $CE = 4(4) - 7 = 9$ and $BC = CD = 4 + 8 = 12$. Since $C$ lies on $\overline{BE}$, $BE = BC + CE = 12 + 9 = 21$.

Choice A is incorrect. This is the length of $\overline{BC}$, which is only part of $\overline{BE}$.

Choice B is incorrect. This assumes $C$ is the midpoint of $\overline{BE}$, so $BE = 2(CE) = 2(9)$. But $\overline{BC}$ corresponds to $\overline{DC}$, not to $\overline{CE}$, and $BC = 12$.

Choice D is incorrect. This pairs $A$ with $D$ and $B$ with $E$, as if the statement were $\triangle ABC \cong \triangle DEC$. Then $2x + 1 = x + 8$ gives $x = 7$ and $CE = 21$, and taking $BC = CE$ gives $BE = 42$. The order of the letters in the given statement shows that $A$ corresponds to $E$.

### M-0442 · Lines, angles, and triangles · hard

> A convex polygon has one interior angle that measures $108^\circ$, and each of its other interior angles measures $156^\circ$. How many sides does the polygon have?

**Answer (grid-in): 13**

At each vertex of a convex polygon, the interior angle and the exterior angle add up to $180^\circ$, and the exterior angles, one at each vertex, add up to $360^\circ$. The vertex with the $108^\circ$ interior angle has an exterior angle of $180 - 108 = 72$ degrees, and each other vertex has an exterior angle of $180 - 156 = 24$ degrees. If the polygon has $n$ sides, it has $n - 1$ vertices with $24^\circ$ exterior angles, so $72 + 24(n - 1) = 360$. Then $24(n - 1) = 288$, so $n - 1 = 12$ and $n = 13$. Check: the interior angles of a $13$-sided polygon add up to $(13 - 2)(180) = 1{,}980$ degrees, and $108 + 12(156) = 1{,}980$.

### M-0443 · Lines, angles, and triangles · hard

*Figure: Point D inside triangle ABC.* Triangle ABC with A at the top, B at the bottom left and C at the bottom right. Point D is inside the triangle, and segments BD and DC are drawn. Angle BAC, at the top vertex, is labeled a degrees. Angle ABD, between side BA and segment BD, is labeled b degrees. Angle ACD, between side CA and segment CD, is labeled c degrees. Angle BDC, at D between segments DB and DC and opening down toward side BC, is labeled d degrees.

> In the figure, point $D$ lies inside triangle $ABC$. Which of the following must be true?

- **A)** $d = a + b + c$
- **B)** $d = b + c$
- **C)** $d = 180 - b - c$
- **D)** $a + b + c + d = 360$

**Answer: A**

Choice A is correct. Extend segment $\overline{BD}$ past $D$ until it meets side $\overline{AC}$ at a point $E$. In triangle $ABE$, angle $BEC$ is an exterior angle at $E$, so its measure equals the sum of the two remote interior angles: $a + b$. Now look at triangle $DEC$. Angle $BDC$ is an exterior angle of this triangle at $D$, so its measure equals the sum of the remote interior angles at $E$ and $C$, which measure $(a + b)^\circ$ and $c^\circ$. Therefore $d = a + b + c$, wherever $D$ is placed inside the triangle.

Choice B is incorrect. This leaves out the angle at $A$. If $D$ is moved close to $A$, then $b$ and $c$ get close to $0$ while $d$ gets close to $a$, so $d$ can't equal $b + c$.

Choice C is incorrect. This treats $b$ and $c$ as two angles of triangle $DBC$. But $b$ and $c$ are the measures of angles $ABD$ and $ACD$, not angles $DBC$ and $DCB$, so the triangle angle sum doesn't give this equation.

Choice D is incorrect. This applies the $360^\circ$ angle sum of a quadrilateral to $ABDC$ using $d$ as the angle at $D$. Because $ABDC$ is not convex, its interior angle at $D$ is the reflex angle, which measures $(360 - d)^\circ$. Using that angle gives $a + b + c + (360 - d) = 360$, which leads back to $d = a + b + c$.

### M-0444 · Lines, angles, and triangles · hard

*Figure: Intersecting lines with a bisected angle.* Line AB is horizontal, with A on the left and B on the right. Line CD crosses it at point O, with C up and to the left of O and D down and to the right of O, so angle AOC is an acute angle above line AB on the left and angle BOD is the acute angle below line AB on the right. Ray OE lies inside angle BOD, and the two parts of angle BOD, angle BOE and angle EOD, are each marked with an arc crossed by one tick mark, showing that ray OE bisects angle BOD.

> In the figure, line $AB$ and line $CD$ intersect at point $O$, and ray $OE$ bisects angle $BOD$. The measure of angle $AOE$ is $k$ times the measure of angle $BOE$, where $k > 1$. Which of the following gives the measure, in degrees, of angle $AOC$ in terms of $k$?

- **A)** $\frac{180}{k + 1}$
- **B)** $\frac{180k}{k + 1}$
- **C)** $\frac{360}{k + 1}$
- **D)** $180 - \frac{360}{k + 1}$

**Answer: C**

Choice C is correct. Let angle $BOE$ measure $t^\circ$, so angle $AOE$ measures $kt^\circ$. Because $A$, $O$, and $B$ lie on a line, angles $AOE$ and $BOE$ form a linear pair, so $kt + t = 180$ and $t = \frac{180}{k + 1}$. Ray $OE$ bisects angle $BOD$, so angle $BOD$ measures $2t = \frac{360}{k + 1}$ degrees. Angles $AOC$ and $BOD$ are vertical angles, so angle $AOC$ also measures $\frac{360}{k + 1}$ degrees.

Choice A is incorrect. This is the measure of angle $BOE$, which is only half of angle $BOD$.

Choice B is incorrect. This is the measure of angle $AOE$, not angle $AOC$.

Choice D is incorrect. This treats angle $AOC$ as supplementary to angle $BOD$. Angle $AOC$ is vertical to angle $BOD$, so the two angles are equal; the angle supplementary to angle $BOD$ is angle $AOD$ (or angle $BOC$).

### M-0445 · Lines, angles, and triangles · hard

*Figure: Two posts with crossing cables.* Side view of level ground with two vertical posts 8 meters apart. The post on the left is 3 meters tall and the post on the right is 6 meters tall. One straight cable runs from the top of the 3-meter post down to the base of the 6-meter post, and another runs from the top of the 6-meter post down to the base of the 3-meter post. The cables cross at a point between the posts, closer to the shorter post. A dashed vertical segment from the crossing point down to the ground is labeled h.

> At a wildlife reserve, two vertical posts stand $8$ meters apart on level ground, as shown. The posts are $3$ meters and $6$ meters tall, and a straight cable runs from the top of each post to the base of the other. At what height $h$, in meters, do the cables cross?

- **A)** $1.5$
- **B)** $2$
- **C)** $3$
- **D)** $4.5$

**Answer: B**

Choice B is correct. Let the cables cross $h$ meters above the ground and $d$ meters (measured along the ground) from the $3$-meter post, and draw the vertical segment of length $h$ from the crossing point to the ground. The cable from the top of the $6$-meter post to the base of the $3$-meter post forms a small right triangle with legs $d$ and $h$ inside a large right triangle with legs $8$ and $6$. The two triangles share the angle at the base of the $3$-meter post, so they are similar and $\frac{h}{d} = \frac{6}{8}$, which gives $d = \frac{4h}{3}$. In the same way, the cable from the top of the $3$-meter post to the base of the $6$-meter post gives $\frac{h}{8 - d} = \frac{3}{8}$, so $8 - d = \frac{8h}{3}$. Adding the two equations gives $8 = \frac{4h}{3} + \frac{8h}{3} = 4h$, so $h = 2$. (The distance between the posts doesn't change the answer: for posts of heights $a$ and $b$, the cables always cross at height $\frac{ab}{a + b}$, and $\frac{3 \cdot 6}{3 + 6} = 2$.)

Choice A is incorrect. This assumes the cables cross halfway between the posts, $4$ meters from each, and finds the height of the cable from the top of the $3$-meter post there: $\frac{3}{2}$. At the halfway point the two cables are at different heights, so they don't cross there; they actually cross closer to the shorter post.

Choice C is incorrect. This also assumes the cables cross halfway between the posts, but finds the height of the cable from the top of the $6$-meter post there: $\frac{6}{2} = 3$.

Choice D is incorrect. This is the average of the two post heights, $\frac{3 + 6}{2}$. Both cables end at ground level, and the cable from the shorter post is never higher than $3$ meters, so the crossing height must be less than $3$ meters.

### M-0446 · Lines, angles, and triangles · hard

*Figure: Triangle ADE inside triangle ABC.* Triangle ABC with vertex A at the top, B at the lower left and C at the lower right; side AB is longer than side AC. Point D is on side AB, about one third of the way from A to B, and point E is on side AC, a little more than halfway from A to C. Segment DE is drawn and is not parallel to side BC. Angle ADE, at D between DA and DE, and angle ACB, at C between CA and CB, are each marked with one arc, showing they have the same measure.

> In the figure, point $D$ lies on $\overline{AB}$, point $E$ lies on $\overline{AC}$, and angle $ADE$ has the same measure as angle $ACB$. If $AB = 20$, $AC = 15$, and $AD = 6$, what is the length of $\overline{EC}$?

- **A)** $7$
- **B)** $8$
- **C)** $10.5$
- **D)** $14$

**Answer: A**

Choice A is correct. Triangles $ADE$ and $ACB$ share angle $A$, and angle $ADE$ has the same measure as angle $ACB$. So the triangles are similar by angle-angle similarity, with $A$ corresponding to $A$, $D$ to $C$, and $E$ to $B$. Corresponding sides are proportional, so $\frac{AD}{AC} = \frac{AE}{AB}$. Substituting gives $\frac{6}{15} = \frac{AE}{20}$, so $AE = \frac{6 \cdot 20}{15} = 8$. Since $E$ lies on $\overline{AC}$, $EC = AC - AE = 15 - 8 = 7$.

Choice B is incorrect. This is the length of $\overline{AE}$, not $\overline{EC}$.

Choice C is incorrect. This comes from treating $\overline{DE}$ as parallel to $\overline{BC}$, which pairs $D$ with $B$ and $E$ with $C$: $\frac{6}{20} = \frac{AE}{15}$ gives $AE = 4.5$ and $EC = 10.5$. The equal angles are at $D$ and $C$, so $D$ corresponds to $C$, not to $B$.

Choice D is incorrect. This is $AB - AD = 20 - 6$, the length of $\overline{DB}$, not $\overline{EC}$.

### M-0447 · Lines, angles, and triangles · hard

> A sailing club marks a triangular race course with three buoys. One leg of the course is $7$ kilometers long, and another leg is twice as long as the third leg. If each leg is a whole number of kilometers long, how many different values are possible for the total length of the course?

- **A)** $1$
- **B)** $4$
- **C)** $5$
- **D)** $6$

**Answer: B**

Choice B is correct. Let the third leg be $x$ kilometers long, so the other unknown leg is $2x$ kilometers long, where $x$ is a whole number. By the triangle inequality, each leg must be shorter than the sum of the other two. The longer unknown leg gives $2x < x + 7$, so $x < 7$. The $7$-kilometer leg gives $7 < x + 2x$, so $x > \frac{7}{3}$. (The shortest leg, $x < 2x + 7$, is true for every positive $x$.) The whole numbers with $\frac{7}{3} < x < 7$ are $3$, $4$, $5$, and $6$. The total length is $7 + x + 2x = 7 + 3x$, which is different for each value of $x$: $16$, $19$, $22$, and $25$ kilometers. So $4$ different values are possible.

Choice A is incorrect. This comes from assuming the $7$-kilometer leg must be the longest leg, so $2x < 7$ and only $x = 3$ works. Nothing in the situation requires the $7$-kilometer leg to be the longest.

Choice C is incorrect. This also counts $x = 7$, which gives legs of $7$, $7$, and $14$ kilometers. Because $7 + 7 = 14$, the three buoys would lie on one straight line, so the course would not be a triangle. The triangle inequality is strict.

Choice D is incorrect. This counts $x = 1, 2, \ldots, 6$ and ignores the condition from the $7$-kilometer leg. For $x = 2$, for example, the legs would be $2$, $4$, and $7$ kilometers, and $2 + 4 < 7$, so they can't form a triangle.

### M-0448 · Lines, angles, and triangles · hard

*Figure: Parallel lines with a bent transversal.* Two horizontal parallel lines: line ℓ on top and line m below. Point A is on line ℓ, point B is on line m, and point P is between the lines, to the right of both A and B. Segments AP and PB are drawn, forming a bend that points to the right. At A, the angle between line ℓ (on the side toward P, to the right of A) and segment AP is labeled x degrees. At P, angle APB, which opens to the left, is labeled y degrees. At B, the angle between segment BP and line m on the left side of B (the side away from P) is labeled z degrees.

> In the figure, line $\ell$ is parallel to line $m$. Point $A$ lies on line $\ell$, point $B$ lies on line $m$, and point $P$ lies between the two lines. Which of the following expresses $z$ in terms of $x$ and $y$?

- **A)** $y - x$
- **B)** $180 - x - y$
- **C)** $360 - x - y$
- **D)** $180 + x - y$

**Answer: D**

Choice D is correct. Draw a line through $P$ parallel to line $\ell$; it is also parallel to line $m$. This line splits angle $APB$, which measures $y^\circ$, into two parts. The upper part and the angle marked $x^\circ$ are alternate interior angles for the parallel lines through $A$ and $P$, so the upper part measures $x^\circ$. That leaves $(y - x)^\circ$ for the lower part. The lower part and the angle that segment $BP$ makes with line $m$ on the right side of $B$ (the side toward $P$) are also alternate interior angles, so that angle measures $(y - x)^\circ$ too. The angle marked $z^\circ$ and this angle together form a straight angle along line $m$, so $z + (y - x) = 180$. Solving for $z$ gives $z = 180 + x - y$.

Choice A is incorrect. This is the measure of the angle between segment $BP$ and line $m$ on the side of $B$ toward $P$. The angle marked $z^\circ$ is on the other side of $B$, so it is the supplement of this angle, not equal to it.

Choice B is incorrect. This comes from assuming $x + y + z = 180$, as if the three marked angles were the angles of triangle $APB$. The angles marked $x^\circ$ and $z^\circ$ are formed with the parallel lines, not with side $\overline{AB}$, so they are not angles of that triangle.

Choice C is incorrect. This comes from assuming $x + y + z = 360$. That relationship would hold only if the angle at $A$ were also measured on the side of $A$ away from $P$; here only the angle at $B$ is.

### M-0449 · Lines, angles, and triangles · hard

*Figure: Angle bisectors meeting inside triangle ABC.* Triangle ABC with vertex A at the far left and side BC vertical on the right, with C at the top right and B at the bottom right. Segments BP and CP are drawn from B and C to point P inside the triangle. At B, angle ABP and angle PBC are each marked with an arc crossed by one tick mark, showing that BP bisects angle B. At C, angle ACP and angle PCB are each marked with an arc crossed by two tick marks, showing that CP bisects angle C.

> In triangle $ABC$, the bisectors of angle $B$ and angle $C$ meet at point $P$, as shown. The measure of angle $BPC$ is $3$ times the measure of angle $BAC$. What is the measure, in degrees, of angle $BAC$?

**Answer (grid-in): 36**

Let angle $BAC$ measure $a^\circ$, angle $ABC$ measure $(2b)^\circ$, and angle $ACB$ measure $(2c)^\circ$. Because $\overline{BP}$ and $\overline{CP}$ are angle bisectors, angle $PBC$ measures $b^\circ$ and angle $PCB$ measures $c^\circ$. The angle sum of triangle $ABC$ gives $a + 2b + 2c = 180$, so $b + c = \frac{180 - a}{2} = 90 - \frac{a}{2}$. The angle sum of triangle $BPC$ then gives angle $BPC = 180 - (b + c) = 180 - \left(90 - \frac{a}{2}\right) = 90 + \frac{a}{2}$ degrees. Since angle $BPC$ is $3$ times angle $BAC$, $90 + \frac{a}{2} = 3a$. Multiplying both sides by $2$ gives $180 + a = 6a$, so $5a = 180$ and $a = 36$.

### M-0450 · Lines, angles, and triangles · hard

> In triangle $ABC$, $AB = AC$. Point $D$ lies on side $\overline{AB}$ so that $CD = CB$. If the measure of angle $ACD$ is $21^\circ$, what is the measure, in degrees, of angle $BAC$?

**Answer (grid-in): 46**

Let the measure of angle $ABC$ be $\beta$ degrees. Because $AB = AC$, the angles opposite those sides are equal, so angle $ACB$ also measures $\beta^\circ$. Because $CD = CB$, triangle $CBD$ is isosceles, so angle $CDB$ equals angle $CBD$, which is the same angle as $ABC$; both measure $\beta^\circ$. The angle sum of triangle $CBD$ then gives angle $BCD = 180 - 2\beta$ degrees. Segment $\overline{CD}$ splits angle $ACB$ into angles $ACD$ and $BCD$, so $21 + (180 - 2\beta) = \beta$. This gives $201 = 3\beta$, or $\beta = 67$. Finally, the angle sum of triangle $ABC$ gives angle $BAC = 180 - 2(67) = 46$ degrees.

## Right triangles and trigonometry (M-0451 to M-0480)

### M-0451 · Right triangles and trigonometry · easy

> In the equation $\sin(x^\circ) = \cos(32^\circ)$, $x$ is a number between $0$ and $90$. What is the value of $x$?

**Answer (grid-in): 58**

For an acute angle, the sine of the angle equals the cosine of its complement: $\sin(x^\circ) = \cos((90 - x)^\circ)$. Since $\sin(x^\circ) = \cos(32^\circ)$, the angles $x^\circ$ and $32^\circ$ are complementary, so $x + 32 = 90$ and $x = 58$. You can picture this in a right triangle whose acute angles measure $58^\circ$ and $32^\circ$: the leg opposite the $58^\circ$ angle is the leg adjacent to the $32^\circ$ angle, so $\sin(58^\circ) = \cos(32^\circ)$.

### M-0452 · Right triangles and trigonometry · easy

> A right triangle has a hypotenuse of length $13$ and a leg of length $5$. What is the length of the other leg?

- **A)** $12$
- **B)** $\sqrt{194}$
- **C)** $18$
- **D)** $144$

**Answer: A**

Choice A is correct. By the Pythagorean theorem, the squares of the two legs add up to the square of the hypotenuse. If the other leg has length $b$, then $5^2 + b^2 = 13^2$, so $25 + b^2 = 169$. Subtracting $25$ from both sides gives $b^2 = 144$, so $b = 12$.

Choice B is incorrect. This is $\sqrt{5^2 + 13^2}$, which treats $13$ as a leg instead of the hypotenuse. The hypotenuse is the longest side, so the missing leg has to be shorter than $13$.

Choice C is incorrect. This is $5 + 13$, the sum of the two given lengths. The Pythagorean theorem works with the squares of the side lengths, not the lengths themselves.

Choice D is incorrect. This is $b^2$, the square of the missing leg. The last step, taking the square root, was skipped.

### M-0453 · Right triangles and trigonometry · easy

*Figure: Similar right triangles ABC and DEF.* Two right triangles side by side. Triangle ABC, on the left, has its right angle at vertex C, in the lower left. Side CA is horizontal, from C right to A, and is labeled 8. Side CB is vertical, from C up to B, and is labeled 6. The hypotenuse AB is labeled 10. Triangle DEF, on the right, is a smaller copy with the same shape and orientation: its right angle is at vertex F, side FD is horizontal, from F right to D, and side FE is vertical, from F up to E. Triangle DEF has no length labels.

> In the figure, triangle $ABC$ is similar to triangle $DEF$, with vertices $A$, $B$ and $C$ corresponding to vertices $D$, $E$ and $F$, respectively. What is the value of $\sin D$?

- **A)** $\frac{3}{5}$
- **B)** $\frac{3}{4}$
- **C)** $\frac{4}{5}$
- **D)** $\frac{4}{3}$

**Answer: A**

Choice A is correct. Corresponding angles of similar triangles have equal measures, so angle $D$ has the same measure as angle $A$, and $\sin D = \sin A$. In right triangle $ABC$, the side opposite angle $A$ is $BC = 6$ and the hypotenuse is $AB = 10$, so $\sin A = \frac{6}{10} = \frac{3}{5}$. Therefore, $\sin D = \frac{3}{5}$. You don't need the side lengths of triangle $DEF$: they are all scaled by the same factor, so their ratios match the ratios in triangle $ABC$.

Choice B is incorrect. This is $\frac{BC}{AC} = \frac{6}{8}$, the opposite leg over the adjacent leg, which is $\tan D$.

Choice C is incorrect. This is $\frac{AC}{AB} = \frac{8}{10}$, the adjacent leg over the hypotenuse, which is $\cos D$.

Choice D is incorrect. This is $\frac{AC}{BC} = \frac{8}{6}$, the adjacent leg over the opposite leg, which is $\tan E$, not $\sin D$.

### M-0454 · Right triangles and trigonometry · easy

> Each leg of an isosceles right triangle has length $8$. What is the length of the hypotenuse of the triangle?

- **A)** $4\sqrt{2}$
- **B)** $8\sqrt{2}$
- **C)** $8\sqrt{3}$
- **D)** $16$

**Answer: B**

Choice B is correct. An isosceles right triangle is a $45^\circ$-$45^\circ$-$90^\circ$ triangle, and its hypotenuse is $\sqrt{2}$ times the length of a leg. So the hypotenuse is $8\sqrt{2}$. You can check this with the Pythagorean theorem: $8^2 + 8^2 = 128$, and $\sqrt{128} = \sqrt{64 \cdot 2} = 8\sqrt{2}$.

Choice A is incorrect. This is $\frac{8}{\sqrt{2}}$, which divides the leg by $\sqrt{2}$ instead of multiplying. That would be the length of each leg if the hypotenuse were $8$.

Choice C is incorrect. This uses the $\sqrt{3}$ factor from a $30^\circ$-$60^\circ$-$90^\circ$ triangle instead of the $\sqrt{2}$ factor from a $45^\circ$-$45^\circ$-$90^\circ$ triangle.

Choice D is incorrect. This doubles the leg. In a $30^\circ$-$60^\circ$-$90^\circ$ triangle the hypotenuse is twice the shortest side, but that rule doesn't apply to an isosceles right triangle.

### M-0455 · Right triangles and trigonometry · easy

*Figure: Isosceles triangle PQR with altitude PS.* Isosceles triangle PQR with vertex P at the top and base QR horizontal along the bottom, Q on the left and R on the right. Sides PQ and PR are each labeled 17. The base QR is labeled 16 by a dimension line beneath it. A dashed segment goes straight down from P to point S on QR, with a right-angle mark at S. Segment PS has no length label.

> In the figure, $PQ = PR = 17$, $QR = 16$, and segment $PS$ is perpendicular to side $QR$. What is the length of $PS$?

- **A)** $\sqrt{33}$
- **B)** $9$
- **C)** $15$
- **D)** $\sqrt{353}$

**Answer: C**

Choice C is correct. Triangle $PQR$ is isosceles with $PQ = PR$, so the segment from $P$ perpendicular to the base $\overline{QR}$ cuts the base into two equal parts. That means $S$ is the midpoint of $\overline{QR}$, and $QS = \frac{16}{2} = 8$. Triangle $PSQ$ is a right triangle with hypotenuse $PQ = 17$ and leg $QS = 8$. By the Pythagorean theorem, $PS^2 + 8^2 = 17^2$, so $PS^2 = 289 - 64 = 225$ and $PS = 15$.

Choice A is incorrect. This is $\sqrt{17^2 - 16^2}$, which uses the whole base, $16$, as a leg instead of half of it.

Choice B is incorrect. This is $17 - 8$, which subtracts the side lengths instead of their squares.

Choice D is incorrect. This is $\sqrt{17^2 + 8^2}$, which adds the squares as if $\overline{PQ}$ were a leg instead of the hypotenuse.

### M-0456 · Right triangles and trigonometry · easy

> A city map is placed on a coordinate grid where each unit represents $1$ kilometer. One bike-share station is at $(-1, 2)$, and another is at $(2, 6)$. What is the straight-line distance, in kilometers, between the two stations?

**Answer (grid-in): 5**

The horizontal distance between the stations is $2 - (-1) = 3$ kilometers, and the vertical distance is $6 - 2 = 4$ kilometers. These are the legs of a right triangle whose hypotenuse is the straight segment joining the two stations. By the Pythagorean theorem, the distance is $\sqrt{3^2 + 4^2} = \sqrt{9 + 16} = \sqrt{25} = 5$ kilometers.

### M-0457 · Right triangles and trigonometry · easy

*Figure: Right triangle ABC.* Right triangle ABC with the right angle at vertex C, in the lower left. Side AC is vertical, from C up to A, and is labeled 8. Side CB is horizontal, from C right to B, and is labeled 15. The hypotenuse AB is labeled 17.

> In right triangle $ABC$ shown, angle $C$ is a right angle. What is the value of $\tan A$?

- **A)** $\frac{8}{17}$
- **B)** $\frac{8}{15}$
- **C)** $\frac{15}{17}$
- **D)** $\frac{15}{8}$

**Answer: D**

Choice D is correct. In a right triangle, the tangent of an acute angle is the length of the leg opposite the angle divided by the length of the leg adjacent to the angle. The leg opposite angle $A$ is $BC = 15$, and the leg adjacent to angle $A$ is $AC = 8$. So $\tan A = \frac{15}{8}$.

Choice A is incorrect. This is $\frac{AC}{AB}$, the adjacent leg over the hypotenuse, which is $\cos A$.

Choice B is incorrect. This is $\frac{AC}{BC}$, the adjacent leg over the opposite leg. That flips the tangent ratio and gives $\tan B$ instead of $\tan A$.

Choice C is incorrect. This is $\frac{BC}{AB}$, the opposite leg over the hypotenuse, which is $\sin A$.

### M-0458 · Right triangles and trigonometry · easy

*Figure: Right triangle JKL.* Right triangle JKL. The right angle is at vertex K, with side JK vertical on the left and side KL horizontal along the bottom. The angle at vertex J, at the top, is marked 60 degrees. The hypotenuse JL is labeled 18. Sides JK and KL have no length labels.

> In the figure, triangle $JKL$ has a right angle at $K$, the measure of angle $J$ is $60^\circ$, and $JL = 18$. What is the length of side $JK$?

**Answer (grid-in): 9**

The angles of a triangle add up to $180^\circ$, so angle $L$ measures $180^\circ - 90^\circ - 60^\circ = 30^\circ$. That makes triangle $JKL$ a $30^\circ$-$60^\circ$-$90^\circ$ triangle. In this kind of triangle, the side opposite the $30^\circ$ angle is half as long as the hypotenuse. The hypotenuse is $JL = 18$, the side opposite the right angle, and side $JK$ is opposite the $30^\circ$ angle at $L$. So $JK = \frac{18}{2} = 9$.

### M-0459 · Right triangles and trigonometry · easy

> To reach a high window at a public library, a worker leans a straight ladder against a vertical wall. The top of the ladder touches the wall $24$ feet above the level ground, and the bottom of the ladder is $7$ feet from the base of the wall. What is the length of the ladder, in feet?

- **A)** $\sqrt{31}$
- **B)** $17$
- **C)** $\sqrt{527}$
- **D)** $25$

**Answer: D**

Choice D is correct. The wall, the ground and the ladder form a right triangle, with the right angle where the wall meets the level ground. The legs are $24$ feet and $7$ feet long, and the ladder is the hypotenuse. By the Pythagorean theorem, the length $L$ of the ladder satisfies $L^2 = 24^2 + 7^2 = 576 + 49 = 625$, so $L = 25$ feet.

Choice A is incorrect. This is $\sqrt{24 + 7}$, which adds the lengths without squaring them first.

Choice B is incorrect. This is $24 - 7$, the difference of the two given lengths.

Choice C is incorrect. This is $\sqrt{24^2 - 7^2}$, which subtracts the squares instead of adding them, as if the ladder were a leg instead of the hypotenuse.

### M-0460 · Right triangles and trigonometry · easy

> In right triangle $ABC$, angle $C$ is a right angle, $AB = 20$, and $\cos A = \frac{4}{5}$. What is the length of side $AC$?

- **A)** $4$
- **B)** $12$
- **C)** $16$
- **D)** $25$

**Answer: C**

Choice C is correct. In a right triangle, the cosine of an acute angle is the length of the adjacent leg divided by the length of the hypotenuse. Angle $C$ is the right angle, so the hypotenuse is $AB = 20$, and the leg adjacent to angle $A$ is $AC$. So $\frac{AC}{20} = \frac{4}{5}$. Multiplying both sides by $20$ gives $AC = \frac{4}{5} \cdot 20 = 16$.

Choice A is incorrect. This uses the numerator of $\frac{4}{5}$ as the side length. The ratio $\frac{4}{5}$ compares $AC$ with $AB$, and $AB$ is $20$, not $5$, so $AC$ isn't $4$.

Choice B is incorrect. This is the length of $BC$. It comes from mixing up the two legs: treating $BC$ as the leg adjacent to angle $A$ gives $BC = 16$, and then $AC = \sqrt{20^2 - 16^2} = 12$.

Choice D is incorrect. This comes from setting up the ratio upside down, $\frac{20}{AC} = \frac{4}{5}$, which divides $20$ by $\frac{4}{5}$ instead of multiplying. A leg can't be longer than the hypotenuse.

### M-0461 · Right triangles and trigonometry · medium

> In right triangle $JKL$, the measure of angle $K$ is $90^\circ$ and the measure of angle $J$ is $30^\circ$. If $JK = 12$, what is the length of $\overline{JL}$?

- **A)** $4\sqrt{3}$
- **B)** $8\sqrt{3}$
- **C)** $12\sqrt{3}$
- **D)** $24$

**Answer: B**

Choice B is correct. Angle $L$ measures $180^\circ - 90^\circ - 30^\circ = 60^\circ$, so triangle $JKL$ is a $30^\circ$-$60^\circ$-$90^\circ$ triangle. Its side lengths are in the ratio $1 : \sqrt{3} : 2$, where the shorter leg is opposite the $30^\circ$ angle, the longer leg is opposite the $60^\circ$ angle, and the hypotenuse is opposite the right angle. Side $\overline{JK}$ is opposite angle $L$, the $60^\circ$ angle, so $JK = 12$ is the longer leg. The shorter leg is $KL = \frac{12}{\sqrt{3}} = 4\sqrt{3}$. The hypotenuse $\overline{JL}$ is twice the shorter leg, so $JL = 2(4\sqrt{3}) = 8\sqrt{3}$.

Choice A is incorrect. This is $KL$, the shorter leg, not the hypotenuse.

Choice C is incorrect. This results from multiplying $JK$ by $\sqrt{3}$, which would give the longer leg if $\overline{JK}$ were the shorter leg. But $\overline{JK}$ is already the longer leg, and $\overline{JL}$ is the hypotenuse.

Choice D is incorrect. This results from treating $JK = 12$ as the shorter leg and doubling it. But $\overline{JK}$ is opposite the $60^\circ$ angle, so it is the longer leg.

### M-0462 · Right triangles and trigonometry · medium

> If $\sin((2x + 15)^\circ) = \cos((3x - 5)^\circ)$, where $2x + 15$ and $3x - 5$ are both between $0$ and $90$, what is the value of $x$?

- **A)** $14$
- **B)** $16$
- **C)** $20$
- **D)** $34$

**Answer: B**

Choice B is correct. For any acute angle, $\sin a^\circ = \cos(90 - a)^\circ$: the sine of an angle equals the cosine of its complement. So when both angles are acute, $\sin a^\circ = \cos b^\circ$ means $a + b = 90$. Here, $(2x + 15) + (3x - 5) = 90$, so $5x + 10 = 90$, $5x = 80$ and $x = 16$. Check: the angles are $2(16) + 15 = 47^\circ$ and $3(16) - 5 = 43^\circ$, and $47 + 43 = 90$.

Choice A is incorrect. This results from writing the complement of $(3x - 5)^\circ$ as $90 - 3x - 5$ instead of $90 - (3x - 5) = 95 - 3x$. Then $2x + 15 = 85 - 3x$ gives $x = 14$.

Choice C is incorrect. This results from setting the two angle measures equal, $2x + 15 = 3x - 5$. Then both angles would be $55^\circ$, and $\sin 55^\circ$ does not equal $\cos 55^\circ$.

Choice D is incorrect. This results from setting the sum of the angle measures equal to $180$ instead of $90$.

### M-0463 · Right triangles and trigonometry · medium

> In the $xy$-plane, the distance between the points $(-2, k)$ and $(6, 1)$ is $10$. If $k > 1$, what is the value of $k$?

**Answer (grid-in): 7**

The horizontal and vertical distances between the two points are the legs of a right triangle, and the distance between the points is its hypotenuse. The horizontal distance is $6 - (-2) = 8$, and the vertical distance is the difference of $k$ and $1$. By the Pythagorean theorem, $8^2 + (k - 1)^2 = 10^2$, so $(k - 1)^2 = 100 - 64 = 36$. Then $k - 1 = 6$ or $k - 1 = -6$, which gives $k = 7$ or $k = -5$. Since $k > 1$, the value of $k$ is $7$.

### M-0464 · Right triangles and trigonometry · medium

*Figure: Triangle ABC with altitude AD.* Triangle ABC with base BC along the bottom. Point D lies on BC between B and C, closer to B. Segment AD is drawn straight up from D to vertex A and is marked perpendicular to BC with a right-angle mark at D. Side AB is labeled 13, side AC is labeled 15, and segment AD is labeled 12. The lengths BD, DC and BC are not labeled.

> In the figure, point $D$ lies on $\overline{BC}$, and $\overline{AD}$ is perpendicular to $\overline{BC}$. If $AB = 13$, $AC = 15$, and $AD = 12$, what is the length of $\overline{BC}$?

- **A)** $4$
- **B)** $5$
- **C)** $9$
- **D)** $14$

**Answer: D**

Choice D is correct. Segment $\overline{AD}$ splits triangle $ABC$ into two right triangles, $ABD$ and $ACD$, each with its right angle at $D$. In triangle $ABD$, the Pythagorean theorem gives $BD^2 + 12^2 = 13^2$, so $BD^2 = 169 - 144 = 25$ and $BD = 5$. In triangle $ACD$, $DC^2 + 12^2 = 15^2$, so $DC^2 = 225 - 144 = 81$ and $DC = 9$. Since $D$ lies on $\overline{BC}$, $BC = BD + DC = 5 + 9 = 14$.

Choice A is incorrect. This results from subtracting side lengths instead of their squares: $13 - 12 = 1$ and $15 - 12 = 3$, and $1 + 3 = 4$.

Choice B is incorrect. This is $BD$, only the part of $\overline{BC}$ that belongs to triangle $ABD$.

Choice C is incorrect. This is $DC$, only the part of $\overline{BC}$ that belongs to triangle $ACD$.

### M-0465 · Right triangles and trigonometry · medium

> At an independent bookstore, a ladder that is $6.5$ feet long leans against a vertical bookshelf on a level floor. The top of the ladder touches the bookshelf $6$ feet above the floor. What is the cosine of the angle the ladder makes with the floor?

- **A)** $\frac{5}{13}$
- **B)** $\frac{5}{12}$
- **C)** $\frac{12}{13}$
- **D)** $\frac{12}{5}$

**Answer: A**

Choice A is correct. The ladder, the bookshelf and the floor form a right triangle with the right angle where the bookshelf meets the floor. The ladder is the hypotenuse, $6.5$ feet, and the height on the bookshelf, $6$ feet, is one leg. The other leg is the distance along the floor from the bookshelf to the bottom of the ladder: $\sqrt{6.5^2 - 6^2} = \sqrt{42.25 - 36} = \sqrt{6.25} = 2.5$ feet. For the angle the ladder makes with the floor, the adjacent side is this $2.5$-foot leg, so the cosine of the angle is $\frac{2.5}{6.5} = \frac{5}{13}$.

Choice B is incorrect. This is $\frac{2.5}{6}$, the tangent of the angle the ladder makes with the bookshelf, not the cosine of the angle it makes with the floor.

Choice C is incorrect. This is $\frac{6}{6.5}$, the sine of the angle with the floor. It uses the opposite side instead of the adjacent side.

Choice D is incorrect. This is $\frac{6}{2.5}$, the tangent of the angle with the floor: opposite side over adjacent side, not adjacent side over hypotenuse.

### M-0466 · Right triangles and trigonometry · medium

*Figure: Right triangle ABC with segment DE parallel to BC.* Right triangle ABC with the right angle at C, marked with a right-angle mark. C is at the lower left, A is at the lower right, and B is directly above C. Point D lies on side AC and point E lies on side AB. Segment DE is vertical, parallel to BC, with a right-angle mark at D. Segment AD is labeled 8 and segment DE is labeled 6. No other lengths are labeled.

> In the figure, points $D$ and $E$ lie on $\overline{AC}$ and $\overline{AB}$, respectively, $\overline{DE}$ is parallel to $\overline{BC}$, and angle $C$ is a right angle. If $AD = 8$, $DE = 6$, and $AB = 25$, what is the length of $\overline{BC}$?

- **A)** $15$
- **B)** $18.75$
- **C)** $20$
- **D)** $21$

**Answer: A**

Choice A is correct. Because $\overline{DE}$ is parallel to $\overline{BC}$ and $\overline{BC}$ is perpendicular to $\overline{AC}$, $\overline{DE}$ is also perpendicular to $\overline{AC}$. So triangle $ADE$ is a right triangle with its right angle at $D$, and its hypotenuse is $AE = \sqrt{8^2 + 6^2} = \sqrt{100} = 10$. That gives $\sin A = \frac{DE}{AE} = \frac{6}{10} = \frac{3}{5}$. Triangles $ADE$ and $ACB$ share angle $A$ and both have a right angle, so they are similar, and $\sin A$ has the same value in both. In triangle $ACB$, $\sin A = \frac{BC}{AB}$, so $\frac{BC}{25} = \frac{3}{5}$ and $BC = 15$.

Choice B is incorrect. This results from using $\frac{DE}{AD} = \frac{6}{8}$, which is $\tan A$, as if it were $\frac{BC}{AB}$: $25 \cdot \frac{6}{8} = 18.75$. The ratio $\frac{BC}{AB}$ is opposite over hypotenuse, which is $\sin A$.

Choice C is incorrect. This is $AC = 25 \cdot \frac{8}{10}$, the side adjacent to angle $A$, found by using $\cos A$ instead of $\sin A$.

Choice D is incorrect. This results from assuming each side grows by the same amount: $AB$ is $25 - 10 = 15$ more than $AE$, so $15$ is added to $DE = 6$ to get $21$. Similar triangles grow by the same factor, not by the same amount.

### M-0467 · Right triangles and trigonometry · medium

*Figure: Isosceles triangle ABC.* Triangle ABC with base BC along the bottom and vertex A above the middle of BC. Side AB is labeled 17, side AC is labeled 17, and base BC is labeled 16. No altitude is drawn.

> In the figure, $AB = AC = 17$ and $BC = 16$. What is the area of triangle $ABC$?

- **A)** $60$
- **B)** $72$
- **C)** $120$
- **D)** $240$

**Answer: C**

Choice C is correct. Because $AB = AC$, the altitude from $A$ to $\overline{BC}$ meets $\overline{BC}$ at its midpoint. Call that point $M$. The altitude splits triangle $ABC$ into two congruent right triangles. In right triangle $ABM$, $BM = \frac{16}{2} = 8$ and the hypotenuse is $AB = 17$, so the altitude is $AM = \sqrt{17^2 - 8^2} = \sqrt{289 - 64} = \sqrt{225} = 15$. The area of triangle $ABC$ is $\frac{1}{2} \cdot 16 \cdot 15 = 120$.

Choice A is incorrect. This is $\frac{1}{2} \cdot 8 \cdot 15$, the area of only one of the two right triangles formed by the altitude.

Choice B is incorrect. This results from subtracting side lengths instead of their squares to get a height of $17 - 8 = 9$, and then $\frac{1}{2} \cdot 16 \cdot 9 = 72$.

Choice D is incorrect. This is $16 \cdot 15$, the base times the height without the factor of $\frac{1}{2}$.

### M-0468 · Right triangles and trigonometry · medium

*Figure: Right triangle PQR.* Right triangle PQR. Vertex Q is at the lower left, with a right-angle mark. Vertex P is at the lower right, and leg QP runs along the bottom. Vertex R is directly above Q, and leg QR is vertical. The hypotenuse PR is labeled 39. No other lengths are labeled.

> In the figure, triangle $PQR$ has a right angle at $Q$, and $PR = 39$. If $\tan P = \frac{5}{12}$, what is the length of $\overline{PQ}$?

- **A)** $12$
- **B)** $15$
- **C)** $36$
- **D)** $93.6$

**Answer: C**

Choice C is correct. In right triangle $PQR$, $\tan P = \frac{QR}{PQ}$: the side opposite angle $P$ divided by the side adjacent to angle $P$. Since $\tan P = \frac{5}{12}$, you can write $QR = 5k$ and $PQ = 12k$ for some positive number $k$. By the Pythagorean theorem, the hypotenuse is $\sqrt{(5k)^2 + (12k)^2} = \sqrt{169k^2} = 13k$. Since $PR = 39$, $13k = 39$ and $k = 3$. So $PQ = 12(3) = 36$.

Choice A is incorrect. This is the $12$ from the ratio $\frac{5}{12}$. A trigonometric ratio gives only the relative sizes of the sides, not their actual lengths.

Choice B is incorrect. This is $QR = 5(3) = 15$, the side opposite angle $P$, not the side adjacent to it.

Choice D is incorrect. This results from treating $39$ as the side opposite angle $P$ and solving $\frac{39}{PQ} = \frac{5}{12}$. But $39$ is the hypotenuse, and a leg can't be longer than the hypotenuse.

### M-0469 · Right triangles and trigonometry · medium

> A community garden is a rectangle $48$ feet long and $20$ feet wide. A straight path runs from one corner of the garden to the opposite corner. How many feet shorter is the path than a walk along two adjacent sides of the garden between the same two corners?

**Answer (grid-in): 16**

The path is a diagonal of the rectangle, so it is the hypotenuse of a right triangle whose legs are two adjacent sides of the garden, $48$ feet and $20$ feet. By the Pythagorean theorem, the path is $\sqrt{48^2 + 20^2} = \sqrt{2304 + 400} = \sqrt{2704} = 52$ feet long. A walk along two adjacent sides is $48 + 20 = 68$ feet. So the path is $68 - 52 = 16$ feet shorter.

### M-0470 · Right triangles and trigonometry · medium

> In right triangle $ABC$, angle $C$ is the right angle, $AB = 25$, and $BC = 7$. What is the value of $\tan A$?

**Answer (grid-in): 7/24 (or .2916, .2917, 0.291, 0.292)**

Because angle $C$ is the right angle, $\overline{AB}$ is the hypotenuse. By the Pythagorean theorem, $AC^2 + BC^2 = AB^2$, so $AC^2 = 25^2 - 7^2 = 625 - 49 = 576$ and $AC = 24$. The tangent of angle $A$ is the length of the side opposite angle $A$ divided by the length of the side adjacent to angle $A$: $\tan A = \frac{BC}{AC} = \frac{7}{24}$. Its decimal form is $0.2916...$, so $.2916$, $.2917$, $0.291$ and $0.292$ are also accepted.

### M-0471 · Right triangles and trigonometry · hard

*Figure: Right triangle ABC with altitude CD.* Triangle ABC with hypotenuse AB along the bottom, A at the left end and B at the right end, and the right angle at vertex C above AB. Segment CD goes straight down from C to point D on AB and is marked perpendicular to AB. Segment AD is labeled 9 and segment DB is labeled 16. Angle ACB is marked as a right angle.

> In the figure, angle $ACB$ is a right angle, $\overline{CD}$ is perpendicular to $\overline{AB}$, $AD = 9$, and $DB = 16$. What is the value of $\cos A$?

- **A)** $\frac{3}{5}$
- **B)** $\frac{3}{4}$
- **C)** $\frac{4}{5}$
- **D)** $\frac{4}{3}$

**Answer: A**

Choice A is correct. Right triangles $ADC$ and $ACB$ share angle $A$, so they are similar, and $\cos A$ is the same in both:

$\cos A = \frac{AD}{AC} = \frac{AC}{AB}$

Here $AB = 9 + 16 = 25$, so $\frac{9}{AC} = \frac{AC}{25}$, which gives $AC^2 = 225$ and $AC = 15$. Then $\cos A = \frac{AD}{AC} = \frac{9}{15} = \frac{3}{5}$.

(Another way: triangles $ADC$ and $CDB$ are also similar, so $\frac{AD}{CD} = \frac{CD}{DB}$, which gives $CD^2 = 9 \cdot 16 = 144$ and $CD = 12$. By the Pythagorean theorem, $AC = \sqrt{9^2 + 12^2} = 15$.)

Choice B is incorrect. This is $\frac{AD}{CD} = \frac{9}{12}$, the adjacent leg divided by the opposite leg. That ratio is the reciprocal of $\tan A$, not $\cos A$.

Choice C is incorrect. This is $\sin A = \frac{CD}{AC} = \frac{12}{15}$, which uses the side opposite angle $A$ instead of the side adjacent to it.

Choice D is incorrect. This is $\tan A = \frac{CD}{AD} = \frac{12}{9}$, the opposite leg divided by the adjacent leg.

### M-0472 · Right triangles and trigonometry · hard

> In right triangle $PQR$, angle $Q$ is a right angle, and $\sin P = k$, where $0 < k < 1$. Which expression is equal to $\tan R$?

- **A)** $\frac{\sqrt{1 - k^2}}{k}$
- **B)** $\frac{k}{\sqrt{1 - k^2}}$
- **C)** $\sqrt{1 - k^2}$
- **D)** $\frac{1 - k^2}{k}$

**Answer: A**

Choice A is correct. Because only ratios matter, let the hypotenuse be $PR = 1$. Then $\sin P = \frac{QR}{PR} = k$ gives $QR = k$. By the Pythagorean theorem, $PQ^2 + k^2 = 1^2$, so $PQ = \sqrt{1 - k^2}$.

For angle $R$, the opposite leg is $PQ$ and the adjacent leg is $QR$. So $\tan R = \frac{PQ}{QR} = \frac{\sqrt{1 - k^2}}{k}$.

Choice B is incorrect. This is $\frac{QR}{PQ}$, which is $\tan P$. It uses the legs as seen from angle $P$ instead of angle $R$.

Choice C is incorrect. This is $\frac{PQ}{PR}$, which is $\sin R$ (and also $\cos P$), not $\tan R$. Tangent divides by the adjacent leg, not the hypotenuse.

Choice D is incorrect. This uses $1 - k^2$ as the length of $PQ$, leaving out the square root in the Pythagorean theorem.

### M-0473 · Right triangles and trigonometry · hard

> In right triangle $ABC$, angle $B$ is a right angle, $\tan A = \frac{5}{12}$, and $AC - AB = 4$. What is the length of $\overline{AC}$?

- **A)** $6.5$
- **B)** $20$
- **C)** $48$
- **D)** $52$

**Answer: D**

Choice D is correct. Since $\tan A = \frac{BC}{AB} = \frac{5}{12}$, the legs are $BC = 5t$ and $AB = 12t$ for some positive number $t$. By the Pythagorean theorem, $AC = \sqrt{(5t)^2 + (12t)^2} = \sqrt{169t^2} = 13t$.

Then $AC - AB = 13t - 12t = t$, so $t = 4$. The length of $\overline{AC}$ is $13(4) = 52$.

Choice A is incorrect. This comes from switching the legs, taking $AB = 5t$ and $BC = 12t$. Then $13t - 5t = 8t = 4$ gives $t = \frac{1}{2}$ and $AC = 6.5$. The leg next to angle $A$ is $AB$, so $AB$ goes in the denominator of $\tan A$.

Choice B is incorrect. This is the length of $\overline{BC}$, $5(4)$, not $\overline{AC}$.

Choice C is incorrect. This is the length of $\overline{AB}$, $12(4)$, not $\overline{AC}$.

### M-0474 · Right triangles and trigonometry · hard

> On a hiking map's coordinate grid, each unit is $1$ kilometer, and a river runs along the $x$-axis. Campsites are at $(0, 6)$ and $(14, 8)$. A shelter will be built on the riverbank at the point on the $x$-axis equally far from both campsites. How far, in kilometers, will the shelter be from each campsite?

**Answer (grid-in): 10**

The shelter is on the $x$-axis, so call it $(x, 0)$. Each straight-line distance is the hypotenuse of a right triangle whose legs are the horizontal and vertical differences in the coordinates. Setting the squared distances equal:

$(x - 0)^2 + (0 - 6)^2 = (x - 14)^2 + (0 - 8)^2$

$x^2 + 36 = x^2 - 28x + 196 + 64$

$28x = 224$, so $x = 8$.

The shelter is at $(8, 0)$. Its distance from $(0, 6)$ is $\sqrt{8^2 + 6^2} = \sqrt{100} = 10$, and its distance from $(14, 8)$ is $\sqrt{6^2 + 8^2} = 10$ as well. The shelter will be $10$ kilometers from each campsite. (The value $8$ is the shelter's $x$-coordinate, not the distance.)

### M-0475 · Right triangles and trigonometry · hard

*Figure: Angles of elevation to a wind turbine hub.* A wind turbine stands on level ground at the right, with its hub at the top of the tower and a right angle marked where the tower meets the ground. Points P and Q are on the ground to the left of the turbine, with Q between P and the turbine. The distance from P to Q is labeled 100 m. Dashed lines of sight go from P and from Q up to the hub. The angle between the ground and the line of sight at P is marked 30 degrees, and the angle between the ground and the line of sight at Q is marked 60 degrees.

> From point $P$ on level ground, the angle of elevation to the hub of a wind turbine is $30^\circ$. A technician walks $100$ meters from $P$ straight toward the turbine's base to point $Q$, where the angle of elevation to the hub is $60^\circ$. How high above the ground, in meters, is the hub?

- **A)** $50$
- **B)** $50\sqrt{3}$
- **C)** $100$
- **D)** $100\sqrt{3}$

**Answer: B**

Choice B is correct. Call the hub $H$ and the base of the turbine $T$. The $60^\circ$ angle at $Q$ is an exterior angle of triangle $PQH$, so it equals the sum of the two remote interior angles: $30^\circ + \angle PHQ = 60^\circ$, which gives $\angle PHQ = 30^\circ$. Triangle $PQH$ has two $30^\circ$ angles, so it is isosceles and $QH = PQ = 100$ meters.

Triangle $QTH$ is a $30^\circ$-$60^\circ$-$90^\circ$ triangle with hypotenuse $QH = 100$. The height $TH$ is opposite the $60^\circ$ angle, so $TH = \frac{\sqrt{3}}{2}(100) = 50\sqrt{3}$, or about $86.6$ meters.

(Another way: let $d$ be the distance from $Q$ to the base and $h$ the height. Then $\tan 60^\circ = \frac{h}{d}$ and $\tan 30^\circ = \frac{h}{d + 100}$, so $h = \sqrt{3}d$ and $h = \frac{d + 100}{\sqrt{3}}$. Setting these equal gives $3d = d + 100$, so $d = 50$ and $h = 50\sqrt{3}$.)

Choice A is incorrect. This is the distance from $Q$ to the base of the turbine, not the height of the hub.

Choice C is incorrect. This is the distance from $Q$ to the hub along the line of sight, $QH$, which is the hypotenuse of triangle $QTH$, not its vertical leg.

Choice D is incorrect. This is $100\tan 60^\circ$, which treats the $100$ meters as the distance from $Q$ to the base of the turbine. The $100$ meters is the distance from $P$ to $Q$.

### M-0476 · Right triangles and trigonometry · hard

> The legs of a right triangle have lengths $x$ and $x + 7$, and the hypotenuse has length $x + 8$. What is the perimeter of the triangle?

- **A)** $6$
- **B)** $13$
- **C)** $15 + 3\sqrt{15}$
- **D)** $30$

**Answer: D**

Choice D is correct. By the Pythagorean theorem,

$x^2 + (x + 7)^2 = (x + 8)^2$

$x^2 + x^2 + 14x + 49 = x^2 + 16x + 64$

$x^2 - 2x - 15 = 0$

$(x - 5)(x + 3) = 0$

A length can't be negative, so $x = 5$. The sides are $5$, $12$ and $13$, and the perimeter is $5 + 12 + 13 = 30$.

Choice A is incorrect. This uses the solution $x = -3$, which gives a perimeter of $3(-3) + 15 = 6$. With $x = -3$, one side would have length $-3$, which is impossible.

Choice B is incorrect. This is the length of the hypotenuse only, not the sum of all three sides.

Choice C is incorrect. This comes from squaring $x + 7$ and $x + 8$ as $x^2 + 49$ and $x^2 + 64$, leaving out the middle terms $14x$ and $16x$. That leads to $x^2 = 15$ and a perimeter of $3\sqrt{15} + 15$.

### M-0477 · Right triangles and trigonometry · hard

> In right triangle $ABC$, angle $C$ is a right angle. The measure of angle $A$ is $(4k + 6)^\circ$, and $\sin A = \cos\,(7k - 15)^\circ$, where $0 < 7k - 15 < 90$. What is the measure, in degrees, of angle $B$?

**Answer (grid-in): 48**

For two acute angles, the sine of one equals the cosine of the other exactly when the two angles add up to $90^\circ$, because $\sin x^\circ = \cos(90 - x)^\circ$. Angle $A$ is an acute angle of a right triangle, and $7k - 15$ is between $0$ and $90$, so $\sin A = \cos\,(7k - 15)^\circ$ means

$(4k + 6) + (7k - 15) = 90$

$11k - 9 = 90$, so $11k = 99$ and $k = 9$.

Then the measure of angle $A$ is $4(9) + 6 = 42^\circ$. The angles of a triangle add up to $180^\circ$ and angle $C$ is $90^\circ$, so the measure of angle $B$ is $180 - 90 - 42 = 48^\circ$. This matches $7k - 15 = 63 - 15 = 48$, as it should: in a right triangle, $\sin A = \cos B$.

### M-0478 · Right triangles and trigonometry · hard

*Figure: Triangle ABC.* Triangle ABC with side AB along the bottom, A at the left end and B at the right end, and vertex C above AB, closer to B than to A. The angle at A is marked 30 degrees, the angle at B is marked 45 degrees, and side AC is labeled 12. No other lengths are given.

> In triangle $ABC$ shown, the measure of angle $A$ is $30^\circ$, the measure of angle $B$ is $45^\circ$, and $AC = 12$. What is the area of triangle $ABC$?

- **A)** $18 + 6\sqrt{3}$
- **B)** $18\sqrt{3}$
- **C)** $18 + 18\sqrt{3}$
- **D)** $36 + 36\sqrt{3}$

**Answer: C**

Choice C is correct. Draw the altitude from $C$ to side $\overline{AB}$ and call its foot $D$. This splits triangle $ABC$ into two right triangles.

Triangle $ADC$ has angles $30^\circ$, $60^\circ$ and $90^\circ$, with hypotenuse $AC = 12$. The leg opposite the $30^\circ$ angle is half the hypotenuse, so $CD = 6$. The leg opposite the $60^\circ$ angle is $\sqrt{3}$ times the short leg, so $AD = 6\sqrt{3}$.

Triangle $CDB$ has angles $45^\circ$, $45^\circ$ and $90^\circ$, so its legs are equal: $DB = CD = 6$.

So the base is $AB = AD + DB = 6\sqrt{3} + 6$ and the height is $CD = 6$. The area is $\frac{1}{2}(6 + 6\sqrt{3})(6) = 18 + 18\sqrt{3}$.

Choice A is incorrect. This comes from dividing by $\sqrt{3}$ instead of multiplying, which gives $AD = \frac{6}{\sqrt{3}} = 2\sqrt{3}$ and a base of $6 + 2\sqrt{3}$. The leg next to the $30^\circ$ angle is the longer leg, $6\sqrt{3}$.

Choice B is incorrect. This is the area of triangle $ADC$ only, $\frac{1}{2}(6\sqrt{3})(6)$. It leaves out the area of triangle $CDB$.

Choice D is incorrect. This is base times height, $(6 + 6\sqrt{3})(6)$, without multiplying by $\frac{1}{2}$.

### M-0479 · Right triangles and trigonometry · hard

> An isosceles triangle has two sides of length $k$, and the angle between these two sides measures $120^\circ$. Which expression represents the area of the triangle?

- **A)** $\frac{\sqrt{3}}{8}k^2$
- **B)** $\frac{\sqrt{3}}{4}k^2$
- **C)** $\frac{1}{2}k^2$
- **D)** $\frac{\sqrt{3}}{2}k^2$

**Answer: B**

Choice B is correct. The two base angles are equal, so each measures $\frac{180 - 120}{2} = 30^\circ$. Draw the altitude from the $120^\circ$ vertex to the third side. It splits the triangle into two $30^\circ$-$60^\circ$-$90^\circ$ triangles, each with hypotenuse $k$.

In each small triangle, the altitude is opposite a $30^\circ$ angle, so it is half the hypotenuse: $\frac{k}{2}$. The other leg is opposite the $60^\circ$ angle, so it is $\frac{\sqrt{3}}{2}k$. The third side of the original triangle is made of two of these legs, so its length is $\sqrt{3}k$.

The area is $\frac{1}{2}(\sqrt{3}k)\left(\frac{k}{2}\right) = \frac{\sqrt{3}}{4}k^2$.

Choice A is incorrect. This uses only half of the base, $\frac{\sqrt{3}}{2}k$, which gives the area of one of the two small right triangles.

Choice C is incorrect. This is $\frac{1}{2}(k)(k)$, which treats the two sides of length $k$ as a base and a height. That only works when the angle between them is $90^\circ$.

Choice D is incorrect. This is the base times the height, $(\sqrt{3}k)\left(\frac{k}{2}\right)$, without multiplying by $\frac{1}{2}$.

### M-0480 · Right triangles and trigonometry · hard

*Table: Vertices of Triangle ABC*

| Vertex | x-coordinate | y-coordinate |
|---|---|---|
| A | -3 | 2 |
| B | 2 | 12 |
| C | 5 | 8 |

> The table gives the coordinates of the vertices of triangle $ABC$ in the $xy$-plane. What is the value of $\tan A$?

**Answer (grid-in): 1/2 (or .5, 0.5)**

First find the squared length of each side with the Pythagorean theorem (the distance formula):

$AB^2 = (2 - (-3))^2 + (12 - 2)^2 = 25 + 100 = 125$

$AC^2 = (5 - (-3))^2 + (8 - 2)^2 = 64 + 36 = 100$

$BC^2 = (5 - 2)^2 + (8 - 12)^2 = 9 + 16 = 25$

Since $AC^2 + BC^2 = 100 + 25 = 125 = AB^2$, the converse of the Pythagorean theorem tells us that angle $C$ is a right angle and $\overline{AB}$ is the hypotenuse.

So $AC = 10$ and $BC = 5$. For angle $A$, the opposite leg is $\overline{BC}$ and the adjacent leg is $\overline{AC}$, so $\tan A = \frac{BC}{AC} = \frac{5}{10} = \frac{1}{2}$.

## Circles (M-0481 to M-0510)

### M-0481 · Circles · easy

*Figure: Central angle and inscribed angle.* A circle with center O. Points A and B are on the lower part of the circle, and point C is at the top of the circle, on the major arc AB. Radii OA and OB are drawn, and angle AOB is labeled 110 degrees. Chords CA and CB are drawn, forming angle ACB, which is marked with an arc but has no label.

> In the figure, points $A$, $B$ and $C$ lie on the circle with center $O$, and the measure of angle $AOB$ is $110^\circ$. What is the measure, in degrees, of angle $ACB$?

**Answer (grid-in): 55**

Angle $AOB$ is a central angle and angle $ACB$ is an inscribed angle, and both intercept the same arc, minor arc $AB$. The measure of an inscribed angle is half the measure of the central angle that intercepts the same arc. So the measure of angle $ACB$ is $\frac{110^\circ}{2} = 55^\circ$.

### M-0482 · Circles · easy

> What is the measure, in radians, of an angle that measures $135^\circ$?

- **A)** $\frac{3}{4}$
- **B)** $\frac{3\pi}{8}$
- **C)** $\frac{3\pi}{4}$
- **D)** $\frac{4\pi}{3}$

**Answer: C**

Choice C is correct. Since $180^\circ$ is equal to $\pi$ radians, multiply the degree measure by $\frac{\pi}{180}$: $135 \cdot \frac{\pi}{180} = \frac{135\pi}{180} = \frac{3\pi}{4}$ radians.

Choice A is incorrect. This is $\frac{135}{180}$ without the factor of $\pi$.

Choice B is incorrect. This is $\frac{135\pi}{360}$, which treats $360^\circ$ as $\pi$ radians. A full circle, $360^\circ$, is $2\pi$ radians.

Choice D is incorrect. This is $\frac{180\pi}{135}$, which turns the fraction $\frac{135}{180}$ upside down.

### M-0483 · Circles · easy

> In the $xy$-plane, the graph of $(x + 4)^2 + (y - 1)^2 = 36$ is a circle. What are the center and the radius of the circle?

- **A)** Center $(-4, 1)$, radius $6$
- **B)** Center $(-4, 1)$, radius $36$
- **C)** Center $(4, -1)$, radius $6$
- **D)** Center $(4, -1)$, radius $36$

**Answer: A**

Choice A is correct. A circle with center $(h, k)$ and radius $r$ has the equation $(x - h)^2 + (y - k)^2 = r^2$. Writing $x + 4$ as $x - (-4)$ shows that $h = -4$, and $y - 1$ shows that $k = 1$. Also $r^2 = 36$, so $r = 6$. The center is $(-4, 1)$ and the radius is $6$.

Choice B is incorrect. This has the correct center but uses $36$, which is $r^2$, as the radius instead of taking its square root.

Choice C is incorrect. This has the correct radius but uses the signs shown in the equation for the center. The standard form subtracts $h$ and $k$, so the center's coordinates have the opposite signs.

Choice D is incorrect. This uses the signs shown in the equation for the center and also uses $36$, which is $r^2$, as the radius.

### M-0484 · Circles · easy

> A sprinkler in an apple orchard sprays water up to $12$ meters away and turns back and forth through an angle of $\frac{\pi}{3}$ radians, watering a region shaped like a sector of a circle. What is the area, in square meters, of this region?

- **A)** $4\pi$
- **B)** $24\pi$
- **C)** $48\pi$
- **D)** $144\pi$

**Answer: B**

Choice B is correct. The region is a sector with radius $12$ meters and central angle $\frac{\pi}{3}$ radians. A full circle is $2\pi$ radians, so the sector is $\frac{\pi/3}{2\pi} = \frac{1}{6}$ of the circle. The area of the whole circle is $\pi(12)^2 = 144\pi$ square meters, so the area of the sector is $\frac{1}{6}(144\pi) = 24\pi$ square meters, or about $75$ square meters. The formula $A = \frac{1}{2}r^2\theta$ gives the same result: $\frac{1}{2}(144)\left(\frac{\pi}{3}\right) = 24\pi$.

Choice A is incorrect. This is $12 \cdot \frac{\pi}{3}$, the length of the sector's arc in meters, not the area of the sector.

Choice C is incorrect. This is $12^2 \cdot \frac{\pi}{3}$, which leaves out the factor of $\frac{1}{2}$ in the formula $A = \frac{1}{2}r^2\theta$.

Choice D is incorrect. This is the area of the whole circle with radius $12$ meters, not the area of the sector.

### M-0485 · Circles · easy

> In the $xy$-plane, a circle has its center at $(4, -2)$. The point $(4, 7)$ lies on the circle. What is the radius of the circle?

**Answer (grid-in): 9**

The radius is the distance from the center to any point on the circle. The center $(4, -2)$ and the point $(4, 7)$ have the same $x$-coordinate, so they lie on the same vertical line, and the distance between them is the difference of their $y$-coordinates: $7 - (-2) = 7 + 2 = 9$. So the radius of the circle is $9$. (Be careful with the negative sign: $7 - 2 = 5$ is not the distance.)

### M-0486 · Circles · easy

*Figure: Chord and perpendicular segment from the center.* A circle with center O. Chord AB is drawn below the center. Segment OM goes from O to point M on chord AB and is marked perpendicular to AB with a right angle symbol. Segment OA is labeled 10, and segment OM is labeled 6.

> In the figure, $O$ is the center of the circle, $\overline{OM}$ is perpendicular to chord $\overline{AB}$ at point $M$, $OA = 10$ and $OM = 6$. What is the length of chord $\overline{AB}$?

**Answer (grid-in): 16**

Triangle $OMA$ is a right triangle with hypotenuse $OA = 10$ and leg $OM = 6$. By the Pythagorean theorem, $AM^2 + 6^2 = 10^2$, so $AM^2 = 100 - 36 = 64$ and $AM = 8$. A segment from the center of a circle that is perpendicular to a chord bisects the chord, so $M$ is the midpoint of $\overline{AB}$. Therefore $AB = 2(8) = 16$.

### M-0487 · Circles · easy

> During a cycling race, each wheel of a rider's bicycle has a diameter of $70$ centimeters. How many centimeters does the bicycle move forward when a wheel makes one full rotation without slipping?

- **A)** $70\pi$
- **B)** $140\pi$
- **C)** $1{,}225\pi$
- **D)** $4{,}900\pi$

**Answer: A**

Choice A is correct. In one full rotation without slipping, the bicycle moves forward a distance equal to the circumference of the wheel. The circumference of a circle with diameter $d$ is $\pi d$, so the bicycle moves $\pi(70) = 70\pi$ centimeters, or about $220$ centimeters.

Choice B is incorrect. This is $2\pi(70)$, which uses the formula $2\pi r$ with the diameter in place of the radius.

Choice C is incorrect. This is $\pi(35)^2$, the area of the wheel in square centimeters, not the distance around it.

Choice D is incorrect. This is $\pi(70)^2$, which squares the diameter as if finding an area instead of finding the circumference.

### M-0488 · Circles · easy

> In the $xy$-plane, a circle has the equation $(x - 2)^2 + (y + 1)^2 = 25$. Which of the following points lies inside the circle?

- **A)** $(-4, 3)$
- **B)** $(-1, 3)$
- **C)** $(4, 2)$
- **D)** $(6, 3)$

**Answer: C**

Choice C is correct. The circle has center $(2, -1)$ and radius $5$. A point $(x, y)$ is inside the circle when its distance from the center is less than $5$, which means $(x - 2)^2 + (y + 1)^2 < 25$. For $(4, 2)$: $(4 - 2)^2 + (2 + 1)^2 = 4 + 9 = 13$. Since $13 < 25$, the point $(4, 2)$ is inside the circle.

Choice A is incorrect. For $(-4, 3)$: $(-4 - 2)^2 + (3 + 1)^2 = 36 + 16 = 52$, which is greater than $25$, so this point is outside the circle. It would be inside a circle centered at $(-2, 1)$, the center you get by reading the signs in the equation as the coordinates.

Choice B is incorrect. For $(-1, 3)$: $(-1 - 2)^2 + (3 + 1)^2 = 9 + 16 = 25$, so this point is on the circle, not inside it.

Choice D is incorrect. For $(6, 3)$: $(6 - 2)^2 + (3 + 1)^2 = 16 + 16 = 32$, which is greater than $25$, so this point is outside the circle. Each coordinate is within $5$ of the center's coordinate, but the distance from the center is $\sqrt{32}$, which is more than $5$.

### M-0489 · Circles · easy

*Figure: Circle with central angle AOB.* A circle with center O. Radii OA and OB are drawn. Radius OA is labeled 9, and angle AOB is labeled 40 degrees. The minor arc AB, the shorter arc between points A and B, is highlighted.

> In the figure, $O$ is the center of the circle, $OA = 9$ and the measure of angle $AOB$ is $40^\circ$. What is the length of minor arc $AB$?

- **A)** $\pi$
- **B)** $2\pi$
- **C)** $4\pi$
- **D)** $9\pi$

**Answer: B**

Choice B is correct. The central angle of the arc is $40^\circ$, and $\frac{40}{360} = \frac{1}{9}$, so the arc is $\frac{1}{9}$ of the whole circle. The radius is $9$, so the circumference is $2\pi(9) = 18\pi$. The length of minor arc $AB$ is $\frac{1}{9}(18\pi) = 2\pi$.

Choice A is incorrect. This is $\frac{1}{9}$ of $\pi(9) = 9\pi$, which uses $\pi r$ instead of $2\pi r$ for the circumference.

Choice C is incorrect. This is $\frac{40}{180}(18\pi)$, which divides by $180$ instead of $360$ when finding the fraction of the circle.

Choice D is incorrect. This is $\frac{1}{9}$ of $\pi(9)^2 = 81\pi$, which is the area of sector $AOB$, not the length of the arc.

### M-0490 · Circles · easy

*Figure: Tangent segment and radius.* A circle with center O. Point T is on the circle, and a line tangent to the circle at T passes through point P outside the circle. Segment OT is labeled 8, segment PT is labeled 15, and segment OP is drawn with no label.

> In the figure, line $PT$ is tangent to the circle with center $O$ at point $T$. If $OT = 8$ and $PT = 15$, what is $OP$?

- **A)** $\sqrt{23}$
- **B)** $7$
- **C)** $\sqrt{161}$
- **D)** $17$

**Answer: D**

Choice D is correct. A line tangent to a circle is perpendicular to the radius drawn to the point of tangency, so angle $OTP$ is a right angle. That makes triangle $OTP$ a right triangle with hypotenuse $\overline{OP}$. By the Pythagorean theorem, $OP^2 = OT^2 + PT^2 = 8^2 + 15^2 = 64 + 225 = 289$, so $OP = \sqrt{289} = 17$.

Choice A is incorrect. This is $\sqrt{8 + 15}$, which adds the side lengths without squaring them first.

Choice B is incorrect. This is $15 - 8$, the difference of the two given lengths. The sides of a right triangle are related by the Pythagorean theorem, not by subtraction.

Choice C is incorrect. This is $\sqrt{15^2 - 8^2}$, which treats $\overline{OP}$ as a leg of the right triangle instead of the hypotenuse.

### M-0491 · Circles · medium

*Figure: Inscribed and central angles.* A circle with center O. Points A, B, and C lie on the circle. A and B are on the lower part of the circle, and C is near the top, on the arc opposite chord AB. Segments CA and CB form angle ACB, which is marked 40 degrees. Radii OA and OB and chord AB form triangle OAB.

> In the figure, points $A$, $B$, and $C$ lie on the circle with center $O$. The measure of angle $ACB$ is $40^\circ$. What is the measure of angle $OAB$?

- **A)** $50^\circ$
- **B)** $70^\circ$
- **C)** $80^\circ$
- **D)** $100^\circ$

**Answer: A**

Choice A is correct. Inscribed angle $ACB$ and central angle $AOB$ intercept the same arc, $AB$, so the central angle is twice the inscribed angle: angle $AOB$ measures $2 \cdot 40^\circ = 80^\circ$. Segments $OA$ and $OB$ are both radii, so they are equal in length. That makes triangle $OAB$ isosceles, and its base angles $OAB$ and $OBA$ are equal. The angles of a triangle add to $180^\circ$, so each base angle measures $\frac{180^\circ - 80^\circ}{2} = 50^\circ$.

Choice B is incorrect. This uses $40^\circ$ as the measure of angle $AOB$ instead of doubling the inscribed angle, giving $\frac{180^\circ - 40^\circ}{2} = 70^\circ$.

Choice C is incorrect. This is the measure of central angle $AOB$, not angle $OAB$.

Choice D is incorrect. This is $180^\circ - 80^\circ$, the sum of angles $OAB$ and $OBA$. That sum still needs to be split equally between the two angles.

### M-0492 · Circles · medium

> Circle $A$ in the $xy$-plane has equation $(x - 1)^2 + (y + 6)^2 = 16$. Circle $B$ has the same center as circle $A$, and the area of circle $B$ is $9$ times the area of circle $A$. Which equation represents circle $B$?

- **A)** $(x - 1)^2 + (y + 6)^2 = 12$
- **B)** $(x - 1)^2 + (y + 6)^2 = 48$
- **C)** $(x - 1)^2 + (y + 6)^2 = 144$
- **D)** $(x - 1)^2 + (y + 6)^2 = 1{,}296$

**Answer: C**

Choice C is correct. The equation of circle $A$ has the form $(x - h)^2 + (y - k)^2 = r^2$, so circle $A$ has center $(1, -6)$ and $r^2 = 16$, which means its radius is $4$. The area of a circle is $\pi r^2$, so for circle $B$ to have $9$ times the area, its value of $r^2$ must be $9 \cdot 16 = 144$. (Its radius is $12$, which is $3$ times the radius of circle $A$.) Circle $B$ has the same center, so its equation is $(x - 1)^2 + (y + 6)^2 = 144$.

Choice A is incorrect. This puts the radius of circle $B$, $12$, on the right side of the equation instead of the square of the radius.

Choice B is incorrect. This multiplies $16$ by $3$, the scale factor for the radius, instead of by $9$, the scale factor for the area.

Choice D is incorrect. This multiplies the radius by $9$ to get $36$ and then squares it. Multiplying the radius by $9$ multiplies the area by $81$, not by $9$.

### M-0493 · Circles · medium

> In a fertilizer trial, a circular test plot has a circumference of $20\pi$ meters. Fertilizer is spread evenly over the entire plot at a rate of $0.02$ kilogram per square meter. How many kilograms of fertilizer are needed for the plot?

- **A)** $0.4\pi$
- **B)** $2\pi$
- **C)** $8\pi$
- **D)** $100\pi$

**Answer: B**

Choice B is correct. The circumference of a circle is $2\pi r$. Since $2\pi r = 20\pi$, the radius of the plot is $r = 10$ meters. The area of the plot is $\pi r^2 = \pi(10)^2 = 100\pi$ square meters. At $0.02$ kilogram per square meter, the fertilizer needed is $100\pi \cdot 0.02 = 2\pi$ kilograms, or about $6.3$ kilograms.

Choice A is incorrect. This is $20\pi \cdot 0.02$, which multiplies the rate by the circumference instead of by the area.

Choice C is incorrect. This uses $20$, the diameter, as the radius. That gives an area of $\pi(20)^2 = 400\pi$ square meters and $400\pi \cdot 0.02 = 8\pi$ kilograms.

Choice D is incorrect. This is the area of the plot in square meters. It still needs to be multiplied by the rate of $0.02$ kilogram per square meter.

### M-0494 · Circles · medium

> A garden bed is shaped like a sector of a circle with a central angle of $1.2$ radians and an area of $60$ square meters. Edging will be placed along the entire boundary of the bed. What is the total length, in meters, of the edging?

- **A)** $12$
- **B)** $22$
- **C)** $16\sqrt{2}$
- **D)** $32$

**Answer: D**

Choice D is correct. The area of a sector with radius $r$ and a central angle of $\theta$ radians is $\frac{1}{2}r^2\theta$. So $\frac{1}{2}r^2(1.2) = 60$, which simplifies to $0.6r^2 = 60$, so $r^2 = 100$. Since a radius is positive, $r = 10$ meters. The curved side of the bed is an arc with length $r\theta = 10(1.2) = 12$ meters. The boundary of a sector is made of two radii and the arc, so the total length of the edging is $10 + 10 + 12 = 32$ meters.

Choice A is incorrect. This is only the length of the curved side. The boundary also includes the two straight sides, and each one is a radius of $10$ meters.

Choice B is incorrect. This adds the arc length and only one radius: $12 + 10 = 22$. A sector has two straight sides, so both radii must be included.

Choice C is incorrect. This leaves out the $\frac{1}{2}$ in the sector area formula. That gives $1.2r^2 = 60$, so $r^2 = 50$ and $r = 5\sqrt{2}$, and the boundary would then be $2(5\sqrt{2}) + 1.2(5\sqrt{2}) = 16\sqrt{2}$.

### M-0495 · Circles · medium

> Points $A$, $B$, and $C$ lie on a circle with center $O$. Inscribed angle $ABC$ measures $36^\circ$. What is the measure, in radians, of central angle $AOC$?

- **A)** $\frac{\pi}{10}$
- **B)** $\frac{\pi}{5}$
- **C)** $\frac{2\pi}{5}$
- **D)** $\frac{8\pi}{5}$

**Answer: C**

Choice C is correct. An inscribed angle is half the central angle that intercepts the same arc, so central angle $AOC$ measures $2 \cdot 36^\circ = 72^\circ$. To convert degrees to radians, multiply by $\frac{\pi}{180^\circ}$: $72 \cdot \frac{\pi}{180} = \frac{72\pi}{180} = \frac{2\pi}{5}$ radians.

Choice A is incorrect. This halves the inscribed angle instead of doubling it: $18^\circ$ is $\frac{\pi}{10}$ radians.

Choice B is incorrect. This converts the inscribed angle, $36^\circ$, to $\frac{\pi}{5}$ radians without doubling it to get the central angle.

Choice D is incorrect. This is $360^\circ - 72^\circ = 288^\circ$, or $\frac{8\pi}{5}$ radians, the measure of major arc $AC$ rather than central angle $AOC$.

### M-0496 · Circles · medium

> The equation $x^2 + y^2 - 10x + 6y = 2$ represents a circle in the $xy$-plane. What is the radius of the circle?

- **A)** $6$
- **B)** $\sqrt{138}$
- **C)** $12$
- **D)** $36$

**Answer: A**

Choice A is correct. Group the $x$ terms and the $y$ terms, then complete the square for each group. Half of $-10$ is $-5$, and $(-5)^2 = 25$. Half of $6$ is $3$, and $3^2 = 9$. Adding $25$ and $9$ to both sides gives $(x^2 - 10x + 25) + (y^2 + 6y + 9) = 2 + 25 + 9$, which is $(x - 5)^2 + (y + 3)^2 = 36$. This is a circle with center $(5, -3)$ and $r^2 = 36$, so the radius is $\sqrt{36} = 6$.

Choice B is incorrect. This adds $10^2$ and $6^2$ to the right side instead of the squares of half of each coefficient, giving $r^2 = 2 + 100 + 36 = 138$.

Choice C is incorrect. This is the diameter of the circle, not the radius.

Choice D is incorrect. This is $r^2$, the square of the radius, not the radius itself.

### M-0497 · Circles · medium

*Table: Cafeteria Menu Survey*

| Dish | Number of students |
|---|---|
| Pizza | 86 |
| Pasta | 40 |
| Tacos | 70 |
| Salad | 44 |

> In a cafeteria menu survey, each student chose one favorite dish. The table shows the results, which will be displayed in a circle graph with a radius of $6$ centimeters. What is the area, in square centimeters, of the sector that represents pasta?

- **A)** $\pi$
- **B)** $2\pi$
- **C)** $4\pi$
- **D)** $6\pi$

**Answer: D**

Choice D is correct. The total number of students surveyed is $86 + 40 + 70 + 44 = 240$. Pasta was chosen by $40$ of them, which is $\frac{40}{240} = \frac{1}{6}$ of the responses. So the pasta sector has a central angle of $\frac{1}{6} \cdot 360^\circ = 60^\circ$ and takes up $\frac{1}{6}$ of the circle's area. The whole circle has area $\pi(6)^2 = 36\pi$ square centimeters, so the pasta sector has area $\frac{1}{6} \cdot 36\pi = 6\pi$ square centimeters.

Choice A is incorrect. This is $\frac{1}{6} \cdot \pi \cdot 6$, which uses the radius instead of the square of the radius in the area formula.

Choice B is incorrect. This is $\frac{1}{6}$ of the circumference, $12\pi$, which is the length of the pasta sector's arc, not its area.

Choice C is incorrect. This treats the $40$ students as a central angle of $40^\circ$, giving $\frac{40}{360} \cdot 36\pi = 4\pi$. The central angle comes from the fraction of all students who chose pasta.

### M-0498 · Circles · medium

*Figure: Tangent line and radius.* A circle with center O. Point P is outside the circle to the right. Segment PT touches the circle at point T, and a right angle mark at T shows that radius OT is perpendicular to PT. Segment OP passes through point Q on the circle, with Q between O and P. Segment PT is labeled 12 and segment PQ is labeled 8.

> In the figure, line $PT$ is tangent to the circle with center $O$ at point $T$. Point $Q$ lies on the circle and on segment $OP$. If $PT = 12$ and $PQ = 8$, what is the radius of the circle?

**Answer (grid-in): 5**

A tangent line is perpendicular to the radius drawn to the point of tangency, so angle $OTP$ is a right angle and triangle $OTP$ is a right triangle with hypotenuse $OP$. Let $r$ be the radius. Then $OT = r$, and since $OQ$ is also a radius, $OP = OQ + QP = r + 8$.

By the Pythagorean theorem, $r^2 + 12^2 = (r + 8)^2$. Expanding the right side gives $r^2 + 144 = r^2 + 16r + 64$. Subtracting $r^2$ and $64$ from both sides gives $80 = 16r$, so $r = 5$.

Check: $OP = 5 + 8 = 13$, and $5^2 + 12^2 = 25 + 144 = 169 = 13^2$.

### M-0499 · Circles · medium

*Figure: Chord and perpendicular from the center.* A circle with center O. Horizontal chord AB lies below the center. Segment OM goes straight down from O to point M on chord AB, with a right angle mark at M. Radius OA is drawn from O to endpoint A and is labeled 17.

> In the figure, $O$ is the center of the circle, and the radius of the circle is $17$. Chord $AB$ has length $30$, and segment $OM$ is perpendicular to $AB$ at point $M$. What is the length of $OM$?

**Answer (grid-in): 8**

A segment from the center of a circle that is perpendicular to a chord bisects the chord, so $AM = \frac{30}{2} = 15$. Triangle $OMA$ is a right triangle with a right angle at $M$, and its hypotenuse $OA$ is a radius, so $OA = 17$. By the Pythagorean theorem, $OM^2 + 15^2 = 17^2$, so $OM^2 = 289 - 225 = 64$ and $OM = 8$.

### M-0500 · Circles · medium

> Points $A$ and $B$ lie on a circle with center $O$ and radius $12$. The length of minor arc $AB$ is $10\pi$. What is the measure, in degrees, of angle $AOB$?

**Answer (grid-in): 150**

An arc is the same fraction of the circumference as its central angle is of $360^\circ$. The circumference of the circle is $2\pi(12) = 24\pi$, so minor arc $AB$ is $\frac{10\pi}{24\pi} = \frac{5}{12}$ of the circle. Therefore angle $AOB$ measures $\frac{5}{12} \cdot 360^\circ = 150^\circ$.

You can also work in radians: the central angle is $\frac{\text{arc length}}{\text{radius}} = \frac{10\pi}{12} = \frac{5\pi}{6}$ radians, and $\frac{5\pi}{6} \cdot \frac{180^\circ}{\pi} = 150^\circ$.

### M-0501 · Circles · hard

*Figure: Circle with inscribed angle ACB.* A circle with center O. Points A, B, and C lie on the circle. A and B are on the lower part of the circle, with A on the left and B on the right, and C is at the top of the circle. Segments CA and CB are drawn, and angle ACB is labeled 30 degrees. Minor arc AB, the short arc along the bottom of the circle between A and B, is highlighted. Point C is not on minor arc AB.

> In the figure, points $A$, $B$, and $C$ lie on the circle with center $O$. The measure of angle $ACB$ is $30^\circ$, and the length of minor arc $AB$ is $4\pi$. What is the radius of the circle?

- **A)** $2\sqrt{6}$
- **B)** $12$
- **C)** $24$
- **D)** $48$

**Answer: B**

Choice B is correct. Angle $ACB$ is an inscribed angle that intercepts minor arc $AB$, so the central angle $AOB$, which intercepts the same arc, is twice as large: $2(30^\circ) = 60^\circ$. An arc with a $60^\circ$ central angle is $\frac{60}{360} = \frac{1}{6}$ of the whole circle, so its length is $\frac{1}{6}(2\pi r) = \frac{\pi r}{3}$. Setting $\frac{\pi r}{3} = 4\pi$ gives $r = 12$.

Choice A is incorrect. This uses the formula for the area of a sector, $\frac{1}{6}\pi r^2 = 4\pi$, instead of the formula for the length of an arc.

Choice C is incorrect. This uses $30^\circ$ as the central angle, $\frac{30}{360}(2\pi r) = 4\pi$. The central angle is twice the inscribed angle, not equal to it.

Choice D is incorrect. This halves the inscribed angle to get a $15^\circ$ central angle. The central angle is twice the inscribed angle, not half of it.

### M-0502 · Circles · hard

> In the $xy$-plane, line $\ell$ is tangent to the circle $(x - 1)^2 + (y + 1)^2 = 25$ at the point $(4, 3)$. Line $\ell$ crosses the $x$-axis at the point $(k, 0)$. What is the value of $k$?

- **A)** $0$
- **B)** $\frac{7}{4}$
- **C)** $\frac{25}{4}$
- **D)** $8$

**Answer: D**

Choice D is correct. The circle has center $(1, -1)$. The radius to the point of tangency, $(4, 3)$, has slope $\frac{3 - (-1)}{4 - 1} = \frac{4}{3}$. A tangent line is perpendicular to the radius at the point of tangency, so the slope of line $\ell$ is the negative reciprocal of $\frac{4}{3}$, which is $-\frac{3}{4}$. An equation of line $\ell$ is $y - 3 = -\frac{3}{4}(x - 4)$. Substituting $y = 0$ gives $-3 = -\frac{3}{4}(x - 4)$, so $x - 4 = 4$ and $x = 8$. Therefore, $k = 8$.

Choice A is incorrect. This uses a slope of $\frac{3}{4}$, the reciprocal of the radius's slope without the change of sign.

Choice B is incorrect. This uses the slope of the radius, $\frac{4}{3}$, as the slope of the tangent line. The tangent line is perpendicular to the radius, not parallel to it.

Choice C is incorrect. This uses a slope of $-\frac{4}{3}$, the opposite of the radius's slope, instead of its negative reciprocal.

### M-0503 · Circles · hard

> A square is inscribed in a circle. The area of the region that is inside the circle but outside the square is $18\pi - 36$ square units. What is the side length, in units, of the square?

**Answer (grid-in): 6**

Because the square is inscribed in the circle, all four of its vertices lie on the circle, so each diagonal of the square is a diameter. Let $r$ be the radius of the circle. The diagonal of the square is $2r$, and a square's diagonal is $\sqrt{2}$ times its side, so the side is $\frac{2r}{\sqrt{2}} = r\sqrt{2}$ and the area of the square is $(r\sqrt{2})^2 = 2r^2$. The region inside the circle but outside the square has area $\pi r^2 - 2r^2 = r^2(\pi - 2)$.

Now look at the given area: $18\pi - 36 = 18(\pi - 2)$. Setting $r^2(\pi - 2) = 18(\pi - 2)$ gives $r^2 = 18$. The side length of the square is $r\sqrt{2}$, so its square is $2r^2 = 36$, and the side length is $\sqrt{36} = 6$.

Watch out for stopping too early: $r^2 = 18$ gives the radius, $\sqrt{18} = 3\sqrt{2}$, not the side of the square. As a check, a square with side $6$ has area $36$ and a diagonal of $6\sqrt{2}$, so the circle's radius is $3\sqrt{2}$ and its area is $18\pi$. The region outside the square has area $18\pi - 36$, as given.

### M-0504 · Circles · hard

> A circle in the $xy$-plane has its center on the line $y = 2x$ and passes through the points $(0, 0)$ and $(8, 0)$. Which of the following is an equation of the circle?

- **A)** $(x - 4)^2 + (y - 8)^2 = 80$
- **B)** $(x - 4)^2 + (y - 8)^2 = 64$
- **C)** $(x - 4)^2 + (y - 8)^2 = 16$
- **D)** $(x + 4)^2 + (y + 8)^2 = 80$

**Answer: A**

Choice A is correct. The center of a circle is the same distance from every point on the circle, so the center is equally far from $(0, 0)$ and $(8, 0)$. The points that are equally far from these two points form the vertical line $x = 4$, halfway between them. The center is also on the line $y = 2x$, so its $y$-coordinate is $2(4) = 8$, and the center is $(4, 8)$. The square of the radius is the squared distance from $(4, 8)$ to $(0, 0)$: $r^2 = 4^2 + 8^2 = 80$. So an equation of the circle is $(x - 4)^2 + (y - 8)^2 = 80$. As a check, $(8 - 4)^2 + (0 - 8)^2 = 16 + 64 = 80$, so the circle also passes through $(8, 0)$.

Choice B is incorrect. This uses a radius of $8$, the distance from the center to the $x$-axis. A circle with that radius would touch the $x$-axis at only one point, $(4, 0)$, but this circle passes through two points on the $x$-axis.

Choice C is incorrect. This uses a radius of $4$, half the distance from $(0, 0)$ to $(8, 0)$, as if the segment joining them were a diameter. The center $(4, 8)$ is not on that segment, so the segment is a chord, not a diameter.

Choice D is incorrect. This reverses the signs inside the parentheses, so it describes a circle with center $(-4, -8)$. That circle passes through $(0, 0)$, but not through $(8, 0)$.

### M-0505 · Circles · hard

> On a curved section of a parking garage ramp, the inner and outer edges are arcs with the same center and the same central angle. The outer edge's radius is $4$ meters greater than the inner edge's radius, and the outer edge is $6$ meters longer than the inner edge. What is the central angle, in radians?

**Answer (grid-in): 3/2 (or 1.5)**

Let $\theta$ be the central angle, in radians, and let $r$ be the radius of the inner edge, in meters. Then the radius of the outer edge is $r + 4$. The length of an arc is its radius times its central angle in radians, so the inner edge has length $r\theta$ and the outer edge has length $(r + 4)\theta = r\theta + 4\theta$. The outer edge is longer by $4\theta$ meters, so $4\theta = 6$ and $\theta = \frac{6}{4} = \frac{3}{2}$. The value of $r$ isn't needed, because the difference in length depends only on the difference in radius. The central angle is $\frac{3}{2}$, or $1.5$, radians.

### M-0506 · Circles · hard

*Figure: Two parallel chords in a circle.* A circle with center O. Chord AB lies above O and chord CD lies below O. Both chords are horizontal, so they are parallel. A is the left endpoint of AB and B is the right endpoint; C is the left endpoint of CD and D is the right endpoint. Chord AB is longer than chord CD.

> In the figure, chords $AB$ and $CD$ of the circle with center $O$ are parallel, and $O$ lies between them. If $AB = 16$, $CD = 12$, and the distance between the two chords is $14$, what is the radius of the circle?

- **A)** $7$
- **B)** $8$
- **C)** $10$
- **D)** $\sqrt{113}$

**Answer: C**

Choice C is correct. The perpendicular segment from the center of a circle to a chord bisects the chord. Let $a$ be the distance from $O$ to $AB$ and $b$ be the distance from $O$ to $CD$. Since $O$ lies between the chords, $a + b = 14$. A radius drawn to an endpoint of a chord is the hypotenuse of a right triangle whose legs are half the chord and the distance from $O$ to the chord. So $r^2 = 8^2 + a^2$ (using half of $AB$) and $r^2 = 6^2 + b^2$ (using half of $CD$). Setting these equal gives $b^2 - a^2 = 64 - 36 = 28$. Factoring, $(b - a)(b + a) = 28$, and since $b + a = 14$, $b - a = 2$. Adding the equations $b + a = 14$ and $b - a = 2$ gives $b = 8$, so $a = 6$. Then $r^2 = 8^2 + 6^2 = 100$, and $r = 10$.

Choice A is incorrect. This is half of $14$, as if the distance between the chords were a diameter of the circle. The chords are inside the circle, so the distance between them is less than a diameter.

Choice B is incorrect. This is the distance from $O$ to chord $CD$, not the radius of the circle.

Choice D is incorrect. This assumes $O$ is halfway between the chords, $7$ units from each, and then uses chord $AB$: $\sqrt{8^2 + 7^2} = \sqrt{113}$. Using chord $CD$ with the same assumption gives a different radius, $\sqrt{6^2 + 7^2} = \sqrt{85}$, so $O$ can't be halfway between the chords.

### M-0507 · Circles · hard

*Table: Central Angles of Three Sectors*

| Sector | Central angle |
|---|---|
| P | 100 degrees |
| Q | 2π/3 radians |
| R | 50 degrees |

> A circle with radius $6$ is divided into four sectors, $P$, $Q$, $R$, and $S$, that do not overlap. The table shows the central angles of sectors $P$, $Q$, and $R$. What is the area of sector $S$?

- **A)** $3\pi$
- **B)** $9\pi$
- **C)** $18\pi$
- **D)** $27\pi$

**Answer: B**

Choice B is correct. First write all the angles in the same unit. In radians, $100^\circ = 100 \cdot \frac{\pi}{180} = \frac{5\pi}{9}$ and $50^\circ = 50 \cdot \frac{\pi}{180} = \frac{5\pi}{18}$. The four central angles make up the whole circle, $2\pi$ radians, so the central angle of sector $S$ is $2\pi - \frac{5\pi}{9} - \frac{2\pi}{3} - \frac{5\pi}{18} = \frac{36\pi - 10\pi - 12\pi - 5\pi}{18} = \frac{9\pi}{18} = \frac{\pi}{2}$. (In degrees, $\frac{2\pi}{3}$ radians is $120^\circ$, and $360 - 100 - 120 - 50 = 90$.) A central angle of $\frac{\pi}{2}$ is $\frac{1}{4}$ of the full $2\pi$, so the area of sector $S$ is $\frac{1}{4}$ of the circle's area: $\frac{1}{4}\pi(6)^2 = 9\pi$.

Choice A is incorrect. This is the length of the arc of sector $S$, $6 \cdot \frac{\pi}{2} = 3\pi$, not the area of the sector.

Choice C is incorrect. This is $r^2\theta = 36 \cdot \frac{\pi}{2}$. The area of a sector with a central angle of $\theta$ radians is $\frac{1}{2}r^2\theta$, so this leaves out the factor of $\frac{1}{2}$.

Choice D is incorrect. This is the combined area of sectors $P$, $Q$, and $R$, whose central angles add up to $\frac{3\pi}{2}$, not the area of sector $S$.

### M-0508 · Circles · hard

> In the $xy$-plane, for how many integer values of $k$ does the point $(k, 2k)$ lie inside the circle with equation $(x - 2)^2 + (y + 1)^2 = 50$ and not on the circle?

**Answer (grid-in): 5**

The circle has center $(2, -1)$ and $r^2 = 50$. A point lies inside the circle when the square of its distance from the center is less than $r^2$. For the point $(k, 2k)$, the squared distance from the center is $(k - 2)^2 + (2k + 1)^2 = k^2 - 4k + 4 + 4k^2 + 4k + 1 = 5k^2 + 5$. So the point is inside the circle when $5k^2 + 5 < 50$, which gives $5k^2 < 45$, or $k^2 < 9$. That means $-3 < k < 3$. The integers in this interval are $-2$, $-1$, $0$, $1$, and $2$, so there are $5$ such values of $k$. The values $k = -3$ and $k = 3$ don't count: they make the squared distance exactly $50$, which puts the point on the circle, not inside it.

### M-0509 · Circles · hard

> In the $xy$-plane, the graph of $x^2 + y^2 + 10x - 4y + c = 0$, where $c$ is a constant, is a circle that is tangent to the $y$-axis. What is the value of $c$?

- **A)** $-25$
- **B)** $-4$
- **C)** $4$
- **D)** $25$

**Answer: C**

Choice C is correct. Complete the square for the $x$-terms and the $y$-terms. Since $x^2 + 10x = (x + 5)^2 - 25$ and $y^2 - 4y = (y - 2)^2 - 4$, the equation becomes $(x + 5)^2 - 25 + (y - 2)^2 - 4 + c = 0$, or $(x + 5)^2 + (y - 2)^2 = 29 - c$. So the circle has center $(-5, 2)$, and the square of its radius is $29 - c$. A circle is tangent to the $y$-axis when its radius equals the distance from its center to the $y$-axis. The center $(-5, 2)$ is $5$ units from the $y$-axis, so the radius is $5$ and $29 - c = 5^2 = 25$. Therefore, $c = 4$.

Choice A is incorrect. This comes from completing the square without adding $25$ and $4$ to the other side of the equation, which gives $(x + 5)^2 + (y - 2)^2 = -c$ and then $-c = 25$.

Choice B is incorrect. This comes from moving $c$ to the right side without changing its sign, which gives $(x + 5)^2 + (y - 2)^2 = 29 + c$ and then $29 + c = 25$.

Choice D is incorrect. This makes the circle tangent to the $x$-axis instead. The center is $2$ units from the $x$-axis, and $29 - c = 2^2$ gives $c = 25$.

### M-0510 · Circles · hard

> A community theater enlarged its circular stage, which had a radius of $r$ feet, by adding a ring of uniform width around the outside edge. The area of the ring is $\frac{5}{4}$ times the area of the original stage. Which expression gives the width of the ring, in feet?

- **A)** $\frac{r}{2}$
- **B)** $\frac{5r}{8}$
- **C)** $\frac{5r}{4}$
- **D)** $\frac{3r}{2}$

**Answer: A**

Choice A is correct. Let $w$ be the width of the ring, in feet. The enlarged stage is a circle with radius $r + w$, and its area is the original area plus the area of the ring: $\pi r^2 + \frac{5}{4}\pi r^2 = \frac{9}{4}\pi r^2$. So $\pi(r + w)^2 = \frac{9}{4}\pi r^2$, which gives $(r + w)^2 = \frac{9}{4}r^2$. Both $r$ and $r + w$ are positive, so taking square roots gives $r + w = \frac{3}{2}r$. Subtracting $r$ from both sides gives $w = \frac{r}{2}$. As a check, if $r = 4$, the new radius is $6$, and the ring's area is $36\pi - 16\pi = 20\pi$, which is $\frac{5}{4}$ times $16\pi$.

Choice B is incorrect. This treats the ring as a strip whose length is the original circumference, so $2\pi r \cdot w = \frac{5}{4}\pi r^2$. The ring's outer edge is longer than its inner edge, so the ring has more area than that strip, and the real width is smaller.

Choice C is incorrect. This assumes the radius grows by the same factor as the area, $\frac{9}{4}$, so $r + w = \frac{9}{4}r$. Area grows with the square of the radius, so the radius grows by only $\frac{3}{2}$.

Choice D is incorrect. This is the radius of the enlarged stage, $r + w$, not the width of the ring.
