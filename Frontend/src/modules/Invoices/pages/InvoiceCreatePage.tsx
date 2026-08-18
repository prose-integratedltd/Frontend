import { useMemo } from "react";
import { ArrowLeft, Plus, Trash } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";
import { format } from "date-fns";
import { jobApi } from "@/modules/Jobs/api";
import { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { invoiceApi } from "@/modules/Invoices/api";

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const config = useMemo(() => createInvoiceFormConfig(), []);
  const [activeTab, setActiveTab] = useState<string>("details");

  const [items, setItems] = useState<{
    description: string;
    quantity: number;
    unit_price: number;
  }[]>([]);

  const [codPercentage, setCodPercentage] = useState<number>(7);
  const [codParties, setCodParties] = useState<{
    id?: number;
    name: string;
    amount: number;
    order?: number;
  }[]>([]);

  const addItem = () => {
    setItems((cur) => [...cur, { description: "", quantity: 1, unit_price: 0 }]);
  };

  const removeItem = (index: number) => {
    setItems((cur) => cur.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    setItems((cur) => cur.map((it, i) => (i === index ? { ...it, [field]: value } : it)));
  };

  const addParty = () => setCodParties((c) => [...c, { name: "", amount: 0, order: c.length }]);

  const removeParty = (index: number) => setCodParties((c) => c.filter((_, i) => i !== index));

  const updateParty = (index: number, field: string, value: string | number) =>
    setCodParties((c) => c.map((p, i) => (i === index ? { ...p, [field]: value } : p)));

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

      <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v)} className="centre">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="items">Line Items</TabsTrigger>
          <TabsTrigger value="cod">COD</TabsTrigger>
        </TabsList>

        <TabsContent value="details">
          <DynamicForm
            config={config}
            queryKey={["invoices-list"]}
            onSuccess={() => navigate("/invoices")}
            onSubmit={async (data: unknown) => {
              const formData = data as Record<string, any>;
              const payload: Record<string, unknown> = { ...formData };

              payload.client = Number(formData.client);
              payload.amount =
                formData.amount === undefined || formData.amount === ""
                  ? undefined
                  : Number(formData.amount as number);

              payload.due_date =
                formData.due_date && formData.due_date instanceof Date
                  ? format(formData.due_date as Date, "yyyy-MM-dd")
                  : formData.due_date || null;

              // map selected job PK -> job_id/job_type
              if (formData.job) {
                try {
                  const jobDetail = await jobApi.get(Number(formData.job));
                  payload.job_id = jobDetail.job_id;
                  payload.job_type = jobDetail.job_type;
                } catch (err) {
                  // ignore
                }
              }

              delete payload.job;

              // Attach items if present (server expects items in create payload)
              if (items.length) {
                payload.items = items.map((it) => ({
                  description: it.description,
                  quantity: Number(it.quantity) || 0,
                  unit_price: Number(it.unit_price) || 0,
                }));
              }

              const created = await invoiceApi.create(payload as any);

              // If COD parties provided, save COD
              if (codParties.length) {
                const savePayload = {
                  percentage: Number(codPercentage) || 0,
                  parties: codParties.map((p, i) => ({
                    id: p.id,
                    name: p.name,
                    amount: Number(p.amount) || 0,
                    order: p.order ?? i,
                  })),
                };

                await invoiceApi.saveCOD(created.invoice_number, savePayload as any);
              }

              return created;
            }}
          />
        </TabsContent>

        <TabsContent value="items">
          <div className="space-y-4">
            <div className="flex justify-end">
              <Button variant="outline" size="sm" onClick={addItem}>
                <Plus className="mr-2 h-4 w-4" /> Add item
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Description</TableHead>
                  <TableHead>Quantity</TableHead>
                  <TableHead>Unit Price</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {items.map((it, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <Input value={it.description} onChange={(e) => updateItem(idx, "description", e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" value={it.quantity} onChange={(e) => updateItem(idx, "quantity", Number(e.target.value))} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" value={it.unit_price} onChange={(e) => updateItem(idx, "unit_price", Number(e.target.value))} />
                    </TableCell>
                    <TableCell>{((Number(it.quantity) || 0) * (Number(it.unit_price) || 0)).toFixed(2)}</TableCell>
                    <TableCell>
                      <Button variant="ghost" onClick={() => removeItem(idx)}>
                        <Trash />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>

        <TabsContent value="cod">
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <label className="text-sm">Percentage</label>
              <Input type="number" value={codPercentage} onChange={(e) => setCodPercentage(Number(e.target.value))} />
              <div className="flex-1" />
              <Button variant="outline" size="sm" onClick={addParty}>
                <Plus className="mr-2 h-4 w-4" /> Add party
              </Button>
            </div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {codParties.map((p, idx) => (
                  <TableRow key={idx}>
                    <TableCell>
                      <Input value={p.name} onChange={(e) => updateParty(idx, "name", e.target.value)} />
                    </TableCell>
                    <TableCell>
                      <Input type="number" value={p.amount} onChange={(e) => updateParty(idx, "amount", Number(e.target.value))} />
                    </TableCell>
                    <TableCell>
                      <Button variant="ghost" onClick={() => removeParty(idx)}>
                        <Trash />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
