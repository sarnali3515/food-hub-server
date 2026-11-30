import { OrderStatus } from "../../../generated/prisma/enums"

const ORDER_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
    PLACED: ["PREPARING"],
    PREPARING: ["READY"],
    READY: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
}

export const canTransition = (current: OrderStatus, next: OrderStatus): boolean => {
    return ORDER_TRANSITIONS[current]?.includes(next) ?? false
}