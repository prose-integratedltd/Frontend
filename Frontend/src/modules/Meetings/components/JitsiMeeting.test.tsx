import { act, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { JitsiMeeting } from "./JitsiMeeting";

describe("JitsiMeeting", () => {
  afterEach(() => {
    vi.useRealTimers();
    delete window.JitsiMeetExternalAPI;
    document
      .querySelectorAll('script[src*="external_api.js"]')
      .forEach((script) => script.remove());
  });

  it("loads the configured Jitsi API and disposes the room on unmount", async () => {
    const dispose = vi.fn();
    const constructor = vi.fn(function (
      this: { dispose: () => void },
      domain: string,
      options: unknown,
    ) {
      void domain;
      void options;
      this.dispose = dispose;
    });
    window.JitsiMeetExternalAPI = constructor as unknown as NonNullable<
      typeof window.JitsiMeetExternalAPI
    >;

    const { unmount } = render(
      <JitsiMeeting
        ticket={{
          domain: "meet.example.test",
          room: "prose-room",
          token: "secret-token",
          expires_at: "2026-10-24T18:00:00Z",
        }}
        displayName="Alex Organizer"
        onClose={vi.fn()}
      />,
    );

    await waitFor(() =>
      expect(constructor).toHaveBeenCalledWith(
        "meet.example.test",
        expect.objectContaining({
          roomName: "prose-room",
          jwt: "secret-token",
          userInfo: { displayName: "Alex Organizer" },
        }),
      ),
    );
    expect(screen.queryByText("Connecting to meeting…")).toBeNull();

    unmount();
    expect(dispose).toHaveBeenCalledOnce();
  });

  it("shows an error when the external Jitsi script cannot load", async () => {
    const { container } = render(
      <JitsiMeeting
        ticket={{
          domain: "meet.unavailable.test",
          room: "prose-room",
          token: "secret-token",
          expires_at: "2026-10-24T18:00:00Z",
        }}
        displayName="Alex Organizer"
        onClose={vi.fn()}
      />,
    );
    const script = container.ownerDocument.querySelector<HTMLScriptElement>(
      'script[src*="meet.unavailable.test/external_api.js"]',
    );

    expect(script).toBeTruthy();
    expect(script?.src).toBe(
      "https://meet.unavailable.test/external_api.js",
    );
    await act(async () => {
      script?.dispatchEvent(new Event("error"));
    });

    expect(await screen.findByRole("alert")).toBeTruthy();
    expect(
      screen.getByText(
        "Could not load Jitsi Meet. Check that the Jitsi service is running and accessible from this browser.",
      ),
    ).toBeTruthy();
    expect(script?.isConnected).toBe(false);
  });

  it("shows an error instead of loading forever when the Jitsi script times out", async () => {
    vi.useFakeTimers();
    render(
      <JitsiMeeting
        ticket={{
          domain: "meet.unresponsive.test",
          room: "prose-room",
          token: "secret-token",
          expires_at: "2026-10-24T18:00:00Z",
        }}
        displayName="Alex Organizer"
        onClose={vi.fn()}
      />,
    );

    await act(async () => {
      await vi.advanceTimersByTimeAsync(20_000);
    });

    expect(screen.getByRole("alert")).toBeTruthy();
    expect(
      screen.getByText(
        "Timed out loading Jitsi Meet. Check that the Jitsi service is running and accessible from this browser.",
      ),
    ).toBeTruthy();
    expect(
      document.querySelector(
        'script[src*="meet.unresponsive.test/external_api.js"]',
      ),
    ).toBeNull();
  });
});
