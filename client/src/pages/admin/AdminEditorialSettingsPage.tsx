import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Input,
  Modal,
  SectionHeading,
  Select,
  Tabs,
  Textarea,
} from '@/components';
import { useToast } from '@/hooks/useToast';
import {
  adminCreateArticleApi,
  adminCreateFaqApi,
  adminDeleteArticleApi,
  adminDeleteFaqApi,
  adminFetchAdsApi,
  adminFetchArticleCategoriesApi,
  adminFetchArticlesApi,
  adminFetchFaqsApi,
  adminFetchMessagesApi,
  adminFetchReviewsApi,
  adminFetchSettingsApi,
  adminFetchSubscribersApi,
  adminModerateReviewApi,
  adminUpdateAdApi,
  adminUpdateArticleApi,
  adminUpdateMessageStatusApi,
  adminUpdateSettingsApi,
} from '@/services/adminApi';
import type { AdminSiteSettingsDTO } from '@/services/adminApi';
import type { ArticleDTO } from '@/types/domain';

export function AdminArticlesPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<(ArticleDTO & { status: 'draft' | 'published' }) | null>(
    null,
  );
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [contentHtml, setContentHtml] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState<'draft' | 'published'>('draft');
  const [seoTitle, setSeoTitle] = useState('');
  const [seoDescription, setSeoDescription] = useState('');

  const query = useQuery({ queryKey: ['admin-articles'], queryFn: () => adminFetchArticlesApi() });
  const catsQuery = useQuery({
    queryKey: ['admin-article-cats'],
    queryFn: adminFetchArticleCategoriesApi,
  });

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setExcerpt('');
    setContentHtml('<p></p>');
    setCategory(catsQuery.data?.[0]?._id ?? '');
    setStatus('draft');
    setSeoTitle('');
    setSeoDescription('');
    setModalOpen(true);
  };

  const openEdit = (a: ArticleDTO & { status: 'draft' | 'published' }) => {
    setEditing(a);
    setTitle(a.title);
    setExcerpt(a.excerpt);
    setContentHtml(a.contentHtml);
    setCategory(a.category?._id ?? '');
    setStatus(a.status);
    setSeoTitle(a.seoTitle);
    setSeoDescription(a.seoDescription);
    setModalOpen(true);
  };

  const saveMut = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? adminUpdateArticleApi(editing._id, payload) : adminCreateArticleApi(payload),
    onSuccess: () => {
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ['admin-articles'] });
      showToast({ variant: 'success', title: editing ? 'Article Updated' : 'Article Created' });
    },
  });

  const deleteMut = useMutation({
    mutationFn: adminDeleteArticleApi,
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin-articles'] });
      showToast({ variant: 'info', title: 'Article Deleted' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Articles | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading
          eyebrow="Editorial"
          title="Blog Articles"
          action={
            <Button variant="primary" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              New Article
            </Button>
          }
        />
        <DataTable
          columns={[
            { key: 'title', header: 'Title', render: (a) => <strong>{a.title}</strong> },
            { key: 'cat', header: 'Category', render: (a) => a.category?.name ?? '-' },
            {
              key: 'status',
              header: 'Status',
              render: (a) => (
                <Badge variant={a.status === 'published' ? 'success' : 'warning'}>{a.status}</Badge>
              ),
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (a) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(a)}
                    aria-label={`Edit ${a.title}`}
                    className="rounded-lg p-1.5 hover:bg-lightGrey"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(a._id)}
                    aria-label={`Delete ${a.title}`}
                    className="rounded-lg p-1.5 text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
          rows={query.data?.items ?? []}
          rowKey={(a) => a._id}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Article' : 'New Article'}
        size="xl"
      >
        <form
          onSubmit={(e: FormEvent) => {
            e.preventDefault();
            saveMut.mutate({
              title,
              excerpt,
              contentHtml,
              category,
              status,
              seoTitle,
              seoDescription,
              featuredImage: '/images/placeholders/editorial-studio.svg',
            });
          }}
          className="space-y-4"
        >
          <Input label="Title" required value={title} onChange={(e) => setTitle(e.target.value)} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Select
              label="Category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              options={(catsQuery.data ?? []).map((c) => ({ label: c.name, value: c._id }))}
            />
            <Select
              label="Publish Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as 'draft' | 'published')}
              options={[
                { label: 'Draft', value: 'draft' },
                { label: 'Published', value: 'published' },
              ]}
            />
          </div>
          <Textarea
            label="Excerpt"
            required
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
          />
          <Textarea
            label="HTML Content (Sanitized server-side)"
            rows={8}
            required
            value={contentHtml}
            onChange={(e) => setContentHtml(e.target.value)}
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Input
              label="SEO Title"
              value={seoTitle}
              onChange={(e) => setSeoTitle(e.target.value)}
            />
            <Input
              label="SEO Description"
              value={seoDescription}
              onChange={(e) => setSeoDescription(e.target.value)}
            />
          </div>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saveMut.isPending}>
              Save Article
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
        title="Delete Article?"
        message="This permanently removes the article."
      />
    </>
  );
}

export function AdminContentSettingsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();

  const settingsQuery = useQuery({ queryKey: ['admin-settings'], queryFn: adminFetchSettingsApi });
  const reviewsQuery = useQuery({ queryKey: ['admin-reviews'], queryFn: adminFetchReviewsApi });
  const subsQuery = useQuery({
    queryKey: ['admin-subscribers'],
    queryFn: adminFetchSubscribersApi,
  });

  const [form, setForm] = useState<AdminSiteSettingsDTO | null>(null);

  useEffect(() => {
    if (settingsQuery.data) {
      setForm(settingsQuery.data);
    }
  }, [settingsQuery.data]);

  const saveSettingsMut = useMutation({
    mutationFn: adminUpdateSettingsApi,
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-settings'] });
      void qc.invalidateQueries({ queryKey: ['public-settings'] });
      showToast({ variant: 'success', title: 'Site Settings Saved' });
    },
  });

  const modReviewMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'approved' | 'rejected' }) =>
      adminModerateReviewApi(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-reviews'] });
      showToast({ variant: 'success', title: 'Review Updated' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Settings &amp; Content | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Configuration" title="Content, Reviews &amp; Settings" />
        <Tabs
          items={[
            {
              id: 'settings',
              label: 'Store, Payment & Delivery Settings',
              content: form ? (
                <Card>
                  <form
                    onSubmit={(e: FormEvent) => {
                      e.preventDefault();
                      saveSettingsMut.mutate(form);
                    }}
                    className="space-y-6"
                  >
                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Store Name"
                        value={form.storeName}
                        onChange={(e) => setForm({ ...form, storeName: e.target.value })}
                      />
                      <Input
                        label="Contact Email"
                        value={form.contactEmail}
                        onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                      />
                      <Input
                        label="Contact Phone"
                        value={form.contactPhone}
                        onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
                      />
                      <Input
                        label="Store Address"
                        value={form.storeAddress}
                        onChange={(e) => setForm({ ...form, storeAddress: e.target.value })}
                      />
                      <Input
                        label="Flat Delivery Fee (LKR)"
                        type="number"
                        value={String(form.deliveryFeeRules.flatFeeLkr)}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            deliveryFeeRules: {
                              ...form.deliveryFeeRules,
                              flatFeeLkr: Number(e.target.value),
                            },
                          })
                        }
                      />
                      <Input
                        label="Free Delivery Threshold (LKR)"
                        type="number"
                        value={String(form.deliveryFeeRules.freeDeliveryThresholdLkr)}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            deliveryFeeRules: {
                              ...form.deliveryFeeRules,
                              freeDeliveryThresholdLkr: Number(e.target.value),
                            },
                          })
                        }
                      />
                    </div>

                    <div className="space-y-2 rounded-xl bg-lightGrey p-4 text-sm">
                      <p className="font-semibold">Payment Methods</p>
                      <div className="flex flex-wrap gap-5">
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.paymentMethods.codEnabled}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                paymentMethods: {
                                  ...form.paymentMethods,
                                  codEnabled: e.target.checked,
                                },
                              })
                            }
                          />
                          Cash on Delivery
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.paymentMethods.bankTransferEnabled}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                paymentMethods: {
                                  ...form.paymentMethods,
                                  bankTransferEnabled: e.target.checked,
                                },
                              })
                            }
                          />
                          Bank Transfer
                        </label>
                        <label className="inline-flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={form.paymentMethods.payhereEnabled}
                            onChange={(e) =>
                              setForm({
                                ...form,
                                paymentMethods: {
                                  ...form.paymentMethods,
                                  payhereEnabled: e.target.checked,
                                },
                              })
                            }
                          />
                          PayHere Gateway
                        </label>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <Input
                        label="Hero Heading"
                        value={form.homepageContent.heroTitle}
                        onChange={(e) =>
                          setForm({
                            ...form,
                            homepageContent: { ...form.homepageContent, heroTitle: e.target.value },
                          })
                        }
                      />
                      <Input
                        label="AdSense Publisher ID (ca-pub-...)"
                        value={form.adsensePublisherId}
                        onChange={(e) => setForm({ ...form, adsensePublisherId: e.target.value })}
                      />
                    </div>

                    <Button type="submit" variant="primary" isLoading={saveSettingsMut.isPending}>
                      Save Settings
                    </Button>
                  </form>
                </Card>
              ) : null,
            },
            {
              id: 'reviews',
              label: 'Review Moderation',
              content: (
                <DataTable
                  columns={[
                    { key: 'prod', header: 'Product', render: (r) => r.product?.name ?? '-' },
                    { key: 'user', header: 'Buyer', render: (r) => r.user?.name ?? '-' },
                    { key: 'rating', header: 'Rating', render: (r) => `${r.rating}/5` },
                    { key: 'title', header: 'Headline', render: (r) => r.title },
                    {
                      key: 'status',
                      header: 'Status',
                      render: (r) => (
                        <Badge variant={r.status === 'approved' ? 'success' : 'warning'}>
                          {r.status}
                        </Badge>
                      ),
                    },
                    {
                      key: 'actions',
                      header: 'Moderate',
                      render: (r) => (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => modReviewMut.mutate({ id: r._id, status: 'approved' })}
                          >
                            Approve
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => modReviewMut.mutate({ id: r._id, status: 'rejected' })}
                          >
                            Reject
                          </Button>
                        </div>
                      ),
                    },
                  ]}
                  rows={reviewsQuery.data ?? []}
                  rowKey={(r) => r._id}
                  emptyMessage="No customer reviews pending moderation."
                />
              ),
            },
            {
              id: 'subscribers',
              label: 'Newsletter Subscribers',
              content: (
                <DataTable
                  columns={[
                    { key: 'email', header: 'Email', render: (s) => s.email },
                    {
                      key: 'date',
                      header: 'Subscribed',
                      render: (s) => new Date(s.subscribedAt).toLocaleDateString(),
                    },
                  ]}
                  rows={subsQuery.data ?? []}
                  rowKey={(s) => s._id}
                  emptyMessage="No newsletter subscribers yet."
                />
              ),
            },
          ]}
        />
      </div>
    </>
  );
}

