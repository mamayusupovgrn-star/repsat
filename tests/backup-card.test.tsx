import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { BackupCard } from "../src/components/progress/BackupCard";
import { MISTAKES_STORAGE_KEY } from "../src/storage/storage-schema";
import { SYNC_KEYS } from "../src/sync/keys";
import { resetSync, runtimeMock, setSync, SIGNED_IN, SIGNED_OUT } from "./sync-mock";

vi.mock("../src/sync/runtime", async () => (await import("./sync-mock")).runtimeMock);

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
    resetSync();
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

  it("offers sign-in beside the backup when accounts are on", () => {
    setSync(SIGNED_OUT);
    render(
      <MemoryRouter>
        <BackupCard />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Your progress lives only in this browser\./)).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Sign in" })).toHaveAttribute("href", "/account");
  });

  it("says where progress is saved once signed in", () => {
    setSync({ ...SIGNED_IN, lastSyncedAt: Date.now() });
    render(
      <MemoryRouter>
        <BackupCard />
      </MemoryRouter>,
    );
    expect(screen.getByText(/Your progress is saved to your account\./)).toBeInTheDocument();
    expect(screen.getByText("Synced just now")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Account" })).toHaveAttribute("href", "/account");
  });

  it("a restore while a sign-in question is waiting only promises to replace this browser's progress", async () => {
    setSync({ ...SIGNED_IN, question: "replace" });
    render(
      <MemoryRouter>
        <BackupCard />
      </MemoryRouter>,
    );
    upload(JSON.stringify({ app: "repset", version: 1, exportedAt: "2026-12-01T09:00:00Z", data: { [MISTAKES_STORAGE_KEY]: '{"a":1}' } }));
    const dialog = await screen.findByRole("dialog", { name: "Replace your progress with this backup?" });
    expect(dialog).toHaveTextContent("Everything saved in this browser will be replaced by the backup");
    expect(dialog).not.toHaveTextContent("every device");
  });

  it("a restore while signed in replaces the account's copy too", async () => {
    const reload = vi.fn();
    vi.stubGlobal("location", { ...window.location, reload });
    setSync(SIGNED_IN);
    render(
      <MemoryRouter>
        <BackupCard />
      </MemoryRouter>,
    );
    upload(JSON.stringify({ app: "repset", version: 1, exportedAt: "2026-12-01T09:00:00Z", data: { [MISTAKES_STORAGE_KEY]: '{"a":1}' } }));
    const dialog = await screen.findByRole("dialog", { name: "Replace your progress with this backup?" });
    expect(dialog).toHaveTextContent("Everything in your account, on every device, will be replaced by the backup");
    fireEvent.click(screen.getByRole("button", { name: "Replace progress" }));
    expect(runtimeMock.forceKeys).toHaveBeenCalledWith(SYNC_KEYS);
    expect(runtimeMock.forceKeys.mock.invocationCallOrder[0]).toBeLessThan(reload.mock.invocationCallOrder[0]);
  });
});
