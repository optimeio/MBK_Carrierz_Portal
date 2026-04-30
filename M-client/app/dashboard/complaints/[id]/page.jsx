"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const ComplaintDetails = dynamic(
  () => import("@/portals/admin/ComplaintDetails"),
  {
    loading: () => (
      <PortalLoadingState
        title="Loading complaint details"
        description="Preparing full thread history and actions."
      />
    ),
  },
);

export default function ComplaintDetailsPage() {
  return <ComplaintDetails />;
}
