export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PaginatedParams {
  page?: number;
  page_size?: number;

  search?: string;
  ordering?: string;

  [key: string]: string | number | boolean | undefined | null;
}
