import { fireEvent, screen } from "@testing-library/react";

/** Presses Start on the "Ready to start?" page, when the address opened on it: a saved run goes straight in */
export function pressStart() {
  const start = screen.queryByRole("button", { name: "Start" });
  if (start) fireEvent.click(start);
}
