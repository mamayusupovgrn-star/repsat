import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { BackupCard } from "../src/components/progress/BackupCard";
import { MISTAKES_STORAGE_KEY } from "../src/storage/storage-schema";

function upload(text: string) {
  const input = screen.getByLabelText("Backup file") as HTMLInputElement;
  const file = new File([text], "backup.json", { type: "application/json" });
  fireEvent.change(input, { target: { files: [file] } });
}

describe("BackupCard", () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it("explains a rejected file and changes nothing", async () => {
    localStorage.setItem(MISTAKES_STORAGE_KEY, "{}");
    render(<BackupCard />);
    upload("not a backup");
    expect(await screen.findByText("This file isn't a Repset backup.")).toBeInTheDocument();
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBe("{}");
  });

  it("asks before replacing progress, then restores and reloads", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    render(<BackupCard />);
    upload(JSON.stringify({ app: "repset", version: 1, exportedAt: "2026-12-01T09:00:00Z", data: { [MISTAKES_STORAGE_KEY]: '{"a":1}' } }));
    const dialog = await screen.findByRole("dialog", { name: "Replace your progress with this backup?" });
    expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Replace progress" }));
    expect(dialog).toBeTruthy();
    expect(localStorage.getItem(MISTAKES_STORAGE_KEY)).toBe('{"a":1}');
    expect(reload).toHaveBeenCalled();
  });
});
