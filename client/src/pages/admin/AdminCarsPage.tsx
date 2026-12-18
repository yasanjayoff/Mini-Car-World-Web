import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AxiosError } from 'axios';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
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
  adminCreateCarApi,
  adminDeleteCarApi,
  adminFetchCarsApi,
  adminFetchManufacturersApi,
  adminUpdateCarApi,
} from '@/services/adminApi';
import type { ApiEnvelope } from '@/services/api';
import type { RealCarDTO } from '@/types/domain';

function toNullableNum(val: string): number | null {
  const trimmed = val.trim();
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function toNullableStr(val: string): string | null {
  const trimmed = val.trim();
  return trimmed ? trimmed : null;
}

export function AdminCarsPage() {
  const qc = useQueryClient();
  const { showToast } = useToast();
  const [q, setQ] = useState('');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<RealCarDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<RealCarDTO | null>(null);

  const [manufacturer, setManufacturer] = useState('');
  const [model, setModel] = useState('');
  const [generation, setGeneration] = useState('');
  const [yearStart, setYearStart] = useState('2022');
  const [yearEnd, setYearEnd] = useState('');
  const [vehicleCategory, setVehicleCategory] = useState('Sports Car');
  const [overview, setOverview] = useState('');
  const [engineType, setEngineType] = useState('');
  const [maxPowerHp, setMaxPowerHp] = useState('');
  const [maxTorqueNm, setMaxTorqueNm] = useState('');
  const [zeroToHundredSec, setZeroToHundredSec] = useState('');
  const [topSpeedKmh, setTopSpeedKmh] = useState('');
  const [transmission, setTransmission] = useState('');
  const [drivetrain, setDrivetrain] = useState('');
  const [kerbWeightKg, setKerbWeightKg] = useState('');
  const [sourceTitle, setSourceTitle] = useState('');
  const [sourceUrl, setSourceUrl] = useState('');

  const carsQuery = useQuery({
    queryKey: ['admin-cars', q, page],
    queryFn: () => adminFetchCarsApi({ q: q || undefined, page }),
  });
  const mfgQuery = useQuery({
    queryKey: ['admin-manufacturers'],
    queryFn: adminFetchManufacturersApi,
  });

  const openCreate = () => {
    setEditing(null);
    setManufacturer(mfgQuery.data?.[0]?._id ?? '');
    setModel('');
    setGeneration('');
    setYearStart('2023');
    setYearEnd('');
    setVehicleCategory('Sports Car');
    setOverview('');
    setEngineType('');
    setMaxPowerHp('');
    setMaxTorqueNm('');
    setZeroToHundredSec('');
    setTopSpeedKmh('');
    setTransmission('');
    setDrivetrain('');
    setKerbWeightKg('');
    setSourceTitle('');
    setSourceUrl('');
    setModalOpen(true);
  };

  const openEdit = (car: RealCarDTO) => {
    setEditing(car);
    setManufacturer(car.manufacturer?._id ?? '');
    setModel(car.model);
    setGeneration(car.generation);
    setYearStart(String(car.productionYears.start));
    setYearEnd(car.productionYears.end ? String(car.productionYears.end) : '');
    setVehicleCategory(car.vehicleCategory);
    setOverview(car.overview);
    setEngineType(car.engine.type ?? '');
    setMaxPowerHp(car.engine.maxPowerHp !== null ? String(car.engine.maxPowerHp) : '');
    setMaxTorqueNm(car.engine.maxTorqueNm !== null ? String(car.engine.maxTorqueNm) : '');
    setZeroToHundredSec(
      car.performance.zeroToHundredSec !== null ? String(car.performance.zeroToHundredSec) : '',
    );
    setTopSpeedKmh(car.performance.topSpeedKmh !== null ? String(car.performance.topSpeedKmh) : '');
    setTransmission(car.performance.transmission ?? '');
    setDrivetrain(car.performance.drivetrain ?? '');
    setKerbWeightKg(
      car.dimensions.kerbWeightKg !== null ? String(car.dimensions.kerbWeightKg) : '',
    );
    setSourceTitle(car.engine.sources[0]?.title ?? '');
    setSourceUrl(car.engine.sources[0]?.url ?? '');
    setModalOpen(true);
  };

  const saveMutation = useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      editing ? adminUpdateCarApi(editing._id, payload) : adminCreateCarApi(payload),
    onSuccess: () => {
      setModalOpen(false);
      void qc.invalidateQueries({ queryKey: ['admin-cars'] });
      showToast({ variant: 'success', title: editing ? 'Real Car Updated' : 'Real Car Created' });
    },
    onError: (err: AxiosError<ApiEnvelope<null>>) => {
      showToast({
        variant: 'error',
        title: 'Save Failed',
        description: err.response?.data?.message || 'Check required fields and source URL.',
      });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: adminDeleteCarApi,
    onSuccess: () => {
      setDeleteTarget(null);
      void qc.invalidateQueries({ queryKey: ['admin-cars'] });
      showToast({ variant: 'info', title: 'Real Car Deleted' });
    },
  });

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    if (yearEnd && Number(yearEnd) < Number(yearStart)) {
      showToast({
        variant: 'error',
        title: 'Invalid production years',
        description: 'The end year must be the same as or later than the start year.',
      });
      return;
    }
    if (Boolean(sourceTitle.trim()) !== Boolean(sourceUrl.trim())) {
      showToast({
        variant: 'error',
        title: 'Incomplete source',
        description: 'Enter both the cited source title and its URL.',
      });
      return;
    }
    const sources =
      sourceTitle.trim() && sourceUrl.trim()
        ? [
            {
              title: sourceTitle.trim(),
              url: sourceUrl.trim(),
              accessedAt: new Date().toISOString().slice(0, 10),
            },
          ]
        : [];

    saveMutation.mutate({
      manufacturer,
      model,
      generation,
      productionYears: {
        start: Number(yearStart),
        end: toNullableNum(yearEnd),
      },
      vehicleCategory,
      overview,
      images: editing?.images.length
        ? editing.images
        : [{ url: '/images/placeholders/realcar-studio.svg', alt: `${model} ${generation}` }],
      engine: {
        ...(editing?.engine ?? {}),
        type: toNullableStr(engineType),
        maxPowerHp: toNullableNum(maxPowerHp),
        maxTorqueNm: toNullableNum(maxTorqueNm),
        sources,
      },
      performance: {
        ...(editing?.performance ?? {}),
        zeroToHundredSec: toNullableNum(zeroToHundredSec),
        topSpeedKmh: toNullableNum(topSpeedKmh),
        transmission: toNullableStr(transmission),
        drivetrain: toNullableStr(drivetrain),
        sources,
      },
      dimensions: {
        ...(editing?.dimensions ?? {}),
        kerbWeightKg: toNullableNum(kerbWeightKg),
        sources,
      },
      efficiencyAndOther: editing?.efficiencyAndOther ?? {
        fuelConsumptionCombined: null,
        co2Gkm: null,
        safetyNotes: null,
        interiorHighlights: null,
        exteriorHighlights: null,
        infotainment: null,
        trims: [],
        sources: [],
      },
      isPublished: true,
    });
  };

  return (
    <>
      <Helmet>
        <title>Admin Real Cars | Mini Car World</title>
      </Helmet>

      <div className="space-y-6">
        <SectionHeading
          eyebrow="Encyclopedia"
          title="Real Cars &amp; Verified Specs"
          subtitle="Leave unverified figures blank so they are stored as null and displayed as 'Not available'."
          action={
            <Button variant="primary" onClick={openCreate} leftIcon={<Plus className="h-4 w-4" />}>
              Add Real Car
            </Button>
          }
        />

        <div className="max-w-sm">
          <Input
            label="Search model"
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="M5, GT3, Revuelto..."
          />
        </div>

        <DataTable
          columns={[
            {
              key: 'model',
              header: 'Model',
              render: (c) => (
                <div>
                  <strong>
                    {c.manufacturer?.name} {c.model}
                  </strong>
                  <p className="text-xs text-charcoal/60">{c.generation}</p>
                </div>
              ),
            },
            { key: 'cat', header: 'Category', render: (c) => <Badge>{c.vehicleCategory}</Badge> },
            {
              key: 'power',
              header: 'Power',
              render: (c) =>
                c.engine.maxPowerHp !== null ? `${c.engine.maxPowerHp} hp` : 'Not available',
            },
            {
              key: 'sources',
              header: 'Sources',
              render: (c) => c.engine.sources.length,
            },
            {
              key: 'actions',
              header: 'Actions',
              render: (c) => (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => openEdit(c)}
                    aria-label={`Edit ${c.model}`}
                    className="rounded-lg p-1.5 hover:bg-lightGrey"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(c)}
                    aria-label={`Delete ${c.model}`}
                    className="rounded-lg p-1.5 text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ),
            },
          ]}
          rows={carsQuery.data?.items ?? []}
          rowKey={(c) => c._id}
        />

        <Pagination
          page={carsQuery.data?.meta?.page ?? page}
          totalPages={carsQuery.data?.meta?.totalPages ?? 1}
          onPageChange={setPage}
        />
      </div>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.model} (${editing.generation})` : 'Add Real Car'}
        size="xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-3">
            <Select
              label="Manufacturer"
              required
              value={manufacturer}
              onChange={(e) => setManufacturer(e.target.value)}
              options={(mfgQuery.data ?? []).map((m) => ({ label: m.name, value: m._id }))}
            />
            <Input
              label="Model"
              required
              minLength={1}
              maxLength={120}
              value={model}
              onChange={(e) => setModel(e.target.value)}
            />
            <Input
              label="Generation"
              required
              minLength={1}
              maxLength={120}
              value={generation}
              onChange={(e) => setGeneration(e.target.value)}
            />
            <Input
              label="Year Start"
              type="number"
              required
              min={1900}
              max={2035}
              value={yearStart}
              onChange={(e) => setYearStart(e.target.value)}
            />
            <Input
              label="Year End (blank = Present)"
              type="number"
              min={Number(yearStart)}
              max={2035}
              value={yearEnd}
              onChange={(e) => setYearEnd(e.target.value)}
            />
            <Input
              label="Category"
              required
              minLength={2}
              maxLength={80}
              value={vehicleCategory}
              onChange={(e) => setVehicleCategory(e.target.value)}
            />
          </div>

          <Textarea
            label="Overview"
            required
            minLength={10}
            maxLength={10000}
            value={overview}
            onChange={(e) => setOverview(e.target.value)}
          />

          <div className="grid gap-3 sm:grid-cols-3">
            <Input
              label="Engine Type"
              value={engineType}
              onChange={(e) => setEngineType(e.target.value)}
            />
            <Input
              label="Max Power (hp)"
              type="number"
              min={0}
              value={maxPowerHp}
              onChange={(e) => setMaxPowerHp(e.target.value)}
            />
            <Input
              label="Max Torque (Nm)"
              type="number"
              min={0}
              value={maxTorqueNm}
              onChange={(e) => setMaxTorqueNm(e.target.value)}
            />
            <Input
              label="0–100 km/h (sec)"
              type="number"
              step="0.1"
              min={0}
              value={zeroToHundredSec}
              onChange={(e) => setZeroToHundredSec(e.target.value)}
            />
            <Input
              label="Top Speed (km/h)"
              type="number"
              min={0}
              value={topSpeedKmh}
              onChange={(e) => setTopSpeedKmh(e.target.value)}
            />
            <Input
              label="Kerb Weight (kg)"
              type="number"
              min={0}
              value={kerbWeightKg}
              onChange={(e) => setKerbWeightKg(e.target.value)}
            />
            <Input
              label="Transmission"
              value={transmission}
              onChange={(e) => setTransmission(e.target.value)}
            />
            <Input
              label="Drivetrain"
              value={drivetrain}
              onChange={(e) => setDrivetrain(e.target.value)}
            />
          </div>

          <div className="grid gap-3 rounded-xl bg-lightGrey p-4 sm:grid-cols-2">
            <Input
              label="Cited Source Title"
              placeholder="e.g. BMW Group PressClub"
              maxLength={200}
              value={sourceTitle}
              onChange={(e) => setSourceTitle(e.target.value)}
            />
            <Input
              label="Cited Source URL"
              type="url"
              maxLength={2048}
              placeholder="https://www.press.bmwgroup.com"
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" isLoading={saveMutation.isPending}>
              Save Vehicle
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget._id)}
        title="Delete Vehicle?"
        message={`Remove ${deleteTarget?.model ?? ''} (${deleteTarget?.generation ?? ''})?`}
      />
    </>
  );
}
