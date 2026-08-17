import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const config = useMemo(() => createInvoiceFormConfig(), []);

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate("/invoices")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to invoices
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Create invoice
          </h1>
          <p className="text-sm text-muted-foreground">
            Capture the invoice details for a client or related job.
          </p>
        </div>
      </div>

      <DynamicForm
        config={config}
        submitEndpoint="/invoices/"
        submitMethod="POST"
        queryKey={["invoices-list"]}
        onSuccess={() => navigate("/invoices")}
        transformData={(data: Record<string, unknown>) => ({
          ...data,
          client: Number(data.client),
          amount: Number(data.amount),
          due_date: data.due_date ? data.due_date : null,
        })}
      />
    </div>
  );
}
