 import React, { useState, useEffect } from 'react'
 import { Link, useLocation, useNavigate } from 'react-router-dom'
 import login from "../assets/login.webp"
 import { loginUser } from '../redux/slices/authSlice'
 import { useDispatch, useSelector } from 'react-redux'

 const Login = () => {

    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const { user, loading } = useSelector((state) => state.auth);

    const redirect = new URLSearchParams(location.search).get("redirect") || "/";
    const isCheckoutRedirect = redirect.includes("checkout");

    useEffect(() => {
        if (user) {
            navigate(isCheckoutRedirect ? "/checkout" : "/");
        }
    }, [user, navigate, isCheckoutRedirect]);

    const handleSubmit = (e) => {
        e.preventDefault();
        dispatch(loginUser({ email, password }));
    };

   return (
     <div className='flex'>
        <div className='flex flex-col justify-center w-full md:w-1/2 items-center p-8 md:p-12'>
            <form onSubmit={handleSubmit} className='w-full max-w-md bg-white p-8 shadow-sm'>
                <div className='flex justify-center mb-6'>
                    <h2 className='text-xl font-medium'>Rabbit</h2>
                </div>
                <h2 className='text-2xl font-bold text-center mb-6'>Hey there! 👋</h2>
                <p className='text-center mb-6'>Enter your username and password to login</p>
                <div className='mb-4'>
                    <label className='text-sm font-semibold mb-2 block'>Email</label>
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        className='w-full p-2 border rounded' placeholder='Enter your email address'/>
                </div>
                <div className='mb-4'>
                    <label className='text-sm font-semibold mb-2 block'>Password</label>
                    <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                        className='w-full p-2 border rounded' placeholder='Enter your password'/>
                </div>
                <button className='w-full bg-black text-white p-2 rounded-lg font-semibold hover:bg-gray-800' type='submit'>
                    {loading ? "loading..." : "Sign In"}
                </button>

                {/* OR divider */}
                <div className='my-5 flex items-center gap-3'>
                    <hr className='flex-1 border-gray-300'/>
                    <span className='text-gray-400 text-sm'>OR</span>
                    <hr className='flex-1 border-gray-300'/>
                </div>

                {/* Google OAuth2 button */}
                <a
                    href={`${import.meta.env.VITE_BACKEND_URL}/oauth2/authorization/google`}
                    className='w-full flex items-center justify-center gap-3 border border-gray-300 rounded-lg p-2.5 hover:bg-gray-50 transition-colors cursor-pointer'
                >
                    {/* Google "G" logo */}
                    <svg viewBox="0 0 24 24" className="w-5 h-5" xmlns="http://www.w3.org/2000/svg">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                    </svg>
                    <span className='font-medium text-gray-700 text-sm'>Sign in with Google</span>
                </a>

                <p className='mt-6 text-center text-sm'>Don't have an account?
                    <Link to={`/register?redirect=${encodeURIComponent(redirect)}`} className='text-blue-700 font-semibold underline ml-2'>
                        Register
                    </Link>
                </p>
            </form>
        </div>
        <div className='hidden:md w-1/2 bg-gray-800'>
            <div className='h-full flex flex-col justify-center items-center'>
                <img src={login} alt="Login to account" className='h-[610px] w-full object-cover'/>
            </div>
        </div>
     </div>
   );
 };

 export default Login;
