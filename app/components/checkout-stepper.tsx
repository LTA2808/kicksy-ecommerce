import Link from "next/link";

export type CheckoutStep = "cart" | "checkout" | "done";

const steps: { id: CheckoutStep; number: string; label: string; href?: string }[] = [
  { id: "cart", number: "01", label: "Cart", href: "/cart" },
  { id: "checkout", number: "02", label: "Checkout", href: "/checkout" },
  { id: "done", number: "03", label: "Done" },
];

export default function CheckoutStepper({
  currentStep,
}: {
  currentStep: CheckoutStep;
}) {
  const activeIndex = steps.findIndex((step) => step.id === currentStep);

  return (
    <nav className="checkout-stepper" aria-label="Checkout progress">
      <ol>
        {steps.map((step, index) => {
          const isCurrent = step.id === currentStep;
          const isCompleted = index < activeIndex;
          const stateClass = isCurrent
            ? "is-current"
            : isCompleted
              ? "is-complete"
              : "is-upcoming";

          const content = (
            <>
              <span className="checkout-step-num" aria-hidden="true">
                {isCompleted ? "✓" : step.number}
              </span>
              <span className="checkout-step-label">{step.label}</span>
            </>
          );

          return (
            <li
              aria-current={isCurrent ? "step" : undefined}
              className={`checkout-step ${stateClass}`}
              key={step.id}
            >
              {isCompleted && step.href ? (
                <Link className="checkout-step-link" href={step.href}>
                  {content}
                </Link>
              ) : (
                <span className="checkout-step-inner">{content}</span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
