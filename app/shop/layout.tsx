export default function ShopLayout({ children }: LayoutProps<"/shop">) {
  return (
    <div data-portal="customer" className="flex min-h-screen flex-col">
      {children}
    </div>
  )
}
