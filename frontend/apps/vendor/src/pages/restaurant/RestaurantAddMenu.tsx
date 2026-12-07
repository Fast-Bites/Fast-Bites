import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { Plus, Trash2 } from 'lucide-react';
import {
  FormCurrencyInput,
  FormField,
  FormSelect,
  FormTextInput,
} from '@/components/FormField';
import RestaurantMenu from '@/pages/restaurant/RestaurantMenu';
import {
  addRestaurantMenuItem,
  deleteRestaurantMenuItem,
  fileToDataUrl,
  getRestaurantMenuItem,
  MENU_LAYOUT_STORAGE_KEY,
  updateRestaurantMenuItem,
  type MenuCategory,
} from '@/lib/restaurantMenuStore';
import {
  MAX_IMAGE_UPLOAD_BYTES,
  validateUploadFileSize,
} from '@/lib/uploadLimits';

const CATEGORIES = ['Food', 'Drinks', 'Desserts', 'Sides', 'Sauces'] as const satisfies readonly MenuCategory[];
type Category = MenuCategory;

const SAUCES = ['Tomato sauce', 'Pepper sauce', 'Mayonnaise', 'Ketchup'] as const;
const EXTRAS = ['Boiled egg', 'Fried plantain', 'Coleslaw', 'Salad'] as const;
const PORTION_SIZES = ['Small', 'Medium', 'Large'] as const;

function showsDuration(category: Category) {
  return category !== 'Drinks';
}

function showsAccompaniments(category: Category) {
  return category === 'Food';
}

