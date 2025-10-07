
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="w-full max-w-5xl text-center py-4">
      <h1 className="text-4xl md:text-5xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-400 to-cyan-400">
        Atiq-Animator
      </h1>
      <p className="text-slate-400 mt-2 text-lg">
        Sube una imagen 2D, describe una animación y observa cómo la IA la convierte en video.
      </p>
    </header>
  );
};

export default Header;