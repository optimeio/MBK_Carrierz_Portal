"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const SuperAdminCollegeDetails = dynamic(
  () => import("@/portals/admin/SuperAdminCollegeDetails"),
  {
    loading: () => (
      <PortalLoadingState
        title="Loading department details"
        description="Preparing trainer schedules and department progress."
      />
    ),
  },
);

export default function SuperAdminCollegeDetailsPage() {
  return <SuperAdminCollegeDetails />;
}
