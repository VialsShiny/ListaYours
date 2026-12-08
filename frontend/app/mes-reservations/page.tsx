import type { Metadata } from "next";
import { voice } from "@/content/voice";
import { ReservationsView } from "@/components/reservations/ReservationsView";

export const metadata: Metadata = { title: voice.reservations.title };

export default function MyReservationsPage() {
  return <ReservationsView />;
}
