"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { useEffect } from "react"
import {
  ChevronsUpDown,
  CirclePlus,
  CreditCard,
  Crown,
  Home,
  LayoutDashboard,
  LogOut,
  Pizza,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Store,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { dashboardHref, roleLabel } from "@/lib/roles"
import type {
  DashboardNavItem,
  DashboardUser,
  UserRole,
} from "@/lib/types/type"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

const roleNavigation: Record<UserRole, DashboardNavItem[]> = {
  customer: [
    {
      title: "Dashboard",
      href: "/customer/dashboard",
      icon: LayoutDashboard,
    },
    { title: "Browse Menu", href: "/menu", icon: UtensilsCrossed },
    { title: "My Orders", href: "/customer/orders", icon: ShoppingBag },
  ],
  vendor: [
    { title: "Dashboard", href: "/vendor/dashboard", icon: LayoutDashboard },
    { title: "Orders", href: "/vendor/orders", icon: ShoppingBag },
    { title: "Manage Menu", href: "/vendor/menu", icon: UtensilsCrossed },
    { title: "Add Menu Item", href: "/vendor/menu/new", icon: CirclePlus },
    { title: "Subscription", href: "/vendor/subscription", icon: Crown },
    { title: "Browse Menu", href: "/menu", icon: ShoppingBag },
  ],
  admin: [
    { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
    { title: "Manage Users", href: "/admin/users", icon: Users },
    { title: "Manage Menu", href: "/admin/menu", icon: UtensilsCrossed },
    { title: "Transactions", href: "/admin/transactions", icon: CreditCard },
    { title: "Browse Menu", href: "/menu", icon: ShoppingBag },
  ],
}

const accountNavigation: DashboardNavItem[] = [
  { title: "Profile Settings", href: "/profile", icon: Settings },
  { title: "Back to Home", href: "/", icon: Home },
]

const roleIcons: Record<UserRole, typeof Store> = {
  customer: UserRound,
  vendor: Store,
  admin: ShieldCheck,
}

function isActivePath(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`)
}

function SidebarNavigation({
  label,
  items,
}: {
  label: string
  items: DashboardNavItem[]
}) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()

  useEffect(() => {
    if (isMobile) {
      setOpenMobile(false)
    }
  }, [pathname, isMobile, setOpenMobile])

  return (
    <SidebarGroup>
      <SidebarGroupLabel>{label}</SidebarGroupLabel>
      <SidebarGroupContent>
        <SidebarMenu>
          {items.map((item) => (
            <SidebarMenuItem key={item.href}>
              <SidebarMenuButton
                render={<Link href={item.href} />}
                isActive={isActivePath(pathname, item.href)}
                tooltip={item.title}
              >
                <item.icon />
                <span>{item.title}</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarGroupContent>
    </SidebarGroup>
  )
}

export default function DashboardSidebar({
  user,
  children,
}: {
  user: DashboardUser
  children: React.ReactNode
}) {
  const router = useRouter()
  const role = user.role
  const label = roleLabel(role)
  const RoleIcon = roleIcons[role]
  const initial = user.name?.trim().charAt(0).toUpperCase() || undefined

  async function handleSignOut() {
    await authClient.signOut()
    router.push("/")
    router.refresh()
  }

  return (
    <TooltipProvider>
      <SidebarProvider>
        <Sidebar collapsible="icon" variant="sidebar">
          <SidebarHeader>
            <SidebarMenu>
              <SidebarMenuItem>
                <SidebarMenuButton
                  size="lg"
                  render={<Link href={dashboardHref(role)} />}
                  tooltip="PizzaHub Dashboard"
                >
                  <div className="flex aspect-square size-8 items-center justify-center rounded-lg bg-orange-600 text-white">
                    <Pizza className="size-5" />
                  </div>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-semibold">PizzaHub</span>
                    <span className="truncate text-xs text-sidebar-foreground/70">
                      {label} workspace
                    </span>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarHeader>

          <SidebarContent>
            <SidebarNavigation label="Workspace" items={roleNavigation[role]} />
            <SidebarSeparator />
            <SidebarNavigation label="Account" items={accountNavigation} />
          </SidebarContent>

          <SidebarFooter>
            <SidebarMenu>
              <SidebarMenuItem>
                <DropdownMenu>
                  <DropdownMenuTrigger
                    render={
                      <SidebarMenuButton
                        size="lg"
                        className="data-popup-open:bg-sidebar-accent data-popup-open:text-sidebar-accent-foreground"
                      />
                    }
                  >
                    <Avatar size="sm">
                      {user.image ? (
                        <AvatarImage
                          src={user.image}
                          alt={user.name || "User avatar"}
                        />
                      ) : null}
                      <AvatarFallback>
                        {initial ?? <UserRound className="size-3" />}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-medium">
                        {user.name || "PizzaHub user"}
                      </span>
                      <span className="truncate text-xs text-sidebar-foreground/70">
                        {user.email}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4" />
                  </DropdownMenuTrigger>

                  <DropdownMenuContent
                    side="top"
                    align="start"
                    className="w-(--anchor-width) min-w-56"
                  >
                    <DropdownMenuLabel>
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-foreground">
                            {user.name || "PizzaHub user"}
                          </p>
                          <p className="truncate text-xs">{user.email}</p>
                        </div>
                        <Badge variant="secondary">{label}</Badge>
                      </div>
                    </DropdownMenuLabel>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem render={<Link href="/profile" />}>
                      <Settings />
                      Profile Settings
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      variant="destructive"
                      onClick={handleSignOut}
                    >
                      <LogOut />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </SidebarMenuItem>
            </SidebarMenu>
          </SidebarFooter>

          <SidebarRail />
        </Sidebar>

        <SidebarInset>
          <header className="sticky top-0 z-10 flex h-14 shrink-0 items-center gap-2 border-b bg-background/95 px-4 backdrop-blur supports-backdrop-filter:bg-background/80">
            <SidebarTrigger />
            <SidebarSeparator
              orientation="vertical"
              className="mx-1 h-4 w-px"
            />
            <div className="flex min-w-0 flex-col">
              <h1 className="truncate text-sm font-medium">Dashboard</h1>
              <p className="truncate text-xs text-muted-foreground">
                {label} workspace
              </p>
            </div>
            <Badge variant="outline" className="ml-auto hidden sm:inline-flex">
              <RoleIcon />
              {label}
            </Badge>
          </header>

          <div className="flex flex-1 flex-col gap-4 p-4 md:p-6">
            {children}
          </div>
        </SidebarInset>
      </SidebarProvider>
    </TooltipProvider>
  )
}
