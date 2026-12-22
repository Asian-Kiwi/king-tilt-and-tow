import { useEffect, useId, useRef, useState } from "react";
import { Calculator, Menu, MessageSquare, Phone, Truck, X } from "lucide-react";
import { BUSINESS_INFO } from "../lib/pricing";

interface SiteHeaderProps {
  currentRoute: "home" | "calculator";
  onNavigate: (route: "home" | "calculator", hash?: string) => void;
}

const NAV_LINKS = [
  { label: "Services", hash: "#services" },
  { label: "Portfolio", hash: "#portfolio" },
  { label: "Estimate", hash: "#estimate" },
  { label: "Rates", hash: "#fleet" },
  { label: "Areas", hash: "#areas" },
];

export function SiteHeader({ currentRoute, onNavigate }: SiteHeaderProps) {
  const drawerId = useId();
  const drawerRef = useRef<HTMLDialogElement>(null);
  const openBtnRef = useRef<HTMLButtonElement>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const openDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    const dialog = drawerRef.current;
    if (!dialog || !dialog.open) return;
    dialog.close();
    setDrawerOpen(false);
    openBtnRef.current?.focus();
  };

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    const handleClose = () => setDrawerOpen(false);
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  const handleLinkClick = (route: "home" | "calculator", hash?: string) => {
    closeDrawer();
    onNavigate(route, hash);
  };

  return (
    <>
      <header className="sticky top-0 z-40 bg-nord-0/95 backdrop-blur-md border-b border-nord-1 text-nord-6">
        <div className="mx-auto max-w-[1320px] px-4 sm:px-6 lg:px-8 h-16 sm:h-18 flex items-center justify-between gap-2 sm:gap-4 min-w-0">
          {/* Brand */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              handleLinkClick("home");
            }}
            className="flex items-center gap-2.5 sm:gap-3 shrink-0 min-w-0 group"
          >
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-nord-8/15 border border-nord-8/30 flex items-center justify-center group-hover:bg-nord-8/22 transition-colors shrink-0">
              <Truck size={18} className="text-nord-8 sm:w-5 sm:h-5" aria-hidden="true" />
            </div>
            <div className="leading-tight min-w-0">
              <span className="block text-[15px] sm:text-lg font-extrabold tracking-tight text-nord-6 whitespace-nowrap">
                King Tilt <span className="text-nord-8">and Tow</span>
              </span>
              <span className="hidden sm:block text-[10px] font-mono uppercase tracking-[0.16em] text-nord-4/70 whitespace-nowrap">
                Brisbane · SEQ · Unit M144
              </span>
            </div>
          </a>

          {/* Primary Navigation (Desktop) */}
          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-0.5 xl:gap-1"
          >
            {NAV_LINKS.map((item) => (
              <a
                key={item.hash}
                href={item.hash}
                onClick={(e) => {
                  e.preventDefault();
                  handleLinkClick("home", item.hash);
                }}
                className="px-2.5 xl:px-3.5 py-2 rounded-lg text-[13px] xl:text-sm font-semibold text-nord-4/85 hover:text-nord-6 hover:bg-nord-1 transition-colors whitespace-nowrap"
              >
                {item.label}
              </a>
            ))}
            <a
              href={`${import.meta.env.BASE_URL}calculator`}
              aria-current={currentRoute === "calculator" ? "page" : undefined}
              onClick={(e) => {
                e.preventDefault();
                handleLinkClick("calculator");
              }}
              className={`ml-0.5 px-2.5 xl:px-3.5 py-2 rounded-lg text-[13px] xl:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors relative whitespace-nowrap ${
                currentRoute === "calculator"
                  ? "text-nord-8 bg-nord-1"
                  : "text-nord-4/75 hover:text-nord-6 hover:bg-nord-1"
              }`}
            >
              <Calculator size={15} aria-hidden="true" className="shrink-0" />
              <span>Operator Tool</span>
              {currentRoute === "calculator" && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-nord-8" />
              )}
            </a>
          </nav>

          {/* Direct Actions + Mobile Trigger */}
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={BUSINESS_INFO.smsHref}
              id="header-sms-btn"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-nord-1 hover:bg-nord-2 border border-nord-2 text-nord-6 text-xs font-bold uppercase tracking-wider transition-colors whitespace-nowrap"
            >
              <MessageSquare size={14} className="text-nord-8 shrink-0" aria-hidden="true" />
              <span>SMS</span>
            </a>

            <a
              href={BUSINESS_INFO.phoneHref}
              id="header-call-btn"
              aria-label={`Call King Tilt and Tow on ${BUSINESS_INFO.phoneDisplay}`}
              className="inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg bg-nord-8 hover:bg-[#9FD0DD] text-nord-0 text-xs sm:text-sm font-extrabold font-mono tracking-wide transition-colors shadow-xs whitespace-nowrap"
            >
              <Phone size={14} aria-hidden="true" className="shrink-0" />
              <span className="sm:hidden">Call</span>
              <span className="hidden sm:inline">{BUSINESS_INFO.phoneDisplay}</span>
            </a>

            <button
              ref={openBtnRef}
              type="button"
              id="mobile-menu-open"
              onClick={openDrawer}
              aria-label="Open navigation menu"
              aria-expanded={drawerOpen}
              aria-controls={drawerId}
              className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-lg bg-nord-1 hover:bg-nord-2 border border-nord-2 flex items-center justify-center text-nord-6 transition-colors cursor-pointer shrink-0"
            >
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Native <dialog> Navigation Drawer for Mobile */}
      <dialog
        ref={drawerRef}
        id={drawerId}
        aria-label="Site navigation"
        className="ktt-drawer"
        onClick={(e) => {
          if (e.target === drawerRef.current) {
            closeDrawer();
          }
        }}
      >
        <div className="ktt-drawer-panel border-l border-nord-2">
          <div className="px-5 py-4 border-b border-nord-1 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Truck size={18} className="text-nord-8" aria-hidden="true" />
              <span className="font-extrabold text-sm tracking-tight text-nord-6">
                King Tilt <span className="text-nord-8">and Tow</span>
              </span>
            </div>
            <button
              type="button"
              id="mobile-menu-close"
              onClick={closeDrawer}
              aria-label="Close navigation menu"
              autoFocus
              className="w-9 h-9 rounded-lg bg-nord-1 hover:bg-nord-2 flex items-center justify-center text-nord-6 cursor-pointer"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>

          <nav aria-label="Mobile navigation" className="p-4 flex-1 overflow-y-auto">
            <ul className="space-y-1">
              {NAV_LINKS.map((item) => (
                <li key={item.hash}>
                  <a
                    href={item.hash}
                    onClick={(e) => {
                      e.preventDefault();
                      handleLinkClick("home", item.hash);
                    }}
                    className="flex items-center justify-between px-4 py-3 rounded-xl text-base font-semibold text-nord-6 hover:bg-nord-1 transition-colors"
                  >
                    <span>{item.label}</span>
                  </a>
                </li>
              ))}
              <li className="pt-3 mt-3 border-t border-nord-1">
                <a
                  href={`${import.meta.env.BASE_URL}calculator`}
                  aria-current={currentRoute === "calculator" ? "page" : undefined}
                  onClick={(e) => {
                    e.preventDefault();
                    handleLinkClick("calculator");
                  }}
                  className={`flex items-center gap-2.5 px-4 py-3 rounded-xl text-sm font-bold transition-colors ${
                    currentRoute === "calculator"
                      ? "bg-nord-1 text-nord-8 border-l-2 border-nord-8"
                      : "text-nord-4 hover:text-nord-6 hover:bg-nord-1"
                  }`}
                >
                  <Calculator size={16} aria-hidden="true" />
                  <span>Full Operator Calculator</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="p-4 border-t border-nord-1 space-y-2.5 bg-nord-1/40">
            <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-nord-4/70">
              Direct Dispatch · Brisbane &amp; SEQ
            </p>
            <a
              href={BUSINESS_INFO.phoneHref}
              className="w-full py-3 px-4 rounded-xl bg-nord-8 hover:bg-[#9FD0DD] text-nord-0 font-extrabold font-mono text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <Phone size={16} aria-hidden="true" />
              Call {BUSINESS_INFO.phoneDisplay}
            </a>
            <a
              href={BUSINESS_INFO.smsHref}
              className="w-full py-3 px-4 rounded-xl bg-nord-2 hover:bg-nord-3 text-nord-6 font-bold text-sm flex items-center justify-center gap-2 transition-colors"
            >
              <MessageSquare size={15} className="text-nord-8" aria-hidden="true" />
              Text Us for a Quote
            </a>
          </div>
        </div>
      </dialog>
    </>
  );
}
