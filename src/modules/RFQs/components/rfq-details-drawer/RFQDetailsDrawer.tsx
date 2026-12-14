import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  AlertCircle,
  Paperclip,
  Pencil,
  BriefcaseBusiness,
  X,
} from "lucide-react";

import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

import { rfqApi } from "../../api/rfqs.api";

// ============================================================================
// Types
// ============================================================================

interface RFQDetailsDrawerProps {
  rfqId: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface FieldProps {
  label: string;
  value?: React.ReactNode;
}

type BadgeVariant = "default" | "secondary" | "outline" | "destructive";

// ============================================================================
// Utility & Formatting Helpers
// ============================================================================

const formatDate = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? "—" : parsed.toLocaleDateString();
};

const formatDateTime = (date?: string | null) => {
  if (!date) return "—";
  const parsed = new Date(date);
  return isNaN(parsed.getTime()) ? "—" : parsed.toLocaleString();
};

const getStatusVariant = (status?: string): BadgeVariant => {
  switch (status) {
    case "awarded":
      return "default";
    case "submitted":
      return "secondary";
    case "under_review":
      return "outline";
    case "rejected":
      return "destructive";
    default:
      return "secondary";
  }
};

const formatStatusLabel = (status?: string) =>
  status ? status.replaceAll("_", " ") : "—";

const formatCurrency = (amount?: number | string | null, currencyCode = "NGN") => {
  const numericAmount = Number(amount);
  if (amount === undefined || amount === null || isNaN(numericAmount)) {
    return "—";
  }

  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: currencyCode,
    }).format(numericAmount);
  } catch {
    return `${currencyCode} ${numericAmount.toLocaleString()}`;
  }
};

// ============================================================================
// UI Base Components
// ============================================================================

function Field({ label, value }: FieldProps) {
  return (
    <div className="space-y-1">
      <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {label}
      </p>
      <div className="text-sm font-medium break-words text-foreground">
        {value ?? "—"}
      </div>
    </div>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80">
        {title}
      </h3>
      {children}
    </section>
  );
}

function LoadingState() {
  return (
    <div className="space-y-6 p-6">
      <Skeleton className="h-8 w-56" />
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-4">
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-px w-full" />
        </div>
      ))}
      <Skeleton className="h-24 w-full" />
    </div>
  );
}

function ErrorState({ retry }: { retry: () => void }) {
  return (
    <div className="flex h-full min-h-[400px] flex-col items-center justify-center gap-4 p-6 text-center">
      <AlertCircle className="h-12 w-12 text-destructive" />
      <div className="space-y-1">
        <h3 className="font-semibold text-lg">Unable to load RFQ</h3>
        <p className="text-sm text-muted-foreground">
          Something went wrong while fetching this RFQ details.
        </p>
      </div>
      <Button onClick={retry} variant="outline">
        Try Again
      </Button>
    </div>
  );
}

// ============================================================================
// Drawer Container Component
// ============================================================================

