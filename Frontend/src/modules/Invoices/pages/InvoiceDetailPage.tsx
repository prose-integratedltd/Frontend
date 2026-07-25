import { useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { invoiceApi } from "@/api";

const statusStyles: Record<string, string> = {
  draft: "bg-slate-100 text-slate-700",
  submitted: "bg-blue-100 text-blue-700",
  paid: "bg-emerald-100 text-emerald-700",
  cancelled: "bg-rose-100 text-rose-700",
  overdue: "bg-amber-100 text-amber-700",
  critical_overdue: "bg-red-100 text-red-700",
};

export default function InvoiceDetailPage() {
  const navigate = useNavigate();
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();

  const { data: invoice, isLoading } = useQuery({
    queryKey: ["invoices", invoiceNumber],
    queryFn: () => invoiceApi.get(invoiceNumber!),
    enabled: Boolean(invoiceNumber),
  });

  const summaryItems = useMemo(() => {
    if (!invoice) return [];

    return [
      { label: "Invoice number", value: invoice.invoice_number },
      { label: "Client", value: invoice.client_name ?? "—" },
      { label: "Status", value: invoice.status },
      { label: "Amount", value: `${invoice.amount.toFixed(2)} ${invoice.currency}` },
      { label: "Created", value: new Date(invoice.created_at).toLocaleString() },
      { label: "Due date", value: invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "—" },
    ];
  }, [invoice]);

  if (isLoading || !invoice) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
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
              {invoice.invoice_number}
            </h1>
            <p className="text-sm text-muted-foreground">{invoice.description}</p>
          </div>
        </div>

        <Badge className={statusStyles[invoice.status] ?? "bg-slate-100 text-slate-700"}>
          {invoice.status.replace(/_/g, " ")}
        </Badge>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Invoice summary</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {summaryItems.map((item) => (
              <div key={item.label} className="space-y-1">
                <p className="text-sm font-medium text-muted-foreground">{item.label}</p>
                <p className="text-sm text-foreground">{item.value}</p>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Payment details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Subtotal</p>
                <p className="text-sm">{invoice.subtotal.toFixed(2)} {invoice.currency}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">VAT amount</p>
                <p className="text-sm">{invoice.vat_amount.toFixed(2)} {invoice.currency}</p>
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Paid date</p>
                <p className="text-sm">{invoice.paid_date ? new Date(invoice.paid_date).toLocaleDateString() : "—"}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-muted-foreground">Related job</p>
                <p className="text-sm">{invoice.job_id ?? "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
