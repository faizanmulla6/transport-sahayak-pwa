import React, { useEffect, useRef, useState } from 'react';

export interface AutocompleteOption<T> {
  key: string;
  label: string;
  sublabel?: string;
  data: T;
}

interface AutocompleteInputProps<T> {
  label: string;
  required?: boolean;
  optionalTag?: string;
  placeholder?: string;
  value: string;
  onChangeText: (val: string) => void;
  options: AutocompleteOption<T>[];
  onSelect: (opt: AutocompleteOption<T>) => void;
  mono?: boolean;
  maxResults?: number;
}

export function AutocompleteInput<T>({
  label,
  required,
  optionalTag,
  placeholder,
  value,
  onChangeText,
  options,
  onSelect,
  mono,
  maxResults = 12
}: AutocompleteInputProps<T>) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const q = value.trim().toLowerCase();
  const filtered = q
    ? options.filter(
        (o) =>
          o.label.toLowerCase().includes(q) ||
          (o.sublabel && o.sublabel.toLowerCase().includes(q))
      )
    : options;
  const visible = filtered.slice(0, maxResults);

  return (
    <div className="field" ref={wrapRef}>
      <label>
        {label}
        {required && <span className="req">*</span>}
        {optionalTag && <span className="opt-tag">{optionalTag}</span>}
      </label>
      <input
        type="text"
        className={mono ? 'mono' : ''}
        placeholder={placeholder}
        value={value}
        onFocus={() => setOpen(true)}
        onChange={(e) => {
          onChangeText(e.target.value);
          setOpen(true);
        }}
        autoComplete="off"
      />
      {open && visible.length > 0 && (
        <div className="ac-dropdown">
          {visible.map((opt) => (
            <div
              key={opt.key}
              className="ac-item"
              onMouseDown={(e) => {
                e.preventDefault();
                onSelect(opt);
                setOpen(false);
              }}
            >
              <span className="ac-item-title">{opt.label}</span>
              {opt.sublabel && <span className="ac-item-sub">{opt.sublabel}</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
