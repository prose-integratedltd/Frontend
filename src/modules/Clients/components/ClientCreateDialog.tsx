import { useMemo, useState } from "react";
import { Plus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { DynamicForm } from "@/components/forms/DynamicForm";
import type { FormConfig } from "@/components/forms/types";

const createClientFormConfig = (): FormConfig => ({
  title: "Create client",
  description: "Add a new client to the system.",
  columns: 2,
  submitLabel: "Create client",
  successMessage: "Client created successfully.",
  errorMessage: "Unable to create client right now.",
  fields: [
    {
      name: "client_name",
      label: "Client name",
      type: "text",
      placeholder: "Client name",
      validation: { required: true },
    },
    {
      name: "client_email",
      label: "Email",
      type: "email",
      placeholder: "client@example.com",
      validation: { required: true },
    },
    {
      name: "client_address",
      label: "Address",
      type: "textarea",
      placeholder: "Postal address",
      rows: 4,
    },
    {
      name: "is_active",
      label: "Active",
      type: "switch",
      defaultValue: true,
    },
    {
      name: "requires_vat",
      label: "Requires VAT",
      type: "switch",
      defaultValue: true,
    },
  ],
});

export function ClientCreateDialog() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const config = useMemo(() => createClientFormConfig(), []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="gap-2">
          <Plus className="h-4 w-4" />
          New client
        </Button>
      </DialogTrigger>

      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create client</DialogTitle>
        </DialogHeader>

        <DynamicForm
          config={config}
          submitEndpoint="/clients/"
          submitMethod="POST"
          queryKey={["clients-list"]}
          onSuccess={() => {
            setOpen(false);
            navigate("/clients");
          }}
        />
      </DialogContent>
    </Dialog>
  );
}
