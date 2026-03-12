import { cn } from "@heroui/react"; // or your local utils

interface StatusDotProps {
  isOnline: boolean;
  label?: string;
}

export const StatusIndicator = ({ isOnline, label }: StatusDotProps) => {
  return (
    <div className="flex items-center gap-2 px-1">
      {/* The Dot Container */}
      <div className="relative flex h-2 w-2">
        {/* 1. The Ping/Pulse Effect (Only for Online) */}
        {isOnline && (
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-lime-400 opacity-75" />
        )}

        {/* 2. The Solid Dot */}
        <span
          className={cn(
            "relative inline-flex h-2 w-2 rounded-full border",
            isOnline
              ? "bg-lime-400 border-lime-200 shadow-[0_0_8px_rgba(163,230,53,0.5)]"
              : "bg-red-400 border-red-200 shadow-[0_0_8px_rgba(235, 76, 76)]",
          )}
        />
      </div>

      {/* 3. The Label */}
      <span className="text-[10px] font-bold uppercase tracking-tighter text-white">
        {label || (isOnline ? "Online" : "Offline")}
      </span>
    </div>
  );
};
