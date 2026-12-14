import { useEffect, useState } from "react";
import { loadGoogleMaps } from "@/lib/google-maps-loader";

const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as string;

export function useGoogleMaps() {
  const [loaded, setLoaded] = useState(!!window.google?.maps?.places?.Autocomplete);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (loaded) return;
    loadGoogleMaps(GOOGLE_MAPS_API_KEY)
      .then(() => setLoaded(true))
      .catch(setError);
  }, [loaded]);

  return { loaded, error };
}