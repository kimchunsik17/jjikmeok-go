import type { Metadata } from "next";
import { GameHost } from "@/components/games/GameHost";

export const metadata: Metadata = { title: "찍먹go: RAG 수리소" };

export default function Page() {
  return <GameHost id="repair" color="#b4ecd6" />;
}
