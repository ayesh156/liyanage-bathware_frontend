import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';
import { useIsMobile } from '../hooks/use-mobile';
import { useCatalog } from '../contexts/CatalogContext';
import { useAuth } from '../contexts/AuthContext';
import { Category } from '../types/index';
import { CategoryFormModal } from '../components/modals/CategoryFormModal';
import { DeleteConfirmationModal } from '../components/modals/DeleteConfirmationModal';
import { CategoryProductsModal } from '../components/modals/CategoryProductsModal';
import { CellPopover } from '../components/CellPopover';
import { DisplaySettingsModal } from '../components/modals/DisplaySettingsModal';
import { 
  Plus, Search, Edit2, Trash2, FolderTree, Package, Layers, Tag,
  RefreshCw, Pencil, X, Eye, EyeOff, Settings2, Lock,
  ChevronLeft, ChevronRight as ChevronRightIcon,
  ChevronsLeft, ChevronsRight, GripVertical, SlidersHorizontal, ChevronDown
} from 'lucide-react';
import SortButton from '../components/ui/SortButton';
import { matchesAnywhere } from '../lib/searchUtils';

const ROWS_PER_PAGE_OPTIONS = [10, 25, 50, 100];
const HARDWARE_CATEGORY_NAME = 'HARDWARE';
const isHardwareCategory = (cat: Category) => cat.name.trim().toUpperCase() === HARDWARE_CATEGORY_NAME;

