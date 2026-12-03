import Link from "next/link"
import { ArrowLeft, CreditCard, Wallet } from "lucide-react"

import { DashboardEmptyState } from "@/components/dashboard/shared/empty-state"
import { DashboardPageHeader } from "@/components/dashboard/shared/page-header"
import { Pagination } from "@/components/dashboard/shared/pagination"
import { StatCard } from "@/components/dashboard/shared/stat-card"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { requireRole } from "@/lib/auth-guard"
import { formatMinorUnits } from "@/lib/money"
import { listAdminTransactions, type Transaction } from "@/lib/payment-queries"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 10

const STATUS_FILTERS = [
  { key: "", label: "All" },
  { key: "succeeded", label: "Succeeded" },
  { key: "pending", label: "Pending" },
  { key: "expired", label: "Expired" },
]

const STATUS_META: Record<
  Transaction["status"],
  { label: string; className: string }
> = {
  succeeded: {
    label: "Succeeded",
    className:
      "border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
  },
  pending: {
    label: "Pending",
    className:
      "border-amber-500/20 bg-amber-500/10 text-amber-700 dark:text-amber-400",
  },
  expired: {
    label: "Expired",
    className: "border-border bg-muted text-muted-foreground",
  },
}

type AdminTransactionsPageProps = {
  searchParams: Promise<{
    page?: string | string[]
    status?: string | string[]
  }>
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value
}

function formatDate(value: string | null): string {
  if (!value) return "—"
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return "—"
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default async function AdminTransactionsPage({
  searchParams,
}: AdminTransactionsPageProps) {
  await requireRole("admin")

  const params = await searchParams
  const status = firstValue(params.status) ?? ""
  const parsedPage = Number.parseInt(firstValue(params.page) ?? "1", 10)
  const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1

  const result = await listAdminTransactions({
    page,
    pageSize: PAGE_SIZE,
    status: status || undefined,
  })

  return (
    <div className="space-y-6">
      <DashboardPageHeader
        eyebrow="Admin workspace"
        title="Transactions"
        description="Every Stripe payment for Premium. These records are written by webhooks and are read-only here."
        actions={
          <Link
            href="/admin/dashboard"
            className={buttonVariants({ variant: "outline" })}
          >
            <ArrowLeft aria-hidden="true" />
            Back to dashboard
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Transactions"
          value={String(result.stats?.total ?? result.total)}
          icon={CreditCard}
        />
        <StatCard
          label="Succeeded"
          value={String(result.stats?.succeeded ?? 0)}
          icon={Wallet}
        />
        <StatCard
          label="Revenue collected"
          value={formatMinorUnits(result.stats?.revenue ?? 0, "usd")}
          icon={Wallet}
        />
      </div>

      <nav
        aria-label="Filter transactions by status"
        className="flex flex-wrap items-center gap-2"
      >
        {STATUS_FILTERS.map((filter) => {
          const active = status === filter.key

          return (
            <Link
              key={filter.key}
              href={
                filter.key
                  ? `/admin/transactions?status=${filter.key}`
                  : "/admin/transactions"
              }
              aria-current={active ? "page" : undefined}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                active &&
                  "border-transparent bg-primary text-primary-foreground hover:bg-primary/80"
              )}
            >
              {filter.label}
            </Link>
          )
        })}
        <p className="ml-auto text-sm text-muted-foreground">
          {result.total} {result.total === 1 ? "record" : "records"}
        </p>
      </nav>

      {result.transactions.length === 0 ? (
        <Card>
          <CardContent className="pt-6">
            <DashboardEmptyState
              icon={CreditCard}
              title="No transactions yet"
              description="Stripe payments will appear here as soon as a vendor completes an upgrade."
            />
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="pt-6">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Vendor</TableHead>
                  <TableHead>Plan</TableHead>
                  <TableHead className="text-right">Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="hidden md:table-cell">
                    Session
                  </TableHead>
                  <TableHead className="text-right">Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {result.transactions.map((transaction) => (
                  <TableRow key={transaction.id}>
                    <TableCell>
                      <p className="font-medium">{transaction.vendorName}</p>
                      <p className="text-xs text-muted-foreground">
                        {transaction.vendorEmail}
                      </p>
                    </TableCell>
                    <TableCell className="capitalize">
                      {transaction.plan}
                    </TableCell>
                    <TableCell className="text-right font-medium tabular-nums">
                      {formatMinorUnits(
                        transaction.amount,
                        transaction.currency
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={cn(
                          "font-medium",
                          STATUS_META[transaction.status].className
                        )}
                      >
                        {STATUS_META[transaction.status].label}
                      </Badge>
                    </TableCell>
                    <TableCell className="hidden max-w-40 truncate font-mono text-xs text-muted-foreground md:table-cell">
                      {transaction.stripeSessionId || "—"}
                    </TableCell>
                    <TableCell className="text-right text-sm text-muted-foreground">
                      {formatDate(transaction.createdAt)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      <Pagination
        page={result.page}
        pageCount={result.pageCount}
        basePath="/admin/transactions"
        params={status ? { status } : {}}
      />
    </div>
  )
}
