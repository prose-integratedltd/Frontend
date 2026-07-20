// src/features/jobs/components/NewJobDialog.tsx

import { useMemo, useState } from "react";
import { Truck, Ship, Plane, Package, Car, Mail, Briefcase } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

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

interface Props {
  open: boolean;
  onOpenChange(open: boolean): void;
}

const JOB_TYPES = [
  {
    value: "sea",
    label: "Sea Clearing",
    icon: Ship,
  },
  {
    value: "air",
    label: "Air Clearing",
    icon: Plane,
  },
  {
    value: "transport",
    label: "Transportation",
    icon: Truck,
  },
  {
    value: "packing",
    label: "Packing & Moving",
    icon: Package,
  },
  {
    value: "car_hire",
    label: "Car Hire",
    icon: Car,
  },
  {
    value: "letter_delivery",
    label: "Letter Delivery",
    icon: Mail,
  },
  {
    value: "others",
    label: "Other",
    icon: Briefcase,
  },
] as const;

export function NewJobDialog({
  open,
  onOpenChange,
}: Props) {
  const [jobType, setJobType] = useState<JobType>();

  const config = useMemo(() => {
    switch (jobType) {
      case "sea":
        return seaJobConfig;

      case "air":
        return airJobConfig;

      case "transport":
        return transportJobConfig;

      case "packing":
        return packingJobConfig;

      case "car_hire":
        return carHireJobConfig;

      case "letter_delivery":
        return letterDeliveryJobConfig;

      case "others":
        return otherJobConfig;

      default:
        return undefined;
    }
  }, [jobType]);

  const handleClose = (value: boolean) => {
    onOpenChange(value);

    if (!value) {
      setTimeout(() => setJobType(undefined), 200);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={handleClose}
    >
      <DialogContent className="max-w-4xl">
        {!jobType ? (
          <>
            <DialogHeader>
              <DialogTitle>Create New Job</DialogTitle>
            </DialogHeader>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 py-4">
              {JOB_TYPES.map((type) => {
                const Icon = type.icon;

                return (
                  <button
                    key={type.value}
                    type="button"
                    onClick={() => setJobType(type.value)}
                    className="border rounded-lg p-6 hover:bg-accent transition-all flex flex-col items-center gap-3"
                  >
                    <Icon className="h-8 w-8" />

                    <span className="font-medium">
                      {type.label}
                    </span>
                  </button>
                );
              })}
            </div>
          </>
        ) : (
          <DynamicForm
            config={config!}
            submitEndpoint="/jobs/"
            submitMethod="POST"
            queryKey={["jobs"]}
            onSuccess={() => {
              handleClose(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}