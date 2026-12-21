import { Outlet, ScrollRestoration, type RouteObject } from "react-router";
import { HomePage } from "./pages/HomePage";

/** The app's routes: the browser runs them (main.tsx), and the build draws the homepage with them (prerender.tsx) */
export const routes: RouteObject[] = [
  {
    // New pages open at the top; Back returns to where you were
    element: (
      <>
        <ScrollRestoration />
        <Outlet />
      </>
    ),
    HydrateFallback: () => null,
    children: [
      // The homepage ships on its own; the app, with every question, loads only once someone opens it
      { path: "/", element: <HomePage /> },
      { path: "*", lazy: async () => ({ Component: (await import("./App")).default }) },
    ],
  },
];
