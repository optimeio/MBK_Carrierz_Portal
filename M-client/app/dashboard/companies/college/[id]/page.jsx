"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const CollegeDepartments = dynamic(
  () => import("@/portals/admin/CollegeDepartments"),
  {
    loading: () => (
      <PortalLoadingState
        title="Loading college departments"
        description="Preparing department structure and trainer allocation."
      />
    ),
  },
);

export default function CollegeDepartmentsPage() {
  return <CollegeDepartments />;
}
