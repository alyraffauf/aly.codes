import type { ElementType, ReactElement } from "react";

type SocialLinkProps = {
  href: string;
  label: string;
  icon: ElementType;
};

export function SocialLink({ href, label, icon: Icon }: SocialLinkProps): ReactElement {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={label}
      className="flex items-center justify-center rounded-sm border-2 border-rose-200 p-2.5 transition-colors hover:scale-105 hover:animate-jiggle hover:bg-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-700"
    >
      <Icon aria-hidden="true" className="w-5 h-5" />
      <span className="sr-only">{label}</span>
    </a>
  );
}
