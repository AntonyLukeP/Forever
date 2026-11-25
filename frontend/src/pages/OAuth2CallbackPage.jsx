import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { setUser } from '../redux/slices/authSlice';

const OAuth2CallbackPage = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    useEffect(() => {
        const token = searchParams.get('token');
        const name  = searchParams.get('name');
        const email = searchParams.get('email');
        const role  = searchParams.get('role');
        const id    = searchParams.get('id');

        if (token) {
            const user = { id, name, email, role };
            localStorage.setItem('userToken', token);
            localStorage.setItem('userInfo', JSON.stringify(user));
            dispatch(setUser(user));
            navigate('/');
        } else {
            navigate('/login');
        }
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className='flex items-center justify-center h-screen'>
            <div className='text-center'>
                <div className='w-10 h-10 border-4 border-black border-t-transparent rounded-full animate-spin mx-auto mb-4'></div>
                <p className='text-gray-600 font-medium'>Signing you in...</p>
            </div>
        </div>
    );
};

export default OAuth2CallbackPage;
