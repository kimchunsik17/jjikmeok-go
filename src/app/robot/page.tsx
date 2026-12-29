import type { Metadata } from "next";
import { GameHost } from "@/components/games/GameHost";

export const metadata: Metadata = { title: "찍먹go: 잃어버린 사과 찾기" };

export default function Page() {
  return <GameHost id="robot" color="#d9cffa" />;
}
