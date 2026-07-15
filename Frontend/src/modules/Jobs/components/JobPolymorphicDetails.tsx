import { Anchor, Plane, Truck, Package, Car, FileText } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { FullJobDetail } from "../types";

interface PolymorphicProps {
  job: FullJobDetail;
}

export function JobPolymorphicDetails({ job }: PolymorphicProps) {
  switch (job.job_type) {
    case "SEA_CLEARING":
      return (
        <Card className="border-blue-100 bg-blue-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Anchor className="h-5 w-5 text-blue-600" />
            <div>
              <CardTitle className="text-md">
                Vessel Clearing Specifications
              </CardTitle>
              <CardDescription>
                Ocean cargo container bills and configurations
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Vessel Name
              </span>
              <strong>{job.sea_details?.vessel_name || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Voyage No.
              </span>
              <strong>{job.sea_details?.voyage_number || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Bill of Lading
              </span>
              <strong>{job.sea_details?.bill_of_lading || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Container ID
              </span>
              <span className="font-mono">
                {job.sea_details?.container_number || "—"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Loading Port
              </span>
              <strong>{job.sea_details?.port_of_loading || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Discharge Port
              </span>
              <strong>{job.sea_details?.port_of_discharge || "—"}</strong>
            </div>
          </CardContent>
        </Card>
      );
    case "AIR_CLEARING":
      return (
        <Card className="border-sky-100 bg-sky-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Plane className="h-5 w-5 text-sky-600" />
            <div>
              <CardTitle className="text-md">Aviation Freight Log</CardTitle>
              <CardDescription>
                Air waybill parameters and destination waypoints
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Airline
              </span>
              <strong>{job.air_details?.airline || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Flight Number
              </span>
              <strong>{job.air_details?.flight_number || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Air Waybill (AWB)
              </span>
              <span className="font-mono">
                {job.air_details?.air_waybill || "—"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Origin Airport
              </span>
              <strong>{job.air_details?.airport_of_departure || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Destination Airport
              </span>
              <strong>{job.air_details?.airport_of_destination || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                System ETA
              </span>
              <strong>
                {job.air_details?.eta
                  ? new Date(job.air_details.eta).toLocaleDateString()
                  : "—"}
              </strong>
            </div>
          </CardContent>
        </Card>
      );
    case "TRANSPORT":
      return (
        <Card className="border-amber-100 bg-amber-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Truck className="h-5 w-5 text-amber-600" />
            <div>
              <CardTitle className="text-md">
                Overland Haulage Parameters
              </CardTitle>
              <CardDescription>
                Assigned driver asset metrics and cargo descriptors
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Driver Name
              </span>
              <strong>{job.transport_details?.driver_name || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Vehicle Plate
              </span>
              <span className="font-mono">
                {job.transport_details?.vehicle_registration || "—"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Carrier/Transporter
              </span>
              <strong>{job.transport_details?.transporter_name || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Cargo Classification
              </span>
              <strong>{job.transport_details?.cargo_type || "—"}</strong>
            </div>
          </CardContent>
        </Card>
      );
    case "PACKING_MOVING":
      return (
        <Card className="border-orange-100 bg-orange-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Package className="h-5 w-5 text-orange-600" />
            <div>
              <CardTitle className="text-md">
                Relocation & Crating Protocols
              </CardTitle>
              <CardDescription>
                Physical operational dates and holding parameters
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Survey Date
              </span>
              <strong>{job.packing_details?.survey_date || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Packing Window
              </span>
              <strong>{job.packing_details?.packing_start_date || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Dispatch Date
              </span>
              <strong>{job.packing_details?.moving_date || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Storage Managed
              </span>
              <Badge
                variant={
                  job.packing_details?.storage_required ? "default" : "outline"
                }
              >
                {job.packing_details?.storage_required ? "Yes" : "No"}
              </Badge>
            </div>
            {job.packing_details?.storage_required && (
              <div>
                <span className="text-muted-foreground block text-xs">
                  Storage Duration
                </span>
                <strong>
                  {job.packing_details.storage_duration_days} Days
                </strong>
              </div>
            )}
          </CardContent>
        </Card>
      );
    case "CAR_HIRE":
      return (
        <Card className="border-indigo-100 bg-indigo-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <Car className="h-5 w-5 text-indigo-600" />
            <div>
              <CardTitle className="text-md">
                Fleet Provisioning Profile
              </CardTitle>
              <CardDescription>
                Rental metrics and assigned vehicle class
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Vehicle Class
              </span>
              <strong>{job.car_hire_details?.vehicle_class || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Start Date
              </span>
              <strong>
                {job.car_hire_details?.start_date
                  ? new Date(
                      job.car_hire_details.start_date,
                    ).toLocaleDateString()
                  : "—"}
              </strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                End Date
              </span>
              <strong>
                {job.car_hire_details?.end_date
                  ? new Date(job.car_hire_details.end_date).toLocaleDateString()
                  : "—"}
              </strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Chauffeur Status
              </span>
              <Badge
                variant={
                  job.car_hire_details?.chauffeur_driven ? "default" : "outline"
                }
              >
                {job.car_hire_details?.chauffeur_driven
                  ? "Driver Provided"
                  : "Self Drive"}
              </Badge>
            </div>
            {job.car_hire_details?.chauffeur_driven && (
              <div>
                <span className="text-muted-foreground block text-xs">
                  Driver Name
                </span>
                <strong>{job.car_hire_details.chauffeur_name || "—"}</strong>
              </div>
            )}
          </CardContent>
        </Card>
      );
    case "LETTER_DELIVERY":
      return (
        <Card className="border-teal-100 bg-teal-50/10">
          <CardHeader className="flex flex-row items-center gap-2 pb-2">
            <FileText className="h-5 w-5 text-teal-600" />
            <div>
              <CardTitle className="text-md">
                Secure Document Dispatch
              </CardTitle>
              <CardDescription>
                Courier tracking and validation signatures
              </CardDescription>
            </div>
          </CardHeader>
          <CardContent className="grid grid-cols-2 gap-4 text-sm mt-2">
            <div>
              <span className="text-muted-foreground block text-xs">
                Recipient name
              </span>
              <strong>{job.letter_details?.recipient_name || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs font-mono">
                Tracking Sequence
              </span>
              <span className="font-mono">
                {job.letter_details?.tracking_number || "—"}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Urgency Code
              </span>
              <strong>{job.letter_details?.delivery_urgency || "—"}</strong>
            </div>
            <div>
              <span className="text-muted-foreground block text-xs">
                Signature Mandate
              </span>
              <span className="text-xs font-medium">
                {job.letter_details?.requires_signature
                  ? "Signature Required"
                  : "Standard Drop-off"}
              </span>
            </div>
          </CardContent>
        </Card>
      );
    default:
      return null;
  }
}
