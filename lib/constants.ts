export const PHONE_DISPLAY = "+1 (236) 665-1088";
export const PHONE_TEL = "+12366651088";
export const EMAIL = "service@rapidservegroup.ca";

export type NavItem = {
  label: string;
  href: string;
  /** Pathname this link should be marked current for, if any. */
  match?: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: "About", href: "/#about" },
  { label: "Services", href: "/services", match: "/services" },
  { label: "Pricing", href: "/pricing", match: "/pricing" },
  { label: "Coverage", href: "/coverage", match: "/coverage" },
  { label: "FAQ", href: "/faq", match: "/faq" },
  { label: "Contact", href: "/contact", match: "/contact" },
  { label: "Request service", href: "/request#request" },
];
