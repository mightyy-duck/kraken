export type SiteConfig = typeof siteConfig;

export const siteConfig = {
  name: "ACFeX",
  version: "2.0",
  build: "alpha",
  buildVersion: "1761628025.14.96284.102.06688",
  description: "Make beautiful websites regardless of your design experience.",
  navItems: [
    // {
    //   label: "Report",
    //   href: "/report",
    // },
    // {
    //   label: "Docs",
    //   href: "/docs",
    // },
  ],
  navMenuItems: [
    {
      label: "Profile",
      href: "/profile",
    },
    {
      label: "Dashboard",
      href: "/dashboard",
    },
    {
      label: "Projects",
      href: "/projects",
    },
    {
      label: "Team",
      href: "/team",
    },
    {
      label: "Calendar",
      href: "/calendar",
    },
    {
      label: "Settings",
      href: "/settings",
    },
    {
      label: "Help & Feedback",
      href: "/help-feedback",
    },
    {
      label: "Logout",
      href: "/logout",
    },
  ],
  links: {
    github: "https://github.com/heroui-inc/heroui",
    twitter: "https://twitter.com/hero_ui",
    docs: "https://heroui.com",
    discord: "https://discord.gg/9b6yyZKmH4",
  },
};
