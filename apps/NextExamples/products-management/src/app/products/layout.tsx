import type { ReactNode } from "react";

// The layout wraps every page under /products. It receives two slots:
//  - children: the page of the URL (the products list, or the full product page)
//  - modal:    the @modal slot. It is empty, or shows the intercepted product dialog over the list.
export default function ProductLayout({ children, modal }: { children: ReactNode; modal: ReactNode }) {
  return (
    <div style={{ padding: 24 }}>
      {children}
      {modal}
    </div>
  );
}
