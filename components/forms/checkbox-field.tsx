import { Checkbox } from "@/components/ui/checkbox";
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldError,
  FieldLabel,
} from "@/components/ui/field";

interface CheckboxFieldProps {
  id: string;
  label: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  error?: string;
  description?: string;
}

export function CheckboxField({
  id,
  label,
  checked,
  onCheckedChange,
  error,
  description,
}: CheckboxFieldProps) {
  const descriptionId = description ? `${id}-description` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <Field orientation="horizontal" data-invalid={Boolean(error)}>
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(nextChecked) => onCheckedChange(nextChecked)}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId ?? descriptionId}
      />
      <FieldContent>
        <FieldLabel htmlFor={id}>{label}</FieldLabel>
        {description ? <FieldDescription id={descriptionId}>{description}</FieldDescription> : null}
        <FieldError id={errorId} errors={[{ message: error }]} />
      </FieldContent>
    </Field>
  );
}
