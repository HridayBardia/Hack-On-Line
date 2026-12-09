"use server";

import { sql } from "drizzle-orm";
import { parseCsv } from "@/lib/csv";
import { emailSchema, type FormState } from "@/lib/validation";
import { getDb } from "@/lib/server/db";
import { unstopRecords } from "@/lib/server/schema";
import { asAdmin } from "@/lib/server/admin-action";

const MAX_ROWS = 20_000;

export async function importUnstop(_state: FormState, formData: FormData): Promise<FormState> {
  return asAdmin(["/admin"], () => runImport(formData));
}

async function runImport(formData: FormData): Promise<FormState> {
  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0) return { error: "Choose a CSV file." };

  const [header, ...rows] = parseCsv(await file.text());
  if (!header || rows.length === 0) return { error: "That file has no rows." };
  if (rows.length > MAX_ROWS) return { error: `Split the file: ${MAX_ROWS} rows at most.` };

  const column = (name: string) => {
    const chosen = String(formData.get(name) ?? "");
    return chosen === "" ? -1 : header.indexOf(chosen);
  };
  const at = { email: column("email"), name: column("name"), phone: column("phone"), college: column("college"), team: column("team") };
  if (at.email < 0) return { error: "Choose which column holds the email address." };

  const records = new Map<string, typeof unstopRecords.$inferInsert>();
  let skipped = 0;
  for (const row of rows) {
    const email = emailSchema.safeParse(row[at.email] ?? "");
    if (!email.success) {
      skipped++;
      continue;
    }
    const cell = (index: number, max: number) => (index < 0 ? "" : (row[index] ?? "").trim().slice(0, max)) || null;
    records.set(email.data, {
      email: email.data,
      name: cell(at.name, 100),
      phone: cell(at.phone, 20),
      college: cell(at.college, 150),
      teamName: cell(at.team, 40),
      raw: Object.fromEntries(header.map((key, i) => [key, row[i] ?? ""])),
    });
  }

  const db = getDb();
  const values = [...records.values()];
  for (let i = 0; i < values.length; i += 200) {
    await db
      .insert(unstopRecords)
      .values(values.slice(i, i + 200))
      // Importing again updates the same people instead of duplicating them
      .onDuplicateKeyUpdate({
        set: {
          name: sql`values(${unstopRecords.name})`,
          phone: sql`values(${unstopRecords.phone})`,
          college: sql`values(${unstopRecords.college})`,
          teamName: sql`values(${unstopRecords.teamName})`,
          raw: sql`values(${unstopRecords.raw})`,
          importedAt: new Date(),
        },
      });
  }

  return { message: `Imported ${values.length} people.${skipped ? ` Skipped ${skipped} rows without a valid email.` : ""}` };
}
