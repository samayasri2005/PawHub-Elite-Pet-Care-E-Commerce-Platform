import { Check } from "lucide-react";

interface Step {
  label: string;
  description?: string;
  completed: boolean;
  active: boolean;
}

interface TimelineTrackerProps {
  steps: Step[];
  variant?: "delivery" | "service";
}

export default function TimelineTracker({ steps, variant = "delivery" }: TimelineTrackerProps) {
  return (
    <div className="flex flex-col gap-0">
      {steps.map((step, i) => (
        <div key={step.label} className="flex gap-4">
          {/* Connector */}
          <div className="flex flex-col items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                step.completed
                  ? "bg-primary border-primary text-primary-foreground"
                  : step.active
                  ? `border-${variant === "service" ? "accent" : "primary"} bg-${variant === "service" ? "accent" : "primary"}/10 text-${variant === "service" ? "accent" : "primary"}`
                  : "border-border bg-muted text-muted-foreground"
              }`}
            >
              {step.completed ? <Check className="h-4 w-4" /> : <span className="text-xs font-bold">{i + 1}</span>}
            </div>
            {i < steps.length - 1 && (
              <div className={`w-0.5 h-12 ${step.completed ? "bg-primary" : "bg-border"}`} />
            )}
          </div>
          {/* Label */}
          <div className="pb-12">
            <p className={`font-medium text-sm ${step.completed || step.active ? "text-foreground" : "text-muted-foreground"}`}>
              {step.label}
            </p>
            {step.description && <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>}
          </div>
        </div>
      ))}
    </div>
  );
}
