"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const TrainerAnalytics = dynamic(
  () => import("@/portals/spoc/TrainerAnalytics"),
  {
    loading: () => (
      <PortalLoadingState
        title="Loading trainer analytics"
        description="Preparing trainer trend charts and performance insights."
      />
    ),
  },
);

export default function SpocTrainerAnalyticsPage() {
  return <TrainerAnalytics />;
}
