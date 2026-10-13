import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate, useParams } from 'react-router-dom';
import { fetchProductDetails, updateProduct } from '../../redux/slices/productsSlice'
import { uploadImageToCloudinary } from "../../utils/cloudinaryUpload";

const EditProductPage = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { id } = useParams();
    const { selectedProduct, loading, error } = useSelector((state) => state.products);
    const [newImages, setNewImages] = useState([]);

    const [productData, setProductData] = useState({
    name: "",
    description: "",
    price: "",
    discountPrice: "",
    stock: 0,
    sku: "",
    category: "",
    brand: "",
    sizes: [],
    colors: [],
    materials: [],
    collection: "",
    gender: "",
    isBestSeller: false,
    images: []
});

    useEffect(() => {
        if (id) dispatch(fetchProductDetails(id));
    }, [dispatch, id]);

    useEffect(() => {
        if (selectedProduct) {
            setProductData({
                name: selectedProduct.name || "",
                description: selectedProduct.description || "",
                price: selectedProduct.price || "",
                stock: selectedProduct.stock || 0,
                sku: selectedProduct.sku || "",
                category: selectedProduct.category || "",
                brand: selectedProduct.brand || "",
                sizes: selectedProduct.sizes || [],
                colors: selectedProduct.colors || [],
                collection: selectedProduct.collection || "",
                gender: selectedProduct.gender || "",
                discountPrice: selectedProduct.discountPrice ?? "",
                materials: selectedProduct.materials ?? [],
                isBestSeller: selectedProduct.isBestSeller ?? false,
                images: selectedProduct.images || []
            });
        }
    }, [selectedProduct]);

    const handleRemoveExistingImage = (indexToRemove) => {
        setProductData((prev) => ({
            ...prev,
            images: prev.images.filter((_, index) => index !== indexToRemove),
        }));
    };

    const handleImageSelection = (e) => {
        const files = Array.from(e.target.files || []);

        setNewImages((prev) => [...prev, ...files]);

        // Allow selecting the same file again after removing it.
        e.target.value = "";
    };

const handleRemoveNewImage = (indexToRemove) => {
    setNewImages((prev) =>
        prev.filter((_, index) => index !== indexToRemove)
    );
};

    const handleChange = (e) => {
        const { name, value } = e.target;
        setProductData({ ...productData, [name]: value });
    };

    
