import { Metadata } from "next";
import { ReactNode } from "react";

import QueryClientProvider from "@/providers/query-client";

export const metadata: Metadata = {
  title: "Report",
};

function layout({ children }: { children: ReactNode }) {
  console.debug("layout report");

  return <QueryClientProvider>{children}</QueryClientProvider>;
}

export default layout;
