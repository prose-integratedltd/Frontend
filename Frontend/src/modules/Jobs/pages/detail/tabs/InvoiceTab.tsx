import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { FilePlus2, Link2, Plus, Save, Trash, X } from "lucide-react";
import { toast } from "sonner";

import { DynamicForm } from "@/components/forms/DynamicForm";
import { Button } from "@/components/ui/button";
import { Permission } from "@/components/auth/Permission";
import { PERMISSIONS } from "@/constants/permissions";
import { Input } from "@/components/ui/input";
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
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { formatCurrency } from "@/utils/formatters";
import { invoiceApi } from "@/modules/Invoices/api";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";
import type {
  Invoice,
  InvoiceCODParty,
  InvoiceLineItem,
  SaveCODPayload,
} from "@/modules/Invoices/types";
import { jobApi } from "@/modules/Jobs/api";
import { useDirtyRegistry } from "../../../../../hooks/dirty-registry";

interface JobInvoiceData {
  id: number | string;
  job_id: string;
  job_type: string;
  client: number;
  invoice_id?: string | null;
  [key: string]: unknown;
}

function displayDate(value: string | null | undefined) {
  if (!value) return "None";
  return format(new Date(value), "PPP");
}

function Detail({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="font-medium">{value ?? "None"}</dd>
    </div>
  );
}

