// New
"use client"; // Required for state and framer-motion

import { usePathname } from "next/navigation";
import { Fragment, useState, useEffect, useMemo, memo } from "react";
import { useMsal } from "@azure/msal-react";
import { Settings, LogOut, Search } from "lucide-react";

import { CollapsibleSection, SectionItem } from "@/components/layout/section";
import { type SidebarConfigProps } from "@/configs/sidebar";
import Input from "@/components/ui/form/input";

function getParentPaths(path: string): string[] {
  const segments = path.split("/").filter(Boolean);

  // Create cumulative paths: ["/development", "/development/report", "/development/report/htable"]
  return segments
    .slice(0, -1) // Remove the last part (the actual page you are on)
    .map((_, i) => "/" + segments.slice(0, i + 1).join("/"));
}

function SidebarSectionTitle({ title }: { title: string }) {
  return title ? (
    <h3 className="mt-2 mb-1 px-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
      {title}
    </h3>
  ) : null;
}

/** * 1. PURE UTILITY: Recursive Filter
 * Keeps a parent if it matches OR if any of its children match.
 */
const filterNavRecursive = (items: any[], query: string): any[] => {
  if (!query) return items;
  const lowQuery = query.toLowerCase();

  return items
    .map((item) => {
      const hasChildren = item.items && item.items.length > 0;
      const selfMatches = item.title?.toLowerCase().includes(lowQuery);
      const filteredChildren = hasChildren
        ? filterNavRecursive(item.items, query)
        : [];

      if (selfMatches || filteredChildren.length > 0) {
        return {
          ...item,
          items: selfMatches ? item.items : filteredChildren, // Show all if parent matches
        };
      }

      return null;
    })
    .filter(Boolean);
};

/**
 * 2. STABLE RECURSIVE COMPONENT: RecursiveNav
 * Defined outside to prevent remounting bugs.
 */
const RecursiveNav = memo(
  ({
    item,
    basePath,
    activePath,
    openCategories,
    onToggle,
    isSearching,
  }: any) => {
    const rawPath = [basePath, item.path]
      .filter(Boolean) // 1. Remove null/undefined/empty strings
      .join("/") // 2. Join with single slashes
      .replace(/\/+/g, "/"); // 3. REGEX: Turn multiple slashes (///) into one (/)

    // 4. Final Normalization: Ensure it starts with exactly one slash
    const joinedPath = rawPath.startsWith("/") ? rawPath : `/${rawPath}`;
    const hasChildren = item.items && item.items.length > 0;
    const hasIcon = !!item.icon;

    // CASE 1: The item has an icon (It's a visible trigger or link)
    if (hasIcon) {
      if (hasChildren) {
        console.log({ openCategories, basePath, rawPath, joinedPath });

        return (
          <CollapsibleSection
            key={joinedPath}
            icon={item.icon}
            id={joinedPath}
            isOpenDefault={isSearching || openCategories.has(joinedPath)}
            title={item.title || ""}
            onToggleAction={onToggle}
          >
            {item.items.map((subItem: any, idx: number) => (
              <div key={`${joinedPath}-wrapper-${idx}`} className="ml-1">
                <RecursiveNav
                  activePath={activePath}
                  basePath={joinedPath}
                  isSearching={isSearching}
                  item={subItem}
                  openCategories={openCategories}
                  onToggle={onToggle}
                />
              </div>
            ))}
          </CollapsibleSection>
        );
      }

      // It's a leaf node (a direct link)
      return (
        <SectionItem
          key={joinedPath}
          href={joinedPath}
          icon={item.icon}
          isActive={activePath === joinedPath}
          text={item.title || ""}
        />
      );
    }

    // CASE 2: No icon (Transparent container).
    // We just render the children if they exist.
    if (hasChildren) {
      return (
        <Fragment key={`group-${joinedPath}`}>
          {item.items.map((subItem: any, idx: number) => (
            <div key={`${joinedPath}-sub-${idx}`} className="ml-1">
              <RecursiveNav
                activePath={activePath}
                basePath={joinedPath}
                isSearching={isSearching}
                item={subItem}
                openCategories={openCategories}
                onToggle={onToggle}
              />
            </div>
          ))}
        </Fragment>
      );
    }

    // CASE 3: No icon, no children = Nothing to render safely
    return null;
  },
);

RecursiveNav.displayName = "RecursiveNav";

/**
 * 3. MAIN COMPONENT
 */
export default function SidebarContent({
  config = [],
}: {
  config: SidebarConfigProps[];
}) {
  const { instance } = useMsal();
  const pathname = usePathname();
  const [searchQuery, setSearchQuery] = useState("");
  const [openCategories, setOpenCategories] = useState<Set<string>>(
    new Set(getParentPaths(pathname)),
  );

  const handleLogout = () => {
    instance.logoutRedirect();
  };

  // Performance: Memoize the search results
  const filteredConfig = useMemo(
    () => filterNavRecursive(config, searchQuery),
    [config, searchQuery],
  );

  // SYSTEMATIC SYNC: If the user navigates (e.g., via browser back button)
  // we want the sidebar to expand to show the new location.
  useEffect(() => {
    if (pathname) {
      const paths = getParentPaths(pathname);

      setOpenCategories((prev) => {
        const next = new Set(prev);

        paths.forEach((p) => next.add(p));

        return new Set([...next]);
      });
    }
  }, [pathname]);

  return (
    <div className="flex flex-col h-full w-full gap-1 p-2">
      <div className="mb-2">
        <Input
          isClearable
          className="text-cyan-700 dark:text-cyan-500"
          classNames={{
            inputWrapper: "rounded-sm",
          }}
          placeholder="Search navigation..."
          size="sm"
          startContent={<Search size={18} />}
          value={searchQuery}
          onValueChange={setSearchQuery}
        />
      </div>

      {filteredConfig.map((section, sIdx) => (
        <Fragment key={`section-${sIdx}`}>
          <hr className="text-zinc-200 dark:text-zinc-700" />
          <SidebarSectionTitle title={section.title} />
          <div key={`section-item-${sIdx}`} className="ml-1">
            <RecursiveNav
              activePath={pathname}
              basePath=""
              isSearching={searchQuery.length > 0}
              item={section}
              openCategories={openCategories}
              onToggle={setOpenCategories}
            />
          </div>
        </Fragment>
      ))}
      {/* 4.3 Bottom section (e.g., Profile/Logout) */}
      <div className="mt-auto border-t pt-4 border-zinc-200 dark:border-zinc-700">
        <nav className="flex flex-col gap-1">
          <SectionItem
            href="/settings"
            icon={<Settings size={18} />}
            text="Settings"
          />
          <SectionItem
            isButton
            icon={<LogOut size={18} />}
            text="Log Out"
            onClickAction={handleLogout}
          />
        </nav>
      </div>
    </div>
  );
}
