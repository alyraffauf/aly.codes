import { useState } from "react";
import type { ReactElement } from "react";
import { Menu, X } from "lucide-react";
import { NavLink } from "react-router";
import type { NavBarLink } from "@/content/navigation";

type MobileNavProps = {
  links: NavBarLink[];
};

export function MobileNav({ links }: MobileNavProps): ReactElement {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center justify-center rounded-sm border-2 border-rose-200 bg-rose-50/70 p-2 transition-colors hover:bg-rose-300"
        aria-label="Toggle menu"
      >
        {isOpen ? (
          <X aria-hidden="true" className="size-5" />
        ) : (
          <Menu aria-hidden="true" className="size-5" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-8 top-20 z-10 flex min-w-36 flex-col gap-1 rounded-sm border-2 border-rose-200 bg-rose-50 p-2">
          {links.map((link) => (
            <NavLink
              key={link.href}
              to={link.href}
              end={link.href === "/"}
              className={({ isActive }) =>
                `rounded-xs px-2.5 py-1 transition-colors ${
                  isActive ? "bg-pink-100 text-zinc-900" : "hover:bg-rose-200/70"
                }`
              }
              onClick={() => setIsOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      )}
    </>
  );
}
