
import React, { useState } from 'react';
import DownloadIcon from './icons/DownloadIcon';
import RetryIcon from './icons/RetryIcon';

interface ControlPanelProps {
  isGenerating: boolean;
  generationStatus: string;
  generatedMediaUrl: string | null;
  onGenerate: (prompt: string) => void;
  onDownload: () => void;
  onRegenerate: () => void;
  error: string | null;
  hasSourceImage: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  isGenerating,
  generationStatus,
  generatedMediaUrl,
  onGenerate,
  onDownload,
  onRegenerate,
  error,
  hasSourceImage,
}) => {
  const [prompt, setPrompt] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (prompt.trim()) {
      onGenerate(prompt);
    }
  };

  return (
    <div className="bg-slate-800/50 backdrop-blur-sm border border-slate-700 rounded-2xl h-full w-full flex flex-col shadow-lg p-6 justify-between">
      <div>
        <h2 className="text-xl font-semibold text-slate-100 mb-4">Panel de Animación</h2>
        <p className="text-slate-400 mb-4 text-sm">
          {hasSourceImage
            ? "Describe con detalle la animación que quieres generar. Por ejemplo: 'un parpadeo lento y una respiración sutil' o 'una ligera sonrisa aparece en su rostro'."
            : "Sube una imagen para empezar a animarla."}
        </p>
        <form onSubmit={handleSubmit}>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={hasSourceImage ? "Describe tu animación aquí..." : "Sube una imagen primero"}
            className="w-full h-28 bg-slate-700/50 border border-slate-600 rounded-xl p-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-shadow resize-none disabled:opacity-50"
            disabled={!hasSourceImage || isGenerating}
            aria-label="Animation prompt"
          />
          <button
            type="submit"
            disabled={!prompt.trim() || isGenerating || !hasSourceImage}
            className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-600 disabled:cursor-not-allowed rounded-full py-3 text-white font-semibold transition-colors flex items-center justify-center gap-2"
          >
            {isGenerating ? (
              <>
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" role="status" aria-label="loading">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                Generando Video...
              </>
            ) : (
              'Generar Video'
            )}
          </button>
        </form>
        <div className="text-xs text-slate-500 mt-4 space-y-3">
            <p>
                <strong className="font-semibold text-slate-400">Consejo de IA</strong>
                <br />
                 Los filtros de seguridad de la IA pueden ser sensibles. Si una solicitud falla, intenta describir la animación de la manera más <span className="text-cyan-400">clara y directa</span> posible.
            </p>
            <p>
                <strong className="font-semibold text-slate-400">Importante: Estilo y Fondo</strong>
                <br />
                La IA está instruida para <span className="text-cyan-400">preservar estrictamente el estilo y fondo originales</span>. Si el resultado no es el esperado, intenta ser más específico en tu descripción.
            </p>
            <p>
                <strong className="font-semibold text-slate-400">Formato de Descarga</strong>
                <br />
                La animación se genera únicamente como video <span className="text-cyan-400">MP4</span>. La conversión a GIF/WebP y los fondos transparentes no están soportados por el modelo de IA actual.
            </p>
        </div>
        {isGenerating && generationStatus && (
          <p className="text-cyan-300 mt-4 text-center text-sm" role="status">{generationStatus}</p>
        )}
        {error && <p className="text-red-400 mt-4 text-center" role="alert">{error}</p>}
      </div>

      {generatedMediaUrl && !isGenerating && (
        <div className="mt-6 border-t border-slate-700 pt-6 flex flex-col sm:flex-row gap-4">
          <button
            onClick={onDownload}
            className="w-full bg-cyan-600 hover:bg-cyan-500 rounded-full py-3 text-white font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <DownloadIcon className="w-5 h-5" />
            Descargar Video
          </button>
          <button
            onClick={onRegenerate}
            className="w-full bg-slate-600 hover:bg-slate-500 rounded-full py-3 text-white font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <RetryIcon className="w-5 h-5" />
            Generar Otro
          </button>
        </div>
      )}
    </div>
  );
};

export default ControlPanel;
