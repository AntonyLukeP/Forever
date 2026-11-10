import React, { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom';
import { addUser, deleteUser, fetchUsers, updateUser } from '../../redux/slices/adminSlice';

const UserManagement = () => {

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { user } = useSelector((state) => state.auth);
    const { users, loading, error } = useSelector((state) => state.admin);

    useEffect(() => {
        if (user && user.role !== "ADMIN") {
            navigate("/");
        }
    }, [user, navigate]);

    useEffect(() => {
        if (user && user.role === "ADMIN") {
            dispatch(fetchUsers());
        }
    }, [dispatch, user]);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        role: "CUSTOMER"
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleFormSubmit = (e) => {
        e.preventDefault();
        dispatch(addUser(formData));
        setFormData({ name: "", email: "", password: "", role: "CUSTOMER" });
    };

    const handleRoleChange = (userId, newRole) => {
        dispatch(updateUser({ id: userId, role: newRole }));
    };

    const handleDeleteUser = (userId) => {
        if (window.confirm("Are you sure you want to delete this user?")) {
            dispatch(deleteUser(userId));
        }
    };

    return (
        <div className='p-6 max-w-7xl mx-auto'>
            <h2 className='font-bold text-3xl mb-8'>User Management</h2>

            {loading && <p className='text-gray-500 mb-4'>Loading...</p>}
            {error   && <p className='text-red-500 mb-4'>Error: {error}</p>}

            {/* ── Add New User Form ── */}
            <div className='bg-gray-50 p-6 rounded-lg mb-8'>
                <h2 className='font-bold text-xl mb-4'>Add New User</h2>
                <form onSubmit={handleFormSubmit} className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                        <label className='block text-gray-700 mb-1'>Name</label>
                        <input type="text" name="name" value={formData.name}
                            onChange={handleChange} required
                            className='w-full p-2 border rounded'/>
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Email</label>
                        <input type="email" name="email" value={formData.email}
                            onChange={handleChange} required
                            className='w-full p-2 border rounded'/>
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Password</label>
                        <input type="password" name="password" value={formData.password}
                            onChange={handleChange} required minLength={6}
                            className='w-full p-2 border rounded'/>
                    </div>
                    <div>
                        <label className='block text-gray-700 mb-1'>Role</label>
                        <select name="role" value={formData.role}
                            onChange={handleChange}
                            className='w-full p-2 border rounded'>
                            <option value="CUSTOMER">Customer</option>
                            <option value="ADMIN">Admin</option>
                        </select>
                    </div>
                    <div className='md:col-span-2'>
                        <button type='submit'
                            className='bg-green-500 text-white py-2 px-6 rounded hover:bg-green-600 transition-colors'>
                            Add User
                        </button>
                    </div>
                </form>
            </div>

            {/* ── Users Table ── */}
            <div className='overflow-x-auto shadow-md sm:rounded-lg'>
                <table className='min-w-full text-left text-gray-500'>
                    <thead className='uppercase text-gray-700 bg-gray-50 text-xs'>
                        <tr>
                            <th className='py-3 px-4'>Name</th>
                            <th className='py-3 px-4'>Email</th>
                            <th className='py-3 px-4'>Role</th>
                            <th className='py-3 px-4'>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {users.length === 0 && !loading ? (
                            <tr>
                                <td colSpan={4} className='text-center p-6 text-gray-400'>
                                    No users found
                                </td>
                            </tr>
                        ) : (
                            users.map((u) => (
                                <tr key={u.id} className='border-b hover:bg-gray-50'>
                                    <td className='p-4 text-gray-900 font-medium'>{u.name}</td>
                                    <td className='p-4'>{u.email}</td>
                                    <td className='p-4'>
                                        <select
                                            value={u.role}
                                            onChange={(e) => handleRoleChange(u.id, e.target.value)}
                                            className='p-2 border rounded bg-white'>
                                            <option value="CUSTOMER">Customer</option>
                                            <option value="ADMIN">Admin</option>
                                        </select>
                                    </td>
                                    <td className='p-4'>
                                        <button
                                            onClick={() => handleDeleteUser(u.id)}
                                            className='bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 transition-colors'>
                                            Delete
                                        </button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default UserManagement;
