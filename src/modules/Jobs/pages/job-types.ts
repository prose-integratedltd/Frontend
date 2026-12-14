import {
  Truck,
  Ship,
  Plane,
  Package,
  Car,
  Mail,
  Briefcase,
} from "lucide-react";

export const JOB_TYPES = [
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
];