export default function RestaurantAddMenu() {
  const navigate = useNavigate();
  const location = useLocation();
  const { menuId } = useParams<{ menuId?: string }>();
  const isEditing = Boolean(menuId);
  const locationState = location.state as { menuLayout?: 'grid' | 'list' } | null;
  const returnToMenu = () =>
    navigate('/menu', {
      state: {
        menuLayout:
          locationState?.menuLayout ??
          (sessionStorage.getItem(MENU_LAYOUT_STORAGE_KEY) === 'list' ? 'list' : 'grid'),
      },
    });
  const imageInputRef = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState<Category>('Food');
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [portionSize, setPortionSize] = useState('');
  const [duration, setDuration] = useState('');
  const [accompaniments, setAccompaniments] = useState(true);
  const [protein, setProtein] = useState('');
  const [extra, setExtra] = useState('');
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageError, setImageError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const withDuration = showsDuration(category);
  const withAccompaniments = showsAccompaniments(category);

  useEffect(() => {
    if (!menuId) return;
    const existing = getRestaurantMenuItem(menuId);
    if (!existing) {
      setNotFound(true);
      return;
    }
    setCategory(existing.category);
    setName(existing.name);
    setPrice(existing.price.replace(/[^\d.]/g, ''));
    setPortionSize(existing.portionSize ?? '');
    setDuration(existing.duration);
    setProtein(existing.protein);
    setExtra(existing.extra);
    setAccompaniments(showsAccompaniments(existing.category));
    setImagePreview(existing.image);
    setImageFile(null);
    setNotFound(false);
  }, [menuId]);

  useEffect(() => {
    return () => {
      if (imagePreview?.startsWith('blob:')) {
        URL.revokeObjectURL(imagePreview);
      }
    };
  }, [imagePreview]);

  const handleCategoryChange = (value: string) => {
    const next = value as Category;
    setCategory(next);
    if (!showsDuration(next)) {
      setDuration('');
    }
    if (!showsAccompaniments(next)) {
      setAccompaniments(false);
      setProtein('');
      setExtra('');
    } else {
      setAccompaniments(true);
    }
  };

  const handleImageSelect = (file: File | null) => {
    setImageError(null);
    if (imagePreview?.startsWith('blob:')) {
      URL.revokeObjectURL(imagePreview);
    }
    setImageFile(file);
    if (!file) {
      // Keep existing saved image when clearing a new pick during edit;
      // only clear preview if there was never a stored image.
      if (isEditing && menuId) {
        const existing = getRestaurantMenuItem(menuId);
        setImagePreview(existing?.image ?? null);
        return;
      }
      setImagePreview(null);
      return;
    }
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    try {
      const nextImage = imageFile
        ? await fileToDataUrl(imageFile)
        : imagePreview && !imagePreview.startsWith('blob:')
          ? imagePreview
          : null;

      const payload = {
        category,
        name: name.trim(),
        price: price.trim(),
        portionSize,
        duration: withDuration ? duration.trim() : '',
        protein: withAccompaniments && accompaniments ? protein : '',
        extra: withAccompaniments && accompaniments ? extra : '',
        image: nextImage,
      };

      if (isEditing && menuId) {
        const updated = updateRestaurantMenuItem(menuId, payload);
        if (!updated) {
          setNotFound(true);
          setSaving(false);
          return;
        }
      } else {
        addRestaurantMenuItem(payload);
      }
      returnToMenu();
    } catch {
      setImageError('Could not save menu image. Try again.');
      setSaving(false);
    }
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = '';
    if (!file) return;
    const validationError = validateUploadFileSize(file, MAX_IMAGE_UPLOAD_BYTES);
    if (validationError) {
      setImageError(validationError);
      return;
    }
    handleImageSelect(file);
  };

  const handleDelete = () => {
    if (menuId) deleteRestaurantMenuItem(menuId);
    returnToMenu();
  };

  if (notFound) {
    return (
      <div className="flex flex-col items-center justify-center gap-4 pt-16 text-center">
        <p className="text-base text-[#6a6a6a]">Menu item not found.</p>
        <button
          type="button"
          onClick={returnToMenu}
          className="rounded-lg bg-[#00af00] px-4 py-2 text-sm font-semibold text-white"
        >
          Back to menu
        </button>
      </div>
    );
  }

  return (
    <>
      <RestaurantMenu />
      <div className="fixed inset-y-0 left-16 right-0 z-30 flex items-center justify-center overflow-y-auto bg-black/75 p-3 min-[500px]:left-[88px] min-[700px]:left-[108px] sm:p-5">
        <form
          onSubmit={handleSubmit}
          className="mx-auto max-h-[calc(100dvh-24px)] w-full max-w-[480px] overflow-y-auto rounded-[12px] border border-[#242424] bg-[#111111] p-4 text-white shadow-[0px_12px_40px_rgba(0,0,0,0.6)] sm:max-h-[calc(100dvh-40px)] sm:p-5"
          role="dialog"
          aria-modal="true"
          aria-labelledby="menu-item-modal-title"
        >
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 id="menu-item-modal-title" className="text-xl font-bold text-white sm:text-2xl">
              {isEditing ? 'Edit menu item' : 'Add menu item'}
            </h2>
            <div className="flex shrink-0 items-center gap-4">
              <button
                type="button"
                onClick={() => navigate('/menu')}
                className="text-sm text-white transition hover:text-[#ff6930]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-md bg-[#00c800] px-4 py-2 text-sm text-white transition hover:bg-[#00b500] disabled:opacity-60"
              >
                {saving ? 'Saving…' : 'Done'}
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <FormField label="Category" required className="[&>span]:text-white">
              <FormSelect
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
                required
                style={{ colorScheme: 'dark' }}
                className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white"
              >
                {CATEGORIES.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </FormSelect>
            </FormField>

            <div>
              <p className="mb-1 text-sm font-medium text-white">Menu image</p>
              <button
                type="button"
                onClick={() => imageInputRef.current?.click()}
                className="relative flex h-[100px] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-md border border-dashed border-[#ff4b00] bg-[#3b1a0d] text-sm text-[#ff4b00]"
              >
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt=""
                    className="absolute inset-0 size-full object-cover opacity-50"
                  />
                ) : null}
                <span className="relative z-10 flex size-10 items-center justify-center rounded-full bg-[#ff4b00] text-white">
                  <Plus size={22} />
                </span>
                <span className="relative z-10">
                  {imagePreview ? 'Change image' : 'Click to upload'}
                </span>
              </button>
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleImageChange}
                aria-label="Upload menu image"
              />
              {imageError ? (
                <p className="mt-1 text-xs text-red-400" role="alert">{imageError}</p>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField label="Name" required className="[&>span]:text-white">
                <FormTextInput
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Jollof rice"
                  required
                  className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white placeholder:!text-[#b8b8b8]"
                />
              </FormField>
              <FormField label="Price" required className="[&>span]:text-white">
                <FormCurrencyInput
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0.00"
                  required
                  className="!h-11 !rounded-md !border-[#414141] !bg-[#252525]"
                />
              </FormField>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <FormField
                label="Portion size"
                labelNote="(optional)"
                className="[&>span]:text-white"
              >
                <FormSelect
                  value={portionSize}
                  onChange={(e) => setPortionSize(e.target.value)}
                  style={{ colorScheme: 'dark' }}
                  className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white"
                >
                  <option value="">Select size</option>
                  {PORTION_SIZES.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </FormSelect>
              </FormField>
              {withDuration ? (
                <FormField label="Duration" className="[&>span]:text-white">
                  <FormTextInput
                    value={duration}
                    onChange={(e) => setDuration(e.target.value)}
                    placeholder="HH:MM:SS"
                    className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white placeholder:!text-[#b8b8b8]"
                  />
                </FormField>
              ) : null}
            </div>

            {withAccompaniments ? (
              <>
                <div className="flex items-center gap-3 pt-1">
                  <label className="flex shrink-0 items-center gap-2 text-sm text-white">
                    <input
                      type="checkbox"
                      checked={accompaniments}
                      onChange={(e) => setAccompaniments(e.target.checked)}
                      className="size-4 accent-[#ff4b00]"
                    />
                    Accompaniments
                  </label>
                  <span className="h-px min-w-0 flex-1 bg-[#6a6a6a]" aria-hidden />
                </div>

                {accompaniments ? (
                  <div className="grid grid-cols-2 gap-4">
                    <FormField label="Sauce" labelNote="(optional)" className="[&>span]:text-white">
                      <FormSelect
                        value={protein}
                        onChange={(e) => setProtein(e.target.value)}
                        style={{ colorScheme: 'dark' }}
                        className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white"
                      >
                        <option value="">Select sauces</option>
                        {SAUCES.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </FormSelect>
                    </FormField>
                    <FormField label="Extra" labelNote="(optional)" className="[&>span]:text-white">
                      <FormSelect
                        value={extra}
                        onChange={(e) => setExtra(e.target.value)}
                        style={{ colorScheme: 'dark' }}
                        className="!h-11 !rounded-md !border-[#414141] !bg-[#252525] !px-3 !text-white"
                      >
                        <option value="">Select extras</option>
                        {EXTRAS.map((item) => (
                          <option key={item} value={item}>{item}</option>
                        ))}
                      </FormSelect>
                    </FormField>
                  </div>
                ) : null}
              </>
            ) : null}
          </div>

          {isEditing ? (
            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              {confirmDelete ? (
                <>
                  <span className="text-xs text-[#b8b8b8]">
                    Delete this item
                  </span>
                  <button
                    type="button"
                    onClick={handleDelete}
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
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="flex size-9 items-center justify-center rounded-full bg-[#252525] text-white transition hover:bg-[#383838]"
                  aria-label="Delete menu item"
                >
                  <Trash2 size={17} />
                </button>
              )}
            </div>
          ) : null}
        </form>
      </div>
    </>
  );
}
