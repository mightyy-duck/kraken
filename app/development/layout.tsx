import { Metadata } from "next";
import { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Development",
};

function layout({ children }: { children: ReactNode }) {
  console.debug("layout development");

  return <>{children}</>;
}

export default layout;
