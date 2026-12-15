import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getCustomerPaymentsApi } from '../../apis/customers'
import { useAuth } from '../../context/AuthProvider'

const PaymentDetails: React.FC = () => {
    const [open, setOpen] = useState(false)
    const { customerId } = useAuth()

    const { data: payments, isLoading, isError } = useQuery({
        queryKey: ['customerPayments', customerId],
        queryFn: () => getCustomerPaymentsApi(customerId!),
        enabled: !!customerId,
    })

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm focus:outline-none"
            >
                <span>Payment Details</span>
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
                    {isError   && <p className="text-xs text-red-500">Could not load payment details.</p>}
                    {payments && payments.length === 0 && (
                        <p className="text-xs">No payment records found.</p>
                    )}
                    {payments && payments.length > 0 && (
                        <ul className="space-y-3">
                            {payments.map(p => (
                                <li key={p.id} className="text-sm border-b border-[var(--text-color)] border-opacity-20 pb-3 last:border-0 last:pb-0">
                                    <dl className="space-y-1">
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Cardholder</dt>
                                            <dd>{p.card_name}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Card number</dt>
                                            <dd>{p.card_number}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Expires</dt>
                                            <dd>{p.expiry_date}</dd>
                                        </div>
                                        <div className="flex gap-2">
                                            <dt className="font-medium w-32 shrink-0">Used on</dt>
                                            <dd>{p.used_on}</dd>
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

export default PaymentDetails
