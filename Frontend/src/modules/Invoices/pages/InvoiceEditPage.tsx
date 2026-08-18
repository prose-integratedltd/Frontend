import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";
import { invoiceApi } from "@/modules/Invoices/api";

export default function InvoiceEditPage() {
  const navigate = useNavigate();
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ["invoices", invoiceNumber],
    queryFn: () => {
      if (!invoiceNumber) {
        throw new Error("Invoice number is required");
      }

      return invoiceApi.get(invoiceNumber);
    },
    enabled: Boolean(invoiceNumber),
  });

  const config = useMemo(() => {
    const baseConfig = createInvoiceFormConfig();

    return {
      ...baseConfig,
      title: "Edit invoice",
      description: "Update the invoice details and billing settings.",
      submitLabel: "Save changes",
      fields: baseConfig.fields.filter((field) => field.name !== "job"),
    };
  }, []);

  const initialData = useMemo(() => {
    if (!invoice) {
      return {};
    }

    return {
      client: invoice.client ?? "",
      po_number: invoice.po_number ?? "",
      description: invoice.description ?? "",
      status: invoice.status ?? "draft",
      amount: invoice.amount ?? 0,
      currency: invoice.currency ?? "NGN",
      due_date: invoice.due_date ?? "",
    };
  }, [invoice]);

  if (isLoading || !invoice) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-2">
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate(`/invoices/${invoiceNumber}`)}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to invoice
        </Button>

        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            {invoice.invoice_number}
          </h1>
          <p className="text-sm text-muted-foreground">
            Update invoice metadata and payment information.
          </p>
        </div>
      </div>

      <DynamicForm
        config={config}
        initialData={initialData}
        queryKey={["invoices", invoiceNumber ?? ""]}
        submitLabel="Save changes"
        onSubmit={async (data: unknown) => {
          const payload = data as Record<string, unknown>;

          const nextPayload = {
            ...payload,
            client: Number(payload.client),
            amount:
              payload.amount === undefined || payload.amount === ""
                ? Number(invoice.amount)
                : Number(payload.amount),
            due_date:
              payload.due_date && payload.due_date !== ""
                ? String(payload.due_date)
                : null,
          };

          await invoiceApi.update(invoiceNumber!, nextPayload as any);
          navigate(`/invoices/${invoiceNumber}`);
        }}
      />
    </div>
  );
}
