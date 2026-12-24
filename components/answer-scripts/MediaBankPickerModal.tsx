'use client';

import React from 'react';
import { FileText, Image as ImageIcon, X } from 'lucide-react';
import type { MediaBankItem } from '@/lib/answer-scripts/types';

interface MediaBankPickerModalProps {
  show: boolean;
  items: MediaBankItem[];
  onSelect: (item: MediaBankItem) => void;
  onClose: () => void;
}

export function MediaBankPickerModal({
  show,
  items,
  onSelect,
  onClose,
}: MediaBankPickerModalProps) {
  if (!show) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
      onMouseDown={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5 dark:border-slate-800">
          <div>
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Media Bank (Mock)
            </h3>
            <p className="text-[11px] text-slate-500">
              Pilih aset media untuk dilampirkan pada blok
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 overflow-y-auto p-5 sm:grid-cols-2">
          {items.map(item => {
            const isImage = item.content_type.startsWith('image/');
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-left transition-all hover:border-blue-500 hover:shadow-md dark:border-slate-700 dark:bg-slate-800"
              >
                {isImage ? (
                  <img
                    src={item.url}
                    alt={item.name}
                    className="h-32 w-full object-cover"
                  />
                ) : (
                  <div className="flex h-32 w-full items-center justify-center bg-slate-100 dark:bg-slate-900">
                    <FileText className="h-10 w-10 text-rose-500" />
                  </div>
                )}
                <div className="p-3">
                  <div className="flex items-center gap-1.5">
                    {isImage ? (
                      <ImageIcon className="h-3.5 w-3.5 text-blue-500" />
                    ) : (
                      <FileText className="h-3.5 w-3.5 text-rose-500" />
                    )}
                    <p className="truncate text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {item.name}
                    </p>
                  </div>
                  <p className="mt-1 truncate text-[11px] text-slate-500">
                    {item.filename} · {Math.round(item.byte_size / 1024)} KB
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
