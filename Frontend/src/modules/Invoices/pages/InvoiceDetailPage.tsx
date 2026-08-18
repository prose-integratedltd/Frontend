import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  Edit2,
  FileText,
  Paperclip,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Trash,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/formatters";
import { invoiceApi } from "@/modules/Invoices/api";
import type { InvoiceCODParty, InvoiceStatus, SaveCODPayload } from "@/modules/Invoices/types";

const statusStyles: Record<InvoiceStatus, string> = {
  draft: "bg-status-draft-bg text-status-draft",
  submitted: "bg-status-submitted-bg text-status-submitted",
  paid: "bg-status-paid-bg text-status-paid",
  cancelled: "bg-status-cancelled-bg text-status-cancelled",
  overdue: "bg-status-overdue-bg text-status-overdue",
  critical_overdue: "bg-status-critical-overdue-bg text-status-critical-overdue",
};

export default function InvoiceDetailPage() {
  const navigate = useNavigate();
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const queryClient = useQueryClient();
  const [codPercentage, setCodPercentage] = useState<number>(7);
  const [codParties, setCodParties] = useState<InvoiceCODParty[]>([]);

  const { data: invoice, isLoading: invoiceLoading, isError: invoiceError } = useQuery({
    queryKey: ["invoices", invoiceNumber],
    queryFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.get(invoiceNumber);
    },
    enabled: Boolean(invoiceNumber),
  });

  const { data: lineItems = [], isLoading: lineItemsLoading } = useQuery({
    queryKey: ["invoice-line-items", invoiceNumber],
    queryFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.getLineItems(invoiceNumber);
    },
    enabled: Boolean(invoiceNumber),
  });

  const { data: cod, isLoading: codLoading } = useQuery({
    queryKey: ["invoice-cod", invoiceNumber],
    queryFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.getCOD(invoiceNumber);
    },
    enabled: Boolean(invoiceNumber),
  });

  const { data: codPartiesData = [], isLoading: codPartiesLoading } = useQuery({
    queryKey: ["invoice-cod-parties", invoiceNumber],
    queryFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.getCODParties(invoiceNumber);
    },
    enabled: Boolean(invoiceNumber) && Boolean(cod),
  });

  const { data: jobDocsData } = useQuery({
    queryKey: ["job-documents", invoice?.job_id],
    queryFn: async () => {
      if (!invoice?.job_id) throw new Error("Job id is required");
      return invoiceApi.getJobDocuments(invoice.job_id);
    },
    enabled: Boolean(invoice?.job_id),
  });

  useEffect(() => {
    if (!cod) {
      setCodPercentage(7);
      setCodParties([]);
      return;
    }

    setCodPercentage(Number(cod.percentage) || 0);
    setCodParties(
      codPartiesData.map((party, index) => ({
        ...party,
        amount: Number(party.amount) || 0,
        order: party.order ?? index,
      })),
    );
  }, [cod, codPartiesData]);

  const submitMutation = useMutation({
    mutationFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.submit(invoiceNumber);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["invoices", invoiceNumber] });
      await queryClient.invalidateQueries({ queryKey: ["invoices-list"] });
    },
  });

  const payMutation = useMutation({
    mutationFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.markAsPaid(invoiceNumber);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["invoices", invoiceNumber] });
      await queryClient.invalidateQueries({ queryKey: ["invoices-list"] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.delete(invoiceNumber);
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["invoices-list"] });
      navigate("/invoices");
    },
  });

  const saveCodMutation = useMutation({
    mutationFn: (payload: SaveCODPayload) => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.saveCOD(invoiceNumber, payload);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invoices", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-line-items", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-cod", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-cod-parties", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoices-list"] }),
      ]);
    },
  });

  const thirdPartyTotal = useMemo(
    () => codParties.reduce((total, party) => total + (Number(party.amount) || 0), 0),
    [codParties],
  );

  const calculatedCodAmount = (thirdPartyTotal * (codPercentage || 0)) / 100;
  const calculatedTotal = thirdPartyTotal + calculatedCodAmount;

  const handleAddParty = () => {
    setCodParties((current) => [...current, { name: "", amount: 0, order: current.length }]);
  };

  const handleRemoveParty = (index: number) => {
    setCodParties((current) => current.filter((_, partyIndex) => partyIndex !== index));
  };

  const handlePartyChange = (index: number, field: "name" | "amount", value: string | number) => {
    setCodParties((current) =>
      current.map((party, partyIndex) =>
        partyIndex === index
          ? {
              ...party,
              [field]: value,
            }
          : party,
      ),
    );
  };

  const handleSaveCOD = () => {
    const payload: SaveCODPayload = {
      percentage: codPercentage,
      parties: codParties.map((party, index) => ({
        ...(party.id !== undefined ? { id: party.id } : {}),
        name: party.name,
        amount: Number(party.amount) || 0,
        order: index,
      })),
    };

    saveCodMutation.mutate(payload);
  };

  const isLoading = invoiceLoading || lineItemsLoading || codLoading || (Boolean(cod) && codPartiesLoading);

  if (isLoading || !invoice) {
    return (
      <div className="container mx-auto py-6 space-y-6">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-20 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (invoiceError) {
    return (
      <div className="container mx-auto py-6">
        <p className="text-sm text-destructive">Failed to load invoice.</p>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="flex flex-col gap-3">
        <Button variant="ghost" className="w-fit px-0" onClick={() => navigate("/invoices")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to invoices
        </Button>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge className={statusStyles[invoice.status] ?? "bg-slate-100 text-slate-700"}>
              {invoice.status.replace(/_/g, " ").toUpperCase()}
            </Badge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">{invoice.invoice_number}</h1>
            <p className="text-sm text-muted-foreground">
              PO: {invoice.po_number || "N/A"} • Client: {invoice.client_name || "N/A"}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="outline">
                  <Download className="mr-2 h-4 w-4" />
                  Export
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => window.open(`/api/invoices/${invoice.invoice_number}/pdf/`)}>
                  Download PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open(`/api/invoices/${invoice.invoice_number}/excel/`)}>
                  Download Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            {invoice.status !== "paid" && (
              <Button size="sm" variant="outline" onClick={() => navigate(`/invoices/${invoice.invoice_number}/edit`)}>
                <Edit2 className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}

            {invoice.status === "draft" && (
              <Button size="sm" variant="destructive" disabled={deleteMutation.isPending} onClick={() => {
                if (confirm("Are you sure you want to delete this draft invoice?")) {
                  deleteMutation.mutate();
                }
              }}>
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {invoice.status === "draft" && (
          <Button size="sm" className="bg-blue-600 text-white hover:bg-blue-700" onClick={() => submitMutation.mutate()} disabled={submitMutation.isPending}>
            <Send className="mr-2 h-4 w-4" />
            {submitMutation.isPending ? "Submitting..." : "Submit Invoice"}
          </Button>
        )}

        {invoice.status !== "paid" && invoice.status !== "cancelled" && (
          <Button size="sm" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={() => payMutation.mutate()} disabled={payMutation.isPending}>
            <CheckCircle2 className="mr-2 h-4 w-4" />
            {payMutation.isPending ? "Processing..." : "Mark as Paid"}
          </Button>
        )}
      </div>

      <Tabs defaultValue="overview" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview" className="flex items-center gap-1.5">
            <FileText className="h-4 w-4" />
            Overview & Items
          </TabsTrigger>
          <TabsTrigger value="cod" className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4" />
            COD Setup
          </TabsTrigger>
          <TabsTrigger value="documents" className="flex items-center gap-1.5">
            <Paperclip className="h-4 w-4" />
            Job Docs
          </TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 pt-4">
          <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
            <div>
              <p className="text-xs text-muted-foreground">Subtotal</p>
              <p className="text-sm font-medium">{formatCurrency(invoice.subtotal, invoice.currency)}</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">VAT ({Number(invoice.vat_rate) * 100}%)</p>
              <p className="text-sm font-medium">{formatCurrency(invoice.vat_amount, invoice.currency)}</p>
            </div>
            <div className="col-span-2 mt-1 border-t pt-2">
              <p className="text-xs text-muted-foreground">Total Amount</p>
              <p className="text-lg font-bold">{formatCurrency(invoice.amount, invoice.currency)}</p>
            </div>
          </div>

          <div className="space-y-2">
            <h4 className="text-sm font-semibold">Line Items</h4>
            <div className="overflow-hidden rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead className="text-right">Qty</TableHead>
                    <TableHead className="text-right">Unit Price</TableHead>
                    <TableHead className="text-right">Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {lineItems.length > 0 ? (
                    lineItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.description}</TableCell>
                        <TableCell className="text-right">{item.quantity}</TableCell>
                        <TableCell className="text-right">{formatCurrency(item.unit_price, invoice.currency)}</TableCell>
                        <TableCell className="text-right font-semibold">{formatCurrency(item.amount, invoice.currency)}</TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={4} className="py-4 text-center text-muted-foreground">
                        No line items added yet.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
            <div>
              <span className="text-muted-foreground">Created: </span>
              {new Date(invoice.created_at).toLocaleDateString()}
            </div>
            <div>
              <span className="text-muted-foreground">Due Date: </span>
              {invoice.due_date ? new Date(invoice.due_date).toLocaleDateString() : "—"}
            </div>
          </div>

          {invoice.description && (
            <div className="space-y-1 pt-2">
              <p className="text-xs font-medium text-muted-foreground">Description</p>
              <p className="rounded-md bg-muted/20 p-3 text-sm whitespace-pre-line">{invoice.description}</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="cod" className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-semibold">Commission on Disbursement</h4>
              <p className="text-xs text-muted-foreground">Configure third-party agency charges and COD commission percentage.</p>
            </div>
            <Button size="sm" onClick={handleSaveCOD} disabled={saveCodMutation.isPending}>
              <Save className="mr-2 h-4 w-4" />
              {saveCodMutation.isPending ? "Saving..." : "Save & Sync"}
            </Button>
          </div>

          <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
            <div className="w-48">
              <label className="text-xs font-medium text-muted-foreground">Agency COD %</label>
              <div className="mt-1 flex items-center gap-2">
                <Input
                  type="number"
                  step="0.001"
                  value={codPercentage}
                  onChange={(event) => setCodPercentage(Number(event.target.value) || 0)}
                  className="bg-background"
                />
                <span className="text-sm font-semibold">%</span>
              </div>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Third-Party Parties</h5>
              <Button size="sm" variant="outline" onClick={handleAddParty}>
                <Plus className="mr-1 h-3.5 w-3.5" />
                Add Party
              </Button>
            </div>

            <div className="space-y-2">
              {codParties.map((party, index) => (
                <div key={party.id ?? `new-party-${index}`} className="flex items-center gap-2 rounded-md border bg-background p-2">
                  <Input
                    placeholder="Party Name (e.g. NAFDAC, NAHCO)"
                    value={party.name}
                    onChange={(event) => handlePartyChange(index, "name", event.target.value)}
                    className="flex-1"
                  />
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Amount"
                    value={party.amount === 0 ? "" : party.amount}
                    onChange={(event) => handlePartyChange(index, "amount", Number(event.target.value) || 0)}
                    className="w-36"
                  />
                  <Button type="button" size="icon" variant="ghost" className="h-9 w-9 text-destructive" onClick={() => handleRemoveParty(index)}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              {codParties.length === 0 && (
                <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                  No third-party charges added. Click "Add Party" to begin.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-2 rounded-lg border bg-primary/5 p-4 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Third-Party Charges Total:</span>
              <span className="font-semibold">{formatCurrency(thirdPartyTotal, invoice.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Commission ({codPercentage}%):</span>
              <span className="font-semibold">{formatCurrency(calculatedCodAmount, invoice.currency)}</span>
            </div>
            <div className="flex justify-between border-t pt-2 text-base font-bold">
              <span>Total Sum:</span>
              <span>{formatCurrency(calculatedTotal, invoice.currency)}</span>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4 pt-4">
          <h4 className="text-sm font-semibold">Associated Job Documents</h4>
          {jobDocsData?.documents && jobDocsData.documents.length > 0 ? (
            <div className="space-y-2">
              {jobDocsData.documents.map((doc) => (
                <div key={doc.id} className="flex items-center justify-between rounded-md border p-3 transition-colors hover:bg-muted/40">
                  <div className="flex items-center gap-3">
                    <Paperclip className="h-4 w-4 text-muted-foreground" />
                    <div>
                      <p className="text-sm font-medium">{doc.name || doc.file_name}</p>
                      <p className="text-xs text-muted-foreground">{doc.file_type || "Document"}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="ghost" onClick={() => window.open(doc.file_url, "_blank")}>
                    View
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-md border p-6 text-center text-sm text-muted-foreground">
              No attachments found for this job.
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
