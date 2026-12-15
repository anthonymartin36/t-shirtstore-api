import React, { useState } from 'react'

const AccountStatus: React.FC = () => {
    const [open, setOpen] = useState(false)

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm focus:outline-none"
            >
                <span>Account Status</span>
                <svg
                    className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${open ? 'max-h-48' : 'max-h-0'}`}>
                <div className="px-4 pb-4 pt-1 space-y-3">
                    <button
                        type="button"
                        className="w-full text-sm font-medium px-4 py-2 rounded-md border border-gray-400 hover:bg-gray-100 hover:text-gray-900 transition"
                    >
                        Unsubscribe from Newsletter
                    </button>
                    <button
                        type="button"
                        className="w-full text-sm font-medium px-4 py-2 rounded-md border border-red-500 text-red-500 hover:bg-red-500 hover:text-white transition"
                    >
                        Delete Account
                    </button>
                </div>
            </div>
        </div>
    )
}

export default AccountStatus
