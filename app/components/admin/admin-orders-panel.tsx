"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { formatPriceVnd } from "../../lib/format-price";
import type { AdminOrder } from "../../types/admin";

type OrderStatus = AdminOrder["orderStatus"];

function isOrderStatus(value: string): value is OrderStatus {
  return (
    value === "demo_pending" ||
    value === "reserved" ||
    value === "cancelled" ||
    value === "completed"
  );
}

function isConditionGrade(value: unknown): boolean {
  return (
    value === null ||
    value === "Like New" ||
    value === "Good" ||
    value === "Fair"
  );
}

function isAdminOrder(value: unknown): value is AdminOrder {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }
  const order = value as Record<string, unknown>;
  return (
    typeof order.id === "string" &&
    typeof order.publicOrderCode === "string" &&
    typeof order.customerName === "string" &&
    typeof order.phone === "string" &&
    typeof order.deliveryAddress === "string" &&
    typeof order.cityProvince === "string" &&
    (typeof order.note === "string" || order.note === null) &&
    typeof order.subtotalVnd === "number" &&
    Number.isSafeInteger(order.subtotalVnd) &&
    order.subtotalVnd >= 0 &&
    typeof order.totalVnd === "number" &&
    Number.isSafeInteger(order.totalVnd) &&
    order.totalVnd >= 0 &&
    typeof order.orderStatus === "string" &&
    isOrderStatus(order.orderStatus) &&
    typeof order.createdAt === "string" &&
    Array.isArray(order.items) &&
    order.items.every((item) => {
      if (!item || typeof item !== "object" || Array.isArray(item)) {
        return false;
      }
      const orderItem = item as Record<string, unknown>;
      return (
        typeof orderItem.productId === "string" &&
        typeof orderItem.name === "string" &&
        typeof orderItem.slug === "string" &&
        typeof orderItem.brand === "string" &&
        (typeof orderItem.sizeEu === "number" || orderItem.sizeEu === null) &&
        isConditionGrade(orderItem.conditionGrade) &&
        (orderItem.productStatus === null ||
          orderItem.productStatus === "available" ||
          orderItem.productStatus === "reserved" ||
          orderItem.productStatus === "sold") &&
        typeof orderItem.unitPriceVnd === "number" &&
        Number.isSafeInteger(orderItem.unitPriceVnd) &&
        orderItem.unitPriceVnd >= 0 &&
        orderItem.quantity === 1
      );
    })
  );
}

function nextStatuses(status: OrderStatus): OrderStatus[] {
  if (status === "demo_pending") {
    return ["reserved", "cancelled"];
  }
  if (status === "reserved") {
    return ["cancelled", "completed"];
  }
  return [];
}

const statusLabels: Record<OrderStatus, string> = {
  demo_pending: "Pending · simulated",
  reserved: "Reserved · simulated",
  cancelled: "Cancelled · simulated",
  completed: "Completed · simulated",
};

type OrderFilter = "all" | OrderStatus;

const orderFilterLabels: Record<OrderFilter, string> = {
  all: "All",
  demo_pending: "Pending",
  reserved: "Reserved",
  completed: "Completed",
  cancelled: "Cancelled",
};

type OrdersResult = { orders: AdminOrder[] } | { error: string };

async function requestAdminOrders(signal?: AbortSignal): Promise<OrdersResult> {
  try {
    const response = await fetch("/api/admin/orders", {
      cache: "no-store",
      signal,
    });
    const result: unknown = await response.json();
    if (
      !response.ok ||
      !result ||
      typeof result !== "object" ||
      !("orders" in result)
    ) {
      return {
        error:
          result &&
          typeof result === "object" &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "Demo orders could not be loaded.",
      };
    }

    if (!Array.isArray(result.orders) || !result.orders.every(isAdminOrder)) {
      return { error: "The server returned invalid order data." };
    }
    return { orders: result.orders };
  } catch {
    return { error: "The demo order service could not be reached." };
  }
}

