"use client";
import NextLink from "next/link";
import { usePathname } from "next/navigation";
import { useMsal } from "@azure/msal-react";
import { AccountInfo } from "@azure/msal-browser";
import {
  Navbar as HeroUINavbar,
  NavbarContent,
  NavbarBrand,
  NavbarItem,
} from "@heroui/navbar";
import { Card } from "@heroui/react";
import { User } from "@heroui/user";
import { Kbd } from "@heroui/kbd";
import { Link } from "@heroui/link";
import { Input } from "@heroui/input";
import { link as linkStyles } from "@heroui/theme";
import { Mail, Menu } from "lucide-react";

import { cn } from "@/utils/cn";
import { siteConfig } from "@/configs/site";
import {
  ThemeSwitchContainer,
  ThemeSwitch,
} from "@/components/ui/abstract/theme-switch";
import { SearchIcon, Logo } from "@/components/ui/abstract/icons";

interface NavbarProps {
  isOpen: boolean;
  onToggleAction: () => void;
}

export const Navbar = ({ isOpen, onToggleAction }: NavbarProps) => {
  const { accounts } = useMsal();
  const activeAccount: AccountInfo = accounts[0];
  const username = activeAccount?.name || "";

  const pathname = usePathname();
  const searchInput = (
    <Input
      aria-label="Search"
      classNames={{
        inputWrapper: "bg-default-100",
        input: "text-sm",
      }}
      endContent={
        <Kbd className="hidden lg:inline-block" keys={["command"]}>
          K
        </Kbd>
      }
      labelPlacement="outside"
      placeholder="Search..."
      size="sm"
      startContent={
        <SearchIcon className="text-base text-default-400 pointer-events-none flex-shrink-0" />
      }
      type="search"
    />
  );

  return (
    <HeroUINavbar
      className="shadow-sm dark:shadow-zinc-900 h-12 bg-zinc-100 dark:bg-zinc-900"
      maxWidth="full"
      position="sticky"
    >
      <NavbarContent className="basis-1/5 sm:basis-full" justify="start">
        <button
          className={cn(
            "h-fit cursor-pointer bg-zinc-200/70 hover:bg-zinc-300 dark:bg-zinc-800/80 dark:hover:bg-cyan-900 p-2 rounded",
            isOpen && "hidden",
          )}
          onClick={onToggleAction}
        >
          <Menu size={16} />
        </button>
        {!isOpen && (
          <NavbarBrand as="li" className="gap-3 max-w-fit">
            <NextLink
              className="flex justify-start items-center gap-1"
              href="/"
            >
              <Logo size={20} />
            </NextLink>
          </NavbarBrand>
        )}

        <ul className="hidden lg:flex gap-0 justify-start ml-2">
          {siteConfig.navItems.map((item: { href?: string; label?: string }) => (
            <NavbarItem
              key={item.href}
              className="group"
              isActive={pathname === item?.href}
            >
              <NextLink
                className={cn(
                  linkStyles({ color: "foreground" }),
                  // "group-data-[active=true]:bg-linear-to-bl group-data-[active=true]:from-teal-400 group-data-[active=true]:to-sky-700",
                  "after:absolute after:h-1 after:w-0 group-data-[active=true]:bottom-0 group-data-[active=true]:left-0 group-data-[active=true]:after:w-full",
                  // "data-[active=true]:text-primary data-[active=true]:font-medium",
                  "p-2 rounded",
                  "after:bg-linear-to-bl after:from-teal-400 after:to-sky-700",
                  "after:absolute after:h-1 after:w-0 after:bottom-0 after:left-0 hover:after:w-full",
                  "after:transition-all after:duration-300",
                  "cursor-pointer",
                )}
                color="foreground"
                href={item.href ?? "#"}
              >
                {item.label}
              </NextLink>
            </NavbarItem>
          ))}
        </ul>
      </NavbarContent>

      <NavbarContent
        className="hidden sm:flex basis-1/5 sm:basis-full"
        justify="end"
      >
        <NavbarItem className="hidden sm:flex gap-2">
          <Link
            isExternal
            aria-label="Outlook"
            className="hover:animate-bounce"
            href={"https://outlook.office365.com.mcas.ms/mail"}
          >
            <Mail className="text-zinc-500" size={26} strokeWidth={3} />
          </Link>
        </NavbarItem>
        <NavbarItem className="hidden lg:flex">{searchInput}</NavbarItem>
        <NavbarItem className="hidden md:flex gap-1">
          <NextLink href={"/profile"}>
            <Card
              isPressable
              className="shadow-none rounded-full px-1.5 py-0.5 bg-gradient-to-r from-lime-400 to-cyan-600 dark:from-cyan-900 dark:to-blue-600"
            >
              <User
                avatarProps={{
                  name: username.charAt(0).toUpperCase(),
                  size: "sm",
                  className:
                    "bg-gradient-to-br from-cyan-500 to-cyan-700 text-white font-bold text-lg",
                  classNames: {
                    base: "ring-cyan-500",
                  },
                  isBordered: true,
                }}
                classNames={{
                  name: "text-white font-semibold text-sm text-shadow-md",
                  description: "text-white/50 text-xs w-full",
                  wrapper: "px-2",
                }}
                description={
                  <div className="flex justify-between w-full">
                    <span className="text-white">
                      @
                      {activeAccount.idTokenClaims?.roles
                        ?.filter((role: string) =>
                          role.toLowerCase().includes("admin"),
                        )
                        .pop()}
                      _
                    </span>
                  </div>
                }
                name={username.split(" (").shift()}
              />
            </Card>
          </NextLink>
          <ThemeSwitchContainer>
            <ThemeSwitch />
          </ThemeSwitchContainer>
        </NavbarItem>
      </NavbarContent>
    </HeroUINavbar>
  );
};
