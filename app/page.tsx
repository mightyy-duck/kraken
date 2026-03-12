"use client";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { useState, useEffect } from "react";
import { useMsal, useIsAuthenticated } from "@azure/msal-react";
import { Card, CardBody, User } from "@heroui/react";
import { motion } from "framer-motion";
import { AccountInfo } from "@azure/msal-browser";

import { cn } from "@/utils/cn";
import { useAuth } from "@/providers/authentication";
import { StatusIndicator } from "@/components/ui/abstract/session-status";

export default function Home() {
  const router = useRouter();
  const { isOnline, timeLeft } = useAuth();
  // Mocking theme state since 'next-themes' may not be fully initialized in this preview
  const { resolvedTheme } = useTheme();

  const { accounts } = useMsal();
  const isAuthenticated = useIsAuthenticated();
  const activeAccount: AccountInfo = accounts[0];
  const username = activeAccount?.name || "";

  const [bgURL, setBGURL] = useState<string | undefined>(undefined);
  const [isMounted, setIsMounted] = useState<boolean>(false);

  const handlePress = () => {
    // Standard Next.js programmatic navigation
    router.push("/profile");
  };

  // --- Side Effects ---
  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    if (!isMounted) return;

    // Use environment variables locally
    const darkBg =
      process.env.NEXT_PUBLIC_BG_IMAGE_DARK ||
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?q=80&w=2072&auto=format&fit=crop";
    const lightBg =
      process.env.NEXT_PUBLIC_BG_IMAGE_LIGHT ||
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=2070&auto=format&fit=crop";

    setBGURL(resolvedTheme === "dark" ? darkBg : lightBg);
  }, [resolvedTheme, isMounted]);

  return (
    <div className=" flex flex-col items-center justify-start overflow-hidden">
      {/* Background Image Layer */}
      {bgURL && isMounted && (
        <motion.div
          key={bgURL}
          animate={{ opacity: 1 }}
          className="absolute inset-0 -z-50 bg-cover bg-center bg-no-repeat"
          exit={{ opacity: 0 }}
          initial={{ opacity: 0 }}
          style={{ backgroundImage: `url(${bgURL})` }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
        />
      )}

      {/* Content Layer */}
      <div className="w-full mt-24 text-center flex flex-col items-center z-10 px-4">
        <motion.h1
          animate={{ y: 0, opacity: 1 }}
          className={cn(
            "text-6xl md:text-[8rem] font-bold text-center transition-all select-none",
            "text-white dark:text-zinc-100 text-shadow-md",
          )}
          initial={{ y: 20, opacity: 0 }}
        >
          Welcome
        </motion.h1>

        <motion.p
          animate={{ y: 0, opacity: 1 }}
          className="text-white font-medium mt-4 text-xl bg-black/10 px-4 py-1 rounded-full backdrop-blur-sm"
          initial={{ y: 20, opacity: 0 }}
          transition={{ delay: 0.2 }}
        >
          @
          {((activeAccount.idTokenClaims?.email as string) || "")
            .split("@")
            .pop()}
        </motion.p>

        <div className="mt-12">
          {isAuthenticated && (
            <motion.div
              animate={{ y: 0, opacity: 1 }}
              initial={{ y: 20, opacity: 0 }}
              transition={{ type: "spring", stiffness: 260, damping: 20 }}
            >
              <Card
                isBlurred
                isPressable
                className="border-none bg-background/30 dark:bg-default-100/30 max-w-[600px] shadow-xl shadow-cyan-500/10"
                shadow="sm"
                onPress={handlePress}
              >
                <CardBody className="p-4">
                  <div className="flex flex-col gap-3">
                    <User
                      avatarProps={{
                        name: username.charAt(0).toUpperCase(),
                        className:
                          "bg-gradient-to-br from-cyan-500 to-cyan-700 text-white font-bold text-lg",
                        classNames: {
                          base: "ring-cyan-500",
                        },
                        isBordered: true,
                      }}
                      classNames={{
                        name: "text-white font-semibold text-base text-shadow-md",
                        description: "text-white/50 text-xs",
                      }}
                      description="User"
                      name={username}
                    />
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/5">
                      {/* Pass the Unix timestamp directly from idTokenClaims */}
                      <div className="flex items-center w-full">
                        <div className="flex flex-row items-center justify-between w-full gap-3 px-4 py-3 rounded-md">
                          <div className="flex items-center gap-2 py-0.5">
                            <StatusIndicator isOnline={isOnline} />
                            <span className="text-[10px] uppercase font-black text-zinc-50 tracking-tighter">
                              Session
                            </span>
                          </div>

                          <div
                            className={cn(
                              "px-2 py-0.5 rounded-md transition-all duration-500",
                              isOnline
                                ? "bg-indigo-500/10 text-white"
                                : "bg-red-500/10 border-red-500/50 text-red-500",
                            )}
                          >
                            <span className="text-[11px] font-mono font-bold tabular-nums">
                              {timeLeft || "0:00"} {timeLeft && "Min"}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardBody>
              </Card>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
