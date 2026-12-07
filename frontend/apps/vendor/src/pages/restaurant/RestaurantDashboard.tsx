import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronUp, TrendingUp } from 'lucide-react';
import StatCard from '@/components/restaurant/StatCard';
import {
  BEST_SELLERS,
  DASHBOARD_ORDERS,
  DASHBOARD_STATS,
  type DashboardOrder,
} from '@/lib/restaurantPortalMock';

function StatIcon({
  name,
  alt,
  color,
}: {
  name: string;
  alt: string;
  color: string;
}) {
  const iconUrl = `${import.meta.env.BASE_URL}assets/Vendor%20icons/PNG/${name}`;

  return (
    <span
      role="img"
      aria-label={alt}
      className="size-7 bg-current"
      style={{
        color,
        maskImage: `url("${iconUrl}")`,
        maskPosition: 'center',
        maskRepeat: 'no-repeat',
        maskSize: 'contain',
        WebkitMaskImage: `url("${iconUrl}")`,
        WebkitMaskPosition: 'center',
        WebkitMaskRepeat: 'no-repeat',
        WebkitMaskSize: 'contain',
      }}
    />
  );
}

function DeltaBadge({ value }: { value: number }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-[#ddffdd] px-2 py-0.5 text-sm text-[#00af00] max-[380px]:hidden">
      <TrendingUp size={14} />
      {value}%
    </span>
  );
}

function orderDetailsPath(orderId: string) {
  return `/orders/details/${orderId.replace(/^#/, '')}`;
}

const actionBtnClass =
  'inline-flex items-center justify-center rounded-[5px] px-2.5 py-1.5 text-xs';

function OrderActions({ order }: { order: DashboardOrder }) {
  const detailsPath = orderDetailsPath(order.id);

  switch (order.action.kind) {
    case 'accept_cancel':
      return (
        <div className="flex w-full gap-1.5">
          <button
            type="button"
            className={`${actionBtnClass} flex-1 rounded-full bg-[#00e600] py-2.5 text-[#000000]`}
          >
            Accept order
          </button>
          <button
            type="button"
            className={`${actionBtnClass} flex-1 rounded-full border border-[#ff2c2c] py-2.5 text-white`}
          >
            Reject
          </button>
        </div>
      );
    case 'ready':
      return (
        <div className="flex w-full gap-1.5">
          <Link
            to={detailsPath}
            className={`${actionBtnClass} flex-1 border border-[#6a6a6a] text-vendor-text`}
          >
            Details
          </Link>
          <button
            type="button"
            className={`${actionBtnClass} flex-1 bg-[#00af00] text-white`}
          >
            Ready
          </button>
        </div>
      );
    case 'waiting_courier':
      return (
        <span className="block w-full text-center text-xs text-[#c0c0c0]">
          Waiting for courier
        </span>
      );
    case 'details':
      return (
        <Link
          to={detailsPath}
          className={`${actionBtnClass} w-full border border-[#6a6a6a] text-vendor-text`}
        >
          Details
        </Link>
      );
    default:
      return null;
  }
}

function DashboardOrderCard({ order }: { order: DashboardOrder }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="rounded-[10px] border border-vendor-border bg-vendor-surface p-4 sm:p-5">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded((open) => !open)}
        className="w-full text-left"
      >
        <span className="flex items-center justify-between gap-3">
          <span className="text-xs text-vendor-muted">
            {order.id} <span aria-hidden="true">·</span> {order.time}
          </span>
          <span className="flex shrink-0 items-center gap-3">
            <span className="rounded-full bg-[#5c210d] px-3 py-1 text-xs text-[#ff6930]">
              New
            </span>
            {expanded ? (
              <ChevronUp size={18} aria-hidden="true" />
            ) : (
              <ChevronDown size={18} aria-hidden="true" />
            )}
          </span>
        </span>
        <span className="mt-1 block">
          <strong className="text-lg font-bold text-vendor-text">
            {order.customer ?? 'Customer'}
          </strong>
        </span>
        {!expanded ? (
          <>
            <span className="mt-1 block text-sm text-vendor-muted">
              {order.items}
            </span>
            <span className="mt-1 block text-lg font-bold text-vendor-text">
              {order.total}
            </span>
          </>
        ) : null}
      </button>

      {expanded ? (
        <div className="mt-3 border-t border-vendor-border pt-3">
          <div className="space-y-2 text-sm">
            {(order.itemLines ?? []).map((line) => (
              <div
                key={line.name}
                className="flex justify-between gap-3 text-vendor-muted"
              >
                <span>{line.name}</span>
                <span className="shrink-0">{line.amount}</span>
              </div>
            ))}
            <div className="flex justify-between gap-3 border-t border-vendor-border pt-2 font-bold text-vendor-text">
              <span>Total</span>
              <span>{order.total}</span>
            </div>
          </div>
          {order.note ? (
            <p className="mt-4 rounded-lg border border-[#766600] bg-[#403800] px-3 py-2 text-sm text-[#ffe600]">
              Note: “{order.note}”
            </p>
          ) : null}
          <div className="mt-4">
            <OrderActions order={order} />
          </div>
        </div>
      ) : null}
    </article>
  );
}

