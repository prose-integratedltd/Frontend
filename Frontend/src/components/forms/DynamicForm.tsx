import { useCallback, useMemo, useEffect, useRef } from "react";
import { FormProvider, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { AxiosError } from "axios";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

import type { FormConfig, FormFieldConfig } from "./types";

import { buildZodSchema } from "./utils/schema-builder";
import { FormFieldRenderer } from "./FormFieldRenderer";
import { API } from "@/api";

const EMPTY_INITIAL_DATA: Record<string, unknown> = {};
const GRID_COLS: Record<number, string> = {
  1: "sm:grid-cols-1",
  2: "sm:grid-cols-2",
  3: "sm:grid-cols-3",
  4: "sm:grid-cols-4",
};

interface DynamicFormProps {
  config: FormConfig;
  initialData?: Record<string, unknown>;
  submitEndpoint?: string;
  submitMethod?: "POST" | "PUT" | "PATCH" | "DELETE";
  onSuccess?: (data: unknown) => void;
  onError?: (error: AxiosError) => void;
  isLoading?: boolean;
  className?: string;
  queryKey?: number | string | string[];
  transformData?: (data: unknown) => unknown;
  onSubmit?: (data: unknown) => Promise<unknown> | unknown;
  onDirtyChange?: (dirty: boolean) => void;
  submitLabel?: string;
  submitDisabled?: boolean;
  hideSubmitWhenClean?: boolean;
}

export function DynamicForm({
  config,
  initialData = EMPTY_INITIAL_DATA,
  submitEndpoint,
  submitMethod = "POST",
  onSuccess,
  onError,
  isLoading = false,
  className = "",
  queryKey,
  transformData,
  onSubmit: externalOnSubmit,
  onDirtyChange,
  submitLabel,
  submitDisabled = false,
  hideSubmitWhenClean = false,
}: DynamicFormProps) {
  const queryClient = useQueryClient();

  const schema = useMemo(() => buildZodSchema(config.fields), [config.fields]);

  const initialDataRef = useRef<string>(null);

  type FormValues = z.infer<typeof schema>;

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: initialData as FormValues,
    mode: "onBlur",
  });

  const {
    handleSubmit,
    reset,
    watch,
    formState: { isSubmitting, isDirty },
  } = methods;

  useEffect(() => {
    const serialized = JSON.stringify(initialData);
    if (serialized === initialDataRef.current) return;
    initialDataRef.current = serialized;
    reset(initialData as FormValues);
  }, [initialData, reset]);

  useEffect(() => {
    onDirtyChange?.(isDirty);
  }, [isDirty, onDirtyChange]);

  const values = watch();

  const mutation = useMutation({
    mutationFn: async (data: FormValues) => {
      if (!submitEndpoint) {
        throw new Error(
          "submitEndpoint is required when onSubmit is not provided",
        );
      }
      const transformedData = transformData ? transformData(data) : data;

      let response;

      switch (submitMethod) {
        case "POST":
          response = await API.post(submitEndpoint, transformedData);
          break;

        case "PUT":
          response = await API.put(submitEndpoint, transformedData);
          break;

        case "PATCH":
          response = await API.patch(submitEndpoint, transformedData);
          break;

        case "DELETE":
          response = await API.delete(submitEndpoint, {
            data: transformedData,
          });
          break;
        default:
          response = await API.post(submitEndpoint, transformedData);
      }

      return response.data;
    },

    onSuccess: (data) => {
      if (queryKey) {
        queryClient.invalidateQueries({
          queryKey: Array.isArray(queryKey) ? queryKey : [queryKey],
        });
      }

      // toast.success(config.successMessage ?? "Form submitted successfully!");

      onSuccess?.(data);
      config.onSuccess?.(data);
    },

    onError: (error: AxiosError) => {
      let errorMessage = error.message || "Failed to submit form";

      if (error.response?.data) {
        const responseData = error.response.data as any;

        errorMessage =
          responseData.message ??
          responseData.error ??
          responseData.detail ??
          (typeof responseData === "object"
            ? Object.entries(responseData)
                .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(", ") : messages}`)
                .join("; ")
            : undefined) ??
          (typeof responseData === "string" ? responseData : errorMessage);
      }

      toast.error(config.errorMessage ?? "Submission Failed", {
        description: errorMessage,
      });

      onError?.(error);

      config.onError?.(
        (error.response?.data as Record<string, string>) ?? {
          general: errorMessage,
        },
      );
    },
  });

  const submitHandler = async (data: FormValues) => {
    if (externalOnSubmit) {
      const result = await externalOnSubmit(data);
      if (result === null) return;
      reset(initialData as FormValues);
      onSuccess?.(result);
      return;
    }

    await mutation.mutateAsync(data);
  };

  const getFieldVisibility = useCallback(
    (field: FormFieldConfig) => {
      if (field.hidden) return false;

      if (field.showWhen) {
        return field.showWhen(values);
      }

      return true;
    },
    [values],
  );

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card>
          <CardHeader>
            <Skeleton className="h-8 w-48" />
            <Skeleton className="h-4 w-96" />
          </CardHeader>

          <CardContent className="space-y-6">
            {Array.from({
              length: Math.min(config.fields.length, 4),
            }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-10 w-full" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <Card className={className}>
      {config.title && (
        <CardHeader>
          <CardTitle>{config.title}</CardTitle>

          {config.description && (
            <CardDescription>{config.description}</CardDescription>
          )}
        </CardHeader>
      )}

      <CardContent>
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(submitHandler)}
            className="space-y-6"
            noValidate
          >
            <div
              className={
                typeof config.columns === "number" && GRID_COLS[config.columns]
                  ? `flex flex-col gap-6 sm:grid sm:gap-x-4 sm:gap-y-4 ${GRID_COLS[config.columns]}`
                  : "space-y-6"
              }
            >
              {config.fields.map((field) => {
                if (!getFieldVisibility(field)) return null;

                return (
                  <FormFieldRenderer
                    key={field.name}
                    field={field}
                    layout={config.layout ?? "vertical"}
                  />
                );
              })}
            </div>

            <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row">
              {(!hideSubmitWhenClean || isDirty) && (
                <Button
                  type="submit"
                  disabled={submitDisabled || mutation.isPending || isSubmitting}
                  className="flex-1 sm:flex-none"
                >
                  {mutation.isPending
                    ? "Submitting..."
                    : (submitLabel ?? config.submitLabel ?? "Submit")}
                </Button>
              )}

              {config.cancelLabel && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={mutation.isPending}
                  onClick={() => reset()}
                >
                  {config.cancelLabel}
                </Button>
              )}
            </div>

            {mutation.isError && !mutation.error?.response?.data && (
              <div className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive-foreground">
                {mutation.error?.message ?? "An error occurred"}
              </div>
            )}
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}
