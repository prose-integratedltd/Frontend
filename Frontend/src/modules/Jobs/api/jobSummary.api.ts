import type { JobSummaryResponse, JobSummaryParams } from "../types/job.types";
import { API } from "@/api";

export const jobSummaryApi = {
  getSummary: async (params: JobSummaryParams = {}): Promise<JobSummaryResponse> => {
    const { data } = await API.get<JobSummaryResponse>("/jobs/summary/", {
      params,
    });
    return data;
  },
};
