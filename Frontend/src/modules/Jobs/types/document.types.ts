export const DOCUMENT_TYPES = [
  { value: "LOA", label: "Letter of Authority" },
  { value: "bl", label: "Bill of Lading (BL)" },
  { value: "awb", label: "Air Waybill (AWB)" },
  { value: "invoice", label: "Invoice" },
  { value: "receipt", label: "Receipt" },
  { value: "pre_alert", label: "Pre-Alert Document" },
  { value: "packing_list", label: "Packing List" },
  { value: "certificate", label: "Certificate" },
  { value: "POD", label: "Proof of Delivery" },
  { value: "other", label: "Other" },
] as const;

export type DocumentType = (typeof DOCUMENT_TYPES)[number]["value"];

export interface JobDocument {
  id: number;
  job: number;
  file: string;
  title: string;
  description: string;
  document_type: DocumentType;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface JobDocumentUploadPayload {
  file: File;
  title?: string;
  description?: string;
  document_type: DocumentType;
}
