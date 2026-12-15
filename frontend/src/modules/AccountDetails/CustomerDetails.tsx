import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getCustomerProfileApi } from '../../apis/customers'
import { useAuth } from '../../context/AuthProvider'

const CustomerDetails: React.FC = () => {
    const [open, setOpen] = useState(false)
    const { customerId } = useAuth()

    const { data: customer, isLoading, isError } = useQuery({
        queryKey: ['customerProfile', customerId],
        queryFn: () => getCustomerProfileApi(customerId!),
        enabled: !!customerId,
    })

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm focus:outline-none"
            >
                <span>Customer Account</span>
                <svg
                    className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${open ? 'max-h-96' : 'max-h-0'}`}>
                <div className="px-4 pb-4 pt-1">
                    {isLoading && <p className="text-xs">Loading...</p>}
                    {isError   && <p className="text-xs text-red-500">Could not load customer details.</p>}
                    {customer && (
                        <dl className="space-y-2 text-sm">
                            <div className="flex gap-2">
                                <dt className="font-medium w-32 shrink-0">Name</dt>
                                <dd>{customer.name ?? '—'}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="font-medium w-32 shrink-0">Email</dt>
                                <dd>{customer.email}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="font-medium w-32 shrink-0">Login via</dt>
                                <dd className="capitalize">{customer.provider}</dd>
                            </div>
                            <div className="flex gap-2">
                                <dt className="font-medium w-32 shrink-0">Member since</dt>
                                <dd>{customer.member_since}</dd>
                            </div>
                        </dl>
                    )}
                </div>
            </div>
        </div>
    )
}

export default CustomerDetails
