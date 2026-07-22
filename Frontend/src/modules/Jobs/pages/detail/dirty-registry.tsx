import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

interface DirtyRegistry {
  dirtyTabs: Record<string, boolean>;
  setTabDirty: (tabKey: string, dirty: boolean) => void;
  isAnyDirty: boolean;
}

const DirtyContext = createContext<DirtyRegistry | null>(null);
export function DirtyProvider({ children }: { children: React.ReactNode }) {
  const [dirtyTabs, setDirtyTabs] = useState<Record<string, boolean>>({});

  const setTabDirty = useCallback((tabKey: string, dirty: boolean) => {
    setDirtyTabs((prev) => {
      if (!!prev[tabKey] === dirty) return prev;
      return { ...prev, [tabKey]: dirty };
    });
  }, []);

  const isAnyDirty = useMemo(
    () => Object.values(dirtyTabs).some(Boolean),
    [dirtyTabs],
  );

  return (
    <DirtyContext.Provider value={{ dirtyTabs, setTabDirty, isAnyDirty }}>
      {children}
    </DirtyContext.Provider>
  );
}

export function useDirtyRegistry() {
  const ctx = useContext(DirtyContext);
  if (!ctx)
    throw new Error("useDirtyRegistry must be used inside DirtyProvider");
  return ctx;
}
