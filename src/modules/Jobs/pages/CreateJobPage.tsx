// src/modules/Jobs/pages/CreateJobPage.tsx

import { useMemo } from "react";
import { Navigate, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";

import { seaJobConfig } from "../forms/configs/sea.config";
import { airJobConfig } from "../forms/configs/air.config";
import { transportJobConfig } from "../forms/configs/transport.config";
import { packingJobConfig } from "../forms/configs/packing.config";
import { carHireJobConfig } from "../forms/configs/car-hire.config";
import { letterDeliveryJobConfig } from "../forms/configs/letter-delivery.config";
import { otherJobConfig } from "../forms/configs/other.config";

type JobType =
  | "sea"
  | "air"
  | "transport"
  | "packing"
  | "car_hire"
  | "letter_delivery"
  | "others";

const JOB_CONFIGS = {
  sea: seaJobConfig,
  air: airJobConfig,
  transport: transportJobConfig,
  packing: packingJobConfig,
  car_hire: carHireJobConfig,
  letter_delivery: letterDeliveryJobConfig,
  others: otherJobConfig,
} satisfies Record<JobType, any>;

const JOB_TITLES: Record<JobType, string> = {
  sea: "Sea Clearing",
  air: "Air Clearing",
  transport: "Transportation",
  packing: "Packing & Moving",
  car_hire: "Car Hire",
  letter_delivery: "Letter Delivery",
  others: "Other Job",
};

export default function CreateJobPage() {
  const navigate = useNavigate();

  const { jobType } = useParams<{
    jobType: JobType;
  }>();

  const config = useMemo(() => {
    if (!jobType) return undefined;

    return JOB_CONFIGS[jobType];
  }, [jobType]);

  if (!jobType || !config) {
    return <Navigate to="/jobs" replace />;
  }

  const transformJobData = (data: unknown) => {
    const values = { ...(data as Record<string, unknown>) };

    values.invoice_id = values.invoice_id || null;

    for (const fieldName of [
      "shipping_date",
      "pre_alert_date",
      "eta",
      "ata",
    ]) {
      const value = values[fieldName];
      if (value instanceof Date) {
        values[fieldName] = format(value, "yyyy-MM-dd");
      }
    }

    return values;
  };

  return (
    <div className="">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            className="mb-2 px-0"
            onClick={() => navigate("/jobs")}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Jobs
          </Button>

          <h1 className="text-3xl font-bold tracking-tight">
            Create {JOB_TITLES[jobType]}
          </h1>

          <p className="text-muted-foreground mt-1">
            Complete the information below to create a new{" "}
            {JOB_TITLES[jobType].toLowerCase()} job.
          </p>
        </div>
      </div>

      {/* Form */}
      <DynamicForm
        config={config}
        submitEndpoint="/jobs/"
        submitMethod="POST"
        transformData={transformJobData}
        queryKey={["jobs-list"]}
        onSuccess={() => {
          navigate("/jobs");
        }}
      />
    </div>
  );
}