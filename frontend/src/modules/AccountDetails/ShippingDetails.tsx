import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getCustomerShipmentsApi } from '../../apis/customers'
import { useAuth } from '../../context/AuthProvider'

const ShippingDetails: React.FC = () => {
    const [open, setOpen] = useState(false)
    const { customerId } = useAuth()

    const { data: shipments, isLoading, isError } = useQuery({
        queryKey: ['customerShipments', customerId],
        queryFn: () => getCustomerShipmentsApi(customerId!),
        enabled: !!customerId,
    })

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm focus:outline-none"
            >
                <span>Shipping Details</span>
                <svg
                    className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${open ? 'max-h-[500px]' : 'max-h-0'}`}>
                <div className="px-4 pb-4 pt-1">
                    {isLoading && <p className="text-xs">Loading...</p>}
                    {isError   && <p className="text-xs text-red-500">Could not load shipping details.</p>}
                    {shipments && shipments.length === 0 && (
                        <p className="text-xs">No shipping records found.</p>
                    )}
                    {shipments && shipments.length > 0 && (
                        <ul className="space-y-3">
                            {shipments.map(s => (
                                <li key={s.id} className="text-sm border-b border-[var(--text-color)] border-opacity-20 pb-3 last:border-0 last:pb-0">
                                    <dl className="space-y-1">
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Name</dt>
                                            <dd>{s.full_name}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Address</dt>
                                            <dd>{s.address}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">City</dt>
                                            <dd>{s.city}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Postal code</dt>
                                            <dd>{s.postal_code}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Country</dt>
                                            <dd>{s.country}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Shipped on</dt>
                                            <dd>{s.shipped_on}</dd>
                                        </div>
                                    </dl>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    )
}

export default ShippingDetails
