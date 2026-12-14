import { Controller } from "react-hook-form";
import Dropzone, { type FileRejection } from "react-dropzone";

import type { FieldComponentProps } from "../types";

export function FileField({
  field,
  control,
}: FieldComponentProps) {
  return (
    <Controller
      control={control}
      name={field.name}
      render={({ field: controller }) => (
        <Dropzone
          multiple={field.multiple}
          disabled={field.disabled}
          accept={field.accept}
          onDrop={(acceptedFiles: File[], _rejected: FileRejection[]) => {
            controller.onChange(
              field.multiple ? acceptedFiles : acceptedFiles[0] ?? null
            );
          }}
        >
          {({ getRootProps, getInputProps, isDragActive }) => (
            <div
              {...getRootProps()}
              className={`flex min-h-32 cursor-pointer items-center justify-center rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
                isDragActive
                  ? "border-primary bg-primary/5"
                  : "border-muted-foreground/25"
              }`}
            >
              <input {...getInputProps()} />

              <div className="space-y-2">
                <p className="text-sm font-medium">
                  {isDragActive
                    ? "Drop files here..."
                    : "Drag & drop files here"}
                </p>

                <p className="text-xs text-muted-foreground">
                  or click to browse
                </p>

                {controller.value && (
                  <div className="text-xs text-muted-foreground">
                    {Array.isArray(controller.value)
                      ? `${controller.value.length} file(s) selected`
                      : controller.value.name}
                  </div>
                )}
              </div>
            </div>
          )}
        </Dropzone>
      )}
    />
  );
}