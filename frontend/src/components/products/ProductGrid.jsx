import React from 'react'
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductsByFilters } from '../../redux/slices/productsSlice';

const ProductGrid = ({ products, loading, error, showPagination = false, currentFilters = {} }) => {
    const dispatch = useDispatch();
    const { currentPage, totalPages } = useSelector((state) => state.products);

    const handlePageChange = (newPage) => {
        dispatch(fetchProductsByFilters({ ...currentFilters, page: newPage }));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const isFirstPage = currentPage === 0;
    const isLastPage = currentPage >= totalPages - 1;

    if (loading) return (
        <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-rabbit-red border-t-transparent rounded-full animate-spin" />
        </div>
    );

    if (error) return (
        <div className="flex items-center justify-center py-16 text-sm text-red-500">
            Something went wrong. Please try again.
        </div>
    );

    return (
        <div className="flex flex-col gap-8">
            {/* Product grid */}
            <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6'>
                {products.map((product, index) => (
                    <Link key={product.id ?? index} to={`/product/${product.id}`}>
                        <div className='p-4 group'>
                            <div className='w-full h-96 mb-4 overflow-hidden rounded-lg'>
                                <img
                                    src={product.imageUrl}
                                    alt={product.imageAlt}
                                    className='w-full h-full object-cover rounded-lg transition-transform duration-300 group-hover:scale-105'
                                />
                            </div>
                            <h3 className='text-sm mb-2'>{product.name}</h3>
                            <p className='text-gray-500 font-medium text-sm tracking-tight'>₹{product.price}</p>
                        </div>
                    </Link>
                ))}
            </div>

            {/* Pagination — only shown when the parent opts in */}
            {showPagination && totalPages > 1 && (
                <nav
                    aria-label="Product page navigation"
                    className="flex justify-center items-center py-4"
                >
                    <div className="inline-flex items-center gap-1" role="group">

                        {/* Previous button */}
                        <button
                            onClick={() => handlePageChange(currentPage - 1)}
                            disabled={isFirstPage}
                            aria-label="Previous page"
                            className={`
                                inline-flex items-center justify-center w-9 h-9 rounded-l-md border text-sm
                                transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-rabbit-red/40
                                ${isFirstPage
                                    ? 'border-gray-200 text-gray-300 bg-white cursor-not-allowed'
                                    : 'border-gray-300 text-gray-600 bg-white hover:bg-rabbit-red hover:text-white hover:border-rabbit-red cursor-pointer'}
                            `}
                        >
                            <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m15 19-7-7 7-7"/>
                            </svg>
                        </button>

                        {/* Page indicator */}
                        <span className="
                            inline-flex items-center justify-center h-9 px-4 border border-gray-300 bg-white
                            text-sm font-medium text-gray-700 select-none whitespace-nowrap
                        ">
                            {currentPage + 1} of {totalPages}
                        </span>

                        {/* Next button */}
                        <button
                            onClick={() => handlePageChange(currentPage + 1)}
                            disabled={isLastPage}
                            aria-label="Next page"
                            className={`
                                inline-flex items-center justify-center w-9 h-9 rounded-r-md border text-sm
                                transition-colors duration-150 focus:outline-none focus:ring-2 focus:ring-rabbit-red/40
                                ${isLastPage
                                    ? 'border-gray-200 text-gray-300 bg-white cursor-not-allowed'
                                    : 'border-gray-300 text-gray-600 bg-white hover:bg-rabbit-red hover:text-white hover:border-rabbit-red cursor-pointer'}
                            `}
                        >
                            <svg className="w-4 h-4" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m9 5 7 7-7 7"/>
                            </svg>
                        </button>

                    </div>
                </nav>
            )}
        </div>
    );
};

export default ProductGrid;