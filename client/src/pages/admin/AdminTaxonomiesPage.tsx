import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import { Button, Card, ConfirmDialog, DataTable, Input, SectionHeading } from '@/components';
import { useToast } from '@/hooks/useToast';
import {
  adminCreateBrandApi,
  adminCreateCategoryApi,
  adminCreateManufacturerApi,
  adminDeleteBrandApi,
  adminDeleteCategoryApi,
  adminDeleteManufacturerApi,
  adminFetchBrandsApi,
  adminFetchCategoriesApi,
  adminFetchManufacturersApi,
} from '@/services/adminApi';

export function AdminCategoriesPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({ queryKey: ['admin-categories'], queryFn: adminFetchCategoriesApi });
  const createMut = useMutation({
    mutationFn: () => adminCreateCategoryApi({ name, description }),
    onSuccess: () => {
      setName('');
      setDescription('');
      void qc.invalidateQueries({ queryKey: ['admin-categories'] });
      showToast({ variant: 'success', title: 'Category Added' });
    },
  });
  const deleteMut = useMutation({
    mutationFn: adminDeleteCategoryApi,
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin-categories'] });
      showToast({ variant: 'info', title: 'Category Deleted' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Categories | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Taxonomy" title="Product Categories" />
        <Card>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="grid gap-3 sm:grid-cols-3"
          >
            <Input
              label="Name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="flex items-end">
              <Button
                type="submit"
                variant="primary"
                isLoading={createMut.isPending}
                leftIcon={<Plus className="h-4 w-4" />}
              >
                Add Category
              </Button>
            </div>
          </form>
        </Card>
        <DataTable
          columns={[
            { key: 'name', header: 'Name', render: (c) => <strong>{c.name}</strong> },
            { key: 'slug', header: 'Slug', render: (c) => <code>{c.slug}</code> },
            { key: 'desc', header: 'Description', render: (c) => c.description },
            {
              key: 'actions',
              header: 'Actions',
              render: (c) => (
                <button
                  type="button"
                  onClick={() => setDeleteId(c._id)}
                  className="text-red-700 hover:text-red-900 dark:text-red-400 dark:hover:text-red-300"
                  aria-label={`Delete ${c.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(c) => c._id}
        />
        <ConfirmDialog
          isOpen={Boolean(deleteId)}
          onClose={() => setDeleteId(null)}
          onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
          title="Delete Category?"
          message="This removes the category from Admin taxonomy."
        />
      </div>
    </>
  );
}

export function AdminBrandsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({ queryKey: ['admin-brands'], queryFn: adminFetchBrandsApi });
  const createMut = useMutation({
    mutationFn: () => adminCreateBrandApi({ name, country }),
    onSuccess: () => {
      setName('');
      setCountry('');
      void qc.invalidateQueries({ queryKey: ['admin-brands'] });
      showToast({ variant: 'success', title: 'Brand Added' });
    },
  });
  const deleteMut = useMutation({
    mutationFn: adminDeleteBrandApi,
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin-brands'] });
      showToast({ variant: 'info', title: 'Brand Deleted' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Brands | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Die-Cast Makers" title="Brands" />
        <Card>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="grid gap-3 sm:grid-cols-3"
          >
            <Input
              label="Brand Name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Country"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <div className="flex items-end">
              <Button type="submit" variant="primary" isLoading={createMut.isPending}>
                Add Brand
              </Button>
            </div>
          </form>
        </Card>
        <DataTable
          columns={[
            { key: 'name', header: 'Name', render: (b) => <strong>{b.name}</strong> },
            { key: 'slug', header: 'Slug', render: (b) => <code>{b.slug}</code> },
            { key: 'country', header: 'Country', render: (b) => b.country },
            {
              key: 'actions',
              header: 'Actions',
              render: (b) => (
                <button
                  type="button"
                  onClick={() => setDeleteId(b._id)}
                  className="text-red-700 dark:text-red-400"
                  aria-label={`Delete ${b.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(b) => b._id}
        />
        <ConfirmDialog
          isOpen={Boolean(deleteId)}
          onClose={() => setDeleteId(null)}
          onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
          title="Delete Brand?"
          message="This removes the die-cast brand."
        />
      </div>
    </>
  );
}

export function AdminManufacturersPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [country, setCountry] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ['admin-manufacturers'],
    queryFn: adminFetchManufacturersApi,
  });
  const createMut = useMutation({
    mutationFn: () => adminCreateManufacturerApi({ name, country }),
    onSuccess: () => {
      setName('');
      setCountry('');
      void qc.invalidateQueries({ queryKey: ['admin-manufacturers'] });
      showToast({ variant: 'success', title: 'Manufacturer Added' });
    },
  });
  const deleteMut = useMutation({
    mutationFn: adminDeleteManufacturerApi,
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin-manufacturers'] });
      showToast({ variant: 'info', title: 'Manufacturer Deleted' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Manufacturers | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Automakers" title="Real Car Manufacturers" />
        <Card>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="grid gap-3 sm:grid-cols-3"
          >
            <Input
              label="Manufacturer Name"
              required
              minLength={2}
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <Input
              label="Country"
              required
              minLength={2}
              maxLength={80}
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            />
            <div className="flex items-end">
              <Button type="submit" variant="primary" isLoading={createMut.isPending}>
                Add Manufacturer
              </Button>
            </div>
          </form>
        </Card>
        <DataTable
          columns={[
            { key: 'name', header: 'Name', render: (m) => <strong>{m.name}</strong> },
            { key: 'slug', header: 'Slug', render: (m) => <code>{m.slug}</code> },
            { key: 'country', header: 'Country', render: (m) => m.country },
            {
              key: 'actions',
              header: 'Actions',
              render: (m) => (
                <button
                  type="button"
                  onClick={() => setDeleteId(m._id)}
                  className="text-red-700 dark:text-red-400"
                  aria-label={`Delete ${m.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(m) => m._id}
        />
        <ConfirmDialog
          isOpen={Boolean(deleteId)}
          onClose={() => setDeleteId(null)}
          onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
          title="Delete Manufacturer?"
          message="This removes the automaker record."
        />
      </div>
    </>
  );
}
