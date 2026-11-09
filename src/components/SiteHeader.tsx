import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { Brand } from "./Brand";

const NAV_ITEMS = [
  { label: "PERFORMANCE", href: "#benchmarks" },
  { label: "ENGINEERING", href: "#isoquant-engineering" },
  { label: "SELF-OPTIMIZING", href: "#self-optimizing" },
  { label: "SOLUTIONS", href: "#solutions" },
  { label: "APPROACH", href: "#approach" },
  { label: "RESOURCES", href: "#platform" },
];

export function SiteHeader({ onContact }: { onContact: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onClick = (event: PointerEvent) => {
      if (!headerRef.current?.contains(event.target as Node))
        setMenuOpen(false);
    };
    const media = window.matchMedia("(min-width: 1001px)");
    const onWide = () => {
      if (media.matches) setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onClick);
    media.addEventListener("change", onWide);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onClick);
      media.removeEventListener("change", onWide);
    };
  }, [menuOpen]);

  return (
    <header className="site-header" ref={headerRef}>
      <div className="shell header__inner">
        <a
          href="#top"
          className="header__brand"
          aria-label="DeepInference home"
        >
          <Brand />
        </a>
        <nav className="header__nav mono" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>
        <div className="header__actions">
          <button
            className="button button--secondary button--ripple-glow header__cta mono"
            onClick={onContact}
          >
            TALK TO US
          </button>
          <a
            href="#platform"
            className="button button--primary button--ripple-glow header__cta mono"
          >
            START BUILDING <ArrowRight size={14} aria-hidden="true" />
          </a>
          <button
            ref={toggleRef}
            type="button"
            className="header__menu-button icon-button"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-navigation"
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={22} aria-hidden="true" />
            ) : (
              <Menu size={22} aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
      <nav
        id="mobile-navigation"
        className="mobile-nav"
        aria-label="Mobile navigation"
        hidden={!menuOpen}
      >
        <div className="shell">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="mono"
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          ))}
          <button
            className="text-link mono"
            onClick={() => {
              setMenuOpen(false);
              onContact();
            }}
          >
            TALK TO THE TEAM <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
