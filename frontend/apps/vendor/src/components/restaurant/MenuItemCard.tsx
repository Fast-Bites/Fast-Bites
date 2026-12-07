import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RestaurantMenuItem } from '@/lib/restaurantMenuStore';
import { formatMenuPrice } from '@/lib/restaurantMenuStore';

const editIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/PNG/square-pen.png`;
const deleteIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/trash.png`;

type MenuItemCardProps = {
  item: RestaurantMenuItem;
  layout?: 'grid' | 'list';
  onDelete?: (id: string) => void;
};

export default function MenuItemCard({
  item,
  layout = 'grid',
  onDelete,
}: MenuItemCardProps) {
  const navigate = useNavigate();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const isList = layout === 'list';
  const unavailable = item.isAvailable === false;

  return (
    <article
      className={[
        'overflow-hidden rounded-[10px] border border-[#222222] bg-[#111111]',
        isList ? 'flex min-h-[84px] items-center gap-3 px-3 py-2' : '',
      ].join(' ')}
    >
      <div
        className={[
          'relative shrink-0 overflow-hidden bg-[#222222]',
          isList ? 'size-[56px] rounded-lg' : 'aspect-[175/138] w-full',
        ].join(' ')}
      >
        {item.image ? (
          <img
            src={item.image}
            alt={item.name}
            className="size-full object-cover"
          />
        ) : null}
        {!isList ? (
          <button
            type="button"
            onClick={() =>
              navigate(`/menu/edit/${item.id}`, {
                state: { menuLayout: layout },
              })
            }
            className="absolute right-2 top-2 flex size-8 items-center justify-center rounded-full border border-white/30 bg-black/80 p-1.5"
            aria-label={`Edit ${item.name}`}
          >
            <img src={editIconSrc} alt="" className="size-full object-contain brightness-0 invert" />
          </button>
        ) : null}
      </div>

      <div
        className={
          isList
            ? 'flex min-w-0 flex-1 flex-col justify-center'
            : 'px-2 pb-2.5 pt-2'
        }
      >
        {isList ? (
          <>
            <div className="flex min-w-0 items-center gap-2">
              <h3
                className="min-w-0 truncate text-base font-semibold leading-tight text-white sm:text-lg"
                title={item.name}
              >
                {item.name}
              </h3>
              {unavailable ? (
                <span className="shrink-0 rounded-full bg-[#625900] px-2 py-1 text-[8px] font-medium text-[#ffe600]">
                  Out of stock
                </span>
              ) : null}
            </div>
            <span className="mt-1 block text-[13px] font-medium tracking-wide text-white">
              {formatMenuPrice(item.price)}
            </span>
          </>
        ) : (
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <h3
              className="min-w-0 flex-1 truncate text-base font-semibold leading-tight text-white sm:text-lg"
              title={item.name}
            >
              {item.name}
            </h3>
            {unavailable ? (
              <span className="shrink-0 rounded-full bg-[#625900] px-2 py-1 text-[8px] font-medium text-[#ffe600]">
                Out of stock
              </span>
            ) : (
              <span className="shrink-0 rounded-full border border-white/30 px-2 py-1 text-[10px] text-white">
                {formatMenuPrice(item.price)}
              </span>
            )}
          </div>
        )}
        {!isList ? (
          <p className="mt-1 truncate text-[9px] text-[#777777] sm:text-xs">
            {item.category}
          </p>
        ) : null}
      </div>

      {isList ? (
        confirmDelete ? (
          <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
            <span className="text-xs text-[#b8b8b8]">
              Delete this item
            </span>
            <button
              type="button"
              onClick={() => onDelete?.(item.id)}
              className="rounded-full bg-[#ff2c2c] px-3 py-1.5 text-[10px] text-white"
            >
              Delete
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="rounded-full bg-[#6a6a6a] px-3 py-1.5 text-[10px] text-white"
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() =>
                navigate(`/menu/edit/${item.id}`, {
                  state: { menuLayout: layout },
                })
              }
              className="flex size-10 items-center justify-center rounded-full bg-[#252525] p-2.5 transition hover:bg-[#383838]"
              aria-label={`Edit ${item.name}`}
            >
              <img src={editIconSrc} alt="" className="size-full object-contain brightness-0 invert" />
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(true)}
              className="flex size-10 items-center justify-center rounded-full bg-[#252525] p-2.5 transition hover:bg-[#383838]"
              aria-label={`Delete ${item.name}`}
            >
              <img src={deleteIconSrc} alt="" className="size-full object-contain brightness-0 invert" />
            </button>
          </div>
        )
      ) : null}
    </article>
  );
}
