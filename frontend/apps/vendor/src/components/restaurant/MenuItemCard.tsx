import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RestaurantMenuItem } from '@/lib/restaurantMenuStore';
import { formatMenuPrice } from '@/lib/restaurantMenuStore';

const editIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/PNG/square-pen.png`;
const deleteIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/trash.png`;

function AvailabilityToggle({
  item,
  onChange,
  compact = false,
}: {
  item: RestaurantMenuItem;
  onChange?: (id: string, isAvailable: boolean) => void;
  compact?: boolean;
}) {
  const unavailable = item.isAvailable === false;

  return (
    <button
      type="button"
      onClick={() => onChange?.(item.id, unavailable)}
      aria-label={unavailable ? `Mark ${item.name} as available` : `Mark ${item.name} out of stock`}
      aria-pressed={!unavailable}
      className={`inline-flex shrink-0 items-center rounded-full py-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ff4b00] ${
        compact ? 'px-0.5' : 'px-1'
      }`}
    >
      <span
        aria-hidden="true"
        className={`relative inline-flex h-4 w-7 shrink-0 items-center rounded-full transition ${
          unavailable ? 'bg-[#625900]' : 'bg-[#168b43]'
        }`}
      >
        <span
          className={`size-3 rounded-full bg-white transition-transform ${
            unavailable ? 'translate-x-0.5' : 'translate-x-3.5'
          }`}
        />
      </span>
    </button>
  );
}

type MenuItemCardProps = {
  item: RestaurantMenuItem;
  layout?: 'grid' | 'list';
  onDelete?: (id: string) => void;
  onAvailabilityChange?: (id: string, isAvailable: boolean) => void;
};

export default function MenuItemCard({
  item,
  layout = 'grid',
  onDelete,
  onAvailabilityChange,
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
            <h3
              className="min-w-0 truncate text-base font-semibold leading-tight text-white sm:text-lg"
              title={item.name}
            >
              {item.name}
            </h3>
            <div className="mt-1 flex w-fit min-w-0 items-center justify-start gap-2">
              <AvailabilityToggle
                item={item}
                onChange={onAvailabilityChange}
              />
              <span
                className={
                  unavailable
                    ? 'w-fit rounded-full bg-[#625900] px-2 py-1 text-[8px] font-medium text-[#ffe600]'
                    : 'block text-[13px] font-medium tracking-wide text-white'
                }
              >
                {unavailable ? 'Out of stock' : formatMenuPrice(item.price)}
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-2 gap-y-1">
              <h3
                className="min-w-0 flex-1 truncate text-base font-semibold leading-tight text-white sm:text-lg"
                title={item.name}
              >
                {item.name}
              </h3>
              <span
                className={
                  unavailable
                    ? 'shrink-0 rounded-full bg-[#625900] px-2 py-1 text-[8px] font-medium text-[#ffe600]'
                    : 'shrink-0 rounded-full border border-white/30 px-2 py-1 text-[10px] text-white'
                }
              >
                {unavailable ? 'Out of stock' : formatMenuPrice(item.price)}
              </span>
              <AvailabilityToggle
                item={item}
                onChange={onAvailabilityChange}
                compact
              />
            </div>
          </>
        )}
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
