import { IfAuthenticated, IfNotAuthenticated } from './Authenticated.tsx'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth0 } from '@auth0/auth0-react'
import React from 'react'
import { Menu } from '@headlessui/react'
import { logoutCustomerApi } from '../../apis/login'
import { glogoutCustomerApi } from '../../apis/glogin'
import { useAuth } from '../../context/AuthProvider'

type User = {
  nickname?: string
  name?: string
  picture?: string
  email?: string
}

function DefaultUserIcon() {
  return (
    <div className="h-7 w-7 rounded-full bg-red-800 flex items-center justify-center">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 448 512"
        fill="white"
        className="h-4 w-4"
      >
        <path d="M224 256A128 128 0 1 0 224 0a128 128 0 1 0 0 256zm-45.7 48C79.8 304 0 383.8 0 482.3C0 498.7 13.3 512 29.7 512H418.3c16.4 0 29.7-13.3 29.7-29.7C448 383.8 368.2 304 269.7 304H178.3z" />
      </svg>
    </div>
  )
}

export default function Authenticate() {
  const [user, setUser] = React.useState<null | User>(null)
  const appColour = 'red'
  const colors = { normal: 100, hover: '400' }

  const { logout, user: userLogged, isAuthenticated: isAuth0 } = useAuth0()
  const navigate = useNavigate()
  const { clearAuth } = useAuth()

  React.useEffect(() => {
    if (userLogged) setUser(userLogged)
  }, [userLogged])

  const handleSignOut = async () => {
    if (isAuth0) {
      try {
        await glogoutCustomerApi()
      } finally {
        clearAuth()
        logout()
        navigate('/')
      }
    } else {
      try {
        await logoutCustomerApi()
      } finally {
        clearAuth()
        navigate('/')
      }
    }
  }

  return (
    <nav className="nav">
      <div className="">
      </div>
      <div className="">
        <div className="">
          <IfAuthenticated>
            <Menu as="div" className="relative inline-block text-left">
              <Menu.Button className={`text-gray-${colors.normal} hover:text-gray-${colors.hover} relative`}>
                <div className="">
                  {user?.picture ? (
                    <img
                      src={user.picture}
                      referrerPolicy="no-referrer"
                      alt={user.name ?? 'User avatar'}
                      width={25}
                      height={25}
                      className="rounded-full"
                    />
                  ) : (
                    <DefaultUserIcon />
                  )}
                </div>
              </Menu.Button>
              <Menu.Items
                className="absolute left-0 lg:left-auto lg:right-0 z-10 mt-2 w-36 origin-top-left lg:origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black/5 transition focus:outline-hidden data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
              >
                <Menu.Item disabled>
                  <div className="border-b justify-center items-center border-gray-200 py-2 px-5">
                    <Link to="/account" className="font-medium text-indigo-600 hover:text-indigo-500">
                      Account
                    </Link>
                  </div>
                </Menu.Item>
                <Menu.Item disabled>
                  <div className="border-b justify-center items-center border-gray-200 py-2 px-5">
                    <Link to="/" onClick={handleSignOut} className="font-medium text-indigo-600 hover:text-indigo-500">
                      Sign Out
                    </Link>
                  </div>
                </Menu.Item>
              </Menu.Items>
            </Menu>
          </IfAuthenticated>
        </div>
        <div className="">
          <IfNotAuthenticated>
            <p className="mt-1 text-sm leading-6 text-gray-500">
              <Link
                className={`cursor-pointer font-semibold text-${appColour}-600 hover:text-${appColour}-500`}
                to="/login" >
                Login Now
              </Link>
            </p>
          </IfNotAuthenticated>
        </div>
      </div>
    </nav>
  )
}
