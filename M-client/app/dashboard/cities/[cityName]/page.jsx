"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const CityDetails = dynamic(() => import("@/portals/admin/CityDetails"), {
  loading: () => (
    <PortalLoadingState
      title="Loading city details"
      description="Preparing college and trainer activity for this city."
    />
  ),
});

export default function CityDetailsPage() {
  return <CityDetails />;
}
