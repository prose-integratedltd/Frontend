import type { FormConfig } from "@/components/forms/types";
import { seaJobConfig } from "./sea.config";
import { airJobConfig } from "./air.config";
import { transportJobConfig } from "./transport.config";
import { packingJobConfig } from "./packing.config";
import { carHireJobConfig } from "./car-hire.config";
import { letterDeliveryJobConfig } from "./letter-delivery.config";
import { otherJobConfig } from "./other.config";

export type JobType =
  | "sea"
  | "air"
  | "transport"
  | "packing"
  | "car_hire"
  | "letter_delivery"
  | "others";

export const JOB_CONFIG_MAP: Record<JobType, FormConfig> = {
  sea: seaJobConfig,
  air: airJobConfig,
  transport: transportJobConfig,
  packing: packingJobConfig,
  car_hire: carHireJobConfig,
  letter_delivery: letterDeliveryJobConfig,
  others: otherJobConfig,
};
