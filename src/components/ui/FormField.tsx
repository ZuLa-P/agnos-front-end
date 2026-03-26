"use client";

import { clsx } from "clsx";
import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

interface BaseProps {
  label: string;
  error?: string;
  required?: boolean;
  optional?: boolean;
  hint?: string;
}

interface InputProps
  extends BaseProps,
    InputHTMLAttributes<HTMLInputElement> {
  as?: "input";
}

interface SelectProps
  extends BaseProps,
    SelectHTMLAttributes<HTMLSelectElement> {
  as: "select";
  children: React.ReactNode;
}

interface TextareaProps
  extends BaseProps,
    TextareaHTMLAttributes<HTMLTextAreaElement> {
  as: "textarea";
}

type FormFieldProps = InputProps | SelectProps | TextareaProps;

export function FormField(props: FormFieldProps) {
  const { label, error, required, optional, hint, as = "input", ...rest } = props;

  const baseClass = clsx(
    "form-input",
    error && "error",
    (rest as InputProps).value && !error && "filled"
  );

  return (
    <div className="flex flex-col gap-1">
      <label className="form-label">
        {label}{" "}
        {required && <span className="text-red-400">*</span>}
        {optional && (
          <span className="text-[11px] text-gray-400 ml-1">(optional)</span>
        )}
      </label>

      {as === "select" ? (
        <select className={baseClass} {...(rest as SelectHTMLAttributes<HTMLSelectElement>)}>
          {(props as SelectProps).children}
        </select>
      ) : as === "textarea" ? (
        <textarea
          rows={3}
          className={clsx(baseClass, "resize-none")}
          {...(rest as TextareaHTMLAttributes<HTMLTextAreaElement>)}
        />
      ) : (
        <input className={baseClass} {...(rest as InputHTMLAttributes<HTMLInputElement>)} />
      )}

      {error && <p className="text-[11px] text-red-500">{error}</p>}
      {hint && !error && <p className="text-[11px] text-gray-400">{hint}</p>}
    </div>
  );
}
