import type { Metadata } from "next";
import AddressesBoard from "@/components/account/AddressesBoard";

export const metadata: Metadata = {
  title: "Addresses",
  description: "Your saved sample-collection addresses.",
};

export default function AccountAddressesPage() {
  return <AddressesBoard />;
}