export default function AdminOrdersPanel() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<OrderFilter>("all");
  const [statusSelections, setStatusSelections] = useState<
    Record<string, OrderStatus>
  >({});
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  async function loadOrders() {
    const result = await requestAdminOrders();
    if ("error" in result) {
      setLoadError(result.error);
    } else {
      setLoadError("");
      setOrders(result.orders);
      setStatusSelections(
        Object.fromEntries(
          result.orders.map((order) => [order.id, order.orderStatus]),
        ),
      );
    }
    setIsLoading(false);
  }

  useEffect(() => {
    const controller = new AbortController();
    void requestAdminOrders(controller.signal).then((result) => {
      if (controller.signal.aborted) {
        return;
      }
      if ("error" in result) {
        setLoadError(result.error);
      } else {
        setLoadError("");
        setOrders(result.orders);
        setStatusSelections(
          Object.fromEntries(
            result.orders.map((order) => [order.id, order.orderStatus]),
          ),
        );
      }
      setIsLoading(false);
    });
    return () => controller.abort();
  }, []);

  const filterCounts = useMemo(
    () => ({
      all: orders.length,
      demo_pending: orders.filter((o) => o.orderStatus === "demo_pending")
        .length,
      reserved: orders.filter((o) => o.orderStatus === "reserved").length,
      completed: orders.filter((o) => o.orderStatus === "completed").length,
      cancelled: orders.filter((o) => o.orderStatus === "cancelled").length,
    }),
    [orders],
  );

  const visibleOrders = useMemo(() => {
    const term = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "all" && order.orderStatus !== statusFilter) {
        return false;
      }
      if (!term) {
        return true;
      }
      return order.publicOrderCode.toLowerCase().includes(term);
    });
  }, [orders, query, statusFilter]);

  async function applyStatus(order: AdminOrder) {
    const status = statusSelections[order.id];
    if (!nextStatuses(order.orderStatus).includes(status)) {
      return;
    }

    if (
      status === "reserved" &&
      !window.confirm(
        `Mark demo order ${order.publicOrderCode} as reserved and hold its demo pair(s)? No payment was taken.`,
      )
    ) {
      return;
    }
    if (
      status === "cancelled" &&
      !window.confirm(
        `Cancel demo order ${order.publicOrderCode}? Reserved demo pairs will be released. No payment was taken.`,
      )
    ) {
      return;
    }
    if (
      status === "completed" &&
      !window.confirm(
        `Complete demo order ${order.publicOrderCode} and mark its demo pair(s) sold? No payment was taken.`,
      )
    ) {
      return;
    }

    setActionError("");
    setFeedback("");
    setBusyOrderId(order.id);
    try {
      const response = await fetch(`/api/admin/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        setActionError(
          result && typeof result === "object" && "error" in result &&
            typeof result.error === "string"
            ? result.error
            : "The order status could not be changed.",
        );
        return;
      }
      setFeedback(
        status === "cancelled"
          ? "Demo order cancelled and its reserved pair(s) released."
          : status === "completed"
            ? "Demo order completed and its pair(s) marked sold."
            : "Demo order marked reserved.",
      );
      await loadOrders();
    } catch {
      setActionError("The demo order service could not be reached.");
    } finally {
      setBusyOrderId(null);
    }
  }

  return (
    <section className="admin-page" aria-labelledby="admin-orders-title">
      <div className="admin-page-heading">
        <p className="eyebrow">ORDER OPERATIONS · SIMULATION ONLY</p>
        <h1 id="admin-orders-title">Orders.</h1>
        <p>Delivery details are revealed on demand for simulated order review.</p>
      </div>
      {feedback ? <p className="admin-feedback" role="status">{feedback}</p> : null}
      {actionError ? <p className="admin-form-error" role="alert">{actionError}</p> : null}

      <div className="admin-controls-bar">
        <div className="admin-toolbar">
          <label htmlFor="admin-order-search">Search by order reference</label>
          <div className="admin-search-row">
            <input
              id="admin-order-search"
              onChange={(event) => setQuery(event.target.value)}
              placeholder="DEMO-…"
              type="search"
              value={query}
            />
            {query ? (
              <button
                className="admin-secondary-button admin-clear-btn"
                onClick={() => setQuery("")}
                type="button"
              >
                Clear
              </button>
            ) : null}
          </div>
        </div>

        <div className="admin-filter-group" role="group" aria-label="Filter simulated orders by status">
          {(Object.keys(orderFilterLabels) as OrderFilter[]).map((key) => {
            const active = statusFilter === key;
            return (
              <button
                aria-pressed={active}
                className={`admin-filter-pill ${active ? "is-active" : ""}`}
                key={key}
                onClick={() => setStatusFilter(key)}
                type="button"
              >
                <span>{orderFilterLabels[key]}</span>
                <span className="admin-filter-count">{filterCounts[key]}</span>
              </button>
            );
          })}
        </div>
      </div>

      {!isLoading && !loadError && orders.length > 0 ? (
        <p className="admin-results-count">
          Showing {visibleOrders.length} of {orders.length} simulated orders
        </p>
      ) : null}

      {isLoading ? (
        <div aria-busy="true" className="admin-skeleton-list" role="status">
          <span className="visually-hidden">Loading simulated orders…</span>
          {Array.from({ length: 2 }, (_, index) => (
            <div className="admin-order-card admin-order-skeleton" key={index}>
              <div className="admin-order-card-header">
                <div className="admin-skeleton-lines">
                  <span className="skeleton-block skeleton-eyebrow" />
                  <span className="skeleton-block skeleton-title" />
                </div>
                <span className="skeleton-block skeleton-pill" />
              </div>
              <span className="skeleton-block skeleton-row-card" />
            </div>
          ))}
        </div>
      ) : loadError ? (
        <div className="admin-empty-state" role="alert">
          <p>{loadError}</p>
          <button
            className="button button-lime"
            onClick={() => {
              setIsLoading(true);
              setLoadError("");
              void loadOrders();
            }}
            type="button"
          >
            Retry
          </button>
        </div>
      ) : visibleOrders.length === 0 ? (
        <div className="admin-empty-state" role="status">
          <h2>
            {orders.length === 0
              ? "No demo orders yet."
              : "No orders match the current filters."}
          </h2>
          <p>
            {orders.length === 0
              ? "Confirmed educational demo orders will appear here."
              : "Try clearing the search reference or switching status filter."}
          </p>
          {orders.length > 0 ? (
            <button
              className="admin-secondary-button"
              onClick={() => {
                setQuery("");
                setStatusFilter("all");
              }}
              type="button"
            >
              Reset filters
            </button>
          ) : null}
        </div>
      ) : (
        <div className="admin-order-list">
          {visibleOrders.map((order) => {
            const options = nextStatuses(order.orderStatus);
            return (
              <article className="admin-order-card" key={order.id}>
                <header className="admin-order-card-header">
                  <div>
                    <p className="eyebrow">DEMO REFERENCE</p>
                    <h2>{order.publicOrderCode}</h2>
                    <div className="admin-order-meta">
                      <time dateTime={order.createdAt}>
                        {new Date(order.createdAt).toLocaleString("vi-VN")}
                      </time>
                      <span aria-hidden="true">·</span>
                      <span>
                        {order.items.length}{" "}
                        {order.items.length === 1 ? "pair" : "pairs"}
                      </span>
                    </div>
                  </div>
                  <span
                    className={`admin-status-pill admin-status-${order.orderStatus}`}
                  >
                    {statusLabels[order.orderStatus]}
                  </span>
                </header>

                <ul className="admin-order-items">
                  {order.items.map((item) => (
                    <li key={`${order.id}-${item.productId}`}>
                      <span>
                        {item.slug ? (
                          <Link href={`/products/${item.slug}`}>{item.name}</Link>
                        ) : item.name}
                        <small>
                          {item.brand} · EU {item.sizeEu ?? "—"} ·{" "}
                          {item.conditionGrade ?? "Demo condition unknown"} · qty {item.quantity}
                        </small>
                      </span>
                      <strong>{formatPriceVnd(item.unitPriceVnd)}</strong>
                    </li>
                  ))}
                </ul>

                <div className="admin-order-total">
                  <span>DEMO TOTAL · NOT AMOUNT DUE</span>
                  <strong>{formatPriceVnd(order.totalVnd)}</strong>
                </div>

                <details className="admin-customer-details">
                  <summary>Show delivery details (personal information)</summary>
                  <dl>
                    <div><dt>Name</dt><dd>{order.customerName}</dd></div>
                    <div><dt>Phone</dt><dd>{order.phone}</dd></div>
                    <div><dt>Address</dt><dd>{order.deliveryAddress}</dd></div>
                    <div><dt>City / province</dt><dd>{order.cityProvince}</dd></div>
                    {order.note ? <div><dt>Note</dt><dd>{order.note}</dd></div> : null}
                  </dl>
                </details>

                {options.length > 0 ? (
                  <form
                    className="admin-order-transition"
                    onSubmit={(event) => {
                      event.preventDefault();
                      void applyStatus(order);
                    }}
                  >
                    <label htmlFor={`order-status-${order.id}`}>Change demo status</label>
                    <select
                      id={`order-status-${order.id}`}
                      onChange={(event) => {
                        const value = event.target.value;
                        if (
                          isOrderStatus(value) &&
                          (value === order.orderStatus || options.includes(value))
                        ) {
                          setStatusSelections((current) => ({
                            ...current,
                            [order.id]: value,
                          }));
                        }
                      }}
                      value={statusSelections[order.id] ?? order.orderStatus}
                    >
                      <option value={order.orderStatus}>
                        Current: {statusLabels[order.orderStatus]}
                      </option>
                      {options.map((status) => (
                        <option key={status} value={status}>{statusLabels[status]}</option>
                      ))}
                    </select>
                    {statusSelections[order.id] === "cancelled" ? (
                      <p className="admin-action-hint">
                        Confirming cancellation releases only pairs still reserved by this order.
                      </p>
                    ) : statusSelections[order.id] === "completed" ? (
                      <p className="admin-action-hint">
                        Confirming completion marks this order’s reserved demo pairs sold.
                      </p>
                    ) : null}
                    <button
                      className="button button-lime"
                      disabled={
                        busyOrderId === order.id ||
                        !options.includes(statusSelections[order.id])
                      }
                      type="submit"
                    >
                      {busyOrderId === order.id ? "Updating…" : "Apply status"}
                    </button>
                  </form>
                ) : (
                  <p className="admin-action-hint">This demo order is in a final state.</p>
                )}
              </article>
            );
          })}
        </div>
      )}
      <p className="admin-disclaimer">
        No real order is fulfilled and no payment is collected. Simulated
        records do not represent live commercial shipments.
      </p>
    </section>
  );
}
