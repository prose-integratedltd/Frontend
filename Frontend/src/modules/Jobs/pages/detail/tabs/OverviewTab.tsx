// src/features/jobs/detail/tabs/OverviewTab.tsx
import { useEffect } from "react";

import { DynamicForm } from "@/components/forms/DynamicForm";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { JOB_CONFIG_MAP } from "@/modules/Jobs/forms/configs";
import { useDirtyRegistry } from "../../../../../hooks/dirty-registry";
import type { JobType } from "@/modules/Jobs/types";

interface JobOverviewData {
  id: number | string;
  job_type: JobType;
  [key: string]: unknown;
}

interface Props {
  jobId: string;
  job: JobOverviewData;
}

export function OverviewTab({ jobId, job }: Props) {
  const { setTabDirty } = useDirtyRegistry();

  useEffect(() => () => setTabDirty("overview", false), [setTabDirty]);

  const config = JOB_CONFIG_MAP[job.job_type];

  if (!config) {
    return <p className="text-destructive">Unknown job type: {job.job_type}</p>;
  }

  return (
    <Permission permission={PERMISSIONS.JOBS_EDIT}>
      <DynamicForm
        config={config}
        initialData={job}
        submitEndpoint={`/jobs/${jobId}/`}
        submitMethod="PATCH"
        queryKey={["jobs", jobId]}
        onDirtyChange={(dirty) => setTabDirty("overview", dirty)}
        submitLabel="Save Changes"
        hideSubmitWhenClean
      />
    </Permission>
  );
}
