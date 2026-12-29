import type { Metadata } from "next";
import { RobotGame } from "@/components/robot/RobotGame";

export const metadata: Metadata = { title: "찍먹go: 사과 찾는 로봇" };

export default function Page() {
  return <RobotGame />;
}
