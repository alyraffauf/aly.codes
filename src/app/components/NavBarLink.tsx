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
            ? "border-rose-200 bg-rose-50 text-zinc-900"
            : "border-transparent hover:bg-rose-200/70"
        }`
      }
    >
      {children}
    </NavLink>
  );
}
