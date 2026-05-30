export async function generateStaticParams() {
  // No dynamic params are pre‑rendered for static export.
  // The page will still run the redirect at runtime when accessed.
  return [];
}

import { redirect } from "next/navigation";

export default async function LegacyCompaniesRedirectPage({ params }) {
  const resolvedParams = await params;
  const slug = Array.isArray(resolvedParams?.slug) ? resolvedParams.slug : [];

  if (slug.length > 0) {
    redirect(`/dashboard/companies/${slug.join('/')}`);
  }

  redirect("/dashboard/companies");
}
