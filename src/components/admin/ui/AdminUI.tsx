'use client';

import React from 'react';
import {
  X,
  Search,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from 'lucide-react';

// ==========================================
// 1. STATUS BADGE
// ==========================================
const STATUS_STYLES: Record<string, string> = {
  // Neutral / Draft
  draft: 'bg-stone-100 text-stone-700 border-stone-200',
  inactive: 'bg-stone-100 text-stone-600 border-stone-200',
  closed: 'bg-stone-100 text-stone-700 border-stone-200',
  expired: 'bg-stone-100 text-stone-600 border-stone-200',
  read: 'bg-stone-100 text-stone-700 border-stone-200',

  // Pending / Amber / Warning
  pending: 'bg-amber-50 text-amber-800 border-amber-200',
  requested: 'bg-amber-50 text-amber-800 border-amber-200',
  follow_up: 'bg-amber-50 text-amber-800 border-amber-200',
  rescheduled: 'bg-amber-50 text-amber-800 border-amber-200',
  made_to_order: 'bg-amber-50 text-amber-800 border-amber-200',
  medium: 'bg-amber-50 text-amber-800 border-amber-200',
  unread: 'bg-pink-50 text-[#C9184A] border-pink-200',

  // Info / Blue / Indigo / Purple
  new: 'bg-sky-50 text-sky-800 border-sky-200',
  contacted: 'bg-blue-50 text-blue-800 border-blue-200',
  sent: 'bg-blue-50 text-blue-800 border-blue-200',
  approved: 'bg-blue-50 text-blue-800 border-blue-200',
  prospect: 'bg-blue-50 text-blue-800 border-blue-200',
  in_discussion: 'bg-purple-50 text-purple-800 border-purple-200',
  quoted: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  revised: 'bg-purple-50 text-purple-800 border-purple-200',
  dispatched: 'bg-indigo-50 text-indigo-800 border-indigo-200',
  interested: 'bg-violet-50 text-violet-800 border-violet-200',
  low: 'bg-slate-100 text-slate-700 border-slate-200',

  // Success / Emerald
  active: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  in_stock: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  converted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  accepted: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  feedback_received: 'bg-teal-50 text-teal-800 border-teal-200',
  completed: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  replied: 'bg-emerald-50 text-emerald-800 border-emerald-200',

  // Danger / Red
  rejected: 'bg-red-50 text-red-700 border-red-200',
  overdue: 'bg-red-50 text-red-700 border-red-200',
  out_of_stock: 'bg-red-50 text-red-700 border-red-200',
  high: 'bg-red-50 text-red-700 border-red-200',
};

export const StatusBadge: React.FC<{ status: string; className?: string }> = ({
  status,
  className = '',
}) => {
  const key = status.toLowerCase();
  const style = STATUS_STYLES[key] || 'bg-stone-100 text-stone-700 border-stone-200';
  const label = status.replace(/_/g, ' ');
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold uppercase tracking-wide border whitespace-nowrap ${style} ${className}`}
    >
      {label}
    </span>
  );
};

// ==========================================
// 2. ADMIN MODAL SHELL
// ==========================================
interface AdminModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  maxWidth?: 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl';
  children: React.ReactNode;
}

const WIDTH_CLASSES: Record<NonNullable<AdminModalProps['maxWidth']>, string> = {
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl',
  '2xl': 'max-w-2xl',
  '3xl': 'max-w-3xl',
  '4xl': 'max-w-4xl',
};

export const AdminModal: React.FC<AdminModalProps> = ({
  open,
  onClose,
  title,
  subtitle,
  maxWidth = '2xl',
  children,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`bg-white rounded-2xl border border-stone-200 shadow-2xl w-full ${WIDTH_CLASSES[maxWidth]} max-h-[92vh] flex flex-col overflow-hidden my-auto`}
      >
        <div className="px-5 sm:px-6 py-4 border-b border-stone-100 flex items-start justify-between gap-4 flex-shrink-0 bg-[#FFFCF8]">
          <div className="min-w-0">
            <h3 className="font-heading font-bold text-lg sm:text-xl text-[#1C2C40] tracking-[-0.015em] leading-snug">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-stone-500 mt-0.5 leading-relaxed">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 text-stone-400 hover:text-stone-800 hover:bg-stone-100 rounded-lg transition-colors flex-shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 overflow-y-auto flex-1">{children}</div>
      </div>
    </div>
  );
};

// ==========================================
// 3. CONFIRMATION MODAL
// ==========================================
interface ConfirmModalProps {
  open: boolean;
  title?: string;
  message: string;
  confirmLabel?: string;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  open,
  title = 'Confirm Deletion',
  message,
  confirmLabel = 'Delete Permanently',
  loading = false,
  onConfirm,
  onCancel,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl max-w-md w-full p-6 space-y-5">
        <div className="flex items-start space-x-3.5">
          <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center flex-shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-heading font-bold text-base text-[#1C2C40]">{title}</h3>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 leading-relaxed">{message}</p>
          </div>
        </div>

        <div className="flex items-center justify-end space-x-2.5 pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="px-4 py-2 rounded-lg border border-stone-300 text-xs font-semibold text-stone-700 hover:bg-stone-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors disabled:opacity-60"
          >
            {loading ? 'Deleting...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
};

// ==========================================
// 4. SEARCH & FILTER TOOLBAR
// ==========================================
interface SearchFilterBarProps {
  search: string;
  onSearchChange: (val: string) => void;
  searchPlaceholder?: string;
  filters?: React.ReactNode;
  actions?: React.ReactNode;
}

export const SearchFilterBar: React.FC<SearchFilterBarProps> = ({
  search,
  onSearchChange,
  searchPlaceholder = 'Search records...',
  filters,
  actions,
}) => {
  return (
    <div className="bg-white p-3.5 sm:p-4 rounded-xl border border-stone-200/90 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 flex-1">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-[#FAF7F2] border border-stone-200 rounded-lg focus:outline-none focus:border-[#C9184A] focus:bg-white text-stone-900 transition-colors"
          />
        </div>
        {filters && <div className="flex flex-wrap items-center gap-2">{filters}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
};

// ==========================================
// 5. PAGINATION BAR
// ==========================================
interface PaginationProps {
  currentPage: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (page: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalItems,
  pageSize,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  if (totalItems === 0) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  return (
    <div className="px-4 sm:px-6 py-3.5 border-t border-stone-100 bg-[#FAF7F2]/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-stone-500">
      <span>
        Showing <strong className="text-stone-800">{start}</strong>–
        <strong className="text-stone-800">{end}</strong> of{' '}
        <strong className="text-stone-800">{totalItems}</strong> records
      </span>
      <div className="flex items-center space-x-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage <= 1}
          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-40 transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5 mr-0.5" />
          Prev
        </button>
        <span className="px-2.5 py-1 font-semibold text-stone-700">
          Page {currentPage} / {totalPages}
        </span>
        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage >= totalPages}
          className="inline-flex items-center px-2.5 py-1.5 rounded-lg border border-stone-200 bg-white text-stone-700 hover:bg-stone-50 disabled:opacity-40 transition-colors"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
        </button>
      </div>
    </div>
  );
};

// ==========================================
// 6. INLINE FEEDBACK BANNER
// ==========================================
export const ActionBanner: React.FC<{ message: string | null; onDismiss?: () => void }> = ({
  message,
  onDismiss,
}) => {
  if (!message) return null;
  return (
    <div className="bg-emerald-50 border border-emerald-200 text-emerald-900 px-4 py-3 rounded-xl flex items-center justify-between gap-3 text-xs font-medium shadow-2xs">
      <div className="flex items-center space-x-2">
        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
        <span>{message}</span>
      </div>
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          className="text-emerald-700 hover:text-emerald-900 p-0.5"
        >
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
}
