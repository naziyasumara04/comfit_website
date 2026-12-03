'use client';

import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { Category, Product, ProductAvailability } from '@/types';
import { AdminModal } from './ui/AdminUI';
import { getCategories } from '@/services/b2b.service';

interface ProductFormModalProps {
  product?: Product | null;
  onClose: () => void;
  onSave: (productData: Partial<Product>) => Promise<void>;
}

export const ProductFormModal: React.FC<ProductFormModalProps> = ({
  product,
  onClose,
  onSave,
}) => {
  const isEditing = !!product;
  const [categories, setCategories] = useState<Category[]>([]);

  const [formData, setFormData] = useState({
    name: product?.name || '',
    slug: product?.slug || '',
    category: product?.category || 'Tutti Frutti',
    pack_size: product?.pack_size || '250g POUCH',
    sku: product?.sku || '',
    moq: product?.moq || '10kg Master Carton',
    hsn_code: product?.hsn_code || '20060000',
    b2b_price_note: product?.b2b_price_note || 'Price on trade enquiry',
    availability: (product?.availability || 'in_stock') as ProductAvailability,
    short_description: product?.short_description || '',
    description: product?.description || '',
    image_url: product?.image_url || '/images/products/red-tutti-frutti.jpg',
    gallery_text: (product?.gallery || []).join(', '),
    color_code: product?.color_code || '#C9184A',
    is_featured: product?.is_featured ?? true,
    is_active: product?.is_active ?? true,
    ingredients:
      product?.ingredients || 'Raw Papaya, Sugar, Acidity Regulator (INS 330), Permitted Food Colours & Preservatives.',
    shelf_life: product?.shelf_life || '12 months from manufacturing date under recommended conditions',
    storage: product?.storage || 'Store in a cool, dry place away from direct sunlight.',
    applications_text: (product?.applications || ['Cakes & Sponge', 'Cookies', 'Ice Cream & Desserts']).join(', '),
  });

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getCategories().then(setCategories).catch(() => {});
  }, []);

  const handleNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setFormData((prev) => ({
      ...prev,
      name: val,
      slug: isEditing ? prev.slug : val.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload: Partial<Product> = {
        name: formData.name.trim(),
        slug: formData.slug.trim(),
        category: formData.category,
        pack_size: formData.pack_size.trim(),
        sku: formData.sku.trim() || undefined,
        moq: formData.moq.trim() || undefined,
        hsn_code: formData.hsn_code.trim() || undefined,
        b2b_price_note: formData.b2b_price_note.trim() || undefined,
        availability: formData.availability,
        short_description: formData.short_description.trim(),
        description: formData.description.trim(),
        image_url: formData.image_url.trim(),
        gallery: formData.gallery_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        color_code: formData.color_code,
        is_featured: formData.is_featured,
        is_active: formData.is_active,
        ingredients: formData.ingredients.trim(),
        shelf_life: formData.shelf_life.trim(),
        storage: formData.storage.trim(),
        applications: formData.applications_text
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      };

      await onSave(payload);
      onClose();
    } catch {
      setError('Failed to save product details.');
    } finally {
      setSaving(false);
    }
  };

  const categoryOptions = Array.from(
    new Set(['Tutti Frutti', ...categories.map((c) => c.name), formData.category].filter(Boolean))
  );

  return (
    <AdminModal
      open={true}
      onClose={onClose}
      title={isEditing ? `Edit Product: ${product?.name}` : 'Add New Product'}
      subtitle="Configure B2B specifications, packaging formats, categories, gallery images, and availability."
      maxWidth="3xl"
    >
      {error && (
        <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-lg border border-red-200">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4 text-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Product Name *</label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={handleNameChange}
              placeholder="e.g. Red Tutti Frutti"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">URL Slug *</label>
            <input
              type="text"
              required
              value={formData.slug}
              onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
              placeholder="e.g. red-tutti-frutti"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none bg-stone-50 font-mono"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none bg-white"
            >
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Pack Size Badge</label>
            <input
              type="text"
              value={formData.pack_size}
              onChange={(e) => setFormData({ ...formData, pack_size: e.target.value })}
              placeholder="250g POUCH"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Stock Availability</label>
            <select
              value={formData.availability}
              onChange={(e) =>
                setFormData({ ...formData, availability: e.target.value as ProductAvailability })
              }
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none bg-white"
            >
              <option value="in_stock">In Stock</option>
              <option value="made_to_order">Made to Order</option>
              <option value="out_of_stock">Out of Stock</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">SKU Code</label>
            <input
              type="text"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              placeholder="CF-TF-RED-250"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">B2B MOQ</label>
            <input
              type="text"
              value={formData.moq}
              onChange={(e) => setFormData({ ...formData, moq: e.target.value })}
              placeholder="10kg Master Carton"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">HSN Code</label>
            <input
              type="text"
              value={formData.hsn_code}
              onChange={(e) => setFormData({ ...formData, hsn_code: e.target.value })}
              placeholder="20060000"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none font-mono"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Colour Swatch</label>
            <div className="flex items-center space-x-2">
              <input
                type="color"
                value={formData.color_code}
                onChange={(e) => setFormData({ ...formData, color_code: e.target.value })}
                className="w-8 h-8 rounded border cursor-pointer p-0"
              />
              <input
                type="text"
                value={formData.color_code}
                onChange={(e) => setFormData({ ...formData, color_code: e.target.value })}
                className="w-full px-2 py-1.5 border rounded-lg border-stone-300 font-mono text-[11px]"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Primary Image URL *</label>
            <input
              type="text"
              required
              value={formData.image_url}
              onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
              placeholder="/images/products/..."
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none font-mono text-[11px]"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">
              Gallery Image URLs (comma-separated)
            </label>
            <input
              type="text"
              value={formData.gallery_text}
              onChange={(e) => setFormData({ ...formData, gallery_text: e.target.value })}
              placeholder="/images/products/..., /images/inspirations/cake.jpg"
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none font-mono text-[11px]"
            />
          </div>
        </div>

        <div>
          <label className="block text-stone-700 font-semibold mb-1">Short Description *</label>
          <input
            type="text"
            required
            value={formData.short_description}
            onChange={(e) => setFormData({ ...formData, short_description: e.target.value })}
            placeholder="1-line summary for product cards"
            className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-stone-700 font-semibold mb-1">Full Description *</label>
          <textarea
            rows={3}
            required
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Detailed culinary and production description"
            className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Ingredients</label>
            <textarea
              rows={2}
              value={formData.ingredients}
              onChange={(e) => setFormData({ ...formData, ingredients: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Storage Guidelines</label>
            <textarea
              rows={2}
              value={formData.storage}
              onChange={(e) => setFormData({ ...formData, storage: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-stone-700 font-semibold mb-1">Shelf Life</label>
            <input
              type="text"
              value={formData.shelf_life}
              onChange={(e) => setFormData({ ...formData, shelf_life: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-stone-700 font-semibold mb-1">
              Recommended Applications (comma-separated)
            </label>
            <input
              type="text"
              value={formData.applications_text}
              onChange={(e) => setFormData({ ...formData, applications_text: e.target.value })}
              className="w-full px-3 py-2 border rounded-lg border-stone-300 focus:border-[#C9184A] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 pt-2">
          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
              className="w-4 h-4 text-[#C9184A] rounded"
            />
            <span className="font-semibold text-stone-800">Active (Published on Website)</span>
          </label>

          <label className="flex items-center space-x-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => setFormData({ ...formData, is_featured: e.target.checked })}
              className="w-4 h-4 text-[#C9184A] rounded"
            />
            <span className="font-semibold text-stone-800">Featured on Homepage</span>
          </label>
        </div>

        <div className="pt-4 border-t border-stone-200 flex flex-col-reverse sm:flex-row justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 text-stone-600 hover:text-stone-900 border border-stone-300 rounded-lg font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 bg-[#C9184A] hover:bg-[#a5133c] text-white uppercase tracking-wider font-semibold rounded-lg flex items-center justify-center space-x-1.5 disabled:opacity-70"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Product'}</span>
          </button>
        </div>
      </form>
    </AdminModal>
  );
};
