import { z } from "zod";
import type { FormFieldConfig, InferFormSchema } from "../types";

export function buildZodSchema<T extends FormFieldConfig[]>(
  fields: T,
): InferFormSchema<T> {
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
            field.validation.message ||
              `${field.label} must be at least ${field.validation.min}`,
          );
        }
        if (field.validation?.max !== undefined) {
          validator = (validator as z.ZodNumber).max(
            Number(field.validation.max),
            field.validation.message ||
              `${field.label} must be at most ${field.validation.max}`,
          );
        }
        break;

      case "checkbox":
      case "switch":
        validator = z.boolean({
          error: field.validation?.required
            ? `${field.label} is required`
            : undefined,
        });
        break;

      case "date":
      case "datetime":
        validator = z.date({
          error: field.validation?.required
            ? `${field.label} is required`
            : `${field.label} must be a valid date`,
        });
        break;

      case "select":
        if (field.multiple) {
          validator = z.array(z.union([z.string(), z.number()]));
        } else {
          validator = z.union([z.string(), z.number()]);
        }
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
            field.validation.message ||
              `${field.label} must be at least ${field.validation.minLength} characters`,
          );
        }
        if (field.validation?.maxLength !== undefined) {
          validator = (validator as z.ZodString).max(
            field.validation.maxLength,
            field.validation.message ||
              `${field.label} must be at most ${field.validation.maxLength} characters`,
          );
        }
        if (field.validation?.pattern) {
          validator = (validator as z.ZodString).regex(
            field.validation.pattern,
            field.validation.message || `${field.label} has invalid format`,
          );
        }
        if (field.type === "email") {
          validator = (validator as z.ZodString).email(
            field.validation?.message || `${field.label} must be a valid email`,
          );
        }
    }

    if (!field.validation?.required) {
      validator = validator.optional();
    }

    schemaShape[field.name] = validator;
  });

  return z.object(schemaShape) as InferFormSchema<T>;
}