const handleSubmit = async (e) => {
    e.preventDefault();

    try {
        const uploadedImages = await Promise.all(
            newImages.map((file) => uploadImageToCloudinary(file))
        );

        const finalImages = [
            ...productData.images,
            ...uploadedImages,
        ];

        await dispatch(
            updateProduct({
                id,
                productData: {
                    ...productData,
                    price: Number(productData.price),
                    stock: Number(productData.stock),
                    discountPrice:
                        productData.discountPrice === ""
                            ? null
                            : Number(productData.discountPrice),
                    images: finalImages,
                },
            })
        ).unwrap();

        alert("Product updated successfully!");
        navigate("/admin/products");
    } catch (error) {
        alert(
            typeof error === "string"
                ? error
                : error?.message || "Failed to update product."
        );
    }
};


    if (loading) return <p>Loading...</p>;
    if (error) return <p>Error: {error}</p>;

    return (
        <form
            onSubmit={handleSubmit}
            className="max-w-5xl mx-auto p-6 shadow-md rounded-md"
        >
        <div className='max-w-5xl mx-auto p-6 shadow-md rounded-md'>
            <h2 className='text-3xl font-bold mb-2'>Edit Product</h2>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Product Name</label>
                <input type="text" name="name" value={productData.name} onChange={handleChange}
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Description</label>
                <textarea name="description" value={productData.description} rows={4} onChange={handleChange}
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Price</label>
                <input type="number" name='price' value={productData.price} onChange={handleChange}
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className="mb-6">
                <label className="block font-semibold mb-2">
                    Discount Price
                </label>
                <input
                    type="number"
                    name="discountPrice"
                    value={productData.discountPrice}
                    onChange={handleChange}
                    min="0"
                    step="0.01"
                    className="w-full border border-gray-300 rounded-md p-2"
                />
            </div>
            <div className="mb-6">
                <label className="block font-semibold mb-2">
                    Materials (comma-separated)
                </label>
                <input
                    type="text"
                    value={productData.materials.join(", ")}
                    onChange={(e) =>
                        setProductData({
                            ...productData,
                            materials: e.target.value
                                .split(",")
                                .map((material) => material.trim())
                                .filter(Boolean)
                        })
                    }
                    className="w-full border border-gray-300 rounded-md p-2"
                />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Stock</label>
                <input type="number" name='stock' value={productData.stock} onChange={handleChange}
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>SKU</label>
                <input type="text" name="sku" value={productData.sku} onChange={handleChange}
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Sizes</label>
                <input type="text" value={productData.sizes.join(", ")}
                    onChange={(e) =>
                        setProductData({
                            ...productData,
                            sizes: e.target.value
                                .split(",")
                                .map(size => size.trim())
                                .filter(Boolean)
                        })
                    }
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className='mb-6'>
                <label className='block font-semibold mb-2'>Colors</label>
                <input type="text" value={productData.colors.join(", ")}
                    onChange={(e) =>
                        setProductData({
                            ...productData,
                            colors: e.target.value
                                .split(",")
                                .map(color => color.trim())
                                .filter(Boolean)
                        })
                    }
                    className='w-full border border-gray-300 rounded-md p-2' />
            </div>
            <div className="mb-6 flex items-center gap-3">
                <input
                    type="checkbox"
                    id="isBestSeller"
                    name="isBestSeller"
                    checked={productData.isBestSeller}
                    onChange={(e) =>
                        setProductData({
                            ...productData,
                            isBestSeller: e.target.checked
                        })
                    }
                />
                <label htmlFor="isBestSeller" className="font-semibold">
                    Mark as Best Seller
                </label>
            </div>
            <div className='flex gap-4 mt-4 mb-6'>
                
            <div className="mb-6">
                <label className="block font-semibold mb-2">
                    Existing Images
                </label>

                <div className="flex flex-wrap gap-4">
                    {productData.images.map((image, index) => (
                        <div key={`${image.url}-${index}`} className="relative">
                            <img
                                src={image.url}
                                alt={image.altText || "Product"}
                                className="w-24 h-24 object-cover rounded-md border"
                            />

                            <button
                                type="button"
                                onClick={() => handleRemoveExistingImage(index)}
                                className="absolute -top-2 -right-2 bg-transparent text-white rounded-full w-6 h-6"
                                aria-label="Remove existing image"
                            >
                                ×
                            </button>
                        </div>
                    ))}

                    {productData.images.length === 0 && (
                        <p className="text-gray-500">No existing images.</p>
                    )}
                </div>
            </div>

            <div className="mb-6">
                <label className="block font-semibold mb-2">
                    Add New Images
                </label>

                <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleImageSelection}
                    className="w-full border border-gray-300 rounded-md p-2"
                />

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
                                onClick={() => handleRemoveNewImage(index)}
                                className="absolute -top-2 -right-2 bg-transparent text-white rounded-full w-6 h-6"
                                aria-label="Remove selected image"
                            >
                                ×
                            </button>

                            <p className="text-xs mt-1 max-w-24 truncate">
                                {file.name}
                            </p>
                        </div>
                    ))}
                </div>
            </div>

            </div>
            <button
                type="submit"
                disabled={loading}
                className="w-full text-white bg-red-600 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50 mb-4"
            >
                {loading ? "Saving..." : "Save Changes"}
            </button>
            <button onClick={() => navigate("/admin/products")}
                className='w-full text-white bg-gray-500 py-2 rounded-md hover:bg-gray-600'>
                Back to Products
            </button>
        </div>
        </form>
    );
};

export default EditProductPage;
