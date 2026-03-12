import { Metadata } from "next";
import { ReactNode } from "react";

import QueryClientProvider from "@/providers/query-client";

export const metadata: Metadata = {
  title: "Test",
};

function layout({ children }: { children: ReactNode }) {
  console.debug("layout test");

  return <QueryClientProvider>{children}</QueryClientProvider>;
}

export default layout;
