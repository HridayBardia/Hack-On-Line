"use client";

import { useState } from "react";
import { importUnstop } from "@/app/admin/actions";
import { FileDrop, FormMessage, Select, SubmitButton, useFormAction } from "@/components/ui/form";
import { parseCsv } from "@/lib/csv";

const columns = [
  { name: "email", label: "Email column", guess: /e-?mail/i },
  { name: "name", label: "Name column", guess: /^(candidate'?s? |member |participant |full )?name$/i },
  { name: "phone", label: "Phone column", guess: /phone|mobile|contact/i },
  { name: "college", label: "College column", guess: /college|institut|organi[sz]ation|university/i },
  { name: "team", label: "Team name column", guess: /team ?name/i },
];

export function ImportForm() {
  const { state, pending, formProps } = useFormAction(importUnstop);
  const [header, setHeader] = useState<string[]>([]);

  return (
    <form {...formProps} className="space-y-4">
      <div>
        <FileDrop
          id="unstop-file"
          name="file"
          aria-label="Unstop export (CSV)"
          prompt="Unstop export (CSV)"
          accept=".csv,text/csv"
          required
          // The first part of the file is enough to read the column names
          onFile={async (file) => setHeader(file ? (parseCsv(await file.slice(0, 20_000).text())[0] ?? []) : [])}
        />
        <p className="mt-1.5 text-sm text-text-muted">If you have an Excel file, save it as CSV first. Importing again updates the same people.</p>
      </div>

      {header.length > 0 && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {columns.map((column) => (
            <Select
              key={`${column.name}-${header.join("|")}`}
              label={column.label}
              name={column.name}
              required={column.name === "email"}
              defaultValue={header.find((h) => column.guess.test(h.trim())) ?? ""}
            >
              <option value="">Not in file</option>
              {header.filter(Boolean).map((h, i) => (
                <option key={`${h}-${i}`} value={h}>{h}</option>
              ))}
            </Select>
          ))}
        </div>
      )}

      <FormMessage state={state} />
      <SubmitButton pending={pending} disabled={header.length === 0}>Import</SubmitButton>
    </form>
  );
}
