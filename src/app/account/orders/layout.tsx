import { OrderSections } from "@/components/account/OrderSections";

export default function OrdersLayout({ children }: { children: React.ReactNode }) {
  return <OrderSections>{children}</OrderSections>;
}
