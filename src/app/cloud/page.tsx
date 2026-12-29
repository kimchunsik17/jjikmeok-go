import type { Metadata } from "next";
import { CloudGame } from "@/components/cloud/CloudGame";

export const metadata: Metadata = { title: "찍먹go: 웹 개발자 산지니" };

export default function Page() {
  return <CloudGame />;
}
