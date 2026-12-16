import type { Metadata } from "next";
import DrillsClient from "./DrillsClient";

export const metadata: Metadata = {
  title: "Blunder Drill — SochMate",
  description: "Practice positions from your own blunders and mistakes",
};

export default function DrillsPage() {
  return <DrillsClient />;
}
