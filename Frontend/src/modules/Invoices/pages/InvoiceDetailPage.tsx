import { useInvoiceDetailHook } from "@/modules/Invoices/hooks/useInvoiceDetailHook";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FileText,
  Paperclip,
  Plus,
  Save,
  Send,
  ShieldCheck,
  Trash,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { DeleteButton } from "@/components/DeleteButton";
import { PERMISSIONS } from "@/constants/permissions";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/utils/formatters";
import { InvoiceApprovalPanel } from "@/modules/Invoices/components/InvoiceApprovalPanel";
import type { InvoiceStatus } from "@/modules/Invoices/types";
import { DirtyProvider } from "@/hooks/dirty-registry";
import {
  DOCUMENT_TYPES,
  type DocumentType,
} from "@/modules/Jobs/types/document.types";

const statusStyles: Record<InvoiceStatus, string> = {
  draft: "bg-status-draft-bg text-status-draft",
  submitted: "bg-status-submitted-bg text-status-submitted",
  paid: "bg-status-paid-bg text-status-paid",
  cancelled: "bg-status-cancelled-bg text-status-cancelled",
  overdue: "bg-status-overdue-bg text-status-overdue",
  critical_overdue:
    "bg-status-critical-overdue-bg text-status-critical-overdue",
};

export default function InvoiceDetailPage() {
  return (
    <DirtyProvider>
      <InvoiceDetailPageContent />
    </DirtyProvider>
  );
}

