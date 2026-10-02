import { useEffect, useMemo, useState } from "react";
import { useBlocker, useNavigate, useParams } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { toast } from "sonner";

import { useDirtyRegistry } from "@/hooks/dirty-registry";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";
import { invoiceApi } from "@/modules/Invoices/api";
import { jobApi } from "@/modules/Jobs/api";
import { jobDocumentApi } from "@/modules/Jobs/api/jobDocument.api";
import type { DocumentType } from "@/modules/Jobs/types/document.types";
import type { InvoiceCODParty, SaveCODPayload } from "@/modules/Invoices/types";
import { useAppSelector } from "@/store/hooks";

function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
}

export function useInvoiceDetailHook() {
  const navigate = useNavigate();
  const { invoiceNumber } = useParams<{ invoiceNumber: string }>();
  const queryClient = useQueryClient();
  const currentUser = useAppSelector((state) => state.auth.user);
  const { isAnyDirty, dirtyTabs, setTabDirty } = useDirtyRegistry();
  const [activeTab, setActiveTab] = useState("overview");
  const [codPercentage, setCodPercentage] = useState<number>(7);
  const [codParties, setCodParties] = useState<InvoiceCODParty[]>([]);
  const [lineItemFormOpen, setLineItemFormOpen] = useState(false);
  const [documentDialogOpen, setDocumentDialogOpen] = useState(false);
  const [lineItemDraft, setLineItemDraft] = useState({ description: "", quantity: 1, unit_price: 0 });
  const [partyDraftOpen, setPartyDraftOpen] = useState(false);
  const [partyDraft, setPartyDraft] = useState({ name: "", amount: 0 });
  const [documentDraft, setDocumentDraft] = useState<{ file: File | null; title: string; document_type: DocumentType }>({
    file: null,
    title: "",
    document_type: "other",
  });
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(
    () => () => {
      setTabDirty("invoice-overview", false);
      setTabDirty("invoice-cod", false);
    },
    [setTabDirty],
  );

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
      // Keep the editable COD draft aligned with asynchronously loaded server data.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCodPercentage((current) => (current === 7 ? current : 7));
      setCodParties((current) => (current.length === 0 ? current : []));
      return;
    }

    if (codPartiesLoading) {
      return;
    }

    const nextPercentage = Number(cod.percentage) || 0;
    const nextParties = codPartiesData.map((party, index) => ({
      ...party,
      amount: Number(party.amount) || 0,
      order: party.order ?? index,
    }));

    setCodPercentage((current) =>
      current === nextPercentage ? current : nextPercentage,
    );
    setCodParties((current) =>
      JSON.stringify(current) === JSON.stringify(nextParties)
        ? current
        : nextParties,
    );
  }, [cod, codPartiesData, codPartiesLoading]);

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
    onSuccess: async (_savedInvoice, payload) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invoices", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-line-items", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-cod", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoice-cod-parties", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoices-list"] }),
      ]);
      setCodPercentage(payload.percentage);
      setCodParties(
        payload.parties.map((party, index) => ({
          ...party,
          order: party.order ?? index,
        })),
      );
      setTabDirty("invoice-cod", false);
    },
    onError: (error: unknown) => {
      const data = isAxiosError(error)
        ? error.response?.data as Record<string, unknown> | undefined
        : undefined;
      const message = data?.parties ?? data?.percentage ?? data?.detail ?? "Unable to save COD setup.";
      toast.error(Array.isArray(message) ? message.join(", ") : String(message));
    },
  });

  const createLineItemMutation = useMutation({
    mutationFn: () => {
      if (!invoiceNumber) throw new Error("Invoice number is required");
      return invoiceApi.createLineItem(invoiceNumber, lineItemDraft);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["invoice-line-items", invoiceNumber] }),
        queryClient.invalidateQueries({ queryKey: ["invoices", invoiceNumber] }),
      ]);
      setLineItemFormOpen(false);
      setLineItemDraft({ description: "", quantity: 1, unit_price: 0 });
      toast.success("Line item added.");
    },
  });

  const uploadDocumentMutation = useMutation({
    mutationFn: async () => {
      if (!invoice?.job_id || !documentDraft.file) {
        throw new Error("A job and document are required");
      }

      const jobs = await jobApi.list({ search: invoice.job_id, page_size: 1 });
      const job = jobs.results[0];
      if (!job) throw new Error("The related job could not be found");

      return jobDocumentApi.upload(job.id, {
        file: documentDraft.file,
        title: documentDraft.title,
        document_type: documentDraft.document_type,
      });
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["job-documents", invoice?.job_id] });
      setDocumentDialogOpen(false);
      setDocumentDraft({ file: null, title: "", document_type: "other" });
      toast.success("Document uploaded.");
    },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Unable to upload document."),
  });

  const thirdPartyTotal = useMemo(
    () => codParties.reduce((total, party) => total + (Number(party.amount) || 0), 0),
    [codParties],
  );
  const calculatedCodAmount = (thirdPartyTotal * (codPercentage || 0)) / 100;
  const calculatedTotal = thirdPartyTotal + calculatedCodAmount;

  const overviewConfig = useMemo(() => {
    const baseConfig = createInvoiceFormConfig();

    return {
      ...baseConfig,
      title: "Invoice details",
      description: "Update the invoice metadata and billing information.",
      submitLabel: "Save changes",
      fields: baseConfig.fields.filter(
        (field) => field.name !== "job" && field.name !== "job_type",
      ),
    };
  }, []);

  const overviewInitialData = useMemo(
    () => ({
      client: invoice?.client ?? "",
      po_number: invoice?.po_number ?? "",
      description: invoice?.description ?? "",
      status: invoice?.status ?? "draft",
      amount: invoice?.amount ?? 0,
      currency: invoice?.currency ?? "NGN",
      due_date: invoice?.due_date ?? "",
    }),
    [invoice],
  );

  const handleAddParty = () => {
    setPartyDraftOpen(true);
    setPartyDraft({ name: "", amount: 0 });
  };

  const handleConfirmParty = () => {
    if (!partyDraft.name.trim() || partyDraft.amount <= 0) {
      toast.error("Enter a party name and a positive amount.");
      return;
    }

    setTabDirty("invoice-cod", true);
    setCodParties((current) => [
      ...current,
      { ...partyDraft, order: current.length },
    ]);
    setPartyDraftOpen(false);
    setPartyDraft({ name: "", amount: 0 });
  };

  const handleRemoveParty = (index: number) => {
    setTabDirty("invoice-cod", true);
    setCodParties((current) => current.filter((_, partyIndex) => partyIndex !== index));
  };

  const handlePartyChange = (index: number, field: "name" | "amount", value: string | number) => {
    setTabDirty("invoice-cod", true);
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
    if (
      codParties.length === 0 ||
      codParties.some((party) => !party.name.trim() || Number(party.amount) <= 0)
    ) {
      toast.error("Add a name and positive amount for every third-party party.");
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

  const handleCodPercentageChange = (value: number) => {
    setTabDirty("invoice-cod", true);
    setCodPercentage(value);
  };

  const handleDownloadPdf = async () => {
    if (!invoice) return;
    try {
      const pdf = await invoiceApi.downloadPdf(invoice.invoice_number);
      downloadBlob(pdf, `INV ${invoice.invoice_number}.pdf`);
    } catch {
      toast.error("Unable to download the approved invoice PDF.");
    }
  };

  const handleDownloadExcel = async () => {
    if (!invoice) return;
    try {
      const workbook = await invoiceApi.downloadExcel(invoice.invoice_number);
      downloadBlob(workbook, `INV ${invoice.invoice_number}.xlsx`);
    } catch {
      toast.error("Unable to download the approved invoice spreadsheet.");
    }
  };

  const isLoading = invoiceLoading || lineItemsLoading || codLoading || (Boolean(cod) && codPartiesLoading);

  return {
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
  };
}