function InvoiceDetails({
  invoice,
  lineItems,
  cod,
  codParties,
}: {
  invoice: Invoice;
  lineItems: InvoiceLineItem[];
  cod: { percentage: number; third_party_total: number; cod_amount: number } | null;
  codParties: InvoiceCODParty[];
}) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-sm text-muted-foreground">Invoice</p>
          <h2 className="text-2xl font-semibold">{invoice.invoice_number}</h2>
        </div>
        <span className="rounded-full bg-muted px-3 py-1 text-sm capitalize">
          {invoice.status.replaceAll("_", " ")}
        </span>
      </div>

      <dl className="grid gap-4 rounded-lg border p-4 sm:grid-cols-2 lg:grid-cols-3">
        <Detail label="Client" value={invoice.client_name ?? "None"} />
        <Detail label="Description" value={invoice.description} />
        <Detail label="PO Number" value={invoice.po_number ?? "None"} />
        <Detail label="Amount" value={formatCurrency(invoice.amount, invoice.currency)} />
        <Detail label="Subtotal" value={formatCurrency(invoice.subtotal, invoice.currency)} />
        <Detail label="VAT" value={formatCurrency(invoice.vat_amount, invoice.currency)} />
        <Detail label="Currency" value={invoice.currency} />
        <Detail label="Department" value={invoice.department ?? "None"} />
        <Detail label="Due Date" value={displayDate(invoice.due_date)} />
        <Detail label="Submitted" value={displayDate(invoice.submitted_at)} />
        <Detail label="Paid" value={displayDate(invoice.paid_date)} />
        <Detail label="Created" value={displayDate(invoice.created_at)} />
        <Detail label="Related Job" value={invoice.job_id ?? "None"} />
      </dl>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">Line items</h3>
        {lineItems.length === 0 ? (
          <p className="text-sm text-muted-foreground">No line items.</p>
        ) : (
          <div className="overflow-x-auto rounded-lg border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Amount</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>{item.description}</TableCell>
                    <TableCell>{item.quantity}</TableCell>
                    <TableCell>{formatCurrency(item.unit_price, invoice.currency)}</TableCell>
                    <TableCell>{formatCurrency(item.amount, invoice.currency)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">COD</h3>
        {!cod ? (
          <p className="text-sm text-muted-foreground">No COD configuration.</p>
        ) : (
          <div className="space-y-3 rounded-lg border p-4">
            <dl className="grid gap-4 sm:grid-cols-3">
              <Detail label="Percentage" value={`${cod.percentage}%`} />
              <Detail label="Third-party total" value={formatCurrency(cod.third_party_total, invoice.currency)} />
              <Detail label="COD amount" value={formatCurrency(cod.cod_amount, invoice.currency)} />
            </dl>
            {codParties.length > 0 && (
              <ul className="space-y-2 text-sm">
                {codParties.map((party) => (
                  <li className="flex justify-between border-t pt-2" key={party.id ?? party.name}>
                    <span>{party.name}</span>
                    <span>{formatCurrency(party.amount, invoice.currency)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </section>
    </div>
  );
}

export function InvoiceTab({ job }: { job: JobInvoiceData }) {
  const queryClient = useQueryClient();
  const { setTabDirty } = useDirtyRegistry();
  const [generateOpen, setGenerateOpen] = useState(false);
  const [linkOpen, setLinkOpen] = useState(false);
  const [generateDirty, setGenerateDirty] = useState(false);
  const [linkDirty, setLinkDirty] = useState(false);
  const [linkSelected, setLinkSelected] = useState(false);
  const [closeRequest, setCloseRequest] = useState<"generate" | "link" | null>(null);
  const [codPercentage, setCodPercentage] = useState(7);
  const [codParties, setCodParties] = useState<InvoiceCODParty[]>([]);

  const invoiceNumber = job.invoice_id ?? null;
  const { data: invoice, isLoading: invoiceLoading } = useQuery({
    queryKey: ["invoices", invoiceNumber],
    queryFn: () => invoiceApi.get(invoiceNumber as string),
    enabled: Boolean(invoiceNumber),
  });
  const { data: lineItems = [] } = useQuery({
    queryKey: ["invoice-line-items", invoiceNumber],
    queryFn: () => invoiceApi.getLineItems(invoiceNumber as string),
    enabled: Boolean(invoiceNumber),
  });
  const { data: cod } = useQuery({
    queryKey: ["invoice-cod", invoiceNumber],
    queryFn: () => invoiceApi.getCOD(invoiceNumber as string),
    enabled: Boolean(invoiceNumber),
  });
  const { data: codPartiesData = [] } = useQuery({
    queryKey: ["invoice-cod-parties", invoiceNumber],
    queryFn: () => invoiceApi.getCODParties(invoiceNumber as string),
    enabled: Boolean(invoiceNumber) && Boolean(cod),
  });

  useEffect(() => {
    if (!cod) {
      setCodPercentage((current) => (current === 7 ? current : 7));
      setCodParties((current) => (current.length === 0 ? current : []));
      return;
    }

    const nextParties = codPartiesData.map((party, index) => ({
      ...party,
      amount: Number(party.amount) || 0,
      order: party.order ?? index,
    }));

    setCodPercentage((current) => {
      const next = Number(cod.percentage) || 0;
      return current === next ? current : next;
    });
    setCodParties((current) =>
      JSON.stringify(current) === JSON.stringify(nextParties) ? current : nextParties,
    );
  }, [cod, codPartiesData]);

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
        queryClient.invalidateQueries({ queryKey: ["jobs", String(job.id)] }),
      ]);
      setTabDirty("invoice", false);
    },
    onError: (error: any) => {
      const data = error?.response?.data;
      const message = data?.parties ?? data?.percentage ?? data?.detail ?? "Unable to save COD setup.";
      toast.error(Array.isArray(message) ? message.join(", ") : String(message));
    },
  });

  const createConfig = useMemo(() => createInvoiceFormConfig(), []);
  const linkInvoiceConfig = useMemo(
    () => ({
      title: "Link invoice",
      fields: [
        {
          name: "invoice_id",
          label: "Invoice Number",
          type: "invoice" as const,
          placeholder: "Type an invoice number",
          onValueChange: (value: unknown) => setLinkSelected(typeof value === "string" && value.length > 0),
        },
      ],
      submitLabel: "Link invoice",
    }),
    [],
  );
  const closeDialog = (kind: "generate" | "link") => {
    const dirty = kind === "generate" ? generateDirty : linkDirty;
    if (dirty) {
      setCloseRequest(kind);
      return;
    }
    if (kind === "generate") setGenerateOpen(false);
    else {
      setLinkSelected(false);
      setLinkOpen(false);
    }
  };
  const discardAndClose = () => {
    if (closeRequest === "generate") {
      setGenerateDirty(false);
      setTabDirty("invoice", false);
      setGenerateOpen(false);
    }
    if (closeRequest === "link") {
      setLinkDirty(false);
      setLinkSelected(false);
      setTabDirty("invoice", false);
      setLinkOpen(false);
    }
    setCloseRequest(null);
  };

  const thirdPartyTotal = useMemo(
    () => codParties.reduce((total, party) => total + (Number(party.amount) || 0), 0),
    [codParties],
  );
  const calculatedCodAmount = (thirdPartyTotal * codPercentage) / 100;

  const handleSaveCOD = () => {
    if (codParties.length === 0) {
      toast.error("Add at least one third-party party before saving COD.");
      return;
    }

    if (codPercentage < 0.001 || codPercentage > 100) {
      toast.error("The COD percentage must be between 0.001 and 100.");
      return;
    }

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

  const linkMutation = useMutation({
    mutationFn: (data: unknown) =>
      jobApi.linkInvoice(Number(job.id), (data as { invoice_id: string }).invoice_id),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["jobs", String(job.id)] });
      setLinkDirty(false);
      setLinkSelected(false);
      setLinkOpen(false);
    },
  });

  if (invoiceNumber && invoiceLoading) {
    return <Skeleton className="h-96 w-full" />;
  }

  return (
    <div className="space-y-6 py-4">
      {invoice ? (
        <>
          <InvoiceDetails invoice={invoice} lineItems={lineItems} cod={cod ?? null} codParties={codParties} />
          <Permission permission={PERMISSIONS.INVOICES_EDIT}>
          <section className="space-y-4 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold">COD Setup</h3>
                <p className="text-sm text-muted-foreground">
                  Configure third-party charges and the commission percentage.
                </p>
              </div>
              <Button
                onClick={handleSaveCOD}
                disabled={saveCodMutation.isPending || codParties.length === 0}
              >
                <Save className="mr-2 h-4 w-4" />
                {saveCodMutation.isPending ? "Saving..." : "Save & Sync"}
              </Button>
            </div>

            <div className="max-w-xs space-y-1">
              <label className="text-xs font-medium text-muted-foreground">Agency COD %</label>
              <Input
                type="number"
                min="0.001"
                max="100"
                step="0.001"
                value={codPercentage}
                onChange={(event) => {
                  setTabDirty("invoice", true);
                  setCodPercentage(Number(event.target.value) || 0);
                }}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold">Third-party parties</h4>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    setTabDirty("invoice", true);
                    setCodParties((current) => [
                      ...current,
                      { name: "", amount: 0, order: current.length },
                    ]);
                  }}
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Add Party
                </Button>
              </div>

              {codParties.map((party, index) => (
                <div key={party.id ?? `party-${index}`} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_160px_auto]">
                  <Input
                    placeholder="Party name"
                    value={party.name}
                    onChange={(event) => {
                      setTabDirty("invoice", true);
                      setCodParties((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, name: event.target.value } : item));
                    }}
                  />
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Amount"
                    value={party.amount === 0 ? "" : party.amount}
                    onChange={(event) => {
                      setTabDirty("invoice", true);
                      setCodParties((current) => current.map((item, itemIndex) => itemIndex === index ? { ...item, amount: Number(event.target.value) || 0 } : item));
                    }}
                  />
                  <Button type="button" size="icon" variant="ghost" className="text-destructive" onClick={() => {
                    setTabDirty("invoice", true);
                    setCodParties((current) => current.filter((_, itemIndex) => itemIndex !== index));
                  }}>
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              {codParties.length === 0 && (
                <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                  Add at least one third-party party before saving COD.
                </p>
              )}
            </div>

            <div className="flex justify-between border-t pt-3 text-sm">
              <span className="text-muted-foreground">Third-party total</span>
              <span className="font-semibold">{formatCurrency(thirdPartyTotal, invoice.currency)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">COD amount ({codPercentage}%)</span>
              <span className="font-semibold">{formatCurrency(calculatedCodAmount, invoice.currency)}</span>
            </div>
          </section>
          </Permission>
        </>
      ) : (
        <div className="rounded-lg border border-dashed p-8 text-center">
          <h2 className="text-xl font-semibold">No invoice linked</h2>
          <p className="mt-2 text-sm text-muted-foreground">Generate a new invoice or link an existing invoice to this job.</p>
          <div className="mt-5 flex justify-center gap-3">
            <Permission permission={PERMISSIONS.INVOICES_CREATE}>
              <Button onClick={() => setGenerateOpen(true)}><FilePlus2 /> Generate invoice</Button>
            </Permission>
            <Permission permission={PERMISSIONS.JOBS_EDIT}>
              <Button variant="outline" onClick={() => setLinkOpen(true)}><Link2 /> Link invoice</Button>
            </Permission>
          </div>
        </div>
      )}

      <Permission permission={PERMISSIONS.INVOICES_CREATE}>
      <Dialog open={generateOpen} onOpenChange={(open) => !open && closeDialog("generate")}>
        <DialogContent
          className="w-[min(92vw,64rem)] !max-w-none sm:scale-90"
          showCloseButton={false}
          onPointerDownOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Generate invoice</DialogTitle>
            <DialogDescription>Configure the basic invoice details for this job.</DialogDescription>
          </DialogHeader>
          <DynamicForm
            config={createConfig}
            initialData={{
              client: job.client,
              job: job.id,
              job_type: job.job_type,
              description: `Invoice for ${job.job_id}`,
              status: "draft",
              currency: "NGN",
              amount: 0,
            }}
            onDirtyChange={(dirty) => { setGenerateDirty(dirty); setTabDirty("invoice", dirty); }}
            onSubmit={async (data) => {
              const values = data as Record<string, any>;
              const payload = { ...values };
              delete payload.job;
              const created = await invoiceApi.create({
                ...payload,
                client: Number(job.client),
                amount: values.amount === "" || values.amount == null ? undefined : Number(values.amount),
                due_date: values.due_date instanceof Date ? format(values.due_date, "yyyy-MM-dd") : values.due_date || null,
                job_id: job.job_id,
                job_type: job.job_type,
              } as any);
              await jobApi.update(Number(job.id), { invoice_id: created.invoice_number });
              await queryClient.invalidateQueries({ queryKey: ["jobs", String(job.id)] });
              await queryClient.invalidateQueries({ queryKey: ["invoices", created.invoice_number] });
              setGenerateDirty(false);
              setTabDirty("invoice", false);
              setGenerateOpen(false);
            }}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => closeDialog("generate")}><X /> Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </Permission>

      <Permission permission={PERMISSIONS.JOBS_EDIT}>
      <Dialog open={linkOpen} onOpenChange={(open) => !open && closeDialog("link")}>
        <DialogContent
          showCloseButton={false}
          onPointerDownOutside={(event) => event.preventDefault()}
          onEscapeKeyDown={(event) => event.preventDefault()}
        >
          <DialogHeader>
            <DialogTitle>Link invoice</DialogTitle>
            <DialogDescription>Select an existing invoice for this job.</DialogDescription>
          </DialogHeader>
          <DynamicForm
            config={linkInvoiceConfig}
            submitDisabled={!linkSelected}
            onDirtyChange={(dirty) => { setLinkDirty(dirty); setTabDirty("invoice", dirty); }}
            onSubmit={(data) => linkMutation.mutateAsync(data)}
          />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => closeDialog("link")}><X /> Close</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      </Permission>

      <AlertDialog open={closeRequest !== null} onOpenChange={(open) => !open && setCloseRequest(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Discard unsaved changes?</AlertDialogTitle>
            <AlertDialogDescription>Your invoice form has unsaved changes. Close without saving?</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setCloseRequest(null)}>Keep editing</AlertDialogCancel>
            <AlertDialogAction onClick={discardAndClose}>Discard and close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}