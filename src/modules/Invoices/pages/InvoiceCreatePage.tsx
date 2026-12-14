import { useMemo, useEffect } from "react";
import { ArrowLeft } from "lucide-react";
import { useBlocker, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { DynamicForm } from "@/components/forms/DynamicForm";
import { createInvoiceFormConfig } from "@/modules/Invoices/forms/invoiceFormConfig";
import { format } from "date-fns";
import { jobApi } from "@/modules/Jobs/api";
import { invoiceApi } from "@/modules/Invoices/api";
import { useDirtyRegistry } from "@/hooks/dirty-registry";
import { toast } from "sonner";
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

export default function CreateInvoicePage() {
  const navigate = useNavigate();
  const config = useMemo(() => createInvoiceFormConfig(), []);
  const { isAnyDirty, setTabDirty } = useDirtyRegistry();

  useEffect(() => () => setTabDirty("invoice-create", false), [setTabDirty]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isAnyDirty && currentLocation.pathname !== nextLocation.pathname,
  );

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
            initialData={{
              status: "draft",
              currency: "NGN",
              amount: 0,
            }}
            queryKey={["invoices-list"]}
            onDirtyChange={(dirty) => setTabDirty("invoice-create", dirty)}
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

                  if (jobDetail.status !== "completed") {
                    toast.error("Invoice creation is only available for completed jobs.\n Kindly complete the selected job");
                    return null;
                  }

                  payload.job_id = jobDetail.job_id;
                  payload.job_type = jobDetail.job_type;
                } catch (err) {
                  toast.error("Unable to verify the selected job status.");
                  return null;
                }
              }

              delete payload.job;

              const created = await invoiceApi.create(payload as any);
              return created;
            }}
            onSuccess={(created) => {
              const invoice = created as { invoice_number: string };
              setTabDirty("invoice-create", false);
              navigate(`/invoices/${invoice.invoice_number}`);
            }}
          />

      <AlertDialog open={blocker.state === "blocked"}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>You have unsaved changes</AlertDialogTitle>
            <AlertDialogDescription>
              Your invoice form has unsaved changes. Save or discard before leaving.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => blocker.state === "blocked" && blocker.reset()}>
              Stay on page
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                setTabDirty("invoice-create", false);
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
