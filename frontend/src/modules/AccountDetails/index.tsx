import React from 'react'
import CustomerDetails from './CustomerDetails'
import PaymentDetails from './PaymentDetails'
import ShippingDetails from './ShippingDetails'
import PreviousPurchases from './PreviousPurchases'
import AccountStatus from './AccountStatus'

const AccountDetails: React.FC = () => {
  return (
    <main className="max-w-3xl mx-auto px-4 py-16 sm:px-6 lg:px-8 min-h-screen">
      <h1 className="text-3xl font-bold mb-8">Account Details</h1>

      <div
        className="rounded-xl p-4 border border-gray-300 shadow-md"
        style={{ backgroundColor: 'var(--surface-color)' }}
      >
        <div className="space-y-3">
          <div><b>Customer Account Details </b></div>
          {[CustomerDetails, PaymentDetails, ShippingDetails, PreviousPurchases, AccountStatus].map(
            (Component, i) => (
              <div
                key={i}
                className="rounded-lg overflow-hidden border border-gray-200 shadow-sm"
                style={{ backgroundColor: 'var(--bg-color)' }}
              >
                <Component />
              </div>
            )
          )}
        </div>
      </div>
    </main>
  )
}

export default AccountDetails
