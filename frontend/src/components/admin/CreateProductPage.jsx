import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { createProduct } from '../../redux/slices/adminProductSlice';
import { uploadImageToCloudinary } from '../../utils/cloudinaryUpload';

const CreateProductPage = () => {
    const dispatch  = useDispatch();
    const navigate  = useNavigate();
    const { loading } = useSelector((state) => state.adminProducts);

    const [newImages, setNewImages] = useState([]);
    const [submitting, setSubmitting] = useState(false);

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

    /* ── helpers ─────────────────────────────────────────────────── */

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData((prev) => ({ ...prev, [name]: value }));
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
            // 1. Upload images to Cloudinary
            const uploadedImages = await Promise.all(
                newImages.map((file) => uploadImageToCloudinary(file))
            );

            // 2. Build the payload
            const payload = {
                ...productData,
                price:         Number(productData.price),
                stock:         Number(productData.stock),
                discountPrice: productData.discountPrice === ''
                    ? null
                    : Number(productData.discountPrice),
                images: uploadedImages,
            };

            // 3. Dispatch createProduct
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
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Category</label>
                    <input type="text" name="category" value={productData.category}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Brand */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Brand</label>
                    <input type="text" name="brand" value={productData.brand}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Collection */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Collection</label>
                    <input type="text" name="collection" value={productData.collection}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Gender */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">Gender</label>
                    <select name="gender" value={productData.gender}
                        onChange={handleChange}
                        className="w-full border border-gray-300 rounded-md p-2">
                        <option value="">-- Select --</option>
                        <option value="Men">Men</option>
                        <option value="Women">Women</option>
                        <option value="Unisex">Unisex</option>
                        <option value="Kids">Kids</option>
                    </select>
                </div>

                {/* Sizes */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">
                        Sizes <span className="text-gray-400 font-normal">(comma-separated, e.g. S, M, L, XL)</span>
                    </label>
                    <input type="text"
                        value={productData.sizes.join(', ')}
                        onChange={(e) =>
                            setProductData((prev) => ({
                                ...prev,
                                sizes: e.target.value.split(',').map((s) => s.trim()).filter(Boolean)
                            }))
                        }
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Colors */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">
                        Colors <span className="text-gray-400 font-normal">(comma-separated)</span>
                    </label>
                    <input type="text"
                        value={productData.colors.join(', ')}
                        onChange={(e) =>
                            setProductData((prev) => ({
                                ...prev,
                                colors: e.target.value.split(',').map((c) => c.trim()).filter(Boolean)
                            }))
                        }
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

                {/* Materials */}
                <div className="mb-6">
                    <label className="block font-semibold mb-2">
                        Materials <span className="text-gray-400 font-normal">(comma-separated)</span>
                    </label>
                    <input type="text"
                        value={productData.materials.join(', ')}
                        onChange={(e) =>
                            setProductData((prev) => ({
                                ...prev,
                                materials: e.target.value.split(',').map((m) => m.trim()).filter(Boolean)
                            }))
                        }
                        className="w-full border border-gray-300 rounded-md p-2" />
                </div>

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
