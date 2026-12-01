import { useEffect, useRef } from "react";
import { Controller, useFormContext } from "react-hook-form";

import { Input } from "@/components/ui/input";
import { useGoogleMaps } from "@/hooks/useGoogleMaps";
import type { FieldComponentProps } from "../types";

interface PlaceResult {
  address: string;
  city?: string;
  state?: string;
  lat?: number;
  lng?: number;
}

function PlacesInput({
  value,
  onChange,
  placeholder,
  disabled,
  onPlaceSelect,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  disabled?: boolean;
  onPlaceSelect: (place: PlaceResult) => void;
}) {
  const { loaded } = useGoogleMaps();
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!loaded || !inputRef.current) return;

    const autocomplete = new google.maps.places.Autocomplete(inputRef.current, {
      fields: ["formatted_address", "address_components", "geometry"],
      types: ["address"],
    });

    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      if (!place.geometry?.location) return;

      const components = place.address_components ?? [];
      const getComp = (type: string) =>
        components.find((c) => c.types.includes(type))?.long_name ?? "";

      const address = place.formatted_address ?? inputRef.current!.value;
      onChange(address);
      onPlaceSelect({
        address,
        city: getComp("locality") || getComp("administrative_area_level_2"),
        state: getComp("administrative_area_level_1"),
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
      });
    });

    return () => google.maps.event.removeListener(listener);
  }, [loaded, onChange, onPlaceSelect]);

  return (
    <Input
      ref={inputRef}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      placeholder={loaded ? placeholder ?? "Search address..." : "Loading maps..."}
      disabled={disabled || !loaded}
    />
  );
}

export function PlacesAutocompleteField({ field, control }: FieldComponentProps) {
  const { setValue } = useFormContext();
  const names = field.placeFieldNames ?? {
    city: "city",
    state: "state",
    latitude: "latitude",
    longitude: "longitude",
  };

  const clearPlaceFields = () => {
    if (names.city) setValue(names.city, "", { shouldDirty: true });
    if (names.state) setValue(names.state, "", { shouldDirty: true });
    if (names.latitude) setValue(names.latitude, "", { shouldDirty: true });
    if (names.longitude) setValue(names.longitude, "", { shouldDirty: true });
  };

  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <PlacesInput
          value={controller.value}
          onChange={(value) => {
            controller.onChange(value);
            clearPlaceFields();
          }}
          placeholder={field.placeholder}
          disabled={field.disabled}
          onPlaceSelect={(place) => {
            if (names.city) setValue(names.city, place.city, { shouldDirty: true });
            if (names.state) setValue(names.state, place.state, { shouldDirty: true });
            if (names.latitude) setValue(names.latitude, place.lat, { shouldDirty: true });
            if (names.longitude) setValue(names.longitude, place.lng, { shouldDirty: true });
          }}
        />
      )}
    />
  );
}