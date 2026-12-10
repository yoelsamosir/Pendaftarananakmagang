"use client";

import { useEffect, useRef, useState } from "react";
import { DayPicker } from "react-day-picker";
import { id as localeId } from "react-day-picker/locale";
import { format, parseISO, isValid } from "date-fns";
import "react-day-picker/style.css";

export default function DatePickerField({
  label,
  name,
  required,
  defaultValue,
  minDate,
  maxDate,
  onChange,
  error,
}: {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  minDate?: Date;
  maxDate?: Date;
  onChange?: (value: string) => void;
  error?: string;
}) {
  const initial = defaultValue ? parseISO(defaultValue) : undefined;
  const [selected, setSelected] = useState<Date | undefined>(
    initial && isValid(initial) ? initial : undefined
  );
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isoValue = selected ? format(selected, "yyyy-MM-dd") : "";
  const displayValue = selected
    ? format(selected, "d MMMM yyyy", { locale: localeId })
    : "";

  return (
    <div ref={containerRef} className="relative" data-field={name}>
      <label className="mb-1 block text-sm font-medium text-stone-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>

      {/* Nilai sesungguhnya yang dikirim form, format yyyy-MM-dd */}
      <input type="hidden" name={name} value={isoValue} />

      {/* Input tampilan: readOnly supaya validasi "required" bawaan browser tetap jalan */}
      <input
        id={name}
        type="text"
        readOnly
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? `${name}-error` : undefined}
        value={displayValue}
        placeholder="Pilih tanggal"
        onClick={() => setOpen((o) => !o)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            setOpen((o) => !o);
          }
        }}
        className={`w-full cursor-pointer rounded-lg border bg-white px-3 py-2.5 pr-9 text-sm text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
          error
            ? "border-red-600 ring-2 ring-red-600/15 focus:border-red-600 focus:ring-red-600/20"
            : "border-stone-300 focus:border-red-800 focus:ring-red-800/15"
        }`}
      />
      <span className="pointer-events-none absolute right-3 top-[38px] text-stone-400">
        📅
      </span>
      {error && (
        <p id={`${name}-error`} className="mt-1.5 flex items-start gap-1 text-sm text-red-700">
          <span aria-hidden>⚠</span>
          {error}
        </p>
      )}

      {open && (
        <div className="absolute z-20 mt-1 rounded-lg border border-stone-200 bg-white p-2 shadow-lg">
          <DayPicker
            mode="single"
            selected={selected}
            onSelect={(date) => {
              setSelected(date);
              setOpen(false);
              onChange?.(date ? format(date, "yyyy-MM-dd") : "");
            }}
            disabled={
              minDate && maxDate
                ? [{ before: minDate }, { after: maxDate }]
                : minDate
                  ? { before: minDate }
                  : maxDate
                    ? { after: maxDate }
                    : undefined
            }
            locale={localeId}
            captionLayout="dropdown"
            startMonth={new Date(1970, 0)}
            endMonth={new Date(new Date().getFullYear() + 3, 11)}
            style={
              {
                "--rdp-accent-color": "#065f46",
                "--rdp-accent-background-color": "#ecfdf5",
                "--rdp-today-color": "#b45309",
              } as React.CSSProperties
            }
          />
        </div>
      )}
    </div>
  );
}
