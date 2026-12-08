/* eslint-disable react-hooks/set-state-in-effect */
"use client";

import { ChevronRightIcon, type IconVariant } from "@/components/icons";
import { useEffect, useId, useState } from "react";
import {
  isNavChildActive,
  isNavItemActive,
  type NavChildItem,
  type NavItem,
} from "@/lib/constants/navigation";
import { HoverPrefetchLink } from "@/components/ui/hover-prefetch-link";
import { SidebarMenuTooltip } from "@/components/layout/sidebar-menu-tooltip";
import { SidebarCollapsibleText } from "@/components/layout/sidebar-collapsible-text";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/formatters";
import { CountBadge } from "@/components/layout/count-badge";
import { Badge } from "@/components/ui/badge";

/** Reserved left slot — matches v2 accordion chevronSize={20} */
const CHEVRON_SLOT_CLASS =
  "flex w-5 shrink-0 items-center justify-center";

function SidebarNavRowChevronSlot({
  children,
}: {
  children?: React.ReactNode;
}) {
  return (
    <span className={CHEVRON_SLOT_CLASS} aria-hidden={!children}>
      {children}
    </span>
  );
}

interface SidebarNavChildLinkProps {
  child: NavChildItem;
  isActive: boolean;
  isLast: boolean;
}

/** Active pill — mint bg + green label */
const SIDEBAR_ACTIVE_ROW = "sidebar-nav-active";
const SIDEBAR_ACTIVE_LABEL = "sidebar-nav-label";

/** Ikon menu terpilih memakai gaya duotone. */
function navIconVariant(isActive: boolean): IconVariant {
  return isActive ? "duotone" : "twotone";
}

function SidebarNavChildLink({
  child,
  isActive,
  isLast,
}: SidebarNavChildLinkProps) {
  return (
    <HoverPrefetchLink
      href={child.href}
      className="block w-full"
      aria-current={isActive ? "page" : undefined}
    >
      <div
        className={cn(
          "rounded-lg text-foreground transition-colors hover:bg-primary-50",
          isActive && SIDEBAR_ACTIVE_ROW
        )}
      >
        <div
          className={cn(
            "relative ml-[45px] flex min-h-9 items-center px-2 py-1 text-sm md:ml-[48px] md:min-h-10",
            "after:absolute after:top-3 after:-left-[13px] after:h-[7px] after:w-[7px] after:rounded-full after:bg-border after:content-[''] md:after:top-4",
            !isLast &&
              "before:absolute before:top-3 before:-left-2.5 before:h-[96%] before:w-[10px] before:border-l before:border-border before:content-[''] md:before:top-4",
            isActive &&
              "after:bg-primary-600 before:border-primary-200"
          )}
        >
          <span
            className={cn(
              "min-w-0 flex-1 truncate",
              isActive && SIDEBAR_ACTIVE_LABEL
            )}
          >
            {child.title}
          </span>
          {child.badge ? <CountBadge count={child.badge} label="perlu perhatian" /> : null}
          {child.placeholder && (
            <Badge
              variant="outline"
              size="sm"
            className="ml-2 border-muted-foreground/20"
            >
              Segera
            </Badge>
          )}
        </div>
      </div>
    </HoverPrefetchLink>
  );
}

interface SidebarNavChildListProps {
  items: NavChildItem[];
  pathname: string;
  parentId: string;
}

export function SidebarNavChildList({
  items,
  pathname,
  parentId,
}: SidebarNavChildListProps) {
  return (
    <div id={parentId} role="group">
      {items.map((child, index) => (
        <SidebarNavChildLink
          key={child.href}
          child={child}
          isActive={isNavChildActive(pathname, child)}
          isLast={index === items.length - 1}
        />
      ))}
    </div>
  );
}

interface SidebarNavLinkProps {
  item: NavItem;
  isActive: boolean;
  collapsed: boolean;
  mobile: boolean;
}

export function SidebarNavLink({
  item,
  isActive,
  collapsed,
  mobile,
}: SidebarNavLinkProps) {
  const Icon = item.icon;

  if (!item.href) return null;

  const content = (
    <HoverPrefetchLink
      href={item.href}
      className={cn(
        "flex h-10 w-full cursor-pointer items-center gap-1.5 rounded-lg pr-5 text-foreground transition-all duration-300 ease-in-out motion-reduce:transition-none hover:bg-primary-50",
        isActive && SIDEBAR_ACTIVE_ROW,
        collapsed && !mobile && "mx-auto w-10 justify-center gap-0 px-0 pr-0"
      )}
      aria-current={isActive ? "page" : undefined}
    >
      {!collapsed || mobile ? (
        <span className="w-5 shrink-0 transition-opacity duration-300 ease-in-out motion-reduce:transition-none">
          <SidebarNavRowChevronSlot />
        </span>
      ) : null}
      <Icon
        size={24}
        variant={navIconVariant(isActive)}
        className="text-primary-600"
      />
      <SidebarCollapsibleText
        collapsed={collapsed}
        mobile={mobile}
        className="min-w-0 flex-1 truncate text-sm"
      >
        <span className={cn(isActive && SIDEBAR_ACTIVE_LABEL)}>{item.title}</span>
      </SidebarCollapsibleText>
      {(!collapsed || mobile) && item.placeholder ? (
        <Badge
          variant="outline"
          size="sm"
            className="border-muted-foreground/20 transition-opacity duration-300 ease-in-out motion-reduce:transition-none"
        >
          Segera
        </Badge>
      ) : null}
      {(!collapsed || mobile) && item.badge ? (
        <CountBadge count={item.badge} label="perlu perhatian" />
      ) : null}
    </HoverPrefetchLink>
  );

  if (collapsed && !mobile) {
    const tooltipLabel = item.placeholder
      ? `${item.title} (segera)`
      : item.badge
        ? `${item.title} (${formatCount(item.badge)})`
        : item.title;

    return <SidebarMenuTooltip label={tooltipLabel}>{content}</SidebarMenuTooltip>;
  }

  return content;
}

