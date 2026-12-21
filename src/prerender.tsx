import { renderToString } from "react-dom/server";
import { createMemoryRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./routes";
import { THEME_STORAGE_KEY } from "./storage/storage-schema";

/** The homepage as HTML, drawn by the same routes the browser takes it over with */
export function renderHomePage(): string {
  return renderToString(<RouterProvider router={createMemoryRouter(routes)} />);
}

// The saved theme before first paint, so a dark homepage doesn't flash light (theme.ts takes over after)
const THEME_SCRIPT = `<script>try{var t=localStorage.getItem(${JSON.stringify(THEME_STORAGE_KEY)})}catch(e){}document.documentElement.dataset.theme=t==="dark"||(t!=="light"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"</script>`;
// The host answers every address with this file, and the drawn homepage only belongs on "/"
const CLEAR_SCRIPT = `<script>if(location.pathname!=="/")document.getElementById("root").textContent=""</script>`;

/** The built index.html with the homepage already in it, so it shows before the app's code loads */
export function prerenderIndexHtml(html: string): string {
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error(`Homepage prerender: ${root} not found in index.html`);
  return html
    .replace("</head>", () => `${THEME_SCRIPT}</head>`)
    .replace(root, () => `<div id="root">${renderHomePage()}</div>${CLEAR_SCRIPT}`);
}
