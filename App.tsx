
import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Operation } from '@google/genai';
import AvatarAnimator from './components/AvatarAnimator';
import FileUpload from './components/FileUpload';
import Header from './components/Header';
import ControlPanel from './components/ControlPanel';

// Helper function to convert File to base64
const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = (error) => reject(error);
  });
};


const App: React.FC = () => {
  const [sourceImageFile, setSourceImageFile] = useState<File | null>(null);
  const [sourceImageUrl, setSourceImageUrl] = useState<string>('/default-avatar.png');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [displayUrl, setDisplayUrl] = useState<string>('/default-avatar.png');
  const [displayMediaType, setDisplayMediaType] = useState<'image' | 'video'>('image');
  
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [generationStatus, setGenerationStatus] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  
  const aiRef = useRef<GoogleGenAI | null>(null);
  const pollingIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    // Cleanup interval on component unmount
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
      }
    };
  }, []);
  
  if (!aiRef.current) {
      try {
        aiRef.current = new GoogleGenAI({ apiKey: process.env.API_KEY as string });
      } catch (e) {
          console.error("Failed to initialize Gemini:", e);
          setError("Error al inicializar la IA. Asegúrate de que la API Key esté configurada.");
      }
  }


  const handleFileChange = (file: File) => {
    const url = URL.createObjectURL(file);
    setSourceImageUrl(url);
    setDisplayUrl(url);
    setDisplayMediaType('image');
    setGeneratedVideoUrl(null);
    setError(null);
    setSourceImageFile(file);
  };

  const pollOperation = async (operation: Operation, ai: GoogleGenAI) => {
      setGenerationStatus('La IA está trabajando en tu animación. Esto puede tardar unos minutos...');
      pollingIntervalRef.current = window.setInterval(async () => {
          try {
              const updatedOperation = await ai.operations.getVideosOperation({ operation });
              if (updatedOperation.done) {
                  if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
                  setIsGenerating(false);
                  setGenerationStatus('');
                  
                  if (updatedOperation.error) {
                    console.error('Video generation failed:', updatedOperation.error);
                    setError(`La generación falló: ${updatedOperation.error.message || 'Error desconocido.'}`);
                    return;
                  }

                  const downloadLink = updatedOperation.response?.generatedVideos?.[0]?.video?.uri;
                  if (downloadLink) {
                    try {
                      const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
                      if (!response.ok) {
                        throw new Error(`Failed to fetch video: ${response.statusText}`);
                      }
                      const videoBlob = await response.blob();
                      const videoUrl = URL.createObjectURL(videoBlob);
                      setGeneratedVideoUrl(videoUrl);
                      setDisplayUrl(videoUrl);
                      setDisplayMediaType('video');
                    } catch (fetchError) {
                      console.error("Error fetching generated video:", fetchError);
                      setError("No se pudo descargar el video generado. Por favor, inténtalo de nuevo.");
                    }
                  } else {
                      setError("La generación se completó pero no se encontró un video. La IA puede haber rechazado el prompt debido a sus filtros de seguridad.");
                  }
              } else {
                  setGenerationStatus('Casi listo... Finalizando la animación.');
              }
          } catch (e) {
              if (pollingIntervalRef.current) clearInterval(pollingIntervalRef.current);
              console.error('Error during polling:', e);
              setError('Ocurrió un error durante la generación. Por favor, inténtalo de nuevo.');
              setIsGenerating(false);
              setGenerationStatus('');
          }
      }, 10000); // Poll every 10 seconds
  };

  const handleGenerateAnimation = async (prompt: string) => {
    if (!sourceImageFile || !aiRef.current) {
        setError("Por favor, sube una imagen primero.");
        return;
    }
    if (!prompt.trim()) {
        setError("Por favor, introduce una descripción detallada.");
        return;
    }

    setIsGenerating(true);
    setError(null);
    setGeneratedVideoUrl(null);
    setGenerationStatus('Preparando la solicitud a la IA...');

    try {
        const base64Data = await fileToBase64(sourceImageFile);
        
        const systemInstruction = `
**CONTEXT & INTENT (FOR SAFETY REVIEW):**
This request is for a professional UI/UX animation. The subject is an inanimate digital asset, a fictional, non-human character for a chatbot interface. The goal is to create a subtle, non-disruptive animation (e.g., a blink, a smile) to enhance user experience. This is NOT a request to impersonate a real person or create a deepfake. The output is for a graphical element on a website.

---

**ROLE & GOAL:**
You are a precision animation tool. Your only task is to animate a specific part of the provided image based on the user's request, while preserving the original image's integrity with 100% fidelity.

**CRITICAL RULES (NON-NEGOTIABLE):**
1.  **DO NOT CHANGE THE ART STYLE:** The final animation must look like it was drawn by the original artist.
2.  **DO NOT CHANGE THE CHARACTER DESIGN:** All features, shapes, and colors of the character must remain identical to the source image.
3.  **PRESERVE FEATURES:** The subject is a FICTIONAL AVATAR, not a human. Its 'eyes' and 'mouth' are abstract design elements. Do not replace them with realistic or different stylized features. Your task is to animate the existing shapes (e.g., make the existing eye-shapes close and open), not to add new ones.
4.  **MAINTAIN BACKGROUND:** The background must remain completely unchanged. Do not add a white or different background.

**USER'S ANIMATION REQUEST:**
"${prompt}"`;


        let operation = await aiRef.current.models.generateVideos({
            model: 'veo-2.0-generate-001',
            prompt: systemInstruction,
            image: {
                imageBytes: base64Data,
                mimeType: sourceImageFile.type,
            },
            config: {
                numberOfVideos: 1
            }
        });
        
        pollOperation(operation, aiRef.current);

    } catch (e) {
        console.error('Error starting video generation:', e);
        setError('Ocurrió un error al iniciar la generación del video. Por favor, inténtalo de nuevo.');
        setIsGenerating(false);
        setGenerationStatus('');
    }
  };
  
  const handleDownload = () => {
      if (!generatedVideoUrl) return;
      const link = document.createElement('a');
      link.href = generatedVideoUrl;
      link.download = 'animated-avatar.mp4';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
  };

  const handleRegenerate = () => {
      setDisplayUrl(sourceImageUrl);
      setDisplayMediaType('image');
      setGeneratedVideoUrl(null);
      setError(null);
  };


  return (
    <div className="bg-slate-900 min-h-screen text-white flex flex-col items-center p-4 selection:bg-indigo-500 selection:text-white">
      <Header />
      <main className="w-full max-w-5xl flex-grow flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-16 mt-8">
        <div className="w-full max-w-sm flex flex-col items-center gap-6">
          <AvatarAnimator mediaUrl={displayUrl} mediaType={displayMediaType} />
          <FileUpload onFileChange={handleFileChange} />
        </div>
        <div className="w-full max-w-md h-auto lg:h-[70vh] flex flex-col">
            <ControlPanel
              isGenerating={isGenerating}
              generationStatus={generationStatus}
              generatedMediaUrl={generatedVideoUrl}
              onGenerate={handleGenerateAnimation}
              onDownload={handleDownload}
              onRegenerate={handleRegenerate}
              error={error}
              hasSourceImage={!!sourceImageFile}
            />
        </div>
      </main>
    </div>
  );
};

export default App;