interface SidebarNavGroupProps {
  item: NavItem;
  pathname: string;
  collapsed: boolean;
  mobile: boolean;
}

export function SidebarNavGroup({
  item,
  pathname,
  collapsed,
  mobile,
}: SidebarNavGroupProps) {
  const groupId = useId();
  const Icon = item.icon;
  const children = item.children ?? [];
  const isChildActive = children.some((child) =>
    isNavChildActive(pathname, child)
  );
  const fallbackHref = item.href ?? children[0]?.href ?? "#";

  const [open, setOpen] = useState(item.defaultOpen ?? isChildActive);

  useEffect(() => {
    if (isChildActive) setOpen(true);
  }, [isChildActive]);

  if (collapsed && !mobile) {
    return (
      <SidebarMenuTooltip label={item.title}>
        <HoverPrefetchLink href={fallbackHref} className="block w-full">
          <div
            className={cn(
              "mx-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg transition-all duration-300 ease-in-out motion-reduce:transition-none hover:bg-primary-50",
              isChildActive && SIDEBAR_ACTIVE_ROW
            )}
          >
            <Icon
              size={24}
              variant={navIconVariant(isChildActive)}
              className="text-primary-600"
            />
          </div>
        </HoverPrefetchLink>
      </SidebarMenuTooltip>
    );
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="flex h-10 w-full items-center gap-1.5 rounded-lg pr-5 text-left text-sm text-foreground transition-all duration-300 ease-in-out motion-reduce:transition-none hover:bg-primary-50"
        aria-expanded={open}
        aria-controls={groupId}
      >
        <SidebarNavRowChevronSlot>
          <ChevronRightIcon
            size={20} className={cn(
              "text-muted-foreground/70 transition-transform duration-300 ease-in-out motion-reduce:transition-none",
              open && "rotate-90"
            )}
          />
        </SidebarNavRowChevronSlot>
        <Icon
          size={24}
          variant={navIconVariant(isChildActive)}
          className="text-primary-600"
        />
        <SidebarCollapsibleText
          collapsed={collapsed}
          mobile={mobile}
          className="min-w-0 flex-1 truncate"
        >
          {item.title}
        </SidebarCollapsibleText>
        {/* Selagi grup tertutup, jumlah sub-menunya tetap terlihat; saat terbuka angkanya di sub-menu. */}
        {(!collapsed || mobile) && !open && item.badge ? (
          <CountBadge count={item.badge} label="perlu perhatian" />
        ) : null}
        {(!collapsed || mobile) && item.placeholder ? (
          <Badge
            variant="outline"
            size="sm"
            className="border-muted-foreground/20"
          >
            Segera
          </Badge>
        ) : null}
      </button>

      <div
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-in-out motion-reduce:transition-none",
          open
            ? "grid-rows-[1fr] opacity-100"
            : "pointer-events-none grid-rows-[0fr] opacity-0"
        )}
        aria-hidden={!open}
      >
        <div className="overflow-hidden">
          <SidebarNavChildList
            items={children}
            pathname={pathname}
            parentId={groupId}
          />
        </div>
      </div>
    </div>
  );
}

interface SidebarNavItemProps {
  item: NavItem;
  pathname: string;
  /** Parameter alamat, untuk menu yang dikenali dari parameternya */
  search?: URLSearchParams;
  collapsed: boolean;
  mobile: boolean;
}

export function SidebarNavItem({
  item,
  pathname,
  search,
  collapsed,
  mobile,
}: SidebarNavItemProps) {
  const hasChildren = (item.children?.length ?? 0) > 0;

  if (hasChildren) {
    return (
      <SidebarNavGroup
        item={item}
        pathname={pathname}
        collapsed={collapsed}
        mobile={mobile}
      />
    );
  }

  return (
    <SidebarNavLink
      item={item}
      isActive={isNavItemActive(pathname, item, search)}
      collapsed={collapsed}
      mobile={mobile}
    />
  );
}
