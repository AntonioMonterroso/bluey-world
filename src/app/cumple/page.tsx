import type { Metadata } from "next";
import { CumplePage } from "@/components/cumple";

export const metadata: Metadata = { title: "Tu cumpleaños" };

export default function Page() {
  return <CumplePage />;
}
