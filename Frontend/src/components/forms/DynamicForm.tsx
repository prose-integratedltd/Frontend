// src/components/forms/DynamicForm.tsx

import { useCallback, useMemo, useEffect } from "react";
import {
  FormProvider,
  useForm,
} from "react-hook-form";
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

import type {
  FormConfig,
  FormFieldConfig,
} from "./types";

import { buildZodSchema } from "./utils/schema-builder";
import { FormFieldRenderer } from "./FormFieldRenderer";

// import { api } from "@/lib/api";

interface DynamicFormProps {
  config: FormConfig;
  initialData?: Record<string, unknown>;
  submitEndpoint: string;
  submitMethod?: "POST" | "PUT" | "PATCH" | "DELETE";
  onSuccess?: (data: unknown) => void;
  onError?: (error: AxiosError) => void;
  isLoading?: boolean;
  className?: string;
  queryKey?: string | string[];
  transformData?: (data: unknown) => unknown;
  onSubmit?: (data: unknown) => void | Promise<void>;
}

export function DynamicForm({
  config,
  initialData = {},
  submitEndpoint,
  submitMethod = "POST",
  onSuccess,
  onError,
  isLoading = false,
  className = "",
  queryKey,
  transformData,
  onSubmit: externalOnSubmit,
}: DynamicFormProps) {
  const queryClient = useQueryClient();

  const schema = useMemo(
    () => buildZodSchema(config.fields),
    [config.fields]
  );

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
    formState: { isSubmitting },
  } = methods;

  useEffect(() => {
    reset(initialData as FormValues);
  }, [initialData, reset]);

  const values = watch();

  const mutation = useMutation({
    mutationFn: async (data: FormValues) => {
      const transformedData = transformData
        ? transformData(data)
        : data;

      let response;

      switch (submitMethod) {
        case "POST":
          response = await api.post(
            submitEndpoint,
            transformedData
          );
          break;

        case "PUT":
          response = await api.put(
            submitEndpoint,
            transformedData
          );
          break;

        case "PATCH":
          response = await api.patch(
            submitEndpoint,
            transformedData
          );
          break;

        case "DELETE":
          response = await api.delete(submitEndpoint, {
            data: transformedData,
          });
          break;

        default:
          response = await api.post(
            submitEndpoint,
            transformedData
          );
      }

      return response.data;
    },

    onSuccess: (data) => {
      if (queryKey) {
        queryClient.invalidateQueries({
          queryKey: Array.isArray(queryKey)
            ? queryKey
            : [queryKey],
        });
      }

      toast.success(
        config.successMessage ??
          "Form submitted successfully!"
      );

      onSuccess?.(data);
      config.onSuccess?.(data);
    },

    onError: (error: AxiosError) => {
      let errorMessage =
        error.message || "Failed to submit form";

      if (error.response?.data) {
        const responseData = error.response.data as any;

        errorMessage =
          responseData.message ??
          responseData.error ??
          responseData.detail ??
          (typeof responseData === "string"
            ? responseData
            : errorMessage);
      }

      toast.error(
        config.errorMessage ?? "Submission Failed",
        {
          description: errorMessage,
        }
      );

      onError?.(error);

      config.onError?.(
        (error.response?.data as Record<
          string,
          string
        >) ?? {
          general: errorMessage,
        }
      );
    },
  });

  const submitHandler = async (data: FormValues) => {
    if (externalOnSubmit) {
      await externalOnSubmit(data);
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
    [values]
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
              <div
                key={i}
                className="space-y-2"
              >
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
            <CardDescription>
              {config.description}
            </CardDescription>
          )}
        </CardHeader>
      )}

      <CardContent>
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(submitHandler)}
            className="space-y-6"
          >
            {config.fields.map((field) => {
              if (!getFieldVisibility(field))
                return null;

              return (
                <FormFieldRenderer
                  key={field.name}
                  field={field}
                  layout={
                    config.layout ?? "vertical"
                  }
                />
              );
            })}

            <div className="flex flex-col gap-4 border-t pt-4 sm:flex-row">
              <Button
                type="submit"
                disabled={
                  mutation.isPending ||
                  isSubmitting
                }
                className="flex-1 sm:flex-none"
              >
                {mutation.isPending
                  ? "Submitting..."
                  : config.submitLabel ??
                    "Submit"}
              </Button>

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

            {mutation.isError &&
              !mutation.error?.response?.data && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive-foreground">
                  {mutation.error?.message ??
                    "An error occurred"}
                </div>
              )}
          </form>
        </FormProvider>
      </CardContent>
    </Card>
  );
}