import React, { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchAdminProducts } from '../../redux/slices/adminProductSlice';

const ProductManagement = () => {
  const dispatch = useDispatch();
  const { products, loading, error } = useSelector((state) => state.adminProducts);

  useEffect(() => {
    dispatch(fetchAdminProducts());
  }, [dispatch]);

  if (loading) return <div className='p-6'>Loading...</div>;
  if (error) return <div className='p-6'>Error: {error}</div>;

  return (
    <div className='max-w-7xl mx-auto p-6'>
      <h2 className='font-bold text-3xl mb-8'>Product Management</h2>
      <div className='overflow-x-auto shadow-md sm:rounded-lg'>
        <table className='min-w-full text-left text-gray-500'>
          <thead className='uppercase text-gray-700 text-xs bg-gray-100'>
            <tr>
              <th className='px-4 py-3'>Name</th>
              <th className='px-4 py-3'>Price</th>
              <th className='px-4 py-3'>SKU</th>
              <th className='px-4 py-3'>Stock</th>
              <th className='px-4 py-3'>Action</th>
            </tr>
          </thead>
          <tbody>
            {products.length > 0 ? (
              products.map((product) => (
                <tr key={product.id} className='cursor-pointer border-b hover:bg-gray-50'>
                  <td className='text-gray-900 whitespace-nowrap p-4 font-medium'>{product.name}</td>
                  <td className='p-4'>${product.price}</td>
                  <td className='p-4'>{product.sku}</td>
                  <td className='p-4'>{product.stock}</td>
                  <td className='p-4'>
                    <Link
                      to={`/admin/products/${product.id}/edit`}
                      className='bg-yellow-500 text-white px-2 py-3 rounded mr-2 hover:bg-yellow-600'>
                      Edit
                    </Link>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} className='text-center p-4 text-gray-500'>No products found</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProductManagement;
