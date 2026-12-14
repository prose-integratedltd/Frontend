export interface Item {
  id: number;
  job: number;
  description: string;
  qty: number;
  unit: string | null;
  weight_kg: number | null;
  notes: string;
  created_by: number | null;
  created_at: string;
}

export type ItemCreatedPayLoad = Pick<Item, "description" | "qty"> &
  Partial<Pick<Item, "unit" | "weight_kg" | "notes">>;