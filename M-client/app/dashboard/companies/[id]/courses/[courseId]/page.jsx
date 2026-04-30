"use client";

import dynamic from "next/dynamic";

import PortalLoadingState from "@/components/common/PortalLoadingState";

const CourseColleges = dynamic(() => import("@/portals/admin/CourseColleges"), {
  loading: () => (
    <PortalLoadingState
      title="Loading course colleges"
      description="Preparing course distribution and mapped colleges."
    />
  ),
});

export default function CourseCollegesPage() {
  return <CourseColleges />;
}
