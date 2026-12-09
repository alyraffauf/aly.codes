import type { ReactElement, ReactNode } from "react";
import { Link } from "react-router";

type NavBarLinkProps = {
  href: string;
  children: ReactNode;
};

export function NavBarLink({ href, children }: NavBarLinkProps): ReactElement {
  return (
    <Link to={href} className="mr-4 hover:underline">
      {children}
    </Link>
  );
}
