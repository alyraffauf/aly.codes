import type { ReactNode } from "react";

type MarkdownParagraphProps = {
  children?: ReactNode;
};

export function MarkdownParagraph({ children }: MarkdownParagraphProps) {
  return <p className="leading-relaxed">{children}</p>;
}
