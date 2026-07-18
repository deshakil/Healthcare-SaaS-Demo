"use client";

import * as React from "react";

import { ConsultationRoom } from "@/components/consultation/consultation-room";

export default function ConsultationRoomPage({
  params,
}: {
  params: Promise<{ appointmentId: string }>;
}) {
  const { appointmentId } = React.use(params);
  return <ConsultationRoom appointmentId={appointmentId} />;
}
