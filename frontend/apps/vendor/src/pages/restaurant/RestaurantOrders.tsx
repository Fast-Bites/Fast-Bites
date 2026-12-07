import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { DASHBOARD_ORDERS, ORDER_FILTERS } from '@/lib/restaurantPortalMock';

type FilterKey = (typeof ORDER_FILTERS)[number]['key'];

const FILTER_STATUS = {
  new: 'pending',
  preparing: 'preparing',
  ready: 'ready',
  completed: 'completed',
  rejected: 'canceled',
} as const;

const ORDER_STATUS_STYLE = {
  pending: 'bg-[#4b210f] text-[#ff6930]',
  preparing: 'bg-[#494200] text-[#ffe600]',
  ready: 'bg-[#0b3511] text-[#00c800]',
  completed: 'bg-[#0b3511] text-[#00c800]',
  canceled: 'bg-[#4c1111] text-[#ff2c2c]',
  processing: 'bg-[#252525] text-white',
} as const;

function orderDetailsPath(orderId: string): string {
  return `/orders/details/${orderId.replace(/^#/, '')}`;
}

export default function RestaurantOrders() {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);

  const visibleOrders = useMemo(() => {
    if (filter === 'all') return DASHBOARD_ORDERS;
    const status = FILTER_STATUS[filter];
    return DASHBOARD_ORDERS.filter((order) => order.status === status);
  }, [filter]);

  return (
    <div className="space-y-4 pb-8">
      <header>
        <h2 className="text-[22px] font-bold text-white sm:text-[26px]">Orders</h2>
        <p className="mt-1 text-sm text-[#777777]">
          Food orders from your customers
        </p>
      </header>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
        {ORDER_FILTERS.map((item) => {
          const active = filter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => setFilter(item.key)}
              className={[
                'inline-flex h-9 shrink-0 items-center justify-center rounded-full px-4 text-sm text-white transition',
                active ? 'bg-primary' : 'bg-[#252525] hover:bg-[#333333]',
              ].join(' ')}
            >
              {item.label}
              {'count' in item ? `(${item.count})` : ''}
            </button>
          );
        })}
      </div>

      <div className="space-y-2.5">
        {visibleOrders.map((order) => {
          const expanded = expandedOrder === order.id;
          const statusLabel =
            order.status === 'pending'
              ? 'New'
              : order.status === 'canceled'
                ? 'Rejected'
                : order.status.charAt(0).toUpperCase() + order.status.slice(1);

          return (
            <article
              key={order.id}
              className="rounded-[10px] border border-[#292929] bg-[#111111] px-4 py-3"
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedOrder((current) => current === order.id ? null : order.id)
                }
                aria-expanded={expanded}
                className="w-full text-left"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="min-w-0">
                    <span className="block text-xs text-[#b8b8b8]">
                      {order.id} <span aria-hidden="true">·</span> {order.time}
                    </span>
                    <strong className="mt-1 block text-lg font-bold text-white">
                      {order.customer ?? 'Customer'}
                    </strong>
                    <span className="mt-1 block whitespace-pre-line text-sm text-[#b8b8b8]">
                      {order.items}
                    </span>
                    <span className="mt-1 block text-lg font-bold text-white">
                      {order.total ?? '₦0'}
                    </span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3">
                    <span
                      className={`rounded-full px-3 py-1 text-xs ${ORDER_STATUS_STYLE[order.status]}`}
                    >
                      {statusLabel}
                    </span>
                    {expanded ? (
                      <ChevronUp size={18} className="text-white" aria-hidden="true" />
                    ) : (
                      <ChevronDown size={18} className="text-white" aria-hidden="true" />
                    )}
                  </span>
                </span>
              </button>

              {expanded ? (
                <div className="mt-3 border-t border-[#292929] pt-3">
                  {order.itemLines?.length ? (
                    <ul className="space-y-2 text-sm text-[#b8b8b8]">
                      {order.itemLines.map((line) => (
                        <li key={line.name} className="flex justify-between gap-3">
                          <span>{line.name}</span>
                          <span>{line.amount}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                  {order.note ? (
                    <p className="mt-3 text-sm text-[#b8b8b8]">Note: {order.note}</p>
                  ) : null}
                  <Link
                    to={orderDetailsPath(order.id)}
                    className="mt-3 inline-block text-sm text-primary underline-offset-2 hover:underline"
                  >
                    View order details
                  </Link>
                </div>
              ) : null}
            </article>
          );
        })}
        {visibleOrders.length === 0 ? (
          <p className="rounded-[10px] border border-[#292929] bg-[#111111] px-4 py-6 text-center text-sm text-[#777777]">
            No orders in this category yet.
          </p>
        ) : null}
      </div>
    </div>
  );
}
