export type MediaType = "image" | "video";

export interface JobMedia {
  id: number;
  job: number;
  file: string;
  media_type: MediaType;
  is_image: boolean;
  is_video: boolean;
  caption: string;
  title: string | null;
  file_size: number | null;
  mime_type: string | null;
  thumbnail: string | null;
  uploaded_by: number | null;
  uploaded_at: string;
}

export interface JobMediaUploadPayload {
  file: File;
  caption?: string;
  title?: string;
}