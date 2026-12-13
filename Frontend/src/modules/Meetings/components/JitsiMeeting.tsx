import { useEffect, useRef, useState } from "react";
import { LoaderCircle, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { JoinToken } from "../api/meetings.api";

interface JitsiMeetExternalAPI {
  dispose: () => void;
}

interface JitsiOptions {
  roomName: string;
  parentNode: HTMLElement;
  jwt: string;
  userInfo: { displayName: string };
  configOverwrite?: Record<string, unknown>;
}

declare global {
  interface Window {
    JitsiMeetExternalAPI?: new (
      domain: string,
      options: JitsiOptions,
    ) => JitsiMeetExternalAPI;
  }
}

interface JitsiMeetingProps {
  ticket: JoinToken;
  displayName: string;
  onClose: () => void;
}

const JITSI_SCRIPT_LOAD_TIMEOUT_MS = 20_000;
const jitsiApiLoads = new Map<string, Promise<void>>();

function loadJitsiApi(domain: string): Promise<void> {
  if (window.JitsiMeetExternalAPI) return Promise.resolve();
  const scriptUrl = `https://${domain}/external_api.js`;
  const pendingLoad = jitsiApiLoads.get(scriptUrl);
  if (pendingLoad) return pendingLoad;

  const staleScript = document.querySelector<HTMLScriptElement>(
    `script[src="${scriptUrl}"]`,
  );
  staleScript?.remove();

  const scriptLoad = new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.async = true;
    const timeout = window.setTimeout(() => {
      script.remove();
      reject(
        new Error(
          "Timed out loading Jitsi Meet. Check that the Jitsi service is running and accessible from this browser.",
        ),
      );
    }, JITSI_SCRIPT_LOAD_TIMEOUT_MS);
    script.onload = () => {
      window.clearTimeout(timeout);
      resolve();
    };
    script.onerror = () => {
      window.clearTimeout(timeout);
      script.remove();
      reject(
        new Error(
          "Could not load Jitsi Meet. Check that the Jitsi service is running and accessible from this browser.",
        ),
      );
    };
    document.head.appendChild(script);
  });

  const trackedLoad = scriptLoad.finally(() => {
    if (jitsiApiLoads.get(scriptUrl) === trackedLoad) {
      jitsiApiLoads.delete(scriptUrl);
    }
  });
  jitsiApiLoads.set(scriptUrl, trackedLoad);
  return trackedLoad;
}

export function JitsiMeeting({
  ticket,
  displayName,
  onClose,
}: JitsiMeetingProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<JitsiMeetExternalAPI | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    void loadJitsiApi(ticket.domain)
      .then(() => {
        if (cancelled) return;
        if (!containerRef.current || !window.JitsiMeetExternalAPI) {
          throw new Error("The Jitsi API loaded without its meeting client.");
        }
        apiRef.current = new window.JitsiMeetExternalAPI(ticket.domain, {
          roomName: ticket.room,
          parentNode: containerRef.current,
          jwt: ticket.token,
          userInfo: { displayName },
          configOverwrite: { prejoinPageEnabled: false },
        });
        setIsLoading(false);
      })
      .catch((loadError: unknown) => {
        if (!cancelled) {
          setIsLoading(false);
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load Jitsi Meet.",
          );
        }
      });


    return () => {
      cancelled = true;
      apiRef.current?.dispose();
      apiRef.current = null;
    };
  }, [displayName, ticket]);

  return (
    <section
      aria-label="Jitsi meeting"
      className="fixed inset-0 z-50 flex flex-col bg-background"
    >
      <header className="flex items-center justify-between border-b px-4 py-2">
        <p className="text-sm font-medium">Meeting room</p>
        <Button variant="outline" size="sm" onClick={onClose}>
          <X className="mr-2 size-4" />
          Leave meeting
        </Button>
      </header>
      {error ? (
        <div role="alert" className="m-auto max-w-md p-6 text-center">
          <p className="font-medium">Unable to connect to Jitsi</p>
          <p className="mt-2 text-sm text-muted-foreground">{error}</p>
        </div>
      ) : (
        <div className="relative min-h-0 flex-1">
          <div
            ref={containerRef}
            data-testid="jitsi-container"
            className="h-full w-full"
          />
          {isLoading && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center gap-2 bg-background">
              <LoaderCircle className="size-5 animate-spin" />
              <span className="text-sm text-muted-foreground">
                Connecting to meeting…
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
