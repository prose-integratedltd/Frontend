import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash, ArrowLeft, Save, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { formatCurrency } from "@/utils/formatters";
import type {
  InvoiceCurrency,
  InvoiceLineItem,
  InvoiceCODParty,
  CreateInvoicePayload,
} from "../../types";
import { invoiceApi } from "../../api";

export function CreateInvoicePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Basic Form Fields
  const [clientId, setClientId] = useState<number | "">("");
  const [currency, setCurrency] = useState<InvoiceCurrency>("NGN");
  const [poNumber, setPoNumber] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [department, setDepartment] = useState<string>("");
  const [jobId, setJobId] = useState<string>("");
  const [jobType, setJobType] = useState<string>("");

  // Line Items State
  const [lineItems, setLineItems] = useState<InvoiceLineItem[]>([
    { description: "", quantity: 1, unit_price: 0, order: 0 },
  ]);

  // COD Optional Toggle & State
  const [includeCod, setIncludeCod] = useState<boolean>(false);
  const [codPercentage, setCodPercentage] = useState<number>(7.0);
  const [codParties, setCodParties] = useState<InvoiceCODParty[]>([]);

  // Optional: Fetch clients list for dropdown selection
  const { data: clientsData, isLoading: isLoadingClients } = useQuery({
    queryKey: ["clients-options"],
    queryFn: async () => {
      // Replace with your clients API endpoint if available
      return [
        { id: 1, name: "Acme Maritime Shipping" },
        { id: 2, name: "Oceanic Logistics Ltd" },
      ];
    },
  });

  // Create Mutation
  const createMutation = useMutation({
    mutationFn: async (payload: CreateInvoicePayload) => {
      const createdInvoice = await invoiceApi.create(payload);

      // If COD is enabled, save COD details right after invoice creation
      if (includeCod && createdInvoice.invoice_number) {
        await invoiceApi.saveCOD(createdInvoice.invoice_number, {
          percentage: codPercentage,
          parties: codParties,
        });
      }

      return createdInvoice;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["invoices-list"] });
      navigate(`/invoices?selected=${data.invoice_number}`);
    },
  });

  // Line Items Handlers
  const handleAddLineItem = () => {
    setLineItems([
      ...lineItems,
      { description: "", quantity: 1, unit_price: 0, order: lineItems.length },
    ]);
  };

  const handleRemoveLineItem = (index: number) => {
    setLineItems(lineItems.filter((_, i) => i !== index));
  };

  const handleLineItemChange = (
    index: number,
    field: keyof InvoiceLineItem,
    value: string | number,
  ) => {
    const updated = [...lineItems];
    updated[index] = { ...updated[index], [field]: value };
    setLineItems(updated);
  };

  // COD Party Handlers
  const handleAddCodParty = () => {
    setCodParties([
      ...codParties,
      { name: "", amount: 0, order: codParties.length },
    ]);
  };

  const handleRemoveCodParty = (index: number) => {
    setCodParties(codParties.filter((_, i) => i !== index));
  };

  const handleCodPartyChange = (
    index: number,
    field: keyof InvoiceCODParty,
    value: string | number,
  ) => {
    const updated = [...codParties];
    updated[index] = { ...updated[index], [field]: value };
    setCodParties(updated);
  };

  // Calculations
  const calculatedSubtotal = lineItems.reduce(
    (sum, item) =>
      sum + (Number(item.quantity) || 0) * (Number(item.unit_price) || 0),
    0,
  );

  const thirdPartyTotal = codParties.reduce(
    (sum, party) => sum + (Number(party.amount) || 0),
    0,
  );
  const calculatedCodAmount = (thirdPartyTotal * (codPercentage || 0)) / 100;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientId) {
      alert("Please select or enter a client ID.");
      return;
    }

    const payload: CreateInvoicePayload = {
      client: Number(clientId),
      currency,
      po_number: poNumber || undefined,
      description,
      department: department || undefined,
      job_id: jobId || undefined,
      job_type: jobType || undefined,
      line_items: lineItems.map((item, idx) => ({
        description: item.description,
        quantity: Number(item.quantity) || 1,
        unit_price: Number(item.unit_price) || 0,
        order: idx,
      })),
    };

    createMutation.mutate(payload);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Page Navigation Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="icon"
            onClick={() => navigate("/invoices")}
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Create Invoice
            </h1>
            <p className="text-xs text-muted-foreground">
              Generate a new draft invoice with line items and COD setup.
            </p>
          </div>
        </div>

        <Button
          onClick={handleSubmit}
          disabled={createMutation.isPending}
          className="bg-primary text-primary-foreground"
        >
          <Save className="mr-2 h-4 w-4" />
          {createMutation.isPending ? "Saving..." : "Save Invoice"}
        </Button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Invoice Primary Details */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              General Information
            </CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Client *
              </label>
              <Select
                value={clientId ? String(clientId) : ""}
                onValueChange={(val) => setClientId(Number(val))}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Select Client" />
                </SelectTrigger>
                <SelectContent>
                  {isLoadingClients ? (
                    <SelectItem value="loading" disabled>
                      Loading clients...
                    </SelectItem>
                  ) : (
                    clientsData?.map((c) => (
                      <SelectItem key={c.id} value={String(c.id)}>
                        {c.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Currency
              </label>
              <Select
                value={currency}
                onValueChange={(val) => setCurrency(val as InvoiceCurrency)}
              >
                <SelectTrigger className="mt-1">
                  <SelectValue placeholder="Currency" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NGN">NGN (Nigerian Naira)</SelectItem>
                  <SelectItem value="USD">USD (US Dollars)</SelectItem>
                  <SelectItem value="EUR">EUR (Euro)</SelectItem>
                  <SelectItem value="GBP">GBP (British Pound)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">
                PO Number
              </label>
              <Input
                className="mt-1"
                placeholder="e.g. PO-99812"
                value={poNumber}
                onChange={(e) => setPoNumber(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Department
              </label>
              <Input
                className="mt-1"
                placeholder="e.g. LOGISTICS"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Job ID
              </label>
              <Input
                className="mt-1"
                placeholder="e.g. JOB-2026-004"
                value={jobId}
                onChange={(e) => setJobId(e.target.value)}
              />
            </div>

            <div>
              <label className="text-xs font-medium text-muted-foreground">
                Job Type
              </label>
              <Input
                className="mt-1"
                placeholder="e.g. FREIGHT_CLEARANCE"
                value={jobType}
                onChange={(e) => setJobType(e.target.value)}
              />
            </div>

            <div className="md:col-span-2">
              <label className="text-xs font-medium text-muted-foreground">
                Invoice Description
              </label>
              <Textarea
                rows={3}
                className="mt-1"
                placeholder="General description or notes for the client..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Invoice Line Items */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">
              Line Items
            </CardTitle>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddLineItem}
            >
              <Plus className="mr-1 h-3.5 w-3.5" /> Add Item
            </Button>
          </CardHeader>
          <CardContent className="space-y-3">
            {lineItems.map((item, index) => (
              <div
                key={index}
                className="flex items-center gap-2 border p-3 rounded-md bg-background"
              >
                <Input
                  placeholder="Service or product description"
                  value={item.description}
                  onChange={(e) =>
                    handleLineItemChange(index, "description", e.target.value)
                  }
                  className="flex-1"
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Qty"
                  value={item.quantity || ""}
                  onChange={(e) =>
                    handleLineItemChange(
                      index,
                      "quantity",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-24"
                />
                <Input
                  type="number"
                  step="0.01"
                  placeholder="Unit Price"
                  value={item.unit_price || ""}
                  onChange={(e) =>
                    handleLineItemChange(
                      index,
                      "unit_price",
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className="w-32"
                />
                <div className="w-32 text-right text-sm font-semibold pr-2">
                  {formatCurrency(
                    (Number(item.quantity) || 0) *
                      (Number(item.unit_price) || 0),
                    currency,
                  )}
                </div>
                {lineItems.length > 1 && (
                  <Button
                    type="button"
                    size="icon"
                    variant="ghost"
                    className="text-destructive h-9 w-9"
                    onClick={() => handleRemoveLineItem(index)}
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                )}
              </div>
            ))}

            <div className="flex justify-end pt-2 text-sm font-semibold">
              Total Subtotal: {formatCurrency(calculatedSubtotal, currency)}
            </div>
          </CardContent>
        </Card>

        {/* COD Configuration (Optional) */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Checkbox
                id="includeCod"
                checked={includeCod}
                onCheckedChange={(checked) => setIncludeCod(Boolean(checked))}
              />
              <label
                htmlFor="includeCod"
                className="text-base font-semibold cursor-pointer flex items-center gap-2"
              >
                <ShieldCheck className="h-4 w-4 text-primary" />
                Include Commission on Disbursement (COD) Setup
              </label>
            </div>
          </CardHeader>

          {includeCod && (
            <CardContent className="space-y-4 border-t pt-4">
              <div className="w-48">
                <label className="text-xs font-medium text-muted-foreground">
                  Agency COD Percentage
                </label>
                <div className="flex items-center gap-2 mt-1">
                  <Input
                    type="number"
                    step="0.001"
                    value={codPercentage}
                    onChange={(e) =>
                      setCodPercentage(parseFloat(e.target.value) || 0)
                    }
                  />
                  <span className="text-sm font-semibold">%</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h5 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Third-Party Charges (Parties)
                  </h5>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={handleAddCodParty}
                  >
                    <Plus className="mr-1 h-3.5 w-3.5" /> Add COD Party
                  </Button>
                </div>

                {codParties.map((party, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-2 border p-2 rounded-md bg-background"
                  >
                    <Input
                      placeholder="Party Name (e.g. NAFDAC, NAHCO)"
                      value={party.name}
                      onChange={(e) =>
                        handleCodPartyChange(index, "name", e.target.value)
                      }
                      className="flex-1"
                    />
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Amount"
                      value={party.amount || ""}
                      onChange={(e) =>
                        handleCodPartyChange(
                          index,
                          "amount",
                          parseFloat(e.target.value) || 0,
                        )
                      }
                      className="w-36"
                    />
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      className="text-destructive h-9 w-9"
                      onClick={() => handleRemoveCodParty(index)}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>
                  </div>
                ))}

                {codParties.length === 0 && (
                  <div className="border border-dashed rounded-md p-4 text-center text-xs text-muted-foreground">
                    No third-party charges added. Click "Add COD Party" to
                    start.
                  </div>
                )}
              </div>

              {/* COD Calculation Preview */}
              <div className="rounded-lg border p-4 bg-muted/20 space-y-1 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Third-Party Total:
                  </span>
                  <span>{formatCurrency(thirdPartyTotal, currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">
                    Estimated COD Amount ({codPercentage}%):
                  </span>
                  <span>{formatCurrency(calculatedCodAmount, currency)}</span>
                </div>
              </div>
            </CardContent>
          )}
        </Card>
      </form>
    </div>
  );
}
