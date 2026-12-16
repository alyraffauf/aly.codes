import type { ReactElement, ReactNode } from "react";
import { NavLink } from "react-router";

type NavBarLinkProps = {
  href: string;
  children: ReactNode;
};

export function NavBarLink({ href, children }: NavBarLinkProps): ReactElement {
  return (
    <NavLink
      to={href}
      end={href === "/"}
      className={({ isActive }) =>
        `rounded-xs border px-2.5 py-1 transition-colors ${
          isActive
            ? "border-nijimi-0 bg-hyoshi text-sumi"
            : "border-transparent hover:bg-chitsu"
        }`
      }
    >
      {children}
    </NavLink>
  );
}
