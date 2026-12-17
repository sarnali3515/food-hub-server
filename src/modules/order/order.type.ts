import { OrderStatus } from "../../../generated/prisma/enums"

export type CreateOrderInput = {
    deliveryAddress: string
    phone: string
    paymentMethod?: "CASH_ON_DELIVERY"
    items?: string[]
}

export type OrderFilterInput = {
    status?: OrderStatus
    page: number
    limit: number
    skip: number
    sortBy: string
    sortOrder: string
}

export type UpdateOrderStatusInput = {
    status: OrderStatus
}