interface Text {
  id: string;
  section: string;
  skill: string;
  prompt: string;
  passage?: unknown;
}

const counts = (items: string[]) => items.reduce((map, item) => map.set(item, (map.get(item) ?? 0) + 1), new Map<string, number>());

/** Math questions asked in the same words with other numbers and letters: how many pairs of neighboring words they share */
function sameWords(questions: Text[]): [string, string][] {
  const items = questions.map((q) => {
    const shape = q.prompt.replace(/\d[\d{},.]*/g, "#").replace(/(?<![a-zA-Z\\])[a-zA-Z](?![a-zA-Z])/g, "v");
    const words = shape.match(/[a-zA-Z]+|[^\sa-zA-Z]/g) ?? [];
    return { id: q.id, size: words.length - 1, pairs: counts(words.slice(1).map((word, i) => `${words[i]} ${word}`)) };
  });
  return items.flatMap((a, i) =>
    items.slice(i + 1).flatMap((b): [string, string][] => {
      const enough = 0.4 * (a.size + b.size);
      if (Math.min(a.size, b.size) < enough) return [];
      let shared = 0;
      for (const [pair, n] of a.pairs) shared += Math.min(n, b.pairs.get(pair) ?? 0);
      return shared >= enough ? [[a.id, b.id]] : [];
    }),
  );
}

/** Texts on the same subject: how much of their wording they share, where a word that few texts have says the most */
function sameSubject(questions: Text[]): [string, string][] {
  const items = questions.map((q) => ({
    id: q.id,
    words: [...new Set(`${JSON.stringify(q.passage)} ${q.prompt}`.toLowerCase().match(/\p{L}{4,}/gu))],
  }));
  const usedIn = counts(items.flatMap(({ words }) => words));
  const weight = new Map([...usedIn].map(([word, n]) => [word, Math.log(items.length / n) ** 2]));
  const size = items.map(({ words }) => Math.sqrt(words.reduce((sum, word) => sum + weight.get(word)!, 0)));

  const earlier = new Map<string, number[]>();
  return items.flatMap(({ id, words }, i) => {
    const shared = new Map<number, number>();
    for (const word of words) {
      // Words in every tenth text say nothing about the subject
      if (usedIn.get(word)! < 2 || usedIn.get(word)! > items.length / 10 + 2) continue;
      const others = earlier.get(word) ?? [];
      for (const other of others) shared.set(other, (shared.get(other) ?? 0) + weight.get(word)!);
      earlier.set(word, [...others, i]);
    }
    return [...shared].filter(([other, sum]) => sum / (size[i] * size[other]) >= 0.27).map(([other]): [string, string] => [items[other].id, id]);
  });
}

/** Practice questions that shouldn't meet in one test, by id: Math compared within a skill, Reading and Writing across all */
export function lookalikes(questions: Text[]): Map<string, string[]> {
  const like = new Map<string, string[]>();
  const math = questions.filter((q) => q.section === "math");
  const pairs = [
    ...[...new Set(math.map((q) => q.skill))].flatMap((skill) => sameWords(math.filter((q) => q.skill === skill))),
    ...sameSubject(questions.filter((q) => q.section === "rw")),
  ];
  for (const [a, b] of pairs.flatMap(([a, b]) => [[a, b], [b, a]])) like.set(a, [...(like.get(a) ?? []), b]);
  return like;
}
