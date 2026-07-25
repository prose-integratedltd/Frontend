import { RouterProvider } from "react-router-dom";
import { router } from "@/routes/router";
import "react-phone-number-input/style.css";
import "./App.css";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useEffect, useState } from "react";
import { fetchMe } from "@/features/auth/authThunks";
import Splash from "./pages/Splash";
import Loader from "@/components/Loader";

function App() {
  const dispatch = useAppDispatch();
  const initialized = useAppSelector((state) => state.auth.initialized);
  const [fadeExit, setFadeExit] = useState(false);
  const [shouldRenderInitialSplash, setShouldRenderInitialSplash] = useState(true);
  const [shouldRenderRefreshLoader, setShouldRenderRefreshLoader] = useState(() => {
    if (typeof window === "undefined") return false;

    const navEntries = window.performance.getEntriesByType("navigation");
    const navigationEntry = navEntries[0] as PerformanceNavigationTiming | undefined;

    return Boolean(navigationEntry?.type === "reload");
  });

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (!initialized) return;

    setFadeExit(true);

    const timer = window.setTimeout(() => {
      setShouldRenderInitialSplash(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [initialized]);

  useEffect(() => {
    if (!shouldRenderRefreshLoader || !initialized) return;

    const timer = window.setTimeout(() => {
      setShouldRenderRefreshLoader(false);
    }, 300);

    return () => window.clearTimeout(timer);
  }, [initialized, shouldRenderRefreshLoader]);

  return (
    <>
      <RouterProvider router={router} />

      {shouldRenderInitialSplash && <Splash isExiting={fadeExit} />}
      {shouldRenderRefreshLoader && <Loader isExiting={fadeExit} />}
    </>
  );
}

export default App;
