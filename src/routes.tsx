import { useLayoutEffect, useState } from "react";
import { Outlet, ScrollRestoration, type RouteObject } from "react-router";
import { PageWait } from "./components/app/LoadingMark";
import { LoadFailed } from "./components/app/LoadFailed";
import { HomePage } from "./pages/HomePage";
import { scrollKey } from "./scroll-key";

/**
 * A page drawn at build time can be read before the app is here, and ScrollRestoration opens every page at its top.
 * This, right after it, puts the reader back where they were.
 */
function KeepPlace() {
  const [place] = useState(() => (typeof window === "undefined" ? 0 : window.scrollY));
  useLayoutEffect(() => {
    if (place > 0) window.scrollTo(0, place);
  }, [place]);
  return null;
}

/** The app's routes: the browser runs them (main.tsx), and the build draws the homepage, the lessons and the word list with them (prerender.tsx) */
export const routes: RouteObject[] = [
  {
    // New pages open at the top; Back returns to where you were. It stays before the Outlet: a test that
    // has just started scrolls itself to the top (ExamRunPage), and that has to come after this
    element: (
      <>
        <ScrollRestoration getKey={scrollKey} />
        <KeepPlace />
        <PageWait />
        <Outlet />
      </>
    ),
    // Nothing: while #root is empty, index.html shows the RepSAT name
    HydrateFallback: () => null,
    children: [
      // The homepage ships on its own; the app loads only once someone opens it, and questions only with the page that shows them
      { path: "/", element: <HomePage /> },
      {
        path: "*",
        lazy: async () => {
          const app = await import("./App");
          return { Component: app.default, loader: app.loader };
        },
        errorElement: <LoadFailed />,
      },
    ],
  },
];
