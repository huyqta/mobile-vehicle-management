import { useState } from 'react';
import { formatDate, parseVNDate } from '../lib/dates';
import type { DateFieldProps } from './DateField';
import { Field } from './ui';

/** Bản web (dùng để xem thử): gõ DD/MM/YYYY. */
export function DateField({ label, value, onChange, error }: DateFieldProps) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <Field
      label={label}
      value={draft ?? (value ? formatDate(value) : '')}
      placeholder="DD/MM/YYYY"
      error={error ?? (draft !== null ? 'Ngày không hợp lệ' : null)}
      onChange={(v) => {
        const iso = parseVNDate(v);
        setDraft(iso && v.length === 10 ? null : v);
        if (iso) onChange(iso);
      }}
    />
  );
}
