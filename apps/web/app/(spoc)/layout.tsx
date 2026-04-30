import type { ReactNode } from "react";

export default function SpocLayout({ children }: { children: ReactNode }) {
  return <section>{children}</section>;
}
