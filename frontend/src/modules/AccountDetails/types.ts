export type CustomerProfile = {
    id: number
    name: string | null
    email: string
    address: string | null
    phone_number: string | null
    provider: string
    member_since: string
  }

  export type PaymentRecord = {
    id: number
    card_name: string
    card_number: string
    expiry_date: string
    used_on: string
  }

  export type ShipmentRecord = {
    id: number
    full_name: string
    address: string
    city: string
    postal_code: string
    country: string
    shipped_on: string
  }

  export type OrderRecord = {
    id: number
    cost_price: number
    tax: number
    courier_cost: number
    total: number
    ordered_on: string
    items: {
      product_name: string
      quantity: number
      price: number
    }[]
  }