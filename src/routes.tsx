import { Outlet, ScrollRestoration, type RouteObject } from "react-router";
import { PageWait } from "./components/app/LoadingMark";
import { LoadFailed } from "./components/app/LoadFailed";
import { HomePage } from "./pages/HomePage";
import { scrollKey } from "./scroll-key";

/** The app's routes: the browser runs them (main.tsx), and the build draws the homepage with them (prerender.tsx) */
export const routes: RouteObject[] = [
  {
    // New pages open at the top; Back returns to where you were. It stays before the Outlet: a test that
    // has just started scrolls itself to the top (ExamRunPage), and that has to come after this
    element: (
      <>
        <ScrollRestoration getKey={scrollKey} />
        <PageWait />
        <Outlet />
      </>
    ),
    // Nothing: while #root is empty, index.html shows the Repset name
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
