import { z } from "zod";
import type { FormFieldConfig } from "../types";

export function buildZodSchema(fields: FormFieldConfig[]) {
  const schemaShape: Record<string, z.ZodTypeAny> = {};

  fields.forEach((field) => {
    let validator: z.ZodTypeAny;

    switch (field.type) {
      case "number":
      case "currency":
        validator = z.number({
          error: field.validation?.required
            ? `${field.label} is required`
            : `${field.label} must be a number`,
        });
        if (field.validation?.min !== undefined) {
          validator = (validator as z.ZodNumber).min(
            Number(field.validation.min),
            field.validation.message ??
              `${field.label} must be at least ${field.validation.min}`,
          );
        }
        if (field.validation?.max !== undefined) {
          validator = (validator as z.ZodNumber).max(
            Number(field.validation.max),
            field.validation.message ??
              `${field.label} must be at most ${field.validation.max}`,
          );
        }
        break;

      case "checkbox":
      case "switch":
        validator = z.boolean();
        break;

      case "date":
      case "datetime": {
        // Accept either a string (ISO or yyyy-mm-dd) or a Date object from the picker.
        let dateValidator = z
          .union([z.string(), z.date()])
          .refine((value) => {
            if (typeof value === "string") {
              return value === "" || !isNaN(Date.parse(value));
            }
            if (value instanceof Date) {
              return !isNaN(value.getTime());
            }
            return false;
          }, `${field.label} must be a valid date`);

        if (field.validation?.required) {
          dateValidator = dateValidator.refine((value) => {
            if (typeof value === "string") return value.length > 0;
            return value instanceof Date;
          }, `${field.label} is required`);
        }

        validator = dateValidator;
        break;
      }

      case "select":
        validator = z.union([z.string(), z.number()]);
        break;

      case "invoice":
        validator = z.string().nullable();
        break;

      case "hidden":
        validator = z.union([z.string(), z.number()]);
        break;

      case "multiselect":
        validator = field.validation?.required
          ? z
              .array(z.union([z.string(), z.number()]))
              .min(1, field.validation.message ?? `${field.label} is required`)
          : z.array(z.union([z.string(), z.number()]));
        break;

      default:
        validator = z.string({
          error: field.validation?.required
            ? `${field.label} is required`
            : `${field.label} must be a string`,
        });
        if (field.validation?.minLength !== undefined) {
          validator = (validator as z.ZodString).min(
            field.validation.minLength,
            field.validation.message ??
              `${field.label} must be at least ${field.validation.minLength} characters`,
          );
        }
        if (field.validation?.maxLength !== undefined) {
          validator = (validator as z.ZodString).max(
            field.validation.maxLength,
            field.validation.message ??
              `${field.label} must be at most ${field.validation.maxLength} characters`,
          );
        }
        if (field.validation?.pattern) {
          validator = (validator as z.ZodString).regex(
            field.validation.pattern,
            field.validation.message ?? `${field.label} has invalid format`,
          );
        }
        if (field.type === "email") {
          validator = (validator as z.ZodString).email(
            field.validation?.message ?? `${field.label} must be a valid email`,
          );
        }
    }

    if (field.type !== "multiselect" && !field.validation?.required) {
      validator = validator.optional();
    }

    schemaShape[field.name] = validator;
  });

  return z.object(schemaShape);
}
