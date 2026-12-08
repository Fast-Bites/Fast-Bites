import { Link } from 'react-router-dom';
import type { DashboardOrder } from '@/lib/restaurantPortalMock';

function orderDetailsPath(orderId: string): string {
  return `/orders/details/${orderId.replace(/^#/, '')}`;
}

const actionBtnClass =
  'inline-flex items-center justify-center rounded-[5px] px-2.5 py-1.5 text-xs';

export default function OrderActions({ order }: { order: DashboardOrder }) {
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
            className={`${actionBtnClass} flex-1 border border-[#ff2c2c] py-2.5 text-white`}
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