export function RFQDetailsDrawer({
  rfqId,
  open,
  onOpenChange,
}: RFQDetailsDrawerProps) {
  const navigate = useNavigate();

  const {
    data: rfq,
    isPending,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["rfq", rfqId],
    queryFn: () => rfqApi.get(rfqId!),
    enabled: open && !!rfqId,
  });

  const formattedAmount = useMemo(
    () => formatCurrency(rfq?.quoted_amount, rfq?.currency ?? "NGN"),
    [rfq?.quoted_amount, rfq?.currency]
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
      size="md"
        side="right"
        className="sm:max-w-4xl overflow-y-auto p-0"
      >
        {isPending && <LoadingState />}
        {isError && <ErrorState retry={refetch} />}

        {!isPending && !isError && rfq && (
          <div className="flex flex-col min-h-full">
            {/* Header */}
            <SheetHeader className="sticky top-0 z-10 border-b bg-background/95 px-6 py-5 backdrop-blur">
              <div className="flex items-start justify-between gap-4 pr-6">
                <div className="space-y-1">
                  <SheetTitle className="text-xl font-bold">
                    {rfq.rfq_id}
                  </SheetTitle>
                  <SheetDescription className="text-sm text-muted-foreground line-clamp-2">
                    {rfq.title}
                  </SheetDescription>
                </div>

                <Badge variant={getStatusVariant(rfq.status)} className="capitalize">
                  {formatStatusLabel(rfq.status)}
                </Badge>
              </div>
            </SheetHeader>

            {/* Content Body */}
            <div className="flex-1 space-y-6 px-6 py-6">
              {/* Overview */}
              <Section title="Overview">
                <div className="grid grid-cols-2 gap-5">
                  <Field label="RFQ ID" value={rfq.rfq_id} />
                  <Field label="Client" value={rfq.client_name} />
                  <Field
                    label="Priority"
                    value={
                      rfq.priority ? (
                        <Badge variant="outline" className="capitalize">
                          {rfq.priority}
                        </Badge>
                      ) : undefined
                    }
                  />
                  <Field label="Job Type" value={rfq.job_type} />
                  <Field label="Submitted By" value={rfq.submitted_by?.username} />
                  <Field
                    label="Status"
                    value={
                      <Badge variant={getStatusVariant(rfq.status)} className="capitalize">
                        {formatStatusLabel(rfq.status)}
                      </Badge>
                    }
                  />
                </div>
              </Section>

              <Separator />

              {/* Timeline */}
              <Section title="Timeline">
                <div className="grid grid-cols-2 gap-5">
                  <Field
                    label="Submission Date"
                    value={formatDateTime(rfq.submission_date)}
                  />
                  <Field label="Deadline" value={formatDate(rfq.deadline)} />
                  <Field
                    label="Expected Delivery"
                    value={formatDate(rfq.expected_delivery_date)}
                  />
                  <Field
                    label="Validity"
                    value={rfq.validity_period ? `${rfq.validity_period} Days` : undefined}
                  />
                </div>
              </Section>

              <Separator />

              {/* Financial */}
              <Section title="Financial">
                <div className="grid grid-cols-2 gap-5">
                  <Field label="Quoted Amount" value={formattedAmount} />
                  <Field label="Currency" value={rfq.currency} />
                </div>
              </Section>

              <Separator />

              {/* Terms & Conditions */}
              <Section title="Terms & Conditions">
                <div className="space-y-4">
                  <Field
                    label="Payment Terms"
                    value={
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {rfq.payment_terms || "Not specified"}
                      </p>
                    }
                  />
                  <Field
                    label="Delivery Terms"
                    value={
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {rfq.delivery_terms || "Not specified"}
                      </p>
                    }
                  />
                  <Field
                    label="Warranty Terms"
                    value={
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {rfq.warranty_terms || "Not specified"}
                      </p>
                    }
                  />
                </div>
              </Section>

              <Separator />

              {/* Description */}
              <Section title="Description">
                <div className="rounded-md border bg-muted/30 p-4 text-sm leading-relaxed whitespace-pre-wrap text-foreground/90">
                  {rfq.description || "No description provided."}
                </div>
              </Section>

              <Separator />

              {/* Notes */}
              <Section title="Notes">
                <div className="space-y-4">
                  <Field
                    label="Public Notes"
                    value={
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {rfq.notes || "No notes"}
                      </p>
                    }
                  />
                  <Field
                    label="Internal Notes"
                    value={
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">
                        {rfq.internal_notes || "No internal notes"}
                      </p>
                    }
                  />
                </div>
              </Section>

              {/* Attachment */}
              {rfq.attachment && (
                <>
                  <Separator />
                  <Section title="Attachment">
                    <Button variant="outline" size="sm" asChild className="gap-2">
                      <a
                        href={rfq.attachment}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Paperclip className="h-4 w-4" />
                        Download Attachment
                      </a>
                    </Button>
                  </Section>
                </>
              )}

              <Separator />

              {/* System Information */}
              <Section title="System Information">
                <div className="grid grid-cols-2 gap-5">
                  <Field
                    label="Created"
                    value={formatDateTime(rfq.created_at)}
                  />
                  <Field
                    label="Updated"
                    value={formatDateTime(rfq.updated_at)}
                  />
                  <Field label="Job ID" value={rfq.job_id} />
                  <Field
                    label="Created By"
                    value={rfq.created_by?.username}
                  />
                </div>
              </Section>
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 mt-auto border-t bg-background/95 px-6 py-4 backdrop-blur">
              <div className="flex items-center justify-between gap-4">
                <Button
                  variant="ghost"
                  onClick={() => onOpenChange(false)}
                  className="gap-2"
                >
                  <X className="h-4 w-4" />
                  <span>Close</span>
                </Button>

                <div className="flex items-center gap-2">
                  {(rfq.can_generate_job ?? rfq.status === "awarded") && (
                    <Button
                      onClick={() => {
                        onOpenChange(false);
                        navigate(`/jobs/generate/${rfq.id}`);
                      }}
                      className="gap-2"
                    >
                      <BriefcaseBusiness className="h-4 w-4" />
                      Generate Job
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    onClick={() => {
                      onOpenChange(false);
                      navigate(
                        `/rfqs/${encodeURIComponent(rfq.rfq_id)}/edit`,
                      );
                    }}
                    className="gap-2"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit RFQ
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}