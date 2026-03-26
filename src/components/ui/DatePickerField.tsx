"use client";

import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { forwardRef } from "react";

interface DatePickerFieldProps {
  label: string;
  value?: string;        
  onChange: (value: string) => void;
  onBlur?: () => void;
  error?: string;
  required?: boolean;
  optional?: boolean;
}

export function DatePickerField({
  label,
  value,
  onChange,
  onBlur,
  error,
  required,
  optional,
}: DatePickerFieldProps) {
  const selected = value ? new Date(value) : null;

  const handleChange = (date: Date | null) => {
    if (!date) {
      onChange("");
      return;
    }
    // Format back to "YYYY-MM-DD" for zod schema
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, "0");
    const dd = String(date.getDate()).padStart(2, "0");
    onChange(`${yyyy}-${mm}-${dd}`);
  };

  return (
    <div className="flex flex-col gap-1">
      <label className="form-label">
        {label}{" "}
        {required && <span className="text-red-400">*</span>}
        {optional && (
          <span className="text-[11px] text-gray-400 ml-1">(optional)</span>
        )}
      </label>

      <div className="datepicker-wrapper">
        <DatePicker
          selected={selected}
          onChange={handleChange}
          onBlur={onBlur}
          dateFormat="dd/MM/yyyy"
          showMonthDropdown
          showYearDropdown
          dropdownMode="select"
          maxDate={new Date()}
          placeholderText="DD/MM/YYYY"
          className={`form-input w-full${error ? " error" : ""}`}
          calendarClassName="dp-calendar"
          wrapperClassName="w-full"
          popperPlacement="bottom-start"
          customInput={<CustomInput />}
        />
      </div>

      {error && <p className="text-[11px] text-red-500">{error}</p>}
    </div>
  );
}

// Custom input so the datepicker uses our form-input styling
const CustomInput = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  ({ value, onClick, onChange, onBlur, placeholder }, ref) => (
    <div className="relative w-full">
      <input
        ref={ref}
        value={value as string}
        onClick={onClick}
        onChange={onChange}
        onBlur={onBlur}
        placeholder={placeholder}
        readOnly
        className={`form-input w-full cursor-pointer pr-9`}
      />
      {/* Calendar icon */}
      <span
        onClick={onClick}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-500 cursor-pointer pointer-events-none"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="w-4 h-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
          />
        </svg>
      </span>
    </div>
  )
);
CustomInput.displayName = "CustomInput";
