import { CheckCircle2, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

const progressSteps = [
  "Konu planı hazırlanıyor",
  "Ders içerikleri oluşturuluyor",
  "Quiz soruları hazırlanıyor",
  "Çıktı doğrulanıyor",
];

interface GenerationProgressProps {
  activeStep: number;
}

export function GenerationProgress({ activeStep }: GenerationProgressProps) {
  return (
    <div className="rounded-md border p-4">
      <h2 className="font-semibold">AI içerik oluşturuluyor</h2>
      <div className="mt-4 grid gap-3">
        {progressSteps.map((step, index) => {
          const isActive = index === activeStep;
          const isComplete = index < activeStep;

          return (
            <div key={step} className="flex items-center gap-3 text-sm">
              {isComplete ? (
                <CheckCircle2 className="text-primary h-4 w-4" aria-hidden="true" />
              ) : (
                <Loader2
                  className={cn("h-4 w-4", isActive ? "animate-spin" : "text-muted-foreground")}
                  aria-hidden="true"
                />
              )}
              <span className={cn(!isActive && !isComplete && "text-muted-foreground")}>
                {step}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