export default function RestaurantDashboard({
  businessName,
}: {
  businessName: string;
}) {
  const waitingOrders = DASHBOARD_ORDERS.slice(0, 2);

  return (
    <div className="space-y-8 pb-8">
      <section>
        <h2 className="text-[22px] font-bold text-vendor-text sm:text-[26px]">
          Hey, {businessName}
        </h2>
        <p className="mt-1 text-sm text-vendor-text sm:text-base">
          Here’s how today is looking
        </p>
      </section>

      <section className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatCard
          icon={
            <StatIcon
              name="package.png"
              alt="Today’s orders"
              color="#00c800"
            />
          }
          iconBg="bg-[#00c800]/20 shadow-[0_0_20px_rgba(0,200,0,0.3)] ring-1 ring-[#00c800]/20"
          title="Today’s orders"
          value={String(DASHBOARD_STATS.todayOrders)}
          valueClassName="text-[#00af00]"
          badge={<DeltaBadge value={DASHBOARD_STATS.todayOrdersDelta} />}
        />
        <StatCard
          icon={
            <StatIcon
              name="wallet.png"
              alt="Today’s Revenue"
              color="#00c800"
            />
          }
          iconBg="bg-[#00c800]/20 shadow-[0_0_20px_rgba(0,200,0,0.3)] ring-1 ring-[#00c800]/20"
          title="Today’s Revenue"
          value={DASHBOARD_STATS.revenue}
          badge={<DeltaBadge value={DASHBOARD_STATS.revenueDelta} />}
        />
        <StatCard
          icon={
            <StatIcon
              name="clipboard-clock.png"
              alt="Pending orders"
              color="#ff6930"
            />
          }
          iconBg="bg-[#ff6930]/20 shadow-[0_0_20px_rgba(255,105,48,0.3)] ring-1 ring-[#ff6930]/20"
          title="Pending orders"
          value={String(DASHBOARD_STATS.pendingOrders)}
          valueClassName="text-[#ff6930]"
        />
        <StatCard
          icon={
            <StatIcon
              name="package-check.png"
              alt="Completed orders"
              color="#00c800"
            />
          }
          iconBg="bg-[#00c800]/20 shadow-[0_0_20px_rgba(0,200,0,0.3)] ring-1 ring-[#00c800]/20"
          title="Completed orders"
          value={String(DASHBOARD_STATS.completedOrders)}
          valueClassName="text-[#00af00]"
        />
      </section>

      <section>
        <div className="mb-3 flex items-end justify-between gap-3">
          <h3 className="text-lg font-bold text-vendor-text sm:text-[22px]">
            Waiting for your response
          </h3>
          <Link
            to="/orders"
            className="shrink-0 text-[13px] font-medium text-primary underline-offset-2 hover:underline"
          >
            See orders
          </Link>
        </div>
        <div className="space-y-3">
          {waitingOrders.map((order) => (
            <DashboardOrderCard key={order.id} order={order} />
          ))}
        </div>
      </section>

      <section>
        <h3 className="mb-3 text-[22px] font-bold text-[#111111]">
          Best selling food
        </h3>
        <div className="grid grid-cols-2 gap-3 min-[500px]:grid-cols-3 min-[700px]:grid-cols-4">
          {BEST_SELLERS.map((item) => (
            <article
              key={item.id}
              className="rounded-[10px] bg-white p-2.5 shadow-[0px_4px_10px_rgba(0,0,0,0.05)]"
            >
              <div className="aspect-[160/167] overflow-hidden rounded-[10px] bg-[#d9d9d9]">
                <img
                  src={item.image}
                  alt={item.name}
                  className="size-full object-cover"
                />
              </div>
              <div className="mt-2 flex items-center justify-between gap-2">
                <p className="min-w-0 flex-1 truncate text-sm font-bold leading-tight text-[#111111]" title={item.name}>
                  {item.name}
                </p>
                <span className="shrink-0 rounded-full border border-[#c0c0c0] px-1.5 py-0.5 text-xs tracking-tight text-[#111111]">
                  {item.price}
                </span>
              </div>
              <p className="mt-1 text-xs text-[#111111]">
                {item.ordersToday} orders today
              </p>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
