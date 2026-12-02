import { ApiError, apiFetch, apiFetchOrNull, buildQuery } from "@/lib/api-client"
import type { Order, OrderStats, OrderStatus } from "@/lib/orders"

/**
 * Order data access via the Express API.
 *
 * Every endpoint scopes the result to the signed-in user's token, so none of
 * these functions take an id to filter by — the API decides whose data it is.
 */

type OrderListPayload = {
  orders: Order[]
  total: number
  page: number
  pageSize: number
  pageCount: number
}

export function getCustomerOrderStats(): Promise<OrderStats> {
  return apiFetch<OrderStats>("/api/orders/stats")
}

export function getVendorOrderStats(): Promise<OrderStats> {
  return apiFetch<OrderStats>("/api/vendor/orders/stats")
}

export async function getCustomerOrders(limit?: number): Promise<Order[]> {
  const payload = await apiFetch<OrderListPayload>(
    `/api/orders${buildQuery({ pageSize: limit ?? 10 })}`
  )

  return payload.orders ?? []
}

export async function getVendorRecentOrders(limit = 5): Promise<Order[]> {
  const payload = await apiFetch<{ orders: Order[] }>(
    `/api/vendor/orders/recent${buildQuery({ limit })}`
  )

  return payload.orders ?? []
}

/** One order, as seen by its customer, its vendor or an admin. */
export async function getOrderById(orderId: string): Promise<Order | null> {
  const payload = await apiFetchOrNull<{ order: Order | null }>(
    `/api/orders/${encodeURIComponent(orderId)}`
  )

  return payload?.order ?? null
}

export type OrderMutationResult = {
  ok: boolean
  message: string
}

/** Customer cancels their own pending order. The API re-checks ownership. */
export async function cancelCustomerOrder(
  orderId: string
): Promise<OrderMutationResult> {
  try {
    const payload = await apiFetch<{ message?: string }>(
      `/api/orders/${encodeURIComponent(orderId)}/cancel`,
      { method: "PATCH" }
    )

    return { ok: true, message: payload.message ?? "Your order was cancelled." }
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) }
  }
}

export type PlaceOrderInput = {
  itemId: string
  deliveryDate: string
  deliveryAddress: string
  message?: string
}

export type PlaceOrderResult =
  | { ok: true; message: string; order: Order | null }
  | { ok: false; message: string; fieldErrors?: Record<string, string> }

/**
 * Places an order through `POST /api/orders`. Validation, duplicate checks
 * and the "cannot order your own item" rule all live on the API.
 */
export async function placeOrder(
  input: PlaceOrderInput
): Promise<PlaceOrderResult> {
  try {
    const payload = await apiFetch<{ order: Order; message?: string }>(
      "/api/orders",
      { method: "POST", body: input }
    )

    return {
      ok: true,
      message: payload.message ?? "Your order was placed.",
      order: payload.order ?? null,
    }
  } catch (error) {
    if (error instanceof ApiError) {
      return {
        ok: false,
        message: error.message,
        fieldErrors: Object.keys(error.errors).length > 0
          ? error.errors
          : undefined,
      }
    }

    return { ok: false, message: toErrorMessage(error) }
  }
}

/** Vendor accepts or rejects one pending order. */
export async function updateVendorOrderStatus(
  orderId: string,
  action: "accept" | "reject"
): Promise<OrderMutationResult> {
  try {
    const payload = await apiFetch<{ message?: string }>(
      `/api/vendor/orders/${encodeURIComponent(orderId)}`,
      { method: "PATCH", body: { action } }
    )

    return { ok: true, message: payload.message ?? "Order updated." }
  } catch (error) {
    return { ok: false, message: toErrorMessage(error) }
  }
}

export type VendorOrderListParams = {
  status?: OrderStatus
  page?: number
  pageSize?: number
}

export async function listVendorOrders({
  status,
  page,
  pageSize,
}: VendorOrderListParams = {}) {
  return apiFetch<OrderListPayload>(
    `/api/vendor/orders${buildQuery({ status, page, pageSize })}`
  )
}

function toErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message
  if (error instanceof Error && error.message) return error.message
  return "Something went wrong. Please try again."
}
