"use client";
import { usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";
import { Spinner } from "@heroui/react";

type LoadingProps = {
  isLoading: boolean;
};

export const ClientLoader = () => (
  <Spinner
    classNames={{
      base: "flex items-center justify-center",
      wrapper: "w-[3.25rem] h-[3.25rem]",
      circle1: [
        "border-[6px] border-b-cyan-500 dark:border-b-cyan-400",
        "!transition-all !duration-500",
      ].join(" "),
      circle2: [
        "border-[6px] border-b-cyan-500 dark:border-b-cyan-400",
        "!transition-all !duration-500",
      ].join(" "),
    }}
  />
);

export default function CSRLoader({ isLoading = true }: LoadingProps) {
  const pathname = usePathname();

  return (
    <div>
      {isLoading && (
        <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
          <div className="flex flex-col items-center gap-6 text-center">
            <div className="relative">
              <ClientLoader />
              <ShieldAlert className="absolute inset-0 m-auto h-5 w-5 text-zinc-500 opacity-50" />
            </div>
            <div className="space-y-1">
              <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
                Path: {pathname}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
