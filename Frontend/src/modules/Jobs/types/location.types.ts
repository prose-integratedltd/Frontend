export interface DeliveryLocation {
  id: number;
  job: number;
  item: number | null;
  address: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  contact_name: string;
  contact_phone: string;
  is_primary?: boolean;
  created_by: number | null;
  created_at: string;
}

export type DeliveryLocationCreatePayload = Pick<DeliveryLocation, "address"> &
  Partial<
    Pick<
      DeliveryLocation,
      | "item"
      | "city"
      | "state"
      | "latitude"
      | "longitude"
      | "contact_name"
      | "contact_phone"
      | "is_primary"
    >
  >;

export interface PickupLocation {
  id: number;
  job: number;
  item: number | null;
  address: string;
  city: string;
  state: string;
  latitude: number | null;
  longitude: number | null;
  contact_name: string;
  contact_phone: string;
  created_by: number | null;
  created_at: string;
}

export type PickupLocationCreatePayload = Pick<PickupLocation, "address"> &
  Partial<
    Pick<
      PickupLocation,
      | "item"
      | "city"
      | "state"
      | "latitude"
      | "longitude"
      | "contact_name"
      | "contact_phone"
    >
  >;