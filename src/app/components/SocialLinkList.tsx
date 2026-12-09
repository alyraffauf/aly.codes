import type { ReactElement } from "react";
import { SocialLink } from "@/app/components/SocialLink";
import { socialLinks } from "@/content/social";

export function SocialLinkList(): ReactElement {
  return (
    <div className="grid grid-cols-5 gap-3">
      {socialLinks.map((link) => (
        <SocialLink
          key={link.href}
          href={link.href}
          label={link.label}
          icon={link.icon}
        />
      ))}
    </div>
  );
}
