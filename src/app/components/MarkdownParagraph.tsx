import type { ReactElement, ReactNode } from "react";

type MarkdownParagraphProps = {
  children?: ReactNode;
};

export function MarkdownParagraph({ children }: MarkdownParagraphProps): ReactElement {
  return <p className="leading-relaxed">{children}</p>;
}
