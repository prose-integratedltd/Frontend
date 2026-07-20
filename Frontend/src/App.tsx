import { RouterProvider } from "react-router-dom";
import { router } from "@/routes/router";
import "react-phone-number-input/style.css";
import "./App.css";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { useEffect, useState } from "react";
import { fetchMe } from "@/features/auth/authThunks";
import Splash from "./pages/Splash";

function App() {
  const dispatch = useAppDispatch();
  const initialized = useAppSelector((state) => state.auth.initialized);
  const [fadeExit, setFadeExit] = useState(false);
  const [shouldRenderSplash, setShouldRenderSplash] = useState(true);

  useEffect(() => {
    dispatch(fetchMe());
  }, [dispatch]);

  useEffect(() => {
    if (initialized) {
      setFadeExit(true);

      const timer = setTimeout(() => {
        setShouldRenderSplash(false);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [initialized]);
  return (
    <>
      <RouterProvider router={router} />

      {shouldRenderSplash && <Splash isExiting={fadeExit} />}
    </>
  );
}

export default App;
