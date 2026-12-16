import type { ElementType, ReactElement, ReactNode } from "react";

type SectionHeadingProps = {
  as?: "h1" | "h2";
  icon: ElementType;
  children: ReactNode;
};

export function SectionHeading({
  as = "h2",
  icon: Icon,
  children,
}: SectionHeadingProps): ReactElement {
  const Heading = as;

  return (
    <Heading className="mb-4 flex items-center gap-2.5 text-2xl font-semibold">
      <span className="inline-flex items-center justify-center rounded-xs border-2 border-rose-200 bg-rose-50 p-1.5 text-rose-600">
        <Icon aria-hidden="true" className="size-4" />
      </span>
      {children}
    </Heading>
  );
}
