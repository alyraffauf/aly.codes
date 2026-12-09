import {
  FaBluesky,
  FaEnvelope,
  FaGithub,
  FaLinkedin,
  FaXTwitter,
} from "react-icons/fa6";

export type SocialLink = {
  href: string;
  label: string;
  icon: React.ElementType;
};

export const socialLinks: SocialLink[] = [
  {
    href: "https://github.com/alyraffauf",
    label: "GitHub",
    icon: FaGithub,
  },
  {
    href: "https://bsky.app/profile/aly.codes",
    label: "Bluesky",
    icon: FaBluesky,
  },
  {
    href: "https://x.com/alyraffauf",
    label: "X",
    icon: FaXTwitter,
  },
  {
    href: "https://linkedin.com/in/alyraffauf",
    label: "LinkedIn",
    icon: FaLinkedin,
  },
  {
    href: "mailto:aly@aly.codes",
    label: "Email",
    icon: FaEnvelope,
  },
];
