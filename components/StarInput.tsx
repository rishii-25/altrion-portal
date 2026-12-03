'use client';
import { useState } from 'react';

const WORDS = ['', 'Poor', 'Fair', 'Good', 'Very good', 'Excellent'];

/** 1–5 star picker that submits as a normal form field. */
export default function StarInput({ name, label }: { name: string; label: string }) {
  const [value, setValue] = useState(0);
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <fieldset className="stars-field">
      <legend className="claim-label">{label}</legend>
      <div className="stars" role="radiogroup" aria-label={label} onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? 's' : ''}, ${WORDS[n]}`}
            className={n <= shown ? 'star on' : 'star'}
            onMouseEnter={() => setHover(n)}
            onClick={() => setValue(n)}
          >
            <svg viewBox="0 0 24 24" width="30" height="30" aria-hidden="true">
              <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
            </svg>
          </button>
        ))}
        <span className="stars-word">{shown ? WORDS[shown] : 'Tap a star'}</span>
      </div>
      <input type="hidden" name={name} value={value || ''} />
    </fieldset>
  );
}
