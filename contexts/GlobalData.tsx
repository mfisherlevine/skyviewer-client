"use client";
import {
  ReactNode,
  Suspense,
  createContext,
  useCallback,
  useState,
  useEffect,
  useContext,
} from "react";
import { useSearchParams } from "next/navigation";

type GlobalDataProviderProps = {
  children: ReactNode;
};

type GlobalDataContext = {
  embedded: boolean;
};
const GlobalDataContext = createContext<GlobalDataContext | null>(null);

export function useGlobalDataContext() {
  const context = useContext(GlobalDataContext);
  if (!context) {
    throw new Error(
      `GlobalData cannot be rendered outside the GlobalDataContext.Provider component.`
    );
  }
  return context;
}

// Reading the search params drops everything up to the nearest Suspense from
// the prerendered HTML, so only this component does it, and it renders nothing.
function EmbeddedParam({ onEmbedded }: { onEmbedded: () => void }) {
  const isEmbedded = useSearchParams().get("embedded") === "true";

  useEffect(() => {
    if (isEmbedded) onEmbedded();
  }, [isEmbedded, onEmbedded]);

  return null;
}

function GlobalDataProvider({ children }: GlobalDataProviderProps) {
  const [embedded, setEmbedded] = useState<boolean>(false);
  const onEmbedded = useCallback(() => setEmbedded(true), []);

  return (
    <GlobalDataContext.Provider value={{ embedded }}>
      <Suspense fallback={null}>
        <EmbeddedParam onEmbedded={onEmbedded} />
      </Suspense>
      {children}
    </GlobalDataContext.Provider>
  );
}
export default GlobalDataContext;

export { GlobalDataProvider };
