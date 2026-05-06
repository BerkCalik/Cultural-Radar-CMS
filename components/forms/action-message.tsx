import { Alert, AlertDescription } from "@/components/ui/alert";

interface ActionMessageProps {
  ok: boolean;
  message: string;
}

export function ActionMessage({ ok, message }: ActionMessageProps) {
  return (
    <Alert variant={ok ? "default" : "destructive"}>
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
}
