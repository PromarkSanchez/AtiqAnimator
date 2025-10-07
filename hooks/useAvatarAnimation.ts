
import { useState, useEffect, RefObject } from 'react';

const MAX_ROTATION = 12; // degrees

const useAvatarAnimation = <T extends HTMLElement,>(ref: RefObject<T>) => {
  const [transformStyle, setTransformStyle] = useState<string>('rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    const handleMouseMove = (e: MouseEvent) => {
      const { left, top, width, height } = element.getBoundingClientRect();
      const x = e.clientX - left;
      const y = e.clientY - top;

      const centerX = width / 2;
      const centerY = height / 2;
      
      const deltaX = x - centerX;
      const deltaY = y - centerY;

      const rotateX = (deltaY / centerY) * -MAX_ROTATION;
      const rotateY = (deltaX / centerX) * MAX_ROTATION;
      
      setTransformStyle(`rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05)`);
    };

    const handleMouseLeave = () => {
      setTransformStyle('rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)');
    };

    element.addEventListener('mousemove', handleMouseMove);
    element.addEventListener('mouseleave', handleMouseLeave);

    return () => {
      element.removeEventListener('mousemove', handleMouseMove);
      element.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, [ref]);

  return { transformStyle };
};

export default useAvatarAnimation;
