/** The one thing the tests use from Node, which has no type package here: reading a project file as text */
declare module "node:fs" {
  export function readFileSync(path: string, encoding: "utf8"): string;
}
