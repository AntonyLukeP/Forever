import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createProduct } from '../../redux/slices/adminProductSlice';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload';

const DEFAULT_OPTIONS = {
    categories: ['Top Wear', 'Bottom Wear'],
    brands: ['Urban Threads', 'Modern Fit', 'Street Style', 'Beach Breeze', 'Fashionista', 'ChickStyle'],
    collections: [],
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    colors: ['Red', 'Blue', 'Black', 'Green', 'Yellow', 'Gray', 'White', 'Pink', 'Beige', 'Navy'],
    materials: ['Cotton', 'Polyester', 'Wool', 'Silk', 'Denim', 'Leather', 'Viscose', 'Fleece'],
};

const mergeUnique = (primary = [], fallback = []) => {
    const seen = new Set();
    const result = [];
    [...primary, ...fallback].forEach((item) => {
        const trimmed = typeof item === 'string' ? item.trim() : '';
        if (trimmed && !seen.has(trimmed.toLowerCase())) {
            seen.add(trimmed.toLowerCase());
            result.push(trimmed);
        }
    });
    return result;
};

const CreatableSelect = ({ label, name, value, options, onSelect, onAddOption }) => {
    const [isAdding, setIsAdding] = useState(false);
    const [newValue, setNewValue] = useState('');

    const handleAdd = () => {
        const trimmed = newValue.trim();
        if (!trimmed) return;
        onAddOption(trimmed);
        onSelect(trimmed);
        setNewValue('');
        setIsAdding(false);
    };

    return (
        <div className="mb-6">
            <label className="block font-semibold mb-2">{label}</label>
            <div className="flex gap-2">
                <select
                    name={name}
                    value={value}
                    onChange={(e) => {
                        if (e.target.value === '__ADD_NEW__') {
                            setIsAdding(true);
                        } else {
                            setIsAdding(false);
                            onSelect(e.target.value);
                        }
                    }}
                    className="flex-1 border border-gray-300 rounded-md p-2 bg-white"
                >
                    <option value="">-- Select {label} --</option>
                    {options.map((opt) => (
                        <option key={opt} value={opt}>
                            {opt}
                        </option>
                    ))}
                    <option value="__ADD_NEW__">+ Add new {label.toLowerCase()}...</option>
                </select>
                <button
                    type="button"
                    onClick={() => setIsAdding((prev) => !prev)}
                    className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-100 whitespace-nowrap"
                >
                    {isAdding ? 'Cancel' : '+ New'}
                </button>
            </div>

            {isAdding && (
                <div className="flex gap-2 mt-2">
                    <input
                        type="text"
                        value={newValue}
                        onChange={(e) => setNewValue(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                handleAdd();
                            }
                        }}
                        placeholder={`Enter new ${label.toLowerCase()} name`}
                        className="flex-1 border border-gray-300 rounded-md p-2 text-sm"
                        autoFocus
                    />
                    <button
                        type="button"
                        onClick={handleAdd}
                        className="px-4 py-2 bg-black text-white rounded-md text-sm font-medium hover:bg-gray-800"
                    >
                        Add
                    </button>
                </div>
            )}
        </div>
    );
};

const MultiSelectWithAdd = ({ label, options, selected, onToggle, onAddOptions }) => {
    const [newInput, setNewInput] = useState('');

    const handleAdd = () => {
        const items = newInput
            .split(',')
            .map((item) => item.trim())
            .filter(Boolean);
        if (items.length === 0) return;
        onAddOptions(items);
        setNewInput('');
    };

    return (
        <div className="mb-6">
            <label className="block font-semibold mb-2">
                {label}{' '}
                <span className="text-gray-400 font-normal text-sm">
                    ({selected.length} selected)
                </span>
            </label>

            <div className="flex flex-wrap gap-2 mb-3">
                {options.length === 0 ? (
                    <span className="text-sm text-gray-400">No {label.toLowerCase()} listed yet.</span>
                ) : (
                    options.map((opt) => {
                        const isSelected = selected.includes(opt);
                        return (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => onToggle(opt)}
                                className={`px-3 py-1.5 rounded-full text-sm border transition-colors cursor-pointer ${
                                    isSelected
                                        ? 'bg-black text-white border-black font-medium'
                                        : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-100'
                                }`}
                            >
                                {isSelected ? `✓ ${opt}` : opt}
                            </button>
                        );
                    })
                )}
            </div>

            <div className="flex gap-2">
                <input
                    type="text"
                    value={newInput}
                    onChange={(e) => setNewInput(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAdd();
                        }
                    }}
                    placeholder={`Add new ${label.toLowerCase().slice(0, -1)} (or comma-separated)`}
                    className="flex-1 border border-gray-300 rounded-md p-2 text-sm"
                />
                <button
                    type="button"
                    onClick={handleAdd}
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium hover:bg-gray-100"
                >
                    + Add
                </button>
            </div>
        </div>
    );
};

const CreateProductPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { loading } = useSelector((state) => state.adminProducts);

    const [newImages, setNewImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);

    const [availableOptions, setAvailableOptions] = useState(DEFAULT_OPTIONS);

    const [productData, setProductData] = useState({
        name:          '',
        description:   '',
        price:         '',
        discountPrice: '',
        stock:         0,
        sku:           '',
        category:      '',
        brand:         '',
        sizes:         [],
        colors:        [],
        materials:     [],
        collection:    '',
        gender:        '',
        isBestSeller:  false,
    });

    useEffect(() => {
        const loadMetadata = async () => {
            try {
                const { data } = await axios.get(
                    `${import.meta.env.VITE_BACKEND_URL}/api/products/metadata`
                );
                setAvailableOptions({
                    categories:  mergeUnique(data?.categories, DEFAULT_OPTIONS.categories),
                    brands:      mergeUnique(data?.brands, DEFAULT_OPTIONS.brands),
                    collections: mergeUnique(data?.collections, DEFAULT_OPTIONS.collections),
                    sizes:       mergeUnique(data?.sizes, DEFAULT_OPTIONS.sizes),
                    colors:      mergeUnique(data?.colors, DEFAULT_OPTIONS.colors),
                    materials:   mergeUnique(data?.materials, DEFAULT_OPTIONS.materials),
                });
            } catch (err) {
                console.error('Failed to load product metadata:', err);
            }
        };
        loadMetadata();
    }, []);

    /* ── helpers ─────────────────────────────────────────────────── */

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prev) => ({ ...prev, [name]: value }));
    };

    const handleAddSingleOption = (optionKey, newOpt) => {
        setAvailableOptions((prev) => ({
            ...prev,
            [optionKey]: mergeUnique(prev[optionKey], [newOpt]),
        }));
    };

    const handleToggleMulti = (field, item) => {
        setProductData((prev) => {
            const exists = prev[field].includes(item);
            return {
                ...prev,
                [field]: exists
                    ? prev[field].filter((v) => v !== item)
                    : [...prev[field], item],
            };
        });
    };

    const handleAddMultiOptions = (optionKey, field, newItems) => {
        setAvailableOptions((prev) => ({
            ...prev,
            [optionKey]: mergeUnique(prev[optionKey], newItems),
        }));
        setProductData((prev) => ({
            ...prev,
            [field]: mergeUnique(prev[field], newItems),
        }));
    };

    const handleImageSelection = (e) => {
        const files = Array.from(e.target.files || []);
        setNewImages((prev) => [...prev, ...files]);
        e.target.value = '';
    };

    const handleRemoveImage = (indexToRemove) => {
        setNewImages((prev) => prev.filter((_, i) => i !== indexToRemove));
    };

    /* ── submit ──────────────────────────────────────────────────── */

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            const uploadedImages = await Promise.all(
                newImages.map((file) => uploadImageToCloudinary(file))
            );

            const payload = {
                ...productData,
                price:         Number(productData.price),
                stock:         Number(productData.stock),
                discountPrice: productData.discountPrice === ''
                    ? null
                    : Number(productData.discountPrice),
                images: uploadedImages,
            };

            await dispatch(createProduct(payload)).unwrap();

            alert('Product created successfully!');
            navigate('/admin/products');
        } catch (err) {
            alert(
                typeof err === 'string'
                    ? err
                    : err?.message || 'Failed to create product.'
            );
        } finally {
            setSubmitting(false);
        }
    };

    /* ── render ──────────────────────────────────────────────────── */

    return (
        <form
            onSubmit={handleSubmit}
            className="max-w-5xl mx-auto p-6 shadow-md rounded-md"
        >
            <div className="max-w-5xl mx-auto p-6 shadow-md rounded-md">
                <h2 className="text-3xl font-bold mb-6">Add New Product</h2>

                {/* Name */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Product Name</label>
                    <input required type="text" name="name" value={productData.name}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Description */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Description</label>
                    <textarea name="description" value={productData.description}
                        rows={4} onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Price */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Price (₹)</label>
                    <input required type="number" name="price" value={productData.price}
                        onChange={handleChange} min="0" step="0.01"
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Discount Price */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">
                        Discount Price (₹) <span className="text-gray-400 font-normal">(optional)</span>
                    </label>
                    <input type="number" name="discountPrice"
                        value={productData.discountPrice}
                        onChange={handleChange} min="0" step="0.01"
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Stock */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Stock</label>
                    <input required type="number" name="stock" value={productData.stock}
                        onChange={handleChange} min="0"
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* SKU */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">SKU</label>
                    <input required type="text" name="sku" value={productData.sku}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Category */}
                <CreatableSelect
                    label="Category"
                    name="category"
                    value={productData.category}
                    options={availableOptions.categories}
                    onSelect={(val) => setProductData((prev) => ({ ...prev, category: val }))}
                    onAddOption={(opt) => handleAddSingleOption('categories', opt)}
                />

                {/* Brand */}
                <CreatableSelect
                    label="Brand"
                    name="brand"
                    value={productData.brand}
                    options={availableOptions.brands}
                    onSelect={(val) => setProductData((prev) => ({ ...prev, brand: val }))}
                    onAddOption={(opt) => handleAddSingleOption('brands', opt)}
                />

                {/* Collection */}
                <CreatableSelect
                    label="Collection"
                    name="collection"
                    value={productData.collection}
                    options={availableOptions.collections}
                    onSelect={(val) => setProductData((prev) => ({ ...prev, collection: val }))}
                    onAddOption={(opt) => handleAddSingleOption('collections', opt)}
                />

                {/* Gender */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Gender</label>
                    <select name="gender" value={productData.gender}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2 bg-white">
                        <option value="">-- Select --</option>
                        <option value="Men">Men</option>
                        <option value="Women">Women</option>
                        <option value="Unisex">Unisex</option>
                        <option value="Kids">Kids</option>
                    </select>
                </div>

                {/* Sizes */}
                <MultiSelectWithAdd
                    label="Sizes"
                    options={availableOptions.sizes}
                    selected={productData.sizes}
                    onToggle={(item) => handleToggleMulti('sizes', item)}
                    onAddOptions={(items) => handleAddMultiOptions('sizes', 'sizes', items)}
                />

                {/* Colors */}
                <MultiSelectWithAdd
                    label="Colors"
                    options={availableOptions.colors}
                    selected={productData.colors}
                    onToggle={(item) => handleToggleMulti('colors', item)}
                    onAddOptions={(items) => handleAddMultiOptions('colors', 'colors', items)}
                />

                {/* Materials */}
                <MultiSelectWithAdd
                    label="Materials"
                    options={availableOptions.materials}
                    selected={productData.materials}
                    onToggle={(item) => handleToggleMulti('materials', item)}
                    onAddOptions={(items) => handleAddMultiOptions('materials', 'materials', items)}
                />

                {/* Best Seller */}
                <div className="mb-6 flex items-center gap-3">
                    <input type="checkbox" id="isBestSeller" name="isBestSeller"
                        checked={productData.isBestSeller}
                        onChange={(e) =>
                            setProductData((prev) => ({ ...prev, isBestSeller: e.target.checked }))
                        } />
                    <label htmlFor="isBestSeller" className="font-semibold">
                        Mark as Best Seller
                    </label>
                </div>

                {/* Images */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Product Images</label>
                    <input type="file" accept="image/*" multiple
                        onChange={handleImageSelection}
                        className="w-full border border-gray-300 rounded-md p-2" />

                    {newImages.length > 0 && (
                        <div className="flex flex-wrap gap-4 mt-4">
                            {newImages.map((file, index) => (
                                <div key={`${file.name}-${index}`} className="relative">
                                    <img
                                        src={URL.createObjectURL(file)}
                                        alt={file.name}
                                        className="w-24 h-24 object-cover rounded-md border"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => handleRemoveImage(index)}
                                        className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs"
                                        aria-label="Remove image"
                                    >×</button>
                                    <p className="text-xs mt-1 max-w-24 truncate">{file.name}</p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Actions */}
                <button
                    type="submit"
                    disabled={submitting || loading}
                    className="w-full text-white bg-rabbit-red py-2 rounded-md hover:opacity-90 disabled:opacity-50 mb-4"
                >
                    {submitting ? 'Creating...' : 'Create Product'}
                </button>
                <button
                    type="button"
                    onClick={() => navigate('/admin/products')}
                    className="w-full text-white bg-gray-500 py-2 rounded-md hover:bg-gray-600"
                >
                    Cancel
                </button>
            </div>
        </form>
    );
};

export default CreateProductPage;
