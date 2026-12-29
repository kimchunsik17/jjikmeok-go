import type { Metadata } from "next";
import { GameHost } from "@/components/games/GameHost";

export const metadata: Metadata = { title: "찍먹go: 신입 개발자 산지니" };

export default function Page() {
  return <GameHost id="sprint" color="#ffdccf" />;
}
