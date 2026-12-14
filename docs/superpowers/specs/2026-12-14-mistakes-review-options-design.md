# Mistakes: review by section, early practice, one mistake at a time — short design

Date: 2026-12-14 · Status: approved by the user ("Yes, build it")

## Intent

The spaced review (steps after 1, 3 and 7 days) already works. Students can't use the Mistakes page between reviews, can't review one section at a time, and can't drop a question they know was a slip.

## What gets built

- **Review by section.** When questions are due, the Mistakes page shows one button per section that has any due: "Review R&W (3)", "Review Math (5)". They open `/mistakes/review?section=rw|math`. Today's checklist and the sidebar keep reviewing everything due.
- **Practise early.** When nothing is due but the queue isn't empty, the page offers "Practise early" (`/mistakes/review?early=1`): the whole queue, soonest due first. Answers there don't move a question's step or due date, so the spacing still means something; they still count toward the day's activity.
- **One mistake.** Each row's text links to that question alone (`/mistakes/review?id=<id>`), practised the same way as early practice, so the student sees the right answer and the explanation after Check.
- **Remove.** Each row has a Remove button. The row then reads "Removed" with an Undo button until the page is left.

## Approaches

- **Query parameters on the existing review page (chosen).** One page, one player, small diff.
- A separate page per mode. More files for the same player.

## Calls I made

- Early and single-question answers never change the schedule, right or wrong.
- "Your last answer" is not shown on a single mistake: the queue doesn't store answers, and storing them is new data for little gain.
- Remove has an undo instead of a confirm dialog.
