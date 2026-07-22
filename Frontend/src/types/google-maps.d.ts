// src/types/google-maps.d.ts
export {};

declare global {
  namespace google.maps {
    interface LatLng {
      lat(): number;
      lng(): number;
    }
    interface MapsEventListener {
      remove(): void;
    }
    namespace event {
      function removeListener(listener: MapsEventListener): void;
    }
    namespace places {
      class Autocomplete {
        constructor(input: HTMLInputElement, opts?: AutocompleteOptions);
        addListener(eventName: string, handler: () => void): MapsEventListener;
        getPlace(): PlaceResult;
      }
      interface AutocompleteOptions {
        fields?: string[];
        types?: string[];
      }
      interface PlaceResult {
        formatted_address?: string;
        address_components?: { long_name: string; types: string[] }[];
        geometry?: { location: LatLng };
      }
    }
  }
  interface Window {
    google: typeof google;
  }
}