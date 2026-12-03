'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Image from 'next/image';
import { Plus, Edit2, Trash2, Eye, CheckCircle, XCircle } from 'lucide-react';
import { AdminHeader } from '@/components/admin/AdminHeader';
import { ProductFormModal } from '@/components/admin/ProductFormModal';
import {
  AdminModal,
  ConfirmModal,
  Pagination,
  SearchFilterBar,
  StatusBadge,
  ActionBanner,
} from '@/components/admin/ui/AdminUI';
import { Product } from '@/types';
import { getProducts, createProduct, updateProduct, deleteProduct } from '@/services/product.service';

const PAGE_SIZE = 8;

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [availabilityFilter, setAvailabilityFilter] = useState('all');
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  const loadProducts = async () => {
    setLoading(true);
    const data = await getProducts({ activeOnly: false });
    setProducts(data);
    setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const categories = useMemo(
    () => Array.from(new Set(products.map((p) => p.category).filter(Boolean))),
    [products]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      const q = search.toLowerCase();
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.pack_size.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q);
      const matchesCategory = categoryFilter === 'all' || p.category === categoryFilter;
      const avail = p.availability || 'in_stock';
      const matchesAvail = availabilityFilter === 'all' || avail === availabilityFilter;
      return matchesSearch && matchesCategory && matchesAvail;
    });
  }, [products, search, categoryFilter, availabilityFilter]);

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const handleCreateOrUpdate = async (formData: Partial<Product>) => {
    if (editingProduct) {
      await updateProduct(editingProduct.id, formData);
      setBanner(`Updated "${formData.name || editingProduct.name}" successfully.`);
    } else {
      await createProduct({
        name: formData.name || 'New Product',
        slug: formData.slug || 'new-product',
        category: formData.category || 'Tutti Frutti',
        short_description: formData.short_description || '',
        description: formData.description || '',
        image_url: formData.image_url || '/images/products/red-tutti-frutti.jpg',
        gallery: formData.gallery,
        pack_size: formData.pack_size || '250g POUCH',
        color_code: formData.color_code || '#C9184A',
        sku: formData.sku,
        moq: formData.moq,
        hsn_code: formData.hsn_code,
        availability: formData.availability || 'in_stock',
        is_featured: formData.is_featured ?? true,
        is_active: formData.is_active ?? true,
        ingredients: formData.ingredients,
        shelf_life: formData.shelf_life,
        storage: formData.storage,
        applications: formData.applications,
      });
      setBanner(`Added "${formData.name}" to product catalogue.`);
    }
    await loadProducts();
  };

  const handleToggleActive = async (product: Product) => {
    await updateProduct(product.id, { is_active: !product.is_active });
    setBanner(`Product "${product.name}" marked as ${!product.is_active ? 'Active' : 'Draft'}.`);
    await loadProducts();
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    await deleteProduct(deleteTarget.id);
    setBanner(`Deleted "${deleteTarget.name}" from catalogue.`);
    setDeleteTarget(null);
    setDeleting(false);
    await loadProducts();
  };

  return (
    <div className="flex-1 flex flex-col">
      <AdminHeader
        title="Product Management"
        subtitle="Manage Tutti Frutti varieties, B2B specifications, pack formats, stock availability, and website visibility."
        action={
          <button
            onClick={() => {
              setEditingProduct(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center justify-center px-4 py-2 bg-[#C9184A] hover:bg-[#a5133c] text-white text-xs font-semibold uppercase tracking-wider rounded-lg shadow-xs transition-colors space-x-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>Add Product</span>
          </button>
        }
      />

      <div className="p-4 sm:p-6 lg:p-8 space-y-5 max-w-7xl w-full">
        <ActionBanner message={banner} onDismiss={() => setBanner(null)} />

        <SearchFilterBar
          search={search}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          searchPlaceholder="Search by product name, SKU, pack size..."
          filters={
            <>
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium focus:outline-none focus:border-[#C9184A]"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              <select
                value={availabilityFilter}
                onChange={(e) => {
                  setAvailabilityFilter(e.target.value);
                  setPage(1);
                }}
                className="px-3 py-2 text-xs bg-[#FAF7F2] border border-stone-200 rounded-lg text-stone-700 font-medium focus:outline-none focus:border-[#C9184A]"
              >
                <option value="all">All Availability</option>
                <option value="in_stock">In Stock</option>
                <option value="made_to_order">Made to Order</option>
                <option value="out_of_stock">Out of Stock</option>
              </select>
            </>
          }
        />

        {/* Product Table */}
        <div className="bg-white rounded-xl border border-stone-200/90 shadow-2xs overflow-hidden">
          {loading ? (
            <div className="p-12 text-center text-xs text-stone-400">Loading product catalogue...</div>
          ) : paginated.length === 0 ? (
            <div className="p-12 text-center text-xs text-stone-400">
              No products match the current search or filter criteria.
            </div>
          ) : (
            <div className="overflow-x-auto smooth-scroll-x">
              <table className="w-full min-w-[780px] text-left text-xs divide-y divide-stone-200">
                <thead className="bg-[#FAF7F2] text-stone-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="py-3.5 px-5">Product</th>
                    <th className="py-3.5 px-4">Category</th>
                    <th className="py-3.5 px-4">Pack Format &amp; MOQ</th>
                    <th className="py-3.5 px-4">Availability</th>
                    <th className="py-3.5 px-4">Visibility</th>
                    <th className="py-3.5 px-5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginated.map((product) => (
                    <tr key={product.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center space-x-3">
                          <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0">
                            <Image src={product.image_url} alt={product.name} fill className="object-cover" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center space-x-1.5">
                              <span
                                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                                style={{ backgroundColor: product.color_code || '#C9184A' }}
                              />
                              <p className="font-semibold text-stone-900 truncate">{product.name}</p>
                              {product.is_featured && (
                                <span className="text-[10px] px-1.5 py-0.5 rounded bg-pink-50 text-[#C9184A] font-semibold">
                                  Featured
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-stone-400 mt-0.5 line-clamp-1">
                              {product.short_description}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 text-stone-700 font-medium">{product.category}</td>

                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-stone-800">{product.pack_size}</p>
                        <p className="text-[11px] text-stone-400">{product.moq || '10kg Master Carton'}</p>
                      </td>

                      <td className="py-3.5 px-4">
                        <StatusBadge status={product.availability || 'in_stock'} />
                      </td>

                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => handleToggleActive(product)}
                          className={`inline-flex items-center space-x-1 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors ${
                            product.is_active
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                              : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                          }`}
                        >
                          {product.is_active ? (
                            <CheckCircle className="w-3 h-3" />
                          ) : (
                            <XCircle className="w-3 h-3" />
                          )}
                          <span>{product.is_active ? 'Active' : 'Draft'}</span>
                        </button>
                      </td>

                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <div className="inline-flex items-center space-x-1">
                          <button
                            onClick={() => setViewingProduct(product)}
                            className="p-1.5 text-stone-500 hover:text-[#1C2C40] hover:bg-stone-100 rounded-lg transition-colors"
                            title="View Specifications"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              setEditingProduct(product);
                              setIsModalOpen(true);
                            }}
                            className="p-1.5 text-stone-500 hover:text-stone-900 hover:bg-stone-100 rounded-lg transition-colors"
                            title="Edit Product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(product)}
                            className="p-1.5 text-stone-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                            title="Delete Product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <Pagination
            currentPage={page}
            totalItems={filtered.length}
            pageSize={PAGE_SIZE}
            onPageChange={setPage}
          />
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <ProductFormModal
          product={editingProduct}
          onClose={() => {
            setIsModalOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleCreateOrUpdate}
        />
      )}

      {/* Detailed Specification Modal */}
      <AdminModal
        open={!!viewingProduct}
        onClose={() => setViewingProduct(null)}
        title={viewingProduct?.name || 'Product Details'}
        subtitle={`${viewingProduct?.category || ''} · Slug: ${viewingProduct?.slug || ''}`}
        maxWidth="2xl"
      >
        {viewingProduct && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative w-full sm:w-44 aspect-[4/3] rounded-xl overflow-hidden bg-stone-100 border border-stone-200 flex-shrink-0">
                <Image src={viewingProduct.image_url} alt={viewingProduct.name} fill className="object-cover" />
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={viewingProduct.availability || 'in_stock'} />
                  <StatusBadge status={viewingProduct.is_active ? 'active' : 'draft'} />
                </div>
                <p className="text-stone-700 leading-relaxed">{viewingProduct.description}</p>
                <div className="grid grid-cols-2 gap-2 pt-2 text-[11px]">
                  <div className="bg-[#FAF7F2] p-2.5 rounded-lg border border-stone-200/70">
                    <span className="text-stone-400 block">Pack Format</span>
                    <strong className="text-stone-800">{viewingProduct.pack_size}</strong>
                  </div>
                  <div className="bg-[#FAF7F2] p-2.5 rounded-lg border border-stone-200/70">
                    <span className="text-stone-400 block">MOQ / HSN</span>
                    <strong className="text-stone-800">
                      {viewingProduct.moq || '10kg Carton'} · {viewingProduct.hsn_code || '20060000'}
                    </strong>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 bg-stone-50 p-4 rounded-xl border border-stone-200/80">
              <div>
                <span className="font-semibold text-stone-700 block mb-1">Ingredients</span>
                <p className="text-stone-600 leading-relaxed">
                  {viewingProduct.ingredients || 'Papaya, Sugar, Permitted Food Colours & Preservatives'}
                </p>
              </div>
              <div>
                <span className="font-semibold text-stone-700 block mb-1">Shelf Life &amp; Storage</span>
                <p className="text-stone-600 leading-relaxed">
                  {viewingProduct.shelf_life || '12 months'}. {viewingProduct.storage || 'Cool dry place.'}
                </p>
              </div>
            </div>

            {viewingProduct.applications && viewingProduct.applications.length > 0 && (
              <div>
                <span className="font-semibold text-stone-700 block mb-2">Recommended Applications</span>
                <div className="flex flex-wrap gap-1.5">
                  {viewingProduct.applications.map((app) => (
                    <span key={app} className="px-2.5 py-1 rounded-full bg-[#F4F0E8] text-[#1C2C40] font-medium">
                      {app}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </AdminModal>

      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Product"
        message={`Are you sure you want to permanently remove "${deleteTarget?.name}" from the catalogue?`}
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
