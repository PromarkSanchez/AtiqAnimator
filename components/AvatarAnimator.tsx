
import React, { useRef } from 'react';
import useAvatarAnimation from '../hooks/useAvatarAnimation';

interface AvatarAnimatorProps {
  mediaUrl: string;
  mediaType: 'image' | 'video';
}

const AvatarAnimator: React.FC<AvatarAnimatorProps> = ({ mediaUrl, mediaType }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { transformStyle } = useAvatarAnimation(containerRef);

  return (
    <div 
      ref={containerRef} 
      className="relative w-72 h-72 md:w-80 md:h-80 group"
      style={{ perspective: '1000px' }}
    >
      <div 
        className="w-full h-full rounded-full overflow-hidden shadow-2xl shadow-indigo-500/30 transition-transform duration-200 ease-out border-4 border-slate-700 bg-slate-800"
        style={{ transform: transformStyle }}
      >
        {mediaType === 'image' ? (
          <img
            key={mediaUrl}
            src={mediaUrl}
            alt="AI Avatar"
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/default-avatar.png';
            }}
          />
        ) : (
          <video
            key={mediaUrl}
            src={mediaUrl}
            autoPlay
            loop
            muted
            playsInline
            className="w-full h-full object-cover"
          />
        )}
      </div>
      <div className="absolute inset-0 rounded-full border-2 border-white/10 group-hover:border-white/20 transition-all duration-300 pointer-events-none" />
      <div 
        className="absolute -inset-2 rounded-full bg-gradient-to-br from-indigo-500/50 to-cyan-500/50 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" 
        style={{ transform: transformStyle }}
      />
    </div>
  );
};

export default AvatarAnimator;
