"use client";

import MobileTrainerLayout from "@/app/layouts/MobileTrainerLayout";
import TrainerDashboard from "@/portals/trainer/TrainerDashboard";

export default function TrainerDashboardPage() {
  return (
    <MobileTrainerLayout>
      <TrainerDashboard />
    </MobileTrainerLayout>
  );
}
