import { Navigate, Outlet, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthProvider'
import LogingBG from '../assets/T-Shirt_shop2.png'

interface Props {
  message?: string
}

export default function ProtectedRoute({ message }: Props) {
  const { customerId } = useAuth()

  if (customerId === null) {
    if (message) {
      return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-6 px-4 text-center">
          <Link to="/" >
          <img src={LogingBG} className="block mx-auto rounded-xl" alt="T-Shirt Store" width="200" height="200" />
          </Link>
          <p className="text-gray-700 text-base max-w-sm">{message}</p>
          <div className="flex gap-4">
            <Link
              to="/login"
              className="px-5 py-2 rounded-md bg-red-600 text-white text-sm font-semibold hover:bg-red-700"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-5 py-2 rounded-md border border-red-600 text-red-600 text-sm font-semibold hover:bg-red-50"
            >
              Register
            </Link>
          </div>
        </div>
      )
    }
    return <Navigate to="/login" replace />
  }

  return <Outlet />
}
