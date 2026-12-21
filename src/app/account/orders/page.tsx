import type { Metadata } from "next";
import OrdersBoard from "@/components/account/OrdersBoard";

export const metadata: Metadata = {
  title: "Test orders",
  description: "Every test you've booked, with live collection and report status.",
};

export default function AccountOrdersPage() {
  return <OrdersBoard />;
}
