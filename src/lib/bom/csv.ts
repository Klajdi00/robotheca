// Export a parts list as CSV. Cells that a spreadsheet would run as a
// formula (=, +, -, @, tab, CR) are prefixed with ' (CSV injection).

export interface CsvBomItem {
  position: number;
  name: string;
  category: string;
  quantity: number | null;
  unit: string | null;
  unitPrice: number | null;
  totalPrice: number | null;
  currency: string | null;
  supplier: string | null;
  supplierUrl: string | null;
  euSupplierUrl: string | null;
  partFile: string | null;
  /** The creator's heading above the line's table, and what it is for. */
  section?: string | null;
  group?: string | null;
}

const HEADER = [
  "Position",
  "Component",
  "Category",
  "Quantity",
  "Unit",
  "Unit price",
  "Total price",
  "Currency",
  "Supplier",
  "Supplier URL",
  "EU supplier URL",
  "Part file",
  "Section",
  "Kind",
];

function cell(value: string | number | null): string {
  if (value === null) return "";
  let text = String(value);
  if (typeof value === "string" && /^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

export function bomToCsv(items: CsvBomItem[]): string {
  const rows = items.map((i) => [
    i.position,
    i.name,
    i.category.toLowerCase(),
    i.quantity,
    i.unit,
    i.unitPrice,
    i.totalPrice,
    i.currency,
    i.supplier,
    i.supplierUrl,
    i.euSupplierUrl,
    i.partFile,
    i.section ?? null,
    i.group ?? "needed",
  ]);
  return (
    [HEADER, ...rows].map((row) => row.map(cell).join(",")).join("\r\n") +
    "\r\n"
  );
}
