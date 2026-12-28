import type { ButtonHTMLAttributes } from 'react';

/** A button that acts once for a double click or a held key. */
export function Button({ onClick, onKeyDown, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type={type}
      onClick={(e) => { if (e.detail <= 1) onClick?.(e); }}
      onKeyDown={(e) => { if (e.repeat) e.preventDefault(); onKeyDown?.(e); }}
      {...rest}
    />
  );
}
