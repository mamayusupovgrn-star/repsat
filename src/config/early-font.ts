/** Among the built files, the font nearly every word on the site is set in: the Latin part of the text font */
export const mainFont = (files: string[]): string | undefined => files.find((file) => /(^|\/)archivo-latin-wdth-normal-[^/]*\.woff2$/.test(file));
