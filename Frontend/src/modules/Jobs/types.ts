export interface JobNote {
  id: number;
  author_username: string;
  content: string;
  is_internal: boolean;
  created_at: string;
}

export interface JobDocument {
  id: number;
  document_type: string;
  title: string;
  file_path: string;
  file_size: number;
  uploaded_by_username: string;
  created_at: string;
}

export interface JobItem {
  id: number;
  name: string;
  sku: string | null;
  quantity: number;
  unit_of_measure: string;
  weight: string | null;
  volume: string | null;
}

export interface DeliveryLocation {
  id: number;
  location_type: "PICKUP" | "DROP_OFF" | "WAYPOINT";
  sequence_order: number;
  address_line_1: string;
  city: string;
  state_province: string | null;
  country: string;
  contact_person: string | null;
}

export interface FullJobDetail {
  id: number;
  job_id: string;
  job_type: "SEA_CLEARING" | "AIR_CLEARING" | "TRANSPORT" | "PACKING_MOVING" | "CAR_HIRE" | "LETTER_DELIVERY";
  status: "PENDING" | "IN_PROGRESS" | "COMPLETED" | "CANCELLED";
  reference_number: string | null;
  created_by_username: string;
  assigned_to_username: string | null;
  created_at: string;
  updated_at: string;
  
  notes: JobNote[];
  documents: JobDocument[];
  items: JobItem[];
  delivery_locations: DeliveryLocation[];

  sea_details?: {
    vessel_name: string;
    voyage_number: string;
    container_number: string;
    bill_of_lading: string;
    port_of_loading: string;
    port_of_discharge: string;
    eta: string | null;
  };
  air_details?: {
    airline: string;
    flight_number: string;
    air_waybill: string;
    airport_of_departure: string;
    airport_of_destination: string;
    eta: string | null;
  };
  transport_details?: {
    driver_name: string;
    vehicle_registration: string;
    transporter_name: string;
    cargo_type: string;
  };
  packing_details?: {
    survey_date: string | null;
    packing_start_date: string | null;
    moving_date: string | null;
    storage_required: boolean;
    storage_duration_days: number;
  };
  car_hire_details?: {
    vehicle_class: string;
    start_date: string;
    end_date: string;
    chauffeur_driven: boolean;
    chauffeur_name: string | null;
  };
  letter_details?: {
    recipient_name: string;
    tracking_number: string;
    delivery_urgency: string;
    requires_signature: boolean;
  };
}