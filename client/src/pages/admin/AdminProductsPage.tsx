import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Badge,
  Button,
  ConfirmDialog,
  DataTable,
  Input,
  Modal,
  Pagination,
  SectionHeading,
  Select,
  Textarea,
} from '@/components';
import { useToast } from '@/hooks/useToast';
import {
  adminCreateBrandApi,
  adminCreateProductApi,
  adminDeleteProductApi,
  adminFetchBrandsApi,
  adminFetchCategoriesApi,
  adminFetchManufacturersApi,
  adminFetchProductsApi,
  adminUpdateProductApi,
  adminUploadImagesApi,
} from '@/services/adminApi';
import type { ApiEnvelope } from '@/services/api';
import type { BrandDTO, ProductDTO } from '@/types/domain';
import { formatLkr } from '@/utils/format';

const MAX_IMAGE_FILE_SIZE_BYTES = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export function AdminProductsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);
  const [newBrandName, setNewBrandName] = useState('');

  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState('');
  const [vehicleManufacturer, setVehicleManufacturer] = useState('');
  const [modelRepresented, setModelRepresented] = useState('');
  const [scale, setScale] = useState('1:18');
  const [price, setPrice] = useState('0');
  const [discountPercent, setDiscountPercent] = useState('0');
  const [stock, setStock] = useState('1');
  const [condition, setCondition] = useState('New');
  const [colour, setColour] = useState('');
  const [featured, setFeatured] = useState(false);
  const [imageUrl, setImageUrl] = useState('/images/placeholders/diecast-studio.svg');
  const [imageFileName, setImageFileName] = useState('');

  const productsQuery = useQuery({
    queryKey: ['admin-products', q, page],
    queryFn: () => adminFetchProductsApi({ q: q || undefined, page }),
  });
  const categoriesQuery = useQuery({
    queryKey: ['admin-categories'],
    queryFn: adminFetchCategoriesApi,
  });
  const brandsQuery = useQuery({ queryKey: ['admin-brands'], queryFn: adminFetchBrandsApi });
  const mfgQuery = useQuery({
    queryKey: ['admin-manufacturers'],
    queryFn: adminFetchManufacturersApi,
  });

  const addBrandMutation = useMutation({
    mutationFn: (brandName: string) => adminCreateBrandApi({ name: brandName }),
    onSuccess: (createdBrand) => {
      qc.setQueryData<BrandDTO[]>(['admin-brands'], (brands) =>
        [...(brands ?? []), createdBrand].sort((a, b) => a.name.localeCompare(b.name)),
      );
      setBrand(createdBrand._id);
      setNewBrandName('');
      showToast({ variant: 'success', title: 'Brand Added', description: createdBrand.name });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Brand Could Not Be Added',
        description: err.response?.data?.message || 'Check the brand name and try again.',
      });
    },
  });

  const addBrand = () => {
    const trimmedName = newBrandName.trim();
    if (trimmedName.length < 2 || !brandsQuery.data) return;

    const existingBrand = brandsQuery.data?.find(
      (item) => item.name.trim().toLocaleLowerCase() === trimmedName.toLocaleLowerCase(),
    );
    if (existingBrand) {
      setBrand(existingBrand._id);
      setNewBrandName('');
      showToast({
        variant: 'info',
        title: 'Existing Brand Selected',
        description: existingBrand.name,
      });
      return;
    }

    addBrandMutation.mutate(trimmedName);
  };

  const openCreate = () => {
    setEditing(null);
    setNewBrandName('');
    setName('');
    setDescription('');
    setBrand(brandsQuery.data?.[0]?._id ?? '');
    setCategory(categoriesQuery.data?.[0]?._id ?? '');
    setVehicleManufacturer('');
    setModelRepresented('');
    setScale('1:18');
    setPrice('15000');
    setDiscountPercent('0');
    setStock('5');
    setCondition('New');
    setColour('');
    setFeatured(false);
    setImageUrl('');
    setImageFileName('');
    setModalOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditing(p);
    setNewBrandName('');
    setName(p.name);
    setDescription(p.description);
    setBrand(p.brand?._id ?? '');
    setCategory(p.category?._id ?? '');
    setVehicleManufacturer(p.vehicleManufacturer?._id ?? '');
    setModelRepresented(p.modelRepresented);
    setScale(p.scale);
    setPrice(String(p.price));
    setDiscountPercent(String(p.discountPercent));
    setStock(String(p.stock));
    setCondition(p.condition);
    setColour(p.colour);
    setFeatured(p.featured);
    setImageUrl(p.images[0]?.url ?? '/images/placeholders/diecast-studio.svg');
    setImageFileName('');
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? adminUpdateProductApi(editing._id, payload) : adminCreateProductApi(payload),
    onSuccess: () => {
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
      showToast({ variant: 'success', title: editing ? 'Product Updated' : 'Product Created' });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err.response?.data?.message || 'Check product fields.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => adminDeleteProductApi(id),
    onSuccess: () => {
      setDeleteTarget(null);
      void qc.invalidateQueries({ queryKey: ['admin-products'] });
      showToast({ variant: 'info', title: 'Product Deleted' });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: adminUploadImagesApi,
    onSuccess: (urls, files) => {
      if (urls[0]) {
        setImageUrl(urls[0].url);
        setImageFileName(Array.from(files)[0]?.name ?? '');
      }
      showToast({ variant: 'success', title: 'Product image uploaded' });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Upload Failed',
        description: err.response?.data?.message || 'Check Cloudinary server config.',
      });
    },
  });

  const handleImageSelection = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    if (!file) return;

    if (file.size > MAX_IMAGE_FILE_SIZE_BYTES) {
      showToast({
        variant: 'error',
        title: 'Image is too large',
        description: 'Choose an image that is 4 MB or smaller.',
      });
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      showToast({
        variant: 'error',
        title: 'Unsupported image format',
        description: 'Choose a JPEG, PNG, or WebP image.',
      });
      return;
    }

    uploadMutation.mutate([file]);
  };

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    saveMutation.mutate({
      name,
      description,
      brand,
      category,
      vehicleManufacturer: vehicleManufacturer || null,
      modelRepresented,
      scale,
      price: Number(price),
      discountPercent: Number(discountPercent),
      stock: Number(stock),
      condition,
      colour,
      featured,
      images: imageUrl ? [{ url: imageUrl, alt: name }] : [],
    });
  };

  return (
    <>
      <Helmet>
        <title>Admin Products | Mini Car World</title>
      </Helmet>

      <div className="space-y-6">
        <SectionHeading
          eyebrow="Catalog"
          title="Miniature Car Products"
          action={
            <Button variant="primary" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Product
            </Button>
          }
        />

        <div className="max-w-sm">
          <Input
            label="Search products"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search by model name..."
          />
        </div>

        <DataTable
          columns={[
            { key: 'name', header: 'Name', render: (p) => <strong>{p.name}</strong> },
            { key: 'brand', header: 'Brand', render: (p) => p.brand?.name ?? '-' },
            { key: 'scale', header: 'Scale', render: (p) => <Badge>{p.scale}</Badge> },
            { key: 'price', header: 'Price', render: (p) => formatLkr(p.price) },
            {
              key: 'stock',
              header: 'Stock',
              render: (p) => (
                <Badge variant={p.stock <= 3 ? 'warning' : 'success'}>{p.stock}</Badge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (p) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    aria-label={`Edit ${p.name}`}
                    className="rounded-lg p-1.5 text-charcoal hover:bg-lightGrey"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(p)}
                    aria-label={`Delete ${p.name}`}
                    className="rounded-lg p-1.5 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
          rows={productsQuery.data?.items ?? []}
          rowKey={(p) => p._id}
        />

        <Pagination
          page={productsQuery.data?.meta?.page ?? page}
          totalPages={productsQuery.data?.meta?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'Create Miniature Product'}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="Product Name"
              required
              minLength={2}
              maxLength={160}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Model Represented"
              required
              minLength={1}
              maxLength={160}
              value={modelRepresented}
              onChange={(e) => setModelRepresented(e.target.value)}
            />
            <Select
              label="Category"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={(categoriesQuery.data ?? []).map((c) => ({ label: c.name, value: c._id }))}
            />
            <div className="space-y-3">
              <Select
                label="Die-Cast Brand"
                required
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                options={(brandsQuery.data ?? []).map((b) => ({ label: b.name, value: b._id }))}
              />
              <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                <Input
                  label="Or add a new die-cast brand"
                  minLength={2}
                  maxLength={80}
                  value={newBrandName}
                  onChange={(e) => setNewBrandName(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addBrand();
                    }
                  }}
                  placeholder="Type a brand name"
                />
                <Button
                  type="button"
                  variant="outline"
                  isLoading={addBrandMutation.isPending}
                  disabled={
                    newBrandName.trim().length < 2 ||
                    !brandsQuery.data ||
                    addBrandMutation.isPending
                  }
                  onClick={addBrand}
                  leftIcon={<Plus className="h-4 w-4" />}
                >
                  Add Brand
                </Button>
              </div>
            </div>
            <Select
              label="Vehicle Manufacturer"
              value={vehicleManufacturer}
              placeholderOption="None / Independent"
              onChange={(e) => setVehicleManufacturer(e.target.value)}
              options={(mfgQuery.data ?? []).map((m) => ({ label: m.name, value: m._id }))}
            />
            <Select
              label="Scale"
              value={scale}
              onChange={(e) => setScale(e.target.value)}
              options={[
                { label: '1:18', value: '1:18' },
                { label: '1:24', value: '1:24' },
                { label: '1:43', value: '1:43' },
                { label: '1:64', value: '1:64' },
              ]}
            />
            <Input
              label="Price (LKR)"
              type="number"
              required
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Discount (%)"
              type="number"
              min={0}
              max={95}
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
            />
            <Input
              label="Stock"
              type="number"
              required
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
            />
            <Select
              label="Condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value)}
              options={[
                { label: 'New', value: 'New' },
                { label: 'Mint Boxed', value: 'Mint Boxed' },
                { label: 'Pre-Owned', value: 'Pre-Owned' },
                { label: 'Limited Edition', value: 'Limited Edition' },
              ]}
            />
            <Input label="Colour" value={colour} onChange={(e) => setColour(e.target.value)} />
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-sm font-medium">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Featured on Homepage
              </label>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="space-y-3">
              <div>
                <p className="text-sm font-medium text-charcoal">Product Image</p>
                <p className="mt-1 text-xs text-mutedInk">JPEG, PNG, or WebP · 4 MB maximum</p>
              </div>
              <label className="inline-flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-charcoal/20 px-4 text-xs font-semibold hover:bg-lightGrey">
                <Upload className="h-4 w-4" />
                {uploadMutation.isPending ? 'Uploading...' : 'Choose Image'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  aria-label="Choose product image"
                  disabled={uploadMutation.isPending}
                  onChange={handleImageSelection}
                />
              </label>
            </div>
            <div className="flex flex-col justify-center gap-2">
              {imageFileName && (
                <p className="truncate text-sm text-mutedInk">Uploaded: {imageFileName}</p>
              )}
              {imageUrl && (
                <img
                  src={imageUrl}
                  alt={`Product image preview for ${name || 'new product'}`}
                  className="h-28 w-28 rounded-lg border border-charcoal/10 object-cover"
                />
              )}
            </div>
          </div>

          <Textarea
            label="Description"
            required
            minLength={5}
            maxLength={10000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saveMutation.isPending}>
              {editing ? 'Save Changes' : 'Create Product'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        title="Delete Product?"
        message={`Remove "${deleteTarget?.name ?? ''}" from the catalog?`}
        confirmLabel="Delete"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
}
