'use client';

/** "Select all / none" for the checkboxes named `name` inside the form with id `form`. */
export default function CheckAll({ form, name }: { form: string; name: string }) {
  const set = (v: boolean) => {
    document.querySelectorAll<HTMLInputElement>(`#${form} input[name="${name}"]`).forEach((c) => (c.checked = v));
  };
  return (
    <span className="small" style={{ display: 'inline-flex', gap: 10 }}>
      <button type="button" className="oai-link" onClick={() => set(true)}>Select all</button>
      <button type="button" className="oai-link" onClick={() => set(false)}>None</button>
    </span>
  );
}
