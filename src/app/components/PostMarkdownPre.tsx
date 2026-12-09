import { isValidElement, useContext } from "react";
import type { ReactElement, ReactNode } from "react";
import { BlueskyEmbedCard } from "@/app/components/BlueskyEmbedCard";
import { BlueskyEmbedContext } from "@/app/components/BlueskyEmbedContext";

type PostMarkdownPreProps = {
  children?: ReactNode;
};

export function PostMarkdownPre({ children }: PostMarkdownPreProps): ReactElement {
  const blueskyDataByRef = useContext(BlueskyEmbedContext);
  const child: unknown = Array.isArray(children) ? children[0] : children;
  if (
    isValidElement<{ className?: string; children?: string }>(child) &&
    child.props.className?.includes("language-bsky") === true
  ) {
    const reference = String(child.props.children).trim();
    return <BlueskyEmbedCard data={blueskyDataByRef.get(reference) ?? null} />;
  }
  return <pre>{children}</pre>;
}
