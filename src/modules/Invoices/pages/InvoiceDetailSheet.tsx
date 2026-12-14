import { useQuery } from "@tanstack/react-query";
import {
  Download,
  FileText,
  ShieldCheck,
  Paperclip,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { formatCurrency } from "@/utils/formatters";
import { DOCUMENT_TYPES } from "@/modules/Jobs/types";

import { invoiceApi } from "../api";
import { downloadBlob } from "../utils/downloadBlob";

import type { InvoiceStatus } from "../types";

const statusStyles: Record<InvoiceStatus, string> = {
  draft: "bg-status-draft-bg text-status-draft",

  submitted: "bg-status-submitted-bg text-status-submitted",

  paid: "bg-status-paid-bg text-status-paid",

  cancelled: "bg-status-cancelled-bg text-status-cancelled",

  overdue: "bg-status-overdue-bg text-status-overdue",

  critical_overdue:
    "bg-status-critical-overdue-bg text-status-critical-overdue",
};

interface InvoiceDetailSheetProps {
  invoiceNumber: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function InvoiceDetailSheet({
  invoiceNumber,
  open,
  onOpenChange,
}: InvoiceDetailSheetProps) {
  /*
   * --------------------------------------------------------------------------
   * INVOICE
   * --------------------------------------------------------------------------
   */

  const {
    data: invoice,
    isLoading: invoiceLoading,
    isError: invoiceError,
  } = useQuery({
    queryKey: ["invoices", invoiceNumber],

    queryFn: () => {
      if (!invoiceNumber) {
        throw new Error("Invoice number is required");
      }

      return invoiceApi.get(invoiceNumber);
    },

    enabled: Boolean(invoiceNumber) && open,
  });

  /*
   * --------------------------------------------------------------------------
   * LINE ITEMS
   * --------------------------------------------------------------------------
   *
   * Line items are NOT nested inside Invoice.
   *
   * Backend:
   *
   * GET /invoice-line-items/?invoice=PI2600248
   */

  const { data: lineItems = [], isLoading: lineItemsLoading } = useQuery({
    queryKey: ["invoice-line-items", invoiceNumber],

    queryFn: () => {
      if (!invoiceNumber) {
        throw new Error("Invoice number is required");
      }

      return invoiceApi.getLineItems(invoiceNumber);
    },

    enabled: Boolean(invoiceNumber) && open,
  });

  /*
   * --------------------------------------------------------------------------
   * COD
   * --------------------------------------------------------------------------
   *
   * COD is also a separate backend resource.
   *
   * One invoice has at most one InvoiceCOD record.
   */

  const { data: cod, isLoading: codLoading } = useQuery({
    queryKey: ["invoice-cod", invoiceNumber],

    queryFn: () => {
      if (!invoiceNumber) {
        throw new Error("Invoice number is required");
      }

      return invoiceApi.getCOD(invoiceNumber);
    },

    enabled: Boolean(invoiceNumber) && open,
  });

  const handleDownloadExcel = async () => {
    if (!invoice) return;
    try {
      const workbook = await invoiceApi.downloadExcel(invoice.invoice_number);
      downloadBlob(workbook, `INV ${invoice.invoice_number}.xlsx`);
    } catch {
      toast.error("Unable to download the invoice spreadsheet.");
    }
  };

  /*
   * --------------------------------------------------------------------------
   * COD PARTIES
   * --------------------------------------------------------------------------
   *
   * Parties are a separate resource from InvoiceCOD.
   */

  const { data: codPartiesData = [], isLoading: codPartiesLoading } = useQuery({
    queryKey: ["invoice-cod-parties", invoiceNumber],

    queryFn: () => {
      if (!invoiceNumber) {
        throw new Error("Invoice number is required");
      }

      return invoiceApi.getCODParties(invoiceNumber);
    },

    enabled: Boolean(invoiceNumber) && open && Boolean(cod),
  });

  /*
   * --------------------------------------------------------------------------
   * JOB DOCUMENTS
   * --------------------------------------------------------------------------
   */

  const { data: jobDocsData } = useQuery({
    queryKey: ["job-documents", invoice?.job_id],

    queryFn: () => {
      if (!invoice?.job_id) {
        throw new Error("Job ID is required");
      }

      return invoiceApi.getJobDocuments(invoice.job_id);
    },

    enabled: Boolean(invoice?.job_id) && open,
  });

  const codPercentage = Number(cod?.percentage) || 0;
  const thirdPartyTotal = Number(cod?.third_party_total) || 0;
  const calculatedCodAmount = Number(cod?.cod_amount) || 0;
  const calculatedTotal = thirdPartyTotal + calculatedCodAmount;

  /*
   * --------------------------------------------------------------------------
   * LOADING
   * --------------------------------------------------------------------------
   */

  const isLoading =
    invoiceLoading ||
    lineItemsLoading ||
    codLoading ||
    (Boolean(cod) && codPartiesLoading);

  /*
   * --------------------------------------------------------------------------
   * RENDER
   * --------------------------------------------------------------------------
   */

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        size="lg"
        className="w-full overflow-y-auto space-y-6 sm:max-w-2xl p-4"
      >
        {isLoading || !invoice ? (
          <div className="space-y-4 pt-6">
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-64 w-full" />
          </div>
        ) : invoiceError ? (
          <div className="flex min-h-40 items-center justify-center">
            <p className="text-sm text-destructive">Failed to load invoice.</p>
          </div>
        ) : (
          <>
            {/* ---------------------------------------------------------------- */}
            {/* HEADER                                                           */}
            {/* ---------------------------------------------------------------- */}

            <SheetHeader className="space-y-3 border-b pb-4">
              <div className="flex items-center justify-between gap-2">
                <Badge
                  className={
                    statusStyles[invoice.status] ??
                    "bg-slate-100 text-slate-700"
                  }
                >
                  {invoice.status.replace(/_/g, " ").toUpperCase()}
                </Badge>

                <div className="flex items-center gap-2">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Download className="mr-2 h-4 w-4" />
                        Export
                      </Button>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() =>
                          window.open(
                            `/api/invoices/${invoice.invoice_number}/pdf/`,
                          )
                        }
                      >
                        Download PDF
                      </DropdownMenuItem>

                      <DropdownMenuItem
                        onClick={handleDownloadExcel}
                      >
                        Download Excel
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                </div>
              </div>

              <SheetTitle className="text-2xl font-bold">
                {invoice.invoice_number}
              </SheetTitle>

              <SheetDescription className="text-sm">
                PO: {invoice.po_number || "N/A"}
                <span className="mx-2">•</span>
                Client: {invoice.client_name || "N/A"}
              </SheetDescription>
            </SheetHeader>

            {/* ---------------------------------------------------------------- */}
            {/* TABS                                                              */}
            {/* ---------------------------------------------------------------- */}

            <Tabs defaultValue="overview" className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger
                  value="overview"
                  className="flex items-center gap-1.5"
                >
                  <FileText className="h-4 w-4" />
                  Overview & Items
                </TabsTrigger>

                <TabsTrigger value="cod" className="flex items-center gap-1.5">
                  <ShieldCheck className="h-4 w-4" />
                  COD Setup
                </TabsTrigger>

                <TabsTrigger
                  value="documents"
                  className="flex items-center gap-1.5"
                >
                  <Paperclip className="h-4 w-4" />
                  Job Docs
                </TabsTrigger>
              </TabsList>

              {/* ============================================================= */}
              {/* OVERVIEW                                                       */}
              {/* ============================================================= */}

              <TabsContent value="overview" className="space-y-4 pt-4">
                {/* Totals */}

                <div className="grid grid-cols-2 gap-4 rounded-lg border bg-muted/30 p-4">
                  <div>
                    <p className="text-xs text-muted-foreground">Subtotal</p>

                    <p className="text-sm font-medium">
                      {formatCurrency(invoice.subtotal, invoice.currency)}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground">
                      VAT ({Number(invoice.vat_rate) * 100}%)
                    </p>

                    <p className="text-sm font-medium">
                      {formatCurrency(invoice.vat_amount, invoice.currency)}
                    </p>
                  </div>

                  <div className="col-span-2 mt-1 border-t pt-2">
                    <p className="text-xs text-muted-foreground">
                      Total Amount
                    </p>

                    <p className="text-lg font-bold">
                      {formatCurrency(invoice.amount, invoice.currency)}
                    </p>
                  </div>
                </div>

                {/* Line Items */}

                <div className="space-y-2">
                  <h4 className="text-sm font-semibold">Line Items</h4>

                  <div className="overflow-hidden rounded-md border">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Description</TableHead>

                          <TableHead className="text-right">Qty</TableHead>

                          <TableHead className="text-right">
                            Unit Price
                          </TableHead>

                          <TableHead className="text-right">Amount</TableHead>
                        </TableRow>
                      </TableHeader>

                      <TableBody>
                        {lineItems.length > 0 ? (
                          lineItems.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">
                                {item.description}
                              </TableCell>

                              <TableCell className="text-right">
                                {item.quantity}
                              </TableCell>

                              <TableCell className="text-right">
                                {formatCurrency(
                                  item.unit_price,
                                  invoice.currency,
                                )}
                              </TableCell>

                              <TableCell className="text-right font-semibold">
                                {formatCurrency(item.amount, invoice.currency)}
                              </TableCell>
                            </TableRow>
                          ))
                        ) : (
                          <TableRow>
                            <TableCell
                              colSpan={4}
                              className="py-4 text-center text-muted-foreground"
                            >
                              No line items added yet.
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </div>
                </div>

                {/* Dates */}

                <div className="grid grid-cols-2 gap-2 pt-2 text-sm">
                  <div>
                    <span className="text-muted-foreground">Created: </span>

                    {new Date(invoice.created_at).toLocaleDateString()}
                  </div>

                  <div>
                    <span className="text-muted-foreground">Due Date: </span>

                    {invoice.due_date
                      ? new Date(invoice.due_date).toLocaleDateString()
                      : "—"}
                  </div>
                </div>

                {/* Description */}

                {invoice.description && (
                  <div className="space-y-1 pt-2">
                    <p className="text-xs font-medium text-muted-foreground">
                      Description
                    </p>

                    <p className="rounded-md bg-muted/20 p-3 text-sm whitespace-pre-line">
                      {invoice.description}
                    </p>
                  </div>
                )}
              </TabsContent>

              {/* ============================================================= */}
              {/* COD                                                             */}
              {/* ============================================================= */}

              <TabsContent value="cod" className="space-y-4 pt-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-sm font-semibold">
                      Commission on Disbursement
                    </h4>

                    <p className="text-xs text-muted-foreground">
                      View third-party charges and COD commission details.
                    </p>
                  </div>
                </div>

                <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-muted-foreground">
                      Agency COD
                    </span>
                    <span className="text-sm font-semibold">
                      {cod ? `${codPercentage}%` : "Not configured"}
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Third-Party Parties
                  </h5>
                  <div className="space-y-2">
                    {codPartiesData.map((party) => (
                      <div
                        key={party.id}
                        className="flex items-center justify-between gap-3 rounded-md border bg-background p-3"
                      >
                        <span className="text-sm font-medium">{party.name}</span>
                        <span className="text-sm">
                          {formatCurrency(party.amount, invoice.currency)}
                        </span>
                      </div>
                    ))}

                    {codPartiesData.length === 0 && (
                      <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                        No third-party charges configured.
                      </div>
                    )}
                  </div>
                </div>

                {/* Live Calculation */}

                <div className="space-y-2 rounded-lg border bg-primary/5 p-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Third-Party Charges Total:
                    </span>

                    <span className="font-semibold">
                      {formatCurrency(thirdPartyTotal, invoice.currency)}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">
                      Commission ({codPercentage}%):
                    </span>

                    <span className="font-semibold">
                      {formatCurrency(calculatedCodAmount, invoice.currency)}
                    </span>
                  </div>

                  <div className="flex justify-between border-t pt-2 text-base font-bold">
                    <span>Total Sum:</span>

                    <span>
                      {formatCurrency(calculatedTotal, invoice.currency)}
                    </span>
                  </div>
                </div>
              </TabsContent>

              {/* ============================================================= */}
              {/* DOCUMENTS                                                       */}
              {/* ============================================================= */}

              <TabsContent value="documents" className="space-y-4 pt-4">
                <h4 className="text-sm font-semibold">
                  Associated Job Documents
                </h4>

                {jobDocsData?.documents && jobDocsData.documents.length > 0 ? (
                  <div className="grid grid-cols-1 gap-2 lg:grid-cols-2">
                    {jobDocsData.documents.map((doc) => (
                      <div
                        key={doc.id}
                        className="flex items-start justify-between gap-4 rounded-md border p-3 transition-colors hover:bg-muted/40"
                      >
                        <div className="flex min-w-0 items-start gap-3">
                          <Paperclip className="mt-0.5 h-4 w-4 shrink-0 text-muted-foreground" />
                          <div className="min-w-0 space-y-1">
                            <p className="break-words text-sm font-medium">
                              {doc.title}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {DOCUMENT_TYPES.find(
                                (type) => type.value === doc.document_type,
                              )?.label ?? doc.document_type}
                              {" · "}Job #{doc.job}
                            </p>
                            {doc.description && (
                              <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                                {doc.description}
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">
                              Uploaded{" "}
                              {new Date(doc.uploaded_at).toLocaleString()}
                              {" · "}
                              {doc.uploaded_by
                                ? `User #${doc.uploaded_by}`
                                : "Uploader unavailable"}
                            </p>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost" asChild>
                          <a
                            href={doc.file}
                            target="_blank"
                            rel="noopener noreferrer"
                          >
                            Open
                          </a>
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
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
