import { useState } from 'react';
import { safeImageUrl } from '../lib/safeUrl.js';

/** Portada decorativa: el nombre del juego siempre aparece como texto al lado. */
export default function GameImage({ url, priority = false }) {
  const [failedUrl, setFailedUrl] = useState(null);
  const source = safeImageUrl(url);

  if (!source || failedUrl === source) {
    return <div className="cover cover-empty">Sin imagen</div>;
  }

  return (
    <img
      className="cover"
      src={source}
      alt=""
      width="640"
      height="360"
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailedUrl(source)}
    />
  );
}
