import api from './request'
import { CustomerProfile, PaymentRecord, ShipmentRecord, OrderRecord } from '../modules/AccountDetails/types'

const rootUrl = import.meta.env.VITE_NODE_API_URL + '/api/v1'

export async function getCustomerProfileApi(customerId: number): Promise<CustomerProfile> {
  const response = await api.get(`${rootUrl}/customers/me`).query({ customer_id: customerId })
  return response.body
}

export async function getCustomerPaymentsApi(customerId: number): Promise<PaymentRecord[]> {
  const response = await api.get(`${rootUrl}/customers/payments`).query({ customer_id: customerId })
  return response.body
}

export async function getCustomerShipmentsApi(customerId: number): Promise<ShipmentRecord[]> {
  const response = await api.get(`${rootUrl}/customers/shipments`).query({ customer_id: customerId })
  return response.body
}

export async function getCustomerOrdersApi(customerId: number): Promise<OrderRecord[]> {
  const response = await api.get(`${rootUrl}/customers/orders`).query({ customer_id: customerId })
  return response.body
}