export function AdminFaqsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [category, setCategory] = useState('General');
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const query = useQuery({ queryKey: ['admin-faqs'], queryFn: adminFetchFaqsApi });
  const createMut = useMutation({
    mutationFn: () => adminCreateFaqApi({ question, answer, category }),
    onSuccess: () => {
      setQuestion('');
      setAnswer('');
      void qc.invalidateQueries({ queryKey: ['admin-faqs'] });
      showToast({ variant: 'success', title: 'FAQ Added' });
    },
  });
  const deleteMut = useMutation({
    mutationFn: adminDeleteFaqApi,
    onSuccess: () => {
      setDeleteId(null);
      void qc.invalidateQueries({ queryKey: ['admin-faqs'] });
      showToast({ variant: 'info', title: 'FAQ Removed' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin FAQs | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Support" title="Frequently Asked Questions" />
        <Card>
          <form
            onSubmit={(e: FormEvent) => {
              e.preventDefault();
              createMut.mutate();
            }}
            className="space-y-3"
          >
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                label="Question"
                required
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
              />
              <Input
                label="Category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </div>
            <Textarea
              label="Answer"
              required
              value={answer}
              onChange={(e) => setAnswer(e.target.value)}
            />
            <Button type="submit" variant="primary" isLoading={createMut.isPending}>
              Add FAQ
            </Button>
          </form>
        </Card>
        <DataTable
          columns={[
            { key: 'cat', header: 'Category', render: (f) => <Badge>{f.category}</Badge> },
            { key: 'q', header: 'Question', render: (f) => <strong>{f.question}</strong> },
            {
              key: 'act',
              header: 'Delete',
              render: (f) => (
                <button
                  type="button"
                  onClick={() => setDeleteId(f._id)}
                  className="text-red-700"
                  aria-label={`Delete FAQ ${f.question}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(f) => f._id}
        />
        <ConfirmDialog
          isOpen={Boolean(deleteId)}
          onClose={() => setDeleteId(null)}
          onConfirm={() => deleteId && deleteMut.mutate(deleteId)}
          title="Delete FAQ?"
          message="Remove this FAQ from the public help center?"
        />
      </div>
    </>
  );
}

export function AdminAdsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const query = useQuery({ queryKey: ['admin-ads'], queryFn: adminFetchAdsApi });

  const updateMut = useMutation({
    mutationFn: ({
      id,
      adUnitId,
      enabled,
      minHeightPx,
    }: {
      id: string;
      adUnitId: string;
      enabled: boolean;
      minHeightPx: number;
    }) => adminUpdateAdApi(id, { adUnitId, enabled, minHeightPx }),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-ads'] });
      void qc.invalidateQueries({ queryKey: ['ad-placements'] });
      showToast({ variant: 'success', title: 'Ad Slot Updated' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Advertising | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading
          eyebrow="Monetisation"
          title="AdSense Placements"
          subtitle="Toggle individual ad slots and assign AdSense Ad Unit IDs. Checkout, login, and account pages never display ads."
        />
        <DataTable
          columns={[
            { key: 'slot', header: 'Slot Key', render: (a) => <code>{a.slotKey}</code> },
            { key: 'page', header: 'Page Type', render: (a) => <Badge>{a.pageType}</Badge> },
            { key: 'label', header: 'Location', render: (a) => a.label },
            {
              key: 'unit',
              header: 'Ad Unit ID',
              render: (a) => (
                <input
                  type="text"
                  defaultValue={a.adUnitId}
                  placeholder="1234567890"
                  aria-label={`Ad unit ID for ${a.slotKey}`}
                  onBlur={(e) => {
                    if (e.target.value !== a.adUnitId) {
                      updateMut.mutate({
                        id: a._id,
                        adUnitId: e.target.value,
                        enabled: a.enabled,
                        minHeightPx: a.minHeightPx,
                      });
                    }
                  }}
                  className="h-9 w-36 rounded-lg border border-charcoal/20 px-2 text-xs"
                />
              ),
            },
            {
              key: 'enabled',
              header: 'Enabled',
              render: (a) => (
                <Button
                  size="sm"
                  variant={a.enabled ? 'secondary' : 'outline'}
                  onClick={() =>
                    updateMut.mutate({
                      id: a._id,
                      adUnitId: a.adUnitId,
                      enabled: !a.enabled,
                      minHeightPx: a.minHeightPx,
                    })
                  }
                >
                  {a.enabled ? 'Enabled' : 'Disabled'}
                </Button>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(a) => a._id}
        />
      </div>
    </>
  );
}

export function AdminMessagesPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const query = useQuery({ queryKey: ['admin-messages'], queryFn: adminFetchMessagesApi });

  const statusMut = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'new' | 'read' | 'replied' }) =>
      adminUpdateMessageStatusApi(id, status),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['admin-messages'] });
      showToast({ variant: 'success', title: 'Message Status Updated' });
    },
  });

  return (
    <>
      <Helmet>
        <title>Admin Messages | Mini Car World</title>
      </Helmet>
      <div className="space-y-6">
        <SectionHeading eyebrow="Inbox" title="Contact Messages" />
        <DataTable
          columns={[
            {
              key: 'sender',
              header: 'From',
              render: (m) => (
                <div>
                  <strong>{m.name}</strong>
                  <p className="text-xs text-charcoal/60">{m.email}</p>
                </div>
              ),
            },
            { key: 'subject', header: 'Subject', render: (m) => m.subject },
            {
              key: 'msg',
              header: 'Message',
              render: (m) => <span className="text-xs">{m.message}</span>,
            },
            {
              key: 'status',
              header: 'Status',
              render: (m) => (
                <select
                  aria-label={`Status for ${m.subject}`}
                  value={m.status}
                  onChange={(e) =>
                    statusMut.mutate({
                      id: m._id,
                      status: e.target.value as 'new' | 'read' | 'replied',
                    })
                  }
                  className="rounded-lg border border-charcoal/20 bg-surfaceWhite px-2 py-1 text-xs"
                >
                  <option value="new">New</option>
                  <option value="read">Read</option>
                  <option value="replied">Replied</option>
                </select>
              ),
            },
          ]}
          rows={query.data ?? []}
          rowKey={(m) => m._id}
          emptyMessage="No contact messages received yet."
        />
      </div>
    </>
  );
}
