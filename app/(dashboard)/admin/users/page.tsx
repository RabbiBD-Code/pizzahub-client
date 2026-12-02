import Link from "next/link"
import { Search, Users } from "lucide-react"

import { UserRowActions } from "@/components/dashboard/admin/user-actions"
import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { Pagination } from "@/components/dashboard/shared/pagination"
import { PlanBadge } from "@/components/dashboard/shared/status-badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireRole } from "@/lib/auth-guard"
import { formatOrderDate } from "@/lib/orders"
import { isUserRole, roleLabel } from "@/lib/roles"
import { getUserStats, listUsers } from "@/lib/users-queries"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

function firstValue(value: string | string[] | undefined): string {
  return Array.isArray(value) ? (value[0] ?? "") : (value ?? "")
}

type AdminUsersPageProps = {
  searchParams: Promise<{
    q?: string | string[]
    role?: string | string[]
    page?: string | string[]
  }>
}

export default async function AdminUsersPage({
  searchParams,
}: AdminUsersPageProps) {
  const admin = await requireRole("admin")
  const params = await searchParams
  const query = firstValue(params.q).trim()
  const rawRole = firstValue(params.role)
  const role = isUserRole(rawRole) ? rawRole : undefined
  const parsedPage = Number.parseInt(firstValue(params.page), 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const [result, stats] = await Promise.all([
    listUsers({ query: query || undefined, role, page, pageSize: PAGE_SIZE }),
    getUserStats(),
  ])

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Administrator"
        title="Manage users"
        description={`${stats.total} registered accounts · ${stats.blocked} blocked · ${stats.vendors} vendors`}
      />

      <Card>
        <CardHeader>
          <CardTitle>Search and filter</CardTitle>
          <CardDescription>
            Find accounts by name or email, then narrow by role.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form
            action="/admin/users"
            method="get"
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <label
                htmlFor="q"
                className="text-xs font-medium text-muted-foreground"
              >
                Search
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <Input
                  id="q"
                  name="q"
                  defaultValue={query}
                  placeholder="Name or email"
                  className="pl-8"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="role"
                className="text-xs font-medium text-muted-foreground"
              >
                Role
              </label>
              <select
                id="role"
                name="role"
                defaultValue={role ?? ""}
                className={cn(
                  "h-8 min-w-36 rounded-lg border border-input bg-transparent px-2.5 text-sm outline-none",
                  "focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
                )}
              >
                <option value="">All roles</option>
                <option value="customer">Customer</option>
                <option value="vendor">Vendor</option>
                <option value="admin">Admin</option>
              </select>
            </div>

            <div className="flex gap-2">
              <Button type="submit">Filter</Button>
              {query || role ? (
                <Link
                  href="/admin/users"
                  className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm hover:bg-muted"
                >
                  Reset
                </Link>
              ) : null}
            </div>
          </form>
        </CardContent>
      </Card>

      {result.users.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={Users}
              title="No users found"
              description={
                query || role
                  ? "No account matches this search or role filter."
                  : "Registered accounts will appear here."
              }
              action={
                query || role ? (
                  <Link
                    href="/admin/users"
                    className="inline-flex h-8 items-center rounded-lg border border-border px-2.5 text-sm hover:bg-muted"
                  >
                    Clear filters
                  </Link>
                ) : undefined
              }
            />
          </CardContent>
        </Card>
      ) : (
        <>
          <Card className="hidden md:block">
            <CardContent className="pt-6">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Plan</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {result.users.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <Avatar size="sm">
                            {user.image ? (
                              <AvatarImage
                                src={user.image}
                                alt={user.name || "User"}
                              />
                            ) : null}
                            <AvatarFallback>
                              {user.name?.slice(0, 1).toUpperCase() || "?"}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="max-w-48 truncate font-medium">
                              {user.name || "Unnamed"}
                            </p>
                            <p className="max-w-56 truncate text-xs text-muted-foreground">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {roleLabel(user.role)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <PlanBadge plan={user.plan} />
                      </TableCell>
                      <TableCell>
                        {user.isBlocked ? (
                          <Badge variant="destructive">Blocked</Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-emerald-600 dark:text-emerald-400"
                          >
                            Active
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {formatOrderDate(user.createdAt)}
                      </TableCell>
                      <TableCell>
                        <div className="flex justify-end">
                          <UserRowActions
                            user={user}
                            isSelf={user.id === admin.id}
                          />
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          <ul className="space-y-3 md:hidden">
            {result.users.map((user) => (
              <li
                key={user.id}
                className="space-y-3 rounded-xl border bg-card p-4"
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    {user.image ? (
                      <AvatarImage
                        src={user.image}
                        alt={user.name || "User"}
                      />
                    ) : null}
                    <AvatarFallback>
                      {user.name?.slice(0, 1).toUpperCase() || "?"}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate font-medium">
                      {user.name || "Unnamed"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant="secondary">{roleLabel(user.role)}</Badge>
                  <PlanBadge plan={user.plan} />
                  {user.isBlocked ? (
                    <Badge variant="destructive">Blocked</Badge>
                  ) : (
                    <Badge
                      variant="outline"
                      className="text-emerald-600 dark:text-emerald-400"
                    >
                      Active
                    </Badge>
                  )}
                </div>

                <p className="text-xs text-muted-foreground">
                  Joined {formatOrderDate(user.createdAt)}
                </p>

                <UserRowActions user={user} isSelf={user.id === admin.id} />
              </li>
            ))}
          </ul>

          <Pagination
            page={result.page}
            pageCount={result.pageCount}
            basePath="/admin/users"
            params={{
              q: query || undefined,
              role,
            }}
          />
        </>
      )}
    </div>
  )
}
