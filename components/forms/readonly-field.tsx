import { Field, FieldLabel } from "@/components/ui/field";

interface ReadonlyFieldProps {
  label: string;
  value: string | number | null | undefined;
}

export function ReadonlyField({ label, value }: ReadonlyFieldProps) {
  return (
    <Field>
      <FieldLabel>{label}</FieldLabel>
      <div className="bg-muted/50 rounded-lg border px-2.5 py-2 text-sm">{value || "-"}</div>
    </Field>
  );
}
