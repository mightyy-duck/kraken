"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useRef,
  useCallback,
  useMemo,
} from "react";
import { MsalProvider, useMsal, useIsAuthenticated } from "@azure/msal-react";
import {
  PublicClientApplication,
  Configuration,
  InteractionStatus,
  AccountInfo,
} from "@azure/msal-browser";
import { useRouter, usePathname } from "next/navigation";
import { ShieldAlert } from "lucide-react";

import { ClientLoader } from "@/components/loader/csr-loader";

interface AuthContextType {
  user: AccountInfo | null;
  timeLeft: string;
  isExpired: boolean;
  isRefreshing: boolean;
  isOnline: boolean;
  refreshSession: () => Promise<void>;
  isInitialized: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// --- 2. The Internal Logic Wrapper ---
// We split the logic into an internal component so we can use MSAL hooks
// inside the MsalProvider.
function AuthInternalProvider({ children }: { children: React.ReactNode }) {
  const { instance, inProgress } = useMsal();
  const isAuthenticated = useIsAuthenticated();

  const pathname = usePathname();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [timeLeft, setTimeLeft] = useState<string>("0:00");
  const [isExpired, setIsExpired] = useState<boolean>(false);

  // Get current active account
  const currentAccount = instance.getAllAccounts()[0];

  // Calculate Expiry from Claims
  const expiry = useMemo(
    () => (currentAccount?.idTokenClaims?.exp as number) || 0,
    [currentAccount],
  );

  const isRedirecting = useRef(false);

  // --- A. Silent Refresh Logic ---
 
  const refreshSession = useCallback(async () => {
    // 1. Hard Lock Check
    if (isRedirecting.current || inProgress !== InteractionStatus.None) return;

    // 2. No Account Case (Initial Login)
    if (!currentAccount) {
      console.warn("⚠️ [Auth] No account. Triggering Redirect...");
      isRedirecting.current = true;

      // WATCHDOG: If the page doesn't unload in 2.5s, the browser likely blocked it.
      const blockWatchdog = setTimeout(() => {
        if (isRedirecting.current) {
          console.error("🚫 [Auth] Redirect likely blocked by browser settings.");
          isRedirecting.current = false;
          setIsRefreshing(false);
          // Optional: Trigger a toast or alert here
        }
      }, 2500);

      instance.loginRedirect({
        scopes: [`${process.env.NEXT_PUBLIC_CLIENTAPP_CLIENT_ID}/.default`],
        prompt: "select_account",
      }).catch(e => {
        clearTimeout(blockWatchdog);
        isRedirecting.current = false;
        console.error("❌ [Auth] Redirect Promise Rejected:", e);
      });
      return;
    }

    // 3. Silent Refresh Case (Already Logged In)
    try {
      setIsRefreshing(true);
      instance.setActiveAccount(currentAccount);

      const response = await instance.acquireTokenSilent({
        scopes: [`${process.env.NEXT_PUBLIC_CLIENTAPP_CLIENT_ID}/.default`],
        account: currentAccount,
        forceRefresh: true,
      });

      instance.setActiveAccount(response.account);
      console.debug("✅ [Auth] Token rotated successfully.");
    } catch (error) {
      console.error("❌ [Auth] Refresh Error:", error);

      // If silent fails, we must redirect, but only if idle
      if (inProgress === InteractionStatus.None && !isRedirecting.current) {
        isRedirecting.current = true;
        instance.loginRedirect({
          scopes: [`${process.env.NEXT_PUBLIC_CLIENTAPP_CLIENT_ID}/.default`],
          prompt: "select_account",
        }).catch(() => { isRedirecting.current = false; });
      }
    } finally {
      // We only set this to false if we didn't initiate a redirect
      if (!isRedirecting.current) {
        setIsRefreshing(false);
      }
    }
  }, [instance, inProgress, currentAccount]);
  // --- Extension Declare isOnline State ---
  // We initialize with a function to avoid ReferenceErrors during SSR
  const isOnline = useMemo(() => {
    return !isExpired && timeLeft !== "EXPIRED" && timeLeft !== "0:00";
  }, [isExpired, timeLeft]);

  const forceExpired: number = 0 * 60;

  // --- B. The Heartbeat Timer (Global Update) ---
  useEffect(() => {
    const calculate = () => {
      const now = Math.floor(Date.now() / 1000) + forceExpired;
      const diff = expiry - now;

      if (diff <= 0) {
        setTimeLeft("EXPIRED");
        setIsExpired(true);

        return false;
      }

      const minutes = Math.floor(diff / 60);
      const seconds = diff % 60;

      setTimeLeft(`${minutes}:${seconds.toString().padStart(2, "0")}`);
      setIsExpired(false);

      return true;
    };

    // Initial check
    const isActive = calculate();

    // If expired on mount, try immediate refresh
    if (!isActive && isAuthenticated && !isRefreshing) {
      refreshSession();
    }

    const timer = setInterval(() => {
      const stillActive = calculate();

      if (!stillActive) {
        clearInterval(timer);
        refreshSession(); // Auto-refresh when hits 0
      }
    }, 1000);

    // return () => clearInterval(timer);
  }, [expiry, isAuthenticated, isRefreshing, refreshSession]);

  // --- C. Rendering Guard UI ---
  const isInteracting = inProgress !== InteractionStatus.None;
  const showLoading =
    !isAuthenticated || isExpired || isRefreshing || isInteracting;

  // Inside AuthInternalProvider in authentication.tsx

  const contextValue = useMemo(
    () => ({
      user: currentAccount || null,
      timeLeft,
      isExpired,
      isOnline,
      isRefreshing,
      refreshSession,
      isInitialized: true,
    }),
    [
      currentAccount,
      timeLeft,
      isExpired,
      isOnline,
      isRefreshing,
      refreshSession,
    ],
  );

  // --- 4. The Console Sync (Systematic Debugging) ---
  // useEffect(() => {
  //   if (currentAccount) {
  //     console.debug(
  //       `[Auth Sync]: ${currentAccount.username} | Status: ${isOnline ? "ONLINE ✅" : "OFFLINE ❌"} | Time: ${timeLeft}`,
  //     );
  //   }
  // }, [currentAccount, isOnline, timeLeft]);

  if (!showLoading) {
    return (
      <AuthContext.Provider value={contextValue}>
        {children}
      </AuthContext.Provider>
    );
  }

  // Polished "Enterprise" Loading State
  return (
    <AuthContext.Provider value={contextValue}>
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative">
            <ClientLoader />
            <ShieldAlert className="absolute inset-0 m-auto h-5 w-5 text-zinc-500 opacity-50" />
          </div>
          <div className="space-y-1">
            <p className="text-zinc-600 dark:text-zinc-100 font-bold tracking-tight">
              {isRefreshing || isInteracting
                ? "Refreshing Secure Session"
                : "Authenticating"}
            </p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
              Path: {pathname}
            </p>
          </div>
        </div>
      </div>
    </AuthContext.Provider>
  );
}

// --- 3. The Main Provider (MSAL Init) ---
export function AuthenticationProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const hasInitialized = useRef(false);
  const [isInitialized, setIsInitialized] = useState(false);

