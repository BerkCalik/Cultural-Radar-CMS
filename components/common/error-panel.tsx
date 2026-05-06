import type { LucideIcon } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface ErrorPanelProps {
  title: string;
  message: string;
  icon: LucideIcon;
}

export function ErrorPanel({ title, message, icon: Icon }: ErrorPanelProps) {
  return (
    <Alert variant="destructive">
      <Icon data-icon="inline-start" aria-hidden="true" />
      <AlertTitle>{title}</AlertTitle>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
