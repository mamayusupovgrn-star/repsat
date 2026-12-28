import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { Plugin } from "vite";
import { lookalikes } from "./vite-lookalikes";

/** Questions in one part of a topic. A test takes a few from many topics, so small parts mean small downloads */
const PART_SIZE = 10;

const INDEX = "\0question-index";
const PART = "virtual:question-part/";

type Raw = Record<string, unknown> & { questions: Record<string, unknown>[] };

const json = (value: unknown) => `JSON.parse(${JSON.stringify(JSON.stringify(value))})`;

/**
 * Splits the question files, so a page downloads only the questions it shows:
 * src/data/question-index has every question's topic, level and answer, but not its text;
 * virtual:question-part/<file>:<n> has the full questions, a few at a time.
 */
export function questionParts(): Plugin {
  const root = resolve("src/data");
  const list = (folder: string) =>
    readdirSync(resolve(root, folder))
      .filter((name) => name.endsWith(".json"))
      .sort((a, b) => a.localeCompare(b))
      .map((name) => `${folder}/${name.slice(0, -".json".length)}`);
  const path = (file: string) => resolve(root, `${file}.json`);
  const read = (file: string) => JSON.parse(readFileSync(path(file), "utf8")) as Raw;

  return {
    name: "repset-question-parts",
    enforce: "pre",
    resolveId: (id) => (id.endsWith("/question-index") ? INDEX : id.startsWith(PART) ? `\0${id}` : undefined),
    load(id) {
      if (id === INDEX) {
        const imports: string[] = [];
        const pool = [...list("pool/math"), ...list("pool/rw")];
        const like = lookalikes(pool.flatMap((file) => read(file).questions as unknown as Parameters<typeof lookalikes>[0]));
        const withoutText = (file: string, partSize: number) => {
          this.addWatchFile(path(file));
          const { questions, ...rest } = read(file);
          for (let start = 0; start < questions.length; start += partSize) {
            const count = Math.min(partSize, questions.length - start);
            imports.push(`{ count: ${count}, load: () => import(${JSON.stringify(`${PART}${file}:${start}-${start + count}`)}) }`);
          }
          return {
            ...rest,
            questions: questions.map(({ id, section, domain, skill, difficulty, type, correctAnswer, acceptedAnswers }) => ({
              id,
              section,
              domain,
              skill,
              difficulty,
              type,
              correctAnswer,
              acceptedAnswers,
              like: like.get(id as string),
            })),
          };
        };
        // The slug is the file name, used in the URL: /practice/topic/<slug>
        const topics = pool.map((file) => ({
          ...withoutText(file, PART_SIZE),
          slug: file.slice(file.lastIndexOf("/") + 1),
        }));
        // A set is always taken whole, so it is one part
        const sets = Object.fromEntries(list("questions").map((file) => [file.slice("questions/".length), withoutText(file, Infinity)]));
        return `export const topics = ${json(topics)};\nexport const sets = ${json(sets)};\nexport const parts = [${imports.join(",\n")}];\n`;
      }
      if (id.startsWith(`\0${PART}`)) {
        const [, file, start, end] = /^(.+):(\d+)-(\d+)$/.exec(id.slice(PART.length + 1))!;
        this.addWatchFile(path(file));
        return `export default ${json(read(file).questions.slice(Number(start), Number(end)))};\n`;
      }
    },
  };
}