function InvoiceDetailPageContent() {
  const {
    activeTab,
    blocker,
    calculatedCodAmount,
    calculatedTotal,
    codParties,
    codPercentage,
    createLineItemMutation,
    currentUser,
    deleteMutation,
    dirtyTabs,
    documentDialogOpen,
    documentDraft,
    handleAddParty,
    handleConfirmParty,
    handleCodPercentageChange,
    handleDownloadExcel,
    handleDownloadPdf,
    handlePartyChange,
    handleRemoveParty,
    handleSaveCOD,
    invoice,
    invoiceError,
    isLoading,
    jobDocsData,
    lineItemDraft,
    lineItemFormOpen,
    lineItems,
    navigate,
    overviewConfig,
    overviewInitialData,
    partyDraft,
    partyDraftOpen,
    payMutation,
    saveCodMutation,
    setActiveTab,
    setDocumentDialogOpen,
    setDocumentDraft,
    setLineItemDraft,
    setLineItemFormOpen,
    setPartyDraft,
    setPartyDraftOpen,
    setTabDirty,
    submitMutation,
    thirdPartyTotal,
    uploadDocumentMutation,
  } = useInvoiceDetailHook();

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
        <Button
          variant="ghost"
          className="w-fit px-0"
          onClick={() => navigate("/invoices")}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to invoices
        </Button>

        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <Badge
              className={
                statusStyles[invoice.status] ?? "bg-slate-100 text-slate-700"
              }
            >
              {invoice.status.replace(/_/g, " ").toUpperCase()}
            </Badge>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-foreground">
              {invoice.invoice_number}
            </h1>
            <p className="text-sm text-muted-foreground">
              PO: {invoice.po_number || "N/A"} • Client:{" "}
              {invoice.client_name || "N/A"}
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
                <DropdownMenuItem
                  disabled={invoice.approval_status !== "approved"}
                  onClick={handleDownloadPdf}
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

            {invoice.status === "draft" && (
              <Permission permission={PERMISSIONS.INVOICES_DELETE}>
                <DeleteButton
                  onDelete={() => deleteMutation.mutateAsync()}
                  title="Delete"
                  description={`Are you sure you want to delete draft invoice "${invoice.invoice_number}"? This action cannot be undone.`}
                  itemLabel={`draft invoice "${invoice.invoice_number}"`}
                  size="default"
                  disabled={deleteMutation.isPending}
                  
                />
              </Permission>
            )}
          </div>
        </div>
      </div>

      <InvoiceApprovalPanel invoice={invoice} />

      <div className="flex flex-wrap gap-2">
        {invoice.status === "draft" &&
          invoice.approval_status === "approved" &&
          (currentUser?.is_staff ||
            String(invoice.created_by) === currentUser?.id) && (
            <Permission permission={PERMISSIONS.INVOICES_EDIT}>
              <Button
                size="sm"
                className="bg-blue-600 text-white hover:bg-blue-700"
                onClick={() => submitMutation.mutate()}
                disabled={submitMutation.isPending}
              >
                <Send className="mr-2 h-4 w-4" />
                {submitMutation.isPending ? "Submitting..." : "Submit Invoice"}
              </Button>
            </Permission>
          )}

        {invoice.status !== "paid" && invoice.status !== "cancelled" && (
          <Permission permission={PERMISSIONS.INVOICES_EDIT}>
            <Button
              size="sm"
              className="bg-emerald-600 text-white hover:bg-emerald-700"
              onClick={() => payMutation.mutate()}
              disabled={payMutation.isPending}
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              {payMutation.isPending ? "Processing..." : "Mark as Paid"}
            </Button>
          </Permission>
        )}
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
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
          <Permission permission={PERMISSIONS.INVOICES_EDIT}>
            <DynamicForm
              config={overviewConfig}
              initialData={overviewInitialData}
              submitEndpoint={`/invoices/${invoice.invoice_number}/`}
              submitMethod="PATCH"
              queryKey={["invoices", invoice.invoice_number]}
              onDirtyChange={(dirty) => setTabDirty("invoice-overview", dirty)}
              hideSubmitWhenClean
            />
          </Permission>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold">Line Items</h4>
              <Permission permission={PERMISSIONS.INVOICES_EDIT}>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setLineItemFormOpen((open) => !open)}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  {lineItemFormOpen ? "Close" : "Add line item"}
                </Button>
              </Permission>
            </div>
            {lineItemFormOpen && (
              <div className="grid gap-3 rounded-md border bg-muted/20 p-3 sm:grid-cols-[minmax(0,2fr)_120px_160px_auto] sm:items-end">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Description
                  </label>
                  <Input
                    placeholder="Description"
                    value={lineItemDraft.description}
                    onChange={(event) =>
                      setLineItemDraft((current) => ({
                        ...current,
                        description: event.target.value,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Quantity
                  </label>
                  <Input
                    type="number"
                    min="1"
                    value={lineItemDraft.quantity}
                    onChange={(event) =>
                      setLineItemDraft((current) => ({
                        ...current,
                        quantity: Number(event.target.value) || 1,
                      }))
                    }
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-muted-foreground">
                    Amount
                  </label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={lineItemDraft.unit_price}
                    onChange={(event) =>
                      setLineItemDraft((current) => ({
                        ...current,
                        unit_price: Number(event.target.value) || 0,
                      }))
                    }
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    onClick={() => createLineItemMutation.mutate()}
                    disabled={
                      createLineItemMutation.isPending ||
                      !lineItemDraft.description.trim()
                    }
                  >
                    {createLineItemMutation.isPending ? "Adding..." : "Add"}
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setLineItemFormOpen(false)}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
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
                        <TableCell className="font-medium">
                          {item.description}
                        </TableCell>
                        <TableCell className="text-right">
                          {item.quantity}
                        </TableCell>
                        <TableCell className="text-right">
                          {formatCurrency(item.unit_price, invoice.currency)}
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
            <div className="ml-auto w-full max-w-sm space-y-2 border-t pt-3 text-sm">
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">Subtotal</span>
                <span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
              </div>
              <div className="flex justify-between gap-4">
                <span className="text-muted-foreground">
                  Tax (VAT {Number(invoice.vat_rate) * 100}%)
                </span>
                <span>{formatCurrency(invoice.vat_amount, invoice.currency)}</span>
              </div>
              <div className="flex justify-between gap-4 border-t pt-2 font-semibold">
                <span>Total</span>
                <span>{formatCurrency(invoice.amount, invoice.currency)}</span>
              </div>
            </div>
          </div>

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

        <TabsContent value="cod" className="space-y-4 pt-4">
          <Permission permission={PERMISSIONS.INVOICES_EDIT}>
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-sm font-semibold">
                  Commission on Disbursement
                </h4>
                <p className="text-xs text-muted-foreground">
                  Configure third-party agency charges and COD commission
                  percentage.
                </p>
              </div>
              <Button
                size="sm"
                onClick={handleSaveCOD}
                disabled={
                  saveCodMutation.isPending ||
                  codParties.some(
                    (party) => !party.name.trim() || Number(party.amount) <= 0,
                  )
                }
              >
                <Save className="mr-2 h-4 w-4" />
                {saveCodMutation.isPending ? "Saving..." : "Save & Sync"}
              </Button>
            </div>

            <div className="space-y-3 rounded-lg border bg-muted/20 p-3">
              <div className="w-48">
                <label className="text-xs font-medium text-muted-foreground">
                  Agency COD %
                </label>
                <div className="mt-1 flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.001"
                    value={codPercentage}
                    onChange={(event) =>
                      handleCodPercentageChange(Number(event.target.value) || 0)
                    }
                    className="bg-background"
                  />
                  <span className="text-sm font-semibold">%</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Third-Party Parties
                </h5>
                <Button size="sm" variant="outline" onClick={handleAddParty}>
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add Party
                </Button>
              </div>

              <div className="space-y-2">
                {partyDraftOpen && (
                  <div className="grid gap-2 rounded-md border border-dashed bg-muted/20 p-2 sm:grid-cols-[minmax(0,1fr)_160px_auto] sm:items-center">
                    <Input
                      placeholder="Party name"
                      value={partyDraft.name}
                      onChange={(event) =>
                        setPartyDraft((current) => ({
                          ...current,
                          name: event.target.value,
                        }))
                      }
                    />
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      placeholder="Amount"
                      value={partyDraft.amount}
                      onChange={(event) =>
                        setPartyDraft((current) => ({
                          ...current,
                          amount: Number(event.target.value) || 0,
                        }))
                      }
                    />
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={handleConfirmParty}
                        disabled={
                          !partyDraft.name.trim() || partyDraft.amount <= 0
                        }
                      >
                        Add
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setPartyDraftOpen(false)}
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
                {codParties.map((party, index) => (
                  <div
                    key={party.id ?? `new-party-${index}`}
                    className="flex items-center gap-2 rounded-md border bg-background p-2"
                  >
                    <Input
                      placeholder="Party Name (e.g. NAFDAC, NAHCO)"
                      value={party.name}
                      onChange={(event) =>
                        handlePartyChange(index, "name", event.target.value)
                      }
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Amount"
                      value={party.amount === 0 ? "" : party.amount}
                      onChange={(event) =>
                        handlePartyChange(
                          index,
                          "amount",
                          Number(event.target.value) || 0,
                        )
                      }
                      className="w-36"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="h-9 w-9 text-destructive"
                      onClick={() => handleRemoveParty(index)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {codParties.length === 0 && (
                  <div className="rounded-md border border-dashed p-4 text-center text-xs text-muted-foreground">
                    No third-party charges added. Click "Add Party" to
                    begin, or save to remove the COD setup.
                  </div>
                )}
              </div>
            </div>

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
                <span>{formatCurrency(calculatedTotal, invoice.currency)}</span>
              </div>
            </div>
          </Permission>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4 pt-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold">Associated Job Documents</h4>
            <Permission permission={PERMISSIONS.JOB_DOCUMENT_CREATE}>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setDocumentDialogOpen(true)}
                disabled={!invoice.job_id}
              >
                <Paperclip className="mr-1.5 h-4 w-4" />
                Upload document
              </Button>
            </Permission>
          </div>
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
                        Uploaded {new Date(doc.uploaded_at).toLocaleString()}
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

      <Permission permission={PERMISSIONS.JOB_DOCUMENT_CREATE}>
        <Dialog open={documentDialogOpen} onOpenChange={setDocumentDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Upload job document</DialogTitle>
              <DialogDescription>
                Attach a document to the related job.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <Input
                type="file"
                onChange={(event) =>
                  setDocumentDraft((current) => ({
                    ...current,
                    file: event.target.files?.[0] ?? null,
                  }))
                }
              />
              <Input
                placeholder="Document title"
                value={documentDraft.title}
                onChange={(event) =>
                  setDocumentDraft((current) => ({
                    ...current,
                    title: event.target.value,
                  }))
                }
              />
              <select
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={documentDraft.document_type}
                onChange={(event) =>
                  setDocumentDraft((current) => ({
                    ...current,
                    document_type: event.target.value as DocumentType,
                  }))
                }
              >
                {DOCUMENT_TYPES.map((type) => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDocumentDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={() => uploadDocumentMutation.mutate()}
                disabled={
                  uploadDocumentMutation.isPending || !documentDraft.file
                }
              >
                {uploadDocumentMutation.isPending
                  ? "Uploading..."
                  : "Upload document"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </Permission>

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Unsaved changes in:{" "}
              {dirtyTabs["invoice-cod"] ? "COD Setup" : "invoice"}. Save or
              discard before leaving this page.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              onClick={() => blocker.state === "blocked" && blocker.reset()}
            >
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setTabDirty("invoice-cod", false);
                if (blocker.state === "blocked") blocker.proceed();
              }}
            >
              Discard & leave
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
