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
import type { ProductDTO } from '@/types/domain';
import { formatLkr } from '@/utils/format';

export function AdminProductsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<ProductDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ProductDTO | null>(null);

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

  const openCreate = () => {
    setEditing(null);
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
    setImageUrl('/images/placeholders/diecast-studio.svg');
    setModalOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditing(p);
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
    onSuccess: (urls) => {
      if (urls[0]) setImageUrl(urls[0].url);
      showToast({ variant: 'success', title: 'Image uploaded to Cloudinary' });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Upload Failed',
        description: err.response?.data?.message || 'Check Cloudinary server config.',
      });
    },
  });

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
      images: [{ url: imageUrl, alt: name }],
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
                    className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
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
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Model Represented"
              required
              value={modelRepresented}
              onChange={(e) => setModelRepresented(e.target.value)}
            />
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={(categoriesQuery.data ?? []).map((c) => ({ label: c.name, value: c._id }))}
            />
            <Select
              label="Die-Cast Brand"
              value={brand}
              onChange={(e) => setBrand(e.target.value)}
              options={(brandsQuery.data ?? []).map((b) => ({ label: b.name, value: b._id }))}
            />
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
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <Input
              label="Discount (%)"
              type="number"
              value={discountPercent}
              onChange={(e) => setDiscountPercent(e.target.value)}
            />
            <Input
              label="Stock"
              type="number"
              required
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
            <Input
              label="Primary Image URL"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
            <div className="flex flex-col justify-end">
              <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-charcoal/20 px-4 text-xs font-semibold hover:bg-lightGrey">
                <Upload className="h-4 w-4" />
                {uploadMutation.isPending ? 'Uploading...' : 'Upload to Cloudinary'}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e: ChangeEvent<HTMLInputElement>) => {
                    if (e.target.files?.length) uploadMutation.mutate(e.target.files);
                  }}
                />
              </label>
            </div>
          </div>

          <Textarea
            label="Description"
            required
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
