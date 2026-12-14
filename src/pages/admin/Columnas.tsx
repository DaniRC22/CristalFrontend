import { useRef, useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Plus, Trash2, Upload, Eye, EyeOff, ArrowUp, ArrowDown, ChevronLeft, ChevronRight, X, Save, ImageOff,
} from 'lucide-react';
import type { AxiosError } from 'axios';
import api from '../../lib/api';
import type { Columna, ColumnaFeature } from '../../types';

type ApiError = AxiosError<{ error: string }>;

const MAX_IMAGES = 10;

function errorText(err: ApiError | null) {
  if (!err) return null;
  return err.response?.data?.error ?? err.message ?? 'Error desconocido';
}

function useInvalidate() {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: ['admin-columnas'] });
    queryClient.invalidateQueries({ queryKey: ['columnas'] });
  };
}

// ── Editor de un bloque ─────────────────────────────────────────────────────

function BlockEditor({
  block, isFirst, isLast, onMove,
}: {
  block: Columna;
  isFirst: boolean;
  isLast: boolean;
  onMove: (dir: -1 | 1) => void;
}) {
  const invalidate = useInvalidate();
  const fileRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(block.title);
  const [subtitle, setSubtitle] = useState(block.subtitle ?? '');
  const [features, setFeatures] = useState<ColumnaFeature[]>(block.features);

  const dirty =
    title !== block.title ||
    subtitle !== (block.subtitle ?? '') ||
    JSON.stringify(features) !== JSON.stringify(block.features);

  const update = useMutation<unknown, ApiError, Partial<Columna>>({
    mutationFn: (fields) => api.put(`/api/admin/colgados/${block.id}`, fields),
    onSuccess: invalidate,
  });

  const uploadImages = useMutation<unknown, ApiError, File[]>({
    mutationFn: (files) => {
      const fd = new FormData();
      files.forEach((f) => fd.append('images', f));
      return api.post(`/api/admin/colgados/${block.id}/images`, fd);
    },
    onSuccess: invalidate,
  });

  const remove = useMutation<unknown, ApiError>({
    mutationFn: () => api.delete(`/api/admin/colgados/${block.id}`),
    onSuccess: invalidate,
  });

  const busy = update.isPending || uploadImages.isPending || remove.isPending;
  const error = errorText(update.error ?? uploadImages.error ?? remove.error);

  const saveTexts = () => update.mutate({ title, subtitle, features });

  const setImages = (images: string[]) => update.mutate({ images });
  const moveImage = (i: number, dir: -1 | 1) => {
    const next = [...block.images];
    [next[i], next[i + dir]] = [next[i + dir], next[i]];
    setImages(next);
  };

  const setFeature = (i: number, field: keyof ColumnaFeature, value: string) =>
    setFeatures((prev) => prev.map((f, j) => (j === i ? { ...f, [field]: value } : f)));

  const remaining = MAX_IMAGES - block.images.length;

  return (
    <div className={`rounded-xl border bg-white ${block.active ? 'border-gray-200' : 'border-dashed border-gray-300 opacity-80'}`}>
      {/* Cabecera */}
      <div className="flex items-center justify-between gap-2 px-4 py-3 border-b border-gray-100">
        <div className="min-w-0">
          <p className="font-semibold text-gray-900 truncate">{block.title}</p>
          <p className="text-xs text-gray-400">
            {!block.active
              ? 'Oculto'
              : block.images.length === 0
                ? 'Sin fotos: no se muestra en el sitio'
                : `Visible · ${block.images.length} foto${block.images.length === 1 ? '' : 's'}`}
          </p>
        </div>
        <div className="flex items-center gap-1 flex-none">
          <IconButton title="Subir" disabled={isFirst || busy} onClick={() => onMove(-1)}><ArrowUp size={16} /></IconButton>
          <IconButton title="Bajar" disabled={isLast || busy} onClick={() => onMove(1)}><ArrowDown size={16} /></IconButton>
          <IconButton
            title={block.active ? 'Ocultar del sitio' : 'Mostrar en el sitio'}
            disabled={busy}
            onClick={() => update.mutate({ active: !block.active })}
          >
            {block.active ? <Eye size={16} /> : <EyeOff size={16} />}
          </IconButton>
          <IconButton
            title="Eliminar bloque"
            danger
            disabled={busy}
            onClick={() => { if (confirm(`¿Eliminar "${block.title}" y todas sus fotos?`)) remove.mutate(); }}
          >
            <Trash2 size={16} />
          </IconButton>
        </div>
      </div>

      <div className="p-4 grid lg:grid-cols-2 gap-6">
        {/* Textos */}
        <div className="space-y-3">
          <Field label="Título">
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} className={inputCls} />
          </Field>
          <Field label="Subtítulo (opcional)">
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={120} placeholder="Ej: Medidas" className={inputCls} />
          </Field>

          <div>
            <p className="text-xs font-medium text-gray-600 mb-1">Ítems</p>
            <div className="space-y-2">
              {features.map((f, i) => (
                <div key={i} className="flex gap-2 items-start">
                  <div className="flex-1 space-y-1">
                    <input value={f.title} onChange={(e) => setFeature(i, 'title', e.target.value)} maxLength={120} placeholder="Título (ej: Columnas)" className={inputCls} />
                    <input value={f.detail} onChange={(e) => setFeature(i, 'detail', e.target.value)} maxLength={300} placeholder="Detalle (ej: Desde 1,50 mts. hasta 2,50 mts. de altura)" className={inputCls} />
                  </div>
                  <IconButton title="Quitar ítem" danger onClick={() => setFeatures((prev) => prev.filter((_, j) => j !== i))}>
                    <X size={16} />
                  </IconButton>
                </div>
              ))}
            </div>
            {features.length < 20 && (
              <button
                type="button"
                onClick={() => setFeatures((prev) => [...prev, { title: '', detail: '' }])}
                className="mt-2 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 font-medium"
              >
                <Plus size={15} /> Agregar ítem
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={saveTexts}
            disabled={!dirty || !title.trim() || busy}
            className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            <Save size={15} /> {update.isPending ? 'Guardando...' : dirty ? 'Guardar cambios' : 'Guardado'}
          </button>
        </div>

        {/* Fotos */}
        <div>
          <p className="text-xs font-medium text-gray-600 mb-1">
            Fotos del carrusel <span className="text-gray-400">(la primera es la principal · máx. {MAX_IMAGES})</span>
          </p>

          {block.images.length === 0 ? (
            <div className="aspect-[4/3] max-w-xs rounded-lg border border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-gray-400 gap-2">
              <ImageOff size={28} strokeWidth={1.5} />
              <span className="text-xs">Sin fotos</span>
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {block.images.map((src, i) => (
                <div key={src} className="relative group rounded-lg overflow-hidden bg-gray-100 aspect-square">
                  <img src={src} alt="" className="w-full h-full object-cover" />
                  {i === 0 && (
                    <span className="absolute top-1 left-1 bg-black/60 text-white text-[10px] px-1.5 py-0.5 rounded">Principal</span>
                  )}
                  <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/50 p-1">
                    <button type="button" title="Mover a la izquierda" disabled={i === 0 || busy} onClick={() => moveImage(i, -1)} className="text-white disabled:opacity-30"><ChevronLeft size={16} /></button>
                    <button
                      type="button"
                      title="Quitar foto"
                      disabled={busy}
                      onClick={() => { if (confirm('¿Quitar esta foto?')) setImages(block.images.filter((u) => u !== src)); }}
                      className="text-white hover:text-red-300 disabled:opacity-30"
                    >
                      <Trash2 size={14} />
                    </button>
                    <button type="button" title="Mover a la derecha" disabled={i === block.images.length - 1 || busy} onClick={() => moveImage(i, 1)} className="text-white disabled:opacity-30"><ChevronRight size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          <input
            ref={fileRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="hidden"
            onChange={(e) => {
              const files = Array.from(e.target.files ?? []);
              e.target.value = '';
              if (files.length > remaining) {
                alert(`Podés agregar hasta ${remaining} foto${remaining === 1 ? '' : 's'} más en este bloque.`);
                return;
              }
              if (files.length) uploadImages.mutate(files);
            }}
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            disabled={busy || remaining <= 0}
            className="mt-3 flex items-center gap-1.5 bg-white border border-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-50 disabled:opacity-50"
          >
            <Upload size={15} /> {uploadImages.isPending ? 'Subiendo...' : 'Agregar fotos'}
          </button>
        </div>
      </div>

      {error && (
        <div className="mx-4 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>
      )}
    </div>
  );
}

// ── Página ──────────────────────────────────────────────────────────────────

export default function AdminColumnas() {
  const invalidate = useInvalidate();
  const [newTitle, setNewTitle] = useState('');

  const { data: blocks = [], isLoading } = useQuery<Columna[]>({
    queryKey: ['admin-columnas'],
    queryFn: () => api.get('/api/admin/colgados').then((r) => r.data),
  });

  const create = useMutation<unknown, ApiError, string>({
    mutationFn: (title) => api.post('/api/admin/colgados', { title }),
    onSuccess: () => { setNewTitle(''); invalidate(); },
  });

  const reorder = useMutation<unknown, ApiError, number[]>({
    mutationFn: (ids) => api.put('/api/admin/colgados/reorder', { ids }),
    onSuccess: invalidate,
  });

  const move = (index: number, dir: -1 | 1) => {
    const ids = blocks.map((b) => b.id);
    [ids[index], ids[index + dir]] = [ids[index + dir], ids[index]];
    reorder.mutate(ids);
  };

  const error = errorText(create.error ?? reorder.error);

  return (
    <div className="p-6 max-w-6xl">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Sistema de columnas</h1>
      <p className="text-sm text-gray-500 mb-6">
        Cada bloque se muestra en la página "Sistema de columnas" con sus fotos en carrusel. Los bloques sin fotos u ocultos no se ven en el sitio.
        En el inicio aparece la primera foto de los primeros 3 bloques.
      </p>

      <form
        onSubmit={(e) => { e.preventDefault(); if (newTitle.trim()) create.mutate(newTitle.trim()); }}
        className="flex gap-2 mb-6 max-w-xl"
      >
        <input
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          maxLength={120}
          placeholder="Título del nuevo bloque (ej: Sistema de columnas bañado en cobre)"
          className={inputCls}
        />
        <button
          type="submit"
          disabled={!newTitle.trim() || create.isPending}
          className="flex-none flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-50"
        >
          <Plus size={15} /> {create.isPending ? 'Creando...' : 'Nuevo bloque'}
        </button>
      </form>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{error}</div>}

      {isLoading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : blocks.length === 0 ? (
        <p className="text-sm text-gray-400">Todavía no hay bloques. Creá el primero con el formulario de arriba.</p>
      ) : (
        <div className="space-y-4">
          {blocks.map((block, i) => (
            // key con los datos: si cambian en el servidor, el editor se reinicia con los valores nuevos
            <BlockEditor
              key={`${block.id}-${block.title}-${block.subtitle}-${JSON.stringify(block.features)}`}
              block={block}
              isFirst={i === 0}
              isLast={i === blocks.length - 1}
              onMove={(dir) => move(i, dir)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── UI chica ────────────────────────────────────────────────────────────────

const inputCls =
  'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-600 mb-1 block">{label}</span>
      {children}
    </label>
  );
}

function IconButton({
  title, onClick, disabled, danger, children,
}: {
  title: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      title={title}
      aria-label={title}
      onClick={onClick}
      disabled={disabled}
      className={`p-2 rounded-lg border border-gray-200 text-gray-500 disabled:opacity-30 ${danger ? 'hover:text-red-600 hover:border-red-300' : 'hover:text-gray-900 hover:border-gray-400'}`}
    >
      {children}
    </button>
  );
}
