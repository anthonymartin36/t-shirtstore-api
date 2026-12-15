import React, { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { getCustomerOrdersApi } from '../../apis/customers'
import { useAuth } from '../../context/AuthProvider'

const PreviousPurchases: React.FC = () => {
    const [open, setOpen] = useState(false)
    const { customerId } = useAuth()

    const { data: orders, isLoading, isError } = useQuery({
        queryKey: ['customerOrders', customerId],
        queryFn: () => getCustomerOrdersApi(customerId!),
        enabled: !!customerId,
    })

    return (
        <div className="border border-gray-200 rounded-lg overflow-hidden">
            <button
                onClick={() => setOpen(prev => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 text-left font-semibold text-sm focus:outline-none"
            >
                <span>Previous Purchases</span>
                <svg
                    className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                    fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                >
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
            </button>

            <div className={`transition-all duration-300 ease-in-out overflow-hidden ${open ? 'max-h-[600px] overflow-y-auto' : 'max-h-0'}`}>
                <div className="px-4 pb-4 pt-1">
                    {isLoading && <p className="text-xs">Loading...</p>}
                    {isError   && <p className="text-xs text-red-500">Could not load previous purchases.</p>}
                    {orders && orders.length === 0 && (
                        <p className="text-xs">No previous purchases found.</p>
                    )}
                    {orders && orders.length > 0 && (
                        <ul className="space-y-4">
                            {orders.map(o => (
                                <li key={o.id} className="text-sm border border-gray-200 rounded-lg p-3">
                                    <div className="flex justify-between mb-2">
                                        <span className="font-medium">Order #{o.id}</span>
                                        <span className="text-xs">{o.ordered_on}</span>
                                    </div>
                                    <ul className="space-y-1 mb-2">
                                        {o.items.map((item, i) => (
                                            <li key={i} className="flex justify-between text-xs">
                                                <span>{item.product_name} × {item.quantity}</span>
                                                <span>${(item.price * item.quantity).toFixed(2)}</span>
                                            </li>
                                        ))}
                                    </ul>
                                    <dl className="space-y-0.5 text-xs border-t border-[var(--text-color)] border-opacity-20 pt-2">
                                        <div className="flex justify-between">
                                            <dt>Subtotal</dt>
                                            <dd>${o.cost_price.toFixed(2)}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt>Tax</dt>
                                            <dd>${o.tax.toFixed(2)}</dd>
                                        </div>
                                        <div className="flex justify-between">
                                            <dt>Shipping</dt>
                                            <dd>${o.courier_cost.toFixed(2)}</dd>
                                        </div>
                                        <div className="flex justify-between font-semibold text-sm pt-1">
                                            <dt>Total</dt>
                                            <dd>${o.total.toFixed(2)}</dd>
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

export default PreviousPurchases
