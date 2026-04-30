"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const TrainerProfile = dynamic(() => import("@/portals/admin/TrainerProfile"), {
  loading: () => (
    <PortalLoadingState
      title="Loading trainer profile"
      description="Preparing attendance, documents, and performance details."
    />
  ),
});

export default function TrainerProfilePage() {
  return <TrainerProfile />;
}