export const Categories: React.FC = () => {
  const { theme } = useTheme();
  const { t } = useTranslation();
  const { user: currentUser } = useAuth();
  const isMobile = useIsMobile();
  const isDark = theme === 'dark';

  const { 
    categories, 
    inventoryItems, 
    addCategory, 
    updateCategory, 
    patchCategory,
    deleteCategory,
    refreshCategories,
    isCategoriesLoading,
  } = useCatalog();

  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [visibilityFilter, setVisibilityFilter] = useState<'all' | 'visible' | 'hidden'>('all');
  const [isFilterExpanded, setIsFilterExpanded] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [isDisplaySettingsOpen, setIsDisplaySettingsOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const [categoryProductsModalCategory, setCategoryProductsModalCategory] = useState<Category | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(25);

  const { i18n } = useTranslation();
  const isSinhala = i18n.language === 'si';

  // ── Cell Popover state — for text fields (name, nameSinhala, description) ──
  const [cellPopover, setCellPopover] = useState<{
    category: Category;
    field: 'name' | 'nameSinhala' | 'description';
    anchorRect: DOMRect;
  } | null>(null);

  // ── DYNAMIC USAGE COUNTER: Counts inventoryItems by categoryId ──
  const getUsageCount = useCallback((categoryId: string, categoryName: string) => {
    const countById = inventoryItems.filter(p => p.categoryId === categoryId).length;
    if (countById > 0) return countById;
    const normalizedCatName = categoryName.trim().toLowerCase();
    return inventoryItems.filter(p =>
      p.productCategory.trim().toLowerCase() === normalizedCatName
    ).length;
  }, [inventoryItems]);

  // Check if category has active filters
  const hasActiveFilters = searchQuery.length > 0 || visibilityFilter !== 'all';

  // Filter and sort categories — HARDWARE is ALWAYS pinned to the top row (Row 0) when no search filter
  const filteredCategories = useMemo(() => {
    const hardwareCat = categories.find(isHardwareCategory);
    const otherCats = categories.filter(cat => !isHardwareCategory(cat));

    const matchesCat = (cat: Category) => {
      const matchesVisibility =
        visibilityFilter === 'all' ||
        (visibilityFilter === 'visible' && cat.showInQuickInvoice) ||
        (visibilityFilter === 'hidden' && !cat.showInQuickInvoice);
      if (!matchesVisibility) return false;
      if (!searchQuery.trim()) return true;
      return matchesAnywhere(searchQuery, [
        cat.name,
        cat.nameSinhala,
        (cat as any).nameSi,
        (cat as any).nameAlt,
        cat.description,
      ]);
    };

    if (searchQuery.trim() || visibilityFilter !== 'all') {
      return categories.filter(matchesCat).sort((a, b) => {
        const comparison = a.name.localeCompare(b.name);
        return sortOrder === 'asc' ? comparison : -comparison;
      });
    }

    const sortedOthers = otherCats.sort((a, b) => {
      const comparison = a.name.localeCompare(b.name);
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    return hardwareCat ? [hardwareCat, ...sortedOthers] : sortedOthers;
  }, [categories, searchQuery, sortOrder, visibilityFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredCategories.length / rowsPerPage);
  const paginatedCategories = useMemo(() => {
    const startIndex = (currentPage - 1) * rowsPerPage;
    return filteredCategories.slice(startIndex, startIndex + rowsPerPage);
  }, [filteredCategories, currentPage, rowsPerPage]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, sortOrder, rowsPerPage]);

  // Stats
  const totalCategories = categories.length;
  const categoriesWithProducts = categories.filter(cat => getUsageCount(cat.id, cat.name) > 0).length;
  const totalLiveUsage = categories.reduce((s, c) => s + getUsageCount(c.id, c.name), 0);

  const handleAddCategory = () => {
    setSelectedCategory(null);
    setIsFormModalOpen(true);
  };

  const handleEditCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsFormModalOpen(true);
  };

  const handleDeleteCategory = (category: Category) => {
    setSelectedCategory(category);
    setIsDeleteModalOpen(true);
  };

  const handleSaveCategory = async (categoryData: Partial<Category>) => {
    if (selectedCategory) {
      await updateCategory(selectedCategory.id, categoryData);
    } else {
      await addCategory(categoryData);
    }
    setIsFormModalOpen(false);
  };

  const handleConfirmDelete = async () => {
    if (selectedCategory) {
      await deleteCategory(selectedCategory.id);
    }
    setIsDeleteModalOpen(false);
    setSelectedCategory(null);
  };

  // ── Inline cell save handler ──
  const handleCellSave = useCallback(async (category: Category, field: string, value: string | number) => {
    await patchCategory(category.id, { [field]: String(value) });
    setCellPopover(null);
  }, [patchCategory]);

  // ── Open cell popover from click event ──
  const openCellPopover = useCallback((
    category: Category,
    field: 'name' | 'nameSinhala' | 'description',
    e: React.MouseEvent
  ) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    setCellPopover({ category, field, anchorRect: rect });
  }, []);

  // Calculate pagination info
  const startItem = (currentPage - 1) * rowsPerPage + 1;
  const endItem = Math.min(currentPage * rowsPerPage, filteredCategories.length);

  // ── Get display name based on active language ──
  const getDisplayName = useCallback((category: Category): string => {
    if (isSinhala) {
      return category.nameSinhala || category.name;
    }
    return category.name;
  }, [isSinhala]);

  return (
    <div className={`space-y-4 ${isMobile ? 'pb-20' : ''}`}>
      {/* ── Floating Cell Popover (for text fields) ── */}
      {cellPopover && (
        <CellPopover
          value={cellPopover.category[cellPopover.field] || ''}
          fieldLabel={cellPopover.field === 'name' ? 'Category Name' : cellPopover.field === 'nameSinhala' ? 'Sinhala Name' : 'Description'}
          type="text"
          anchorRect={cellPopover.anchorRect}
          onSave={(val) => handleCellSave(cellPopover.category, cellPopover.field, val)}
          onClose={() => setCellPopover(null)}
        />
      )}

      {/* ── Display Settings Modal ── */}
      <DisplaySettingsModal
        isOpen={isDisplaySettingsOpen}
        onClose={() => setIsDisplaySettingsOpen(false)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className={`text-xl font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
            Product Category
          </h1>
          <p className={`text-xs mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {t('categories.subtitle')}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setIsDisplaySettingsOpen(true)}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg font-medium transition-all text-xs border whitespace-nowrap ${
              isDark 
                ? 'bg-slate-700 text-slate-300 hover:bg-slate-600 border-slate-600' 
                : 'bg-white text-slate-600 hover:bg-slate-50 border-slate-200'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5 flex-shrink-0" />
            Display
          </button>
          <button 
            onClick={handleAddCategory}
            className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-orange-500 to-rose-500 hover:from-orange-600 hover:to-rose-600 text-white rounded-lg font-medium transition-all shadow shadow-orange-500/20 text-xs whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5 flex-shrink-0" />
            {t('categories.addCategory')}
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3">
        {[
          { icon: FolderTree, gradient: 'from-blue-500/20 to-cyan-500/20', color: 'text-blue-400', value: totalCategories, label: t('categories.totalCategories') },
          { icon: Package, gradient: 'from-emerald-500/20 to-teal-500/20', color: 'text-emerald-400', value: categoriesWithProducts, label: t('categories.withProducts') },
          { icon: Tag, gradient: 'from-amber-500/20 to-orange-500/20', color: 'text-amber-400', value: totalLiveUsage, label: t('categories.totalUsage') },
          { icon: Layers, gradient: 'from-purple-500/20 to-pink-500/20', color: 'text-purple-400', value: Math.round(totalLiveUsage / Math.max(totalCategories, 1)), label: t('categories.avgUsage') },
        ].map((item, i) => {
          const Icon = item.icon;
          return (
            <div key={i} className={`p-3 rounded-lg border min-w-0 ${isDark ? 'bg-slate-800/30 border-slate-700/50' : 'bg-white border-slate-200 shadow-sm'}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className={`p-2 flex-shrink-0 rounded-lg bg-gradient-to-br ${item.gradient}`}>
                  <Icon className={`w-4 h-4 ${item.color}`} />
                </div>
                <div className="min-w-0">
                  <p className={`text-base sm:text-lg font-bold whitespace-nowrap ${isDark ? 'text-white' : 'text-slate-900'}`}>{item.value}</p>
                  <p className={`text-[10px] truncate ${isDark ? 'text-slate-500' : 'text-slate-500'}`}>{item.label}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ── Mobile Collapsible Filter & Sort Bar (< md) ── */}
      <div className={`block md:hidden rounded-xl border relative ${isDark ? 'bg-slate-800/60 border-slate-700/60' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="p-2.5 flex items-center justify-between gap-2">
          <div className="relative flex-1 min-w-0">
            <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <input
              type="text"
              placeholder={t('categories.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-8 pr-8 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${
                isDark ? 'bg-slate-900/60 border-slate-700 text-white placeholder:text-slate-500' : 'bg-slate-50 border-slate-200 text-slate-900'
              }`}
            />
            {searchQuery.length > 0 && (
              <button
                onClick={() => setSearchQuery('')}
                className={`absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded ${isDark ? 'text-slate-400 hover:text-white' : 'text-slate-400 hover:text-slate-700'}`}
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-1.5 flex-shrink-0">
            <button
              onClick={() => setIsFilterExpanded(!isFilterExpanded)}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                hasActiveFilters || isFilterExpanded
                  ? 'bg-orange-500/10 border-orange-500/30 text-orange-400'
                  : isDark ? 'bg-slate-700/50 border-slate-600 text-slate-300' : 'bg-slate-100 border-slate-200 text-slate-700'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5 flex-shrink-0" />
              {hasActiveFilters && <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />}
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${isFilterExpanded ? 'rotate-180' : ''}`} />
            </button>

            <button
              onClick={refreshCategories}
              disabled={isCategoriesLoading}
              className={`p-2 rounded-lg border transition-colors ${isDark ? 'bg-slate-700/50 border-slate-600 text-slate-300 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-700'} disabled:opacity-50`}
              title="Refresh"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isCategoriesLoading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {isFilterExpanded && (
          <div className={`px-3 py-3 border-t space-y-3 ${isDark ? 'border-slate-700/40 bg-slate-900/40' : 'border-slate-100 bg-slate-50/50'}`}>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-slate-400 whitespace-nowrap">Sort Order:</span>
              <SortButton currentSortOrder={sortOrder} onSortToggle={() => setSortOrder(s => s === 'asc' ? 'desc' : 'asc')} />
            </div>

            <div>
              <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">Quick Invoice Visibility:</span>
              <div className="flex flex-wrap gap-1.5">
                {([
                  { value: 'all', label: 'All' },
                  { value: 'visible', label: 'Visible' },
                  { value: 'hidden', label: 'Hidden' },
                ] as const).map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setVisibilityFilter(opt.value)}
                    className={`px-2.5 py-1 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                      visibilityFilter === opt.value
                        ? 'bg-orange-500 text-white shadow-sm'
                        : isDark ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-slate-700/20">
              <span className={`text-[10px] font-medium whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                {filteredCategories.length} categories
              </span>
              {hasActiveFilters && (
                <button
                  onClick={() => { setSearchQuery(''); setVisibilityFilter('all'); }}
                  className="text-xs text-orange-400 hover:underline flex items-center gap-1 whitespace-nowrap"
                >
                  <X className="w-3 h-3" /> Clear Filters
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ── Toolbar (Desktop md+) ── */}
      <div className={`hidden md:block p-3 rounded-lg border ${isDark ? 'bg-slate-800/50 border-slate-700/50' : 'bg-white border-slate-200 shadow-sm'}`}>
        <div className="flex items-center gap-2">
          <div className="relative flex-1 max-w-xl">
            <Search className={`absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`} />
            <input type="text"
              placeholder={t('categories.searchPlaceholder')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`w-full pl-8 pr-9 py-1.5 text-xs border rounded-lg focus:outline-none focus:ring-1 focus:ring-orange-500/50 focus:border-orange-500/50 transition-all ${
                isDark ? 'bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500' : 'bg-slate-50 border-slate-200'
              }`}
            />
            {searchQuery.length > 0 && (
              <button onClick={() => setSearchQuery('')}
                className={`absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded transition-colors ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200'}`}>
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          <SortButton currentSortOrder={sortOrder} onSortToggle={() => setSortOrder(s => s === 'asc' ? 'desc' : 'asc')} />
          
          <button
            onClick={refreshCategories}
            disabled={isCategoriesLoading}
            className={`p-1.5 rounded-lg transition-all ${isDark ? 'hover:bg-slate-700 text-slate-400' : 'hover:bg-slate-100 text-slate-500'} disabled:opacity-50`}
            title="Refresh"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isCategoriesLoading ? 'animate-spin' : ''}`} />
          </button>

          <span className={`text-[10px] font-medium ml-auto ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
            {filteredCategories.length} categories
          </span>
        </div>
      </div>

      {/* ── TABLE & MOBILE CARDS ── */}
      <div className={`rounded-lg border overflow-hidden ${isDark ? 'bg-slate-900/95 border-slate-700/50' : 'bg-white border-slate-200 shadow-sm'}`}>
        {/* Mobile Category Cards (< md) */}
        <div className="block md:hidden divide-y divide-slate-700/30 p-2 space-y-2">
          {isCategoriesLoading ? (
            <div className="text-center py-8 text-xs text-slate-400">
              <RefreshCw className="w-6 h-6 mx-auto mb-2 animate-spin text-orange-500" />
              Loading categories...
            </div>
          ) : paginatedCategories.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              <FolderTree className="w-8 h-8 mx-auto mb-2 text-slate-500" />
              {searchQuery || visibilityFilter !== 'all' ? 'No categories match your filters' : 'No categories yet'}
            </div>
          ) : (
            paginatedCategories.map((category) => {
              const usageCount = getUsageCount(category.id, category.name);
              return (
                <div
                  key={category.id}
                  className={`p-3 rounded-lg border transition-all space-y-2 ${isDark ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-200'}`}
                >
                  {/* Top Row: Name + MAIN badge + Visibility */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-gradient-to-br from-orange-500/20 to-rose-500/20 flex-shrink-0">
                        <FolderTree className="w-3.5 h-3.5 text-orange-400" />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className={`text-xs font-bold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                            {getDisplayName(category)}
                          </span>
                          {isHardwareCategory(category) && (
                            <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[8px] font-black uppercase tracking-wider whitespace-nowrap">
                              <Lock className="w-2 h-2" />
                              MAIN
                            </span>
                          )}
                        </div>
                        {category.description && (
                          <p className={`text-[11px] line-clamp-1 mt-0.5 ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                            {category.description}
                          </p>
                        )}
                      </div>
                    </div>

                    {category.showInQuickInvoice ? (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[10px] font-medium whitespace-nowrap flex-shrink-0">
                        <Eye className="w-2.5 h-2.5" />
                        Visible
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-500/10 text-slate-400 text-[10px] font-medium whitespace-nowrap flex-shrink-0">
                        <EyeOff className="w-2.5 h-2.5" />
                        Hidden
                      </span>
                    )}
                  </div>

                  {/* Bottom Row: Sort Order, Usage Count button, Edit/Delete */}
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-700/20">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className={`text-[11px] font-mono font-semibold whitespace-nowrap ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                        Sort: #{category.sortOrder}
                      </span>
                      <button
                        onClick={() => setCategoryProductsModalCategory(category)}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium whitespace-nowrap transition-all ${
                          isDark
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30'
                            : 'bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-200'
                        }`}
                      >
                        <Package className="w-3 h-3" />
                        {usageCount} items
                      </button>
                    </div>

                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => handleEditCategory(category)}
                        className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400 hover:bg-orange-500/20 transition-colors"
                        title="Edit"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {currentUser?.role === 'ADMIN' && (
                        <button
                          onClick={() => handleDeleteCategory(category)}
                          className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-colors"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Desktop Table View */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full min-w-[800px]">
            <thead className={isDark ? 'bg-slate-800/80' : 'bg-slate-50'}>
              <tr>
                {[
                  { label: 'Name', align: 'left' as const },
                  { label: 'Sort', align: 'center' as const },
                  { label: 'Visible', align: 'center' as const },
                  { label: t('common.description'), align: 'left' as const },
                  { label: t('categories.usage'), align: 'right' as const },
                  { label: t('common.actions'), align: 'center' as const },
                ].map((col, i) => (
                  <th key={i}
                    className={`px-2 py-2 text-[10px] font-semibold uppercase tracking-wider whitespace-nowrap ${
                      col.align === 'right' ? 'text-right' : col.align === 'center' ? 'text-center' : 'text-left'
                    } ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                    {col.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className={`divide-y ${isDark ? 'divide-slate-700/40' : 'divide-slate-200'}`}>
              {isCategoriesLoading ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-5 h-5 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
                      <span className={`text-xs ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>Loading categories...</span>
                    </div>
                  </td>
                </tr>
              ) : paginatedCategories.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-12 text-center">
                    <FolderTree className={`w-10 h-10 mx-auto mb-3 ${isDark ? 'text-slate-600' : 'text-slate-300'}`} />
                    <p className={`text-sm font-medium ${isDark ? 'text-slate-300' : 'text-slate-600'}`}>
                      {searchQuery ? 'No categories match your search' : 'No categories yet'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedCategories.map((category) => (
                  <tr key={category.id} className={`transition-colors ${isDark ? 'hover:bg-slate-700/25' : 'hover:bg-slate-50'}`}>
                    {/* Name — unified column with i18n routing */}
                    <td
                      className="px-2 py-1.5 relative group cursor-pointer"
                      onClick={(e) => openCellPopover(category, isSinhala ? 'nameSinhala' : 'name', e)}
                    >
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-lg flex items-center justify-center bg-gradient-to-br from-orange-500/20 to-rose-500/20 flex-shrink-0">
                          <FolderTree className="w-3 h-3 text-orange-400" />
                        </div>
                        <span className={`text-[11px] font-semibold ${isDark ? 'text-white' : 'text-slate-900'}`}>
                          {getDisplayName(category)}
                        </span>
                        {isHardwareCategory(category) && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-gradient-to-r from-orange-500 to-rose-500 text-white text-[8px] font-black uppercase tracking-wider shadow-sm shadow-orange-500/30">
                            <Lock className="w-2 h-2" />
                            MAIN
                          </span>
                        )}
                      </div>
                      <span className={`absolute -right-0.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150 ${
                        isDark ? 'text-slate-500' : 'text-slate-400'
                      }`}>
                        <Pencil className="w-3 h-3" />
                      </span>
                    </td>

                    {/* Sort Order */}
                    <td className="px-2 py-1.5 text-center">
                      <span className={`text-[11px] font-mono font-bold ${isDark ? 'text-purple-400' : 'text-purple-600'}`}>
                        {category.sortOrder}
                      </span>
                    </td>

                    {/* Visible */}
                    <td className="px-2 py-1.5 text-center">
                      {category.showInQuickInvoice ? (
                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-500 text-[9px] font-medium">
                          <Eye className="w-2.5 h-2.5" />
                          Yes
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-slate-500/10 text-slate-500 text-[9px] font-medium">
                          <EyeOff className="w-2.5 h-2.5" />
                          No
                        </div>
                      )}
                    </td>

                    {/* Description */}
                    <td
                      className="px-2 py-1.5 relative group cursor-pointer"
                      onClick={(e) => openCellPopover(category, 'description', e)}
                    >
                      <span className={`text-[11px] ${isDark ? 'text-slate-400' : 'text-slate-600'} line-clamp-1`}>
                        {category.description || '-'}
                      </span>
                      <span className={`absolute -right-0.5 top-1/2 -translate-y-1/2 w-4 h-4 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-150 ${
                        isDark ? 'text-slate-500' : 'text-slate-400'
                      }`}>
                        <Pencil className="w-3 h-3" />
                      </span>
                    </td>

                    {/* Usage Count — Clickable Badge opens CategoryProductsModal */}
                    <td className="px-2 py-1.5 text-right">
                      <button
                        onClick={() => setCategoryProductsModalCategory(category)}
                        className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-medium cursor-pointer hover:scale-105 transition-all ${
                          isDark
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30 hover:bg-blue-500/30 hover:border-blue-400/50'
                            : 'bg-blue-100 text-blue-700 border border-blue-200 hover:bg-blue-200 hover:border-blue-300'
                        }`}
                        title={`View ${getUsageCount(category.id, category.name)} products in ${getDisplayName(category)}`}
                      >
                        <Package className="w-2.5 h-2.5" />
                        {getUsageCount(category.id, category.name)}
                      </button>
                    </td>

                    {/* Actions */}
                    <td className="px-2 py-1.5 text-center">
                      <div className="flex items-center justify-center gap-0.5">
                        <button onClick={() => handleEditCategory(category)}
                          className={`p-1.5 rounded-lg transition-all hover:scale-110 active:scale-90 ${
                            isDark ? 'text-slate-400 hover:text-orange-400 hover:bg-orange-500/15' : 'text-slate-500 hover:text-orange-600 hover:bg-orange-50'
                          }`} title="Edit">
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {currentUser?.role === 'ADMIN' && (
                          <button onClick={() => handleDeleteCategory(category)}
                            className={`p-1.5 rounded-lg transition-all hover:scale-110 active:scale-90 ${
                              isDark ? 'text-slate-400 hover:text-rose-500 hover:bg-rose-500/15' : 'text-slate-500 hover:text-rose-600 hover:bg-rose-50'
                            }`} title="Delete">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* ── ADVANCED PAGINATION ── */}
        {filteredCategories.length > 0 && (
          <div className={`flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-t ${isDark ? 'border-slate-700/40' : 'border-slate-200'}`}>
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <span className={`text-[10px] whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                Showing {startItem}-{endItem} of {filteredCategories.length}
              </span>
              <div className={`flex items-center gap-1.5 text-[10px] whitespace-nowrap ${isDark ? 'text-slate-400' : 'text-slate-500'}`}>
                <span>Rows:</span>
                <select value={rowsPerPage} onChange={(e) => setRowsPerPage(Number(e.target.value))}
                  className={`px-1.5 py-0.5 text-[10px] border rounded transition-colors focus:outline-none focus:ring-1 focus:ring-orange-500/50 ${
                    isDark ? 'bg-slate-800 border-slate-700 text-white' : 'bg-white border-slate-200 text-slate-900'
                  }`}>
                  {ROWS_PER_PAGE_OPTIONS.map((n) => (<option key={n} value={n}>{n}</option>))}
                </select>
              </div>
            </div>
            <div className="flex items-center gap-0.5">
              <button onClick={() => setCurrentPage(1)} disabled={currentPage === 1}
                className={`p-1.5 rounded transition-colors disabled:opacity-30 ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`} title="First page">
                <ChevronsLeft className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}
                className={`p-1.5 rounded transition-colors disabled:opacity-30 ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`} title="Previous page">
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
                const page = start + i;
                if (page > totalPages) return null;
                return (
                  <button key={page} onClick={() => setCurrentPage(page)}
                    className={`w-7 h-7 text-[10px] font-semibold rounded transition-all ${
                      page === currentPage
                        ? 'bg-orange-500 text-white shadow-md shadow-orange-500/20'
                        : isDark ? 'text-slate-300 hover:bg-slate-700' : 'text-slate-600 hover:bg-slate-100'
                    }`}>{page}</button>
                );
              })}
              <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages}
                className={`p-1.5 rounded transition-colors disabled:opacity-30 ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`} title="Next page">
                <ChevronRightIcon className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => setCurrentPage(totalPages)} disabled={currentPage === totalPages}
                className={`p-1.5 rounded transition-colors disabled:opacity-30 ${isDark ? 'text-slate-400 hover:text-white hover:bg-slate-700' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'}`} title="Last page">
                <ChevronsRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <CategoryFormModal
        isOpen={isFormModalOpen}
        onClose={() => setIsFormModalOpen(false)}
        onSave={handleSaveCategory}
        category={selectedCategory}
        categories={categories}
      />
      <DeleteConfirmationModal
        isOpen={isDeleteModalOpen}
        onCancel={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title={t('categories.deleteCategory')}
        message={t('categories.deleteConfirmationMessage', { name: selectedCategory?.name })}
      />
      <CategoryProductsModal
        isOpen={categoryProductsModalCategory !== null}
        category={categoryProductsModalCategory}
        onClose={() => setCategoryProductsModalCategory(null)}
      />
    </div>
  );
};

export default Categories;