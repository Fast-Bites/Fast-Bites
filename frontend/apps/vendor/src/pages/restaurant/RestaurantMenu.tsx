import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import MenuItemCard from '@/components/restaurant/MenuItemCard';
import {
  deleteRestaurantMenuItem,
  getRestaurantMenuItems,
  MENU_LAYOUT_STORAGE_KEY,
  setRestaurantMenuItemAvailability,
  type RestaurantMenuItem,
} from '@/lib/restaurantMenuStore';

const emptyCartSrc = `${import.meta.env.BASE_URL}assets/empty-cart.svg`;
const gridIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/grid-2x2.png`;
const listIconSrc = `${import.meta.env.BASE_URL}assets/Vendor%20icons/text-align-justify.png`;

export default function RestaurantMenu({
  modalOpen = false,
}: {
  modalOpen?: boolean;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const [items, setItems] = useState<RestaurantMenuItem[]>(() =>
    getRestaurantMenuItems(),
  );
  const [layout, setLayout] = useState<'grid' | 'list'>(() => {
    const state = location.state as { menuLayout?: 'grid' | 'list' } | null;
    const savedLayout = sessionStorage.getItem(MENU_LAYOUT_STORAGE_KEY);
    return state?.menuLayout ?? (savedLayout === 'list' ? 'list' : 'grid');
  });
  const hasMenu = items.length > 0;
  const handleDelete = (id: string) => {
    if (deleteRestaurantMenuItem(id)) {
      setItems((current) => current.filter((item) => item.id !== id));
    }
  };
  const handleAvailabilityChange = (id: string, isAvailable: boolean) => {
    const updated = setRestaurantMenuItemAvailability(id, isAvailable);
    if (updated) {
      setItems((current) =>
        current.map((item) => (item.id === id ? updated : item)),
      );
    }
  };
  const selectLayout = (nextLayout: 'grid' | 'list') => {
    sessionStorage.setItem(MENU_LAYOUT_STORAGE_KEY, nextLayout);
    setLayout(nextLayout);
  };

  return (
    <div className="relative flex min-h-[calc(100vh-7rem)] flex-col pb-24">
      <header className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-bold text-white sm:text-[26px]">Menu</h2>
          <p className="mt-1 text-sm text-[#777777]">Meals available</p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => selectLayout('grid')}
            aria-label="Grid view"
            aria-pressed={layout === 'grid'}
            className={`flex size-10 items-center justify-center rounded-lg text-white transition ${
              layout === 'grid' ? 'bg-primary' : 'bg-[#252525] hover:bg-[#333333]'
            }`}
          >
            <img src={gridIconSrc} alt="" className="size-5 brightness-0 invert" />
          </button>
          <button
            type="button"
            onClick={() => selectLayout('list')}
            aria-label="List view"
            aria-pressed={layout === 'list'}
            className={`flex size-10 items-center justify-center rounded-lg text-white transition ${
              layout === 'list' ? 'bg-primary' : 'bg-[#252525] hover:bg-[#333333]'
            }`}
          >
            <img src={listIconSrc} alt="" className="size-5 brightness-0 invert" />
          </button>
        </div>
      </header>

      {hasMenu ? (
        <div
          className={`mt-4 pb-4 ${
            layout === 'grid'
              ? 'grid grid-cols-2 gap-3 min-[500px]:grid-cols-3'
              : 'flex flex-col gap-3'
          }`}
        >
          {items.map((item) => (
            <MenuItemCard
              key={item.id}
              item={item}
              layout={layout}
              onDelete={handleDelete}
              onAvailabilityChange={handleAvailabilityChange}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center px-4">
          <div className="flex size-[180px] flex-col items-center justify-center rounded-full bg-[#252525] px-4 sm:size-[228px]">
            <img
              src={emptyCartSrc}
              alt=""
              className="size-[72px] object-contain sm:size-[90px]"
            />
            <p className="mt-3 text-center text-base text-[#777777]">No menu</p>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => navigate('/menu/add')}
        disabled={modalOpen}
        aria-hidden={modalOpen}
        tabIndex={modalOpen ? -1 : undefined}
        className={`fixed bottom-4 right-4 z-20 inline-flex items-center gap-2 rounded-lg bg-[#ff4b00] px-5 py-3 text-sm font-normal text-white shadow-[0px_4px_18px_rgba(255,75,0,0.45)] transition hover:bg-[#ff4b00]/90 max-[699px]:bottom-[calc(6rem+env(safe-area-inset-bottom))] max-[699px]:z-[60] sm:right-8 ${
          modalOpen ? 'pointer-events-none blur-sm opacity-20' : ''
        }`}
      >
        <Plus size={18} strokeWidth={2.5} />
        Add menu
      </button>
    </div>
  );
}
