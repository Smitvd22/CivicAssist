'use client';

interface StepIndicatorProps {
  steps: string[];
  currentStep: number;
}

export default function StepIndicator({ steps, currentStep }: StepIndicatorProps) {
  return (
    <div className="flex items-center gap-0 w-full max-w-lg mx-auto mb-10">
      {steps.map((label, i) => (
        <div key={i} className="flex items-center flex-1 last:flex-none">
          <div className="flex flex-col items-center gap-2">
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-body font-bold transition-all duration-500 ${
                i < currentStep
                  ? 'bg-primary text-onPrimary shadow-[0_0_20px_rgba(68,216,241,0.3)]'
                  : i === currentStep
                  ? 'bg-primary/20 text-primary border-2 border-primary shadow-[0_0_15px_rgba(68,216,241,0.2)]'
                  : 'bg-surfaceContainerHigh text-onSurfaceVariant'
              }`}
            >
              {i < currentStep ? '✓' : i + 1}
            </div>
            <span className={`text-[0.65rem] font-body font-medium whitespace-nowrap ${
              i <= currentStep ? 'text-primary' : 'text-onSurfaceVariant/60'
            }`}>
              {label}
            </span>
          </div>
          {i < steps.length - 1 && (
            <div className={`h-[2px] flex-1 mx-2 rounded-full transition-all duration-500 ${
              i < currentStep ? 'bg-primary' : 'bg-surfaceContainerHigh'
            }`} />
          )}
        </div>
      ))}
    </div>
  );
}