  const [msalInstance] = useState(() => {
    const msalConfig: Configuration = {
      auth: {
        clientId: process.env.NEXT_PUBLIC_CLIENTAPP_CLIENT_ID || "",
        authority: `https://login.microsoftonline.com/${process.env.NEXT_PUBLIC_TENANT_ID || ""}`,
        redirectUri: process.env.NEXT_PUBLIC_CLIENT_LOOPBACK_URL,
      },
      cache: {
        cacheLocation: "localStorage",
      },
    };

    return new PublicClientApplication(msalConfig);
  });

  useEffect(() => {
    if (hasInitialized.current) return;
    hasInitialized.current = true;

    const init = async () => {
      try {
        await msalInstance.initialize();
        const response = await msalInstance.handleRedirectPromise();

        if (response?.state?.startsWith("/")) {
          router.push(response.state);
        }
      } catch (err) {
        console.error("MSAL Init Error:", err);
      } finally {
        setIsInitialized(true);
      }
    };

    init();
  }, [msalInstance, router]);

  if (!isInitialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="flex flex-col items-center gap-6 text-center">
          <div className="relative">
            <ClientLoader />
            <ShieldAlert className="absolute inset-0 m-auto h-5 w-5 text-zinc-500 opacity-50" />
          </div>
          <div className="space-y-1">
            <p className="text-zinc-600 dark:text-zinc-100 font-bold tracking-tight">
              Initialize Authenticator
            </p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-mono">
              Loading ...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <MsalProvider instance={msalInstance}>
      <AuthInternalProvider>{children}</AuthInternalProvider>
    </MsalProvider>
  );
}

// --- 4. The Global Hook ---
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthenticationProvider");
  }

  return context;
};
