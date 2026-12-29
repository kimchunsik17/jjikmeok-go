import type { Metadata } from "next";
import { RepairGame } from "@/components/repair/RepairGame";

export const metadata: Metadata = { title: "찍먹go: RAG 수리소" };

export default function Page() {
  return <RepairGame />;
}
