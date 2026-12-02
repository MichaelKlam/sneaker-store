"use client";

import { useState, useEffect } from "react";
import { useTranslations, useLocale } from "next-intl";
import Image from "next/image";
import { Plus, Edit, Trash2, Search, Loader2, X, Image as ImageIcon } from "lucide-react";

interface Product {
  id: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  descriptionUk: string | null;
  descriptionRu: string | null;
  price: number;
  oldPrice: number | null;
  brand: string | null;
  colorUk: string | null;
  colorRu: string | null;
  sizes: string[];
  images: string[];
  stock: number;
  isActive: boolean;
  isFeatured: boolean;
  category: {
    id: string;
    nameUk: string;
    nameRu: string;
    slug: string;
  };
  createdAt: string;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface ProductsTableProps {
  locale: string;
}

export default function ProductsTable({ locale }: ProductsTableProps) {
  const t = useTranslations("AdminProducts");
  const currentLocale = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [categories, setCategories] = useState<Array<{ id: string; nameUk: string; nameRu: string; slug: string }>>([]);

  // Modal states
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    nameUk: "",
    nameRu: "",
    descriptionUk: "",
    descriptionRu: "",
    price: "",
    oldPrice: "",
    brand: "",
    colorUk: "",
    colorRu: "",
    sizes: "",
    images: "" as string | string[], // comma-separated URLs or array
    stock: "",
    isActive: true,
    isFeatured: false,
    categoryId: "",
  });
  const [saving, setSaving] = useState(false);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Загрузка товаров
  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        page: pagination.page.toString(),
        limit: pagination.limit.toString(),
      });
      if (search) params.set("search", search);
      if (categoryFilter) params.set("categoryId", categoryFilter);

      const res = await fetch(`/api/admin/products?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setProducts(data.products);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Загрузка категорий для фильтра и формы
  const fetchCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) {
        const data = await res.json();
        setCategories(data.categories);
      }
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, [pagination.page, search, categoryFilter]);

  // Открытие модалки для создания
  const handleAdd = () => {
    setEditingProduct(null);
    setFormData({
      nameUk: "",
      nameRu: "",
      descriptionUk: "",
      descriptionRu: "",
      price: "",
      oldPrice: "",
      brand: "",
      colorUk: "",
      colorRu: "",
      sizes: "",
      images: "",
      stock: "0",
      isActive: true,
      isFeatured: false,
      categoryId: categories[0]?.id || "",
    });
    setImagePreviews([]);
    setShowModal(true);
  };

  // Открытие модалки для редактирования
  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      nameUk: product.nameUk,
      nameRu: product.nameRu,
      descriptionUk: product.descriptionUk || "",
      descriptionRu: product.descriptionRu || "",
      price: product.price.toString(),
      oldPrice: product.oldPrice?.toString() || "",
      brand: product.brand || "",
      colorUk: product.colorUk || "",
      colorRu: product.colorRu || "",
      sizes: product.sizes.join(", "),
      images: product.images.join(", "),
      stock: product.stock.toString(),
      isActive: product.isActive,
      isFeatured: product.isFeatured,
      categoryId: product.category.id,
    });
    setImagePreviews(product.images);
    setShowModal(true);
  };

  // Закрытие модалки
  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
  };

  // Обработка изменения полей формы
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    if (type === "checkbox") {
      setFormData((prev) => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Обработка загрузки изображений
  const handleImageUpload = async (files: FileList) => {
    for (const file of Array.from(files)) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();
        if (res.ok && data.url) {
          setImagePreviews((prev) => [...prev, data.url]);
        }
      } catch (error) {
        console.error(error);
      }
    }
  };

  // Удаление изображения из превью
  const removeImagePreview = (index: number) => {
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  };

  // Сохранение товара
  const handleSave = async () => {
    setSaving(true);
    try {
      const payload = {
        ...formData,
        price: parseFloat(formData.price),
        oldPrice: formData.oldPrice ? parseFloat(formData.oldPrice) : null,
        stock: parseInt(formData.stock, 10),
        sizes: formData.sizes
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        images: imagePreviews,
      };

      const url = editingProduct
        ? `/api/admin/products/${editingProduct.id}`
        : "/api/admin/products";
      const method = editingProduct ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (res.ok) {
        handleCloseModal();
        fetchProducts();
      } else {
        alert(data.error || "Ошибка при сохранении");
      }
    } catch (error) {
      console.error(error);
      alert("Ошибка при сохранении");
    } finally {
      setSaving(false);
    }
  };

  // Удаление товара
  const handleDelete = async (id: string) => {
    if (!confirm(t("confirmDelete"))) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        fetchProducts();
      } else {
        const data = await res.json();
        alert(data.error || "Ошибка при удалении");
      }
    } catch (error) {
      console.error(error);
      alert("Ошибка при удалении");
    } finally {
      setDeletingId(null);
    }
  };

  const name = (p: Product) => (currentLocale === "uk" ? p.nameUk : p.nameRu);
  const categoryName = (p: Product) => (currentLocale === "uk" ? p.category.nameUk : p.category.nameRu);

  return (
    <div className="space-y-6">
      {/* Header with Add button */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">{t("title")}</h1>
          <p className="text-gray-600 text-sm">
            {pagination.total} {t("items")}
          </p>
        </div>
        <button
          onClick={handleAdd}
          className="inline-flex items-center gap-2 px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t("addProduct")}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder={t("searchPlaceholder")}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-black"
        >
          <option value="">{t("allCategories")}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {currentLocale === "uk" ? cat.nameUk : cat.nameRu}
            </option>
          ))}
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-200 border border-gray-400 rounded-xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-12 bg-gray-200">
            <Loader2 className="w-8 h-8 text-black animate-spin" />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-12 text-black bg-gray-200 font-normal">{t("noProducts")}</div>
        ) : (
          <>
            <div className="overflow-x-auto bg-gray-200">
              <table className="w-full text-base text-black">
                <thead className="bg-gray-300 border-b border-gray-400 text-black">
                  <tr>
                    <th className="text-left px-4 py-3 font-normal text-black w-16">{t("image")}</th>
                    <th className="text-left px-4 py-3 font-normal text-black">{t("name")}</th>
                    <th className="text-left px-4 py-3 font-normal text-black">{t("category")}</th>
                    <th className="text-left px-4 py-3 font-normal text-black">{t("price")}</th>
                    <th className="text-left px-4 py-3 font-normal text-black">{t("stock")}</th>
                    <th className="text-left px-4 py-3 font-normal text-black">{t("status")}</th>
                    <th className="text-right px-4 py-3 font-normal text-black w-32">{t("actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-400 bg-gray-200 text-black font-normal">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-100 transition-colors">
                      <td className="px-4 py-3 border-b border-gray-400">
                        {product.images.length > 0 ? (
                          <div className="w-[68px] h-[68px] shrink-0 aspect-square relative overflow-hidden rounded-lg border border-gray-400">
                            <Image
                              src={product.images[0] || "/placeholder.jpg"}
                              alt={name(product)}
                              fill
                              sizes="68px"
                              className="w-full h-full object-cover"
                              unoptimized
                            />
                          </div>
                        ) : (
                          <div className="w-[68px] h-[68px] shrink-0 aspect-square bg-gray-100 border border-gray-400 rounded-lg flex items-center justify-center">
                            <ImageIcon className="w-8 h-8 text-black" />
                          </div>
                        )}
                      </td>
                      <td className="px-4 py-3 border-b border-gray-400">
                        <div className="font-normal text-black line-clamp-1 max-w-xs">{name(product)}</div>
                        <div className="text-base text-black font-normal">{product.brand}</div>
                      </td>
                      <td className="px-4 py-3 border-b border-gray-400 text-black font-normal">{categoryName(product)}</td>
                      <td className="px-4 py-3 border-b border-gray-400 font-normal text-black">
                        {Number(product.price).toLocaleString("uk-UA")} ₴
                      </td>
                      <td className="px-4 py-3 border-b border-gray-400">
                        <span className="text-black font-normal">
                          {product.stock}
                        </span>
                      </td>
                      <td className="px-4 py-3 border-b border-gray-400">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-base font-normal bg-gray-100 text-black border border-gray-400">
                          {product.isActive ? t("active") : t("inactive")}
                        </span>
                      </td>
                      <td className="px-4 py-3 border-b border-gray-400 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleEdit(product)}
                            className="p-2 text-black hover:bg-gray-300 rounded-lg transition-colors font-normal"
                            title={t("edit")}
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(product.id)}
                            disabled={deletingId === product.id}
                            className="p-2 text-black hover:bg-red-200 rounded-lg transition-colors font-normal"
                            title={t("delete")}
                          >
                            {deletingId === product.id ? (
                              <Loader2 className="w-4 h-4 animate-spin text-black" />
                            ) : (
                              <Trash2 className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="px-4 py-3 border-t flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  {t("page")} {pagination.page} {t("of")} {pagination.totalPages}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => setPagination((p) => ({ ...p, page: p.page - 1 }))}
                    disabled={pagination.page === 1}
                    className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t("prev")}
                  </button>
                  <button
                    onClick={() => setPagination((p) => ({ ...p, page: p.page + 1 }))}
                    disabled={pagination.page === pagination.totalPages}
                    className="px-3 py-1 border border-gray-300 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {t("next")}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-3xl max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">
                {editingProduct ? t("editProduct") : t("addProduct")}
              </h2>
              <button
                onClick={handleCloseModal}
                className="p-2 text-gray-500 hover:text-black hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Основные поля */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("nameUk")} *</label>
                    <input
                      name="nameUk"
                      value={formData.nameUk}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("nameRu")} *</label>
                    <input
                      name="nameRu"
                      value={formData.nameRu}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("category")} *</label>
                    <select
                      name="categoryId"
                      value={formData.categoryId}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {currentLocale === "uk" ? cat.nameUk : cat.nameRu}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("price")} *</label>
                    <input
                      name="price"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.price}
                      onChange={handleChange}
                      required
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("oldPrice")}</label>
                    <input
                      name="oldPrice"
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.oldPrice}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("brand")}</label>
                    <input
                      name="brand"
                      value={formData.brand}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("colorUk")}</label>
                    <input
                      name="colorUk"
                      value={formData.colorUk}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("colorRu")}</label>
                    <input
                      name="colorRu"
                      value={formData.colorRu}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("sizes")}</label>
                    <input
                      name="sizes"
                      value={formData.sizes}
                      onChange={handleChange}
                      placeholder="40, 41, 42, 43"
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                    <p className="text-xs text-gray-500 mt-1">{t("sizesHint")}</p>
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("stock")}</label>
                    <input
                      name="stock"
                      type="number"
                      min="0"
                      value={formData.stock}
                      onChange={handleChange}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                </div>

                {/* Описание и изображения */}
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("descriptionUk")}</label>
                    <textarea
                      name="descriptionUk"
                      value={formData.descriptionUk}
                      onChange={handleChange}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("descriptionRu")}</label>
                    <textarea
                      name="descriptionRu"
                      value={formData.descriptionRu}
                      onChange={handleChange}
                      rows={3}
                      className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                    />
                  </div>
                  <div>
                    <label className="block text-sm text-gray-600 mb-1">{t("images")}</label>
                    <div className="space-y-2">
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => e.target.files && handleImageUpload(e.target.files)}
                        className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:border-black"
                      />
                      <p className="text-xs text-gray-500">{t("imagesHint")}</p>
                      {imagePreviews.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {imagePreviews.map((src, i) => (
                            <div key={i} className="relative w-20 h-20">
                              <Image
                                src={src}
                                alt="preview"
                                width={80}
                                height={80}
                                className="rounded-lg object-cover"
                              />
                              <button
                                onClick={() => removeImagePreview(i)}
                                className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white rounded-full text-xs flex items-center justify-center hover:bg-red-600"
                              >
                                ×
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      name="isActive"
                      type="checkbox"
                      checked={formData.isActive}
                      onChange={handleChange}
                      className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                    />
                    <label className="text-sm">{t("isActive")}</label>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      name="isFeatured"
                      type="checkbox"
                      checked={formData.isFeatured}
                      onChange={handleChange}
                      className="w-4 h-4 text-black border-gray-300 rounded focus:ring-black"
                    />
                    <label className="text-sm">{t("isFeatured")}</label>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <button
                  onClick={handleCloseModal}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
                >
                  {t("cancel")}
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2 bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
                >
                  {saving ? t("saving") : t("save")}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
