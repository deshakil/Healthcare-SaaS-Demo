"use client";

import * as React from "react";

import { WaitingRoom } from "@/components/consultation/waiting-room";

export default function WaitingRoomPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = React.use(params);
  return <WaitingRoom appointmentId={appointmentId} />;
}
