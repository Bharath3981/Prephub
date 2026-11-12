// The layout wraps every page under /products. For now it only adds some space around the page.
export default function ProductLayout({ children }: LayoutProps<"/products">) {
  return <div style={{ padding: 24 }}>{children}</div>;
}
