import { useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Trash2, ImageOff } from 'lucide-react';
import type { AxiosError } from 'axios';
import api from '../../lib/api';
import type { SiteConfig } from '../../types';
import { hangingExamples } from '../../components/colgados/hangingExamples';

export default function AdminColgados() {
  const queryClient = useQueryClient();
  const inputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const { data: config, isLoading } = useQuery<SiteConfig>({
    queryKey: ['admin-config'],
    queryFn: () => api.get('/api/admin/config').then((r) => r.data),
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['admin-config'] });
    queryClient.invalidateQueries({ queryKey: ['site-config'] });
  };

  const uploadMutation = useMutation<unknown, AxiosError<{ error: string }>, { slot: number; file: File }>({
    mutationFn: ({ slot, file }) => {
      const fd = new FormData();
      fd.append('image', file);
      return api.put(`/api/admin/colgados/${slot}`, fd);
    },
    onSuccess: invalidate,
  });

  const deleteMutation = useMutation<unknown, AxiosError<{ error: string }>, number>({
    mutationFn: (slot) => api.delete(`/api/admin/colgados/${slot}`),
    onSuccess: invalidate,
  });

  const error = uploadMutation.error ?? deleteMutation.error;

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Sistema de colgados</h1>
      <p className="text-sm text-gray-500 mb-6">
        Hay 3 lugares para fotos. Los ejemplos sin foto no se muestran en el sitio.
      </p>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-sm text-red-700 font-medium">Error al guardar la foto</p>
          <p className="text-xs text-red-600 mt-1">
            {error.response?.data?.error ?? error.message ?? 'Error desconocido'}
          </p>
        </div>
      )}

      {isLoading ? (
        <p className="text-sm text-gray-400">Cargando...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {hangingExamples.map((ex, i) => {
            const slot = i + 1;
            const imageUrl = config?.[ex.key];
            const uploading = uploadMutation.isPending && uploadMutation.variables?.slot === slot;
            const deleting = deleteMutation.isPending && deleteMutation.variables === slot;

            return (
              <div key={ex.key} className={`rounded-xl overflow-hidden border bg-white ${imageUrl ? 'border-gray-200' : 'border-dashed border-gray-300'}`}>
                <div className="aspect-[4/3] bg-gray-100">
                  {imageUrl ? (
                    <img src={imageUrl} alt={ex.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center text-gray-400 gap-2">
                      <ImageOff size={28} strokeWidth={1.5} />
                      <span className="text-xs">Sin foto (no se muestra)</span>
                    </div>
                  )}
                </div>

                <div className="p-3 border-t border-gray-100">
                  <p className="text-xs text-gray-400">Foto {slot}</p>
                  <p className="font-semibold text-sm text-gray-900">{ex.title}</p>

                  <input
                    ref={(el) => { inputRefs.current[ex.key] = el; }}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadMutation.mutate({ slot, file });
                      e.target.value = '';
                    }}
                  />

                  <div className="flex gap-2 mt-3">
                    <button
                      onClick={() => inputRefs.current[ex.key]?.click()}
                      disabled={uploading || deleting}
                      className="flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-blue-700 disabled:opacity-60"
                    >
                      <Upload size={15} /> {uploading ? 'Subiendo...' : imageUrl ? 'Reemplazar' : 'Subir foto'}
                    </button>
                    {imageUrl && (
                      <button
                        onClick={() => { if (confirm('¿Quitar esta foto?')) deleteMutation.mutate(slot); }}
                        disabled={uploading || deleting}
                        className="flex items-center gap-1.5 bg-white border border-gray-300 text-gray-600 px-3 py-2 rounded-lg text-sm font-medium hover:text-red-600 hover:border-red-300 disabled:opacity-60"
                      >
                        <Trash2 size={15} /> {deleting ? 'Quitando...' : 'Quitar'}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
