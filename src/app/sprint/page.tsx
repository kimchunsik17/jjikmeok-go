import type { Metadata } from "next";
import { SprintGame } from "@/components/sprint/SprintGame";

export const metadata: Metadata = { title: "찍먹go: 신입 개발자 산지니" };

export default function Page() {
  return <SprintGame />;
}
