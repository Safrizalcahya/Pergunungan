import { useEffect, useState } from 'react';
import { resolveMediaUrl } from '../lib/mediaStore';
import { TopographicArt } from './TopographicArt';

interface SmartImageProps {
  src: string;
  alt: string;
  fallbackSeed: string;
  accentHue?: string;
  elevation?: number;
  fallbackLabel?: string;
  compactFallback?: boolean;
  className?: string;
  imgClassName?: string;
}

export function SmartImage({
  src,
  alt,
  fallbackSeed,
  accentHue = '#E5A93B',
  elevation,
  fallbackLabel,
  compactFallback = false,
  className = '',
  imgClassName = 'h-full w-full object-cover',
}: SmartImageProps) {
  const [resolved, setResolved] = useState<string>('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!src) {
      setResolved('');
      return;
    }
    if (!src.startsWith('idb://')) {
      setResolved(src);
      return;
    }
    void resolveMediaUrl(src).then((url) => {
      if (active) {
        setResolved(url);
        if (!url) setFailed(true);
      }
    });
    return () => {
      active = false;
    };
  }, [src]);

  if (!resolved || failed) {
    return (
      <TopographicArt
        seed={fallbackSeed}
        accentHue={accentHue}
        elevation={elevation}
        label={fallbackLabel}
        compact={compactFallback}
        className={className}
      />
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#14171A] ${className}`}>
      <img
        src={resolved}
        alt={alt}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={imgClassName}
      />
    </div>
  );
}
