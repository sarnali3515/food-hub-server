import { OrderStatus } from "../../../generated/prisma/enums";
import { prisma } from "../../lib/prisma";
import { canTransition } from "./order.helpers";
import { CreateOrderInput } from "./order.type";


// ----------- CUSTOMER ORDER ------------- //
const createOrder = async (
    userId: string,
    data: CreateOrderInput
) => {

    const cartItems = await prisma.cartItem.findMany({
        where: {
            userId,
            ...(data.items && data.items.length > 0
                ? { id: { in: data.items } }
                : {}),
        },
        include: {
            meal: {
                select: {
                    id: true,
                    name: true,
                    price: true,
                    isAvailable: true,
                    provider: {
                        select: {
                            id: true,
                            userId: true,
                            user: { select: { status: true } },
                        },
                    },
                },
            },
        },
    })

    if (cartItems.length === 0) {
        throw new Error("Cart is empty")
    }

    // meal validation
    for (const item of cartItems) {
        if (!item.meal.isAvailable) {
            throw new Error(`Meal "${item.meal.name}" is not available`)
        }
        if (item.meal.provider.user.status === "SUSPENDED") {
            throw new Error("Restaurant is currently unavailable")
        }
    }

    // one provider only 
    const providerIds = new Set(cartItems.map(i => i.meal.provider.userId))
    if (providerIds.size > 1) {
        throw new Error("Cart contains items from multiple providers")
    }

    const providerUserId = cartItems[0].meal.provider.userId

    const totalAmount = cartItems.reduce(
        (sum, item) => sum + Number(item.meal.price) * item.quantity,
        0
    )

    const order = await prisma.$transaction(async (tx) => {
        const created = await tx.order.create({
            data: {
                customerId: userId,
                providerId: providerUserId,
                totalAmount,
                deliveryAddress: data.deliveryAddress,
                phone: data.phone,
                paymentMethod: data.paymentMethod ?? "CASH_ON_DELIVERY",
                orderItems: {
                    createMany: {
                        data: cartItems.map(item => ({
                            mealId: item.meal.id,
                            mealName: item.meal.name,
                            price: item.meal.price,
                            quantity: item.quantity,
                            subtotal: Number(item.meal.price) * item.quantity,
                        })),
                    },
                },
            },
            include: { orderItems: true },
        })

        // clear only the ordered cart items (not the whole cart)
        await tx.cartItem.deleteMany({
            where: {
                userId,
                id: { in: cartItems.map(i => i.id) },
            },
        })

        return created
    })

    return order;
}

const getMyOrders = async ({
    userId,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    userId: string,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {

    const [data, total] = await prisma.$transaction([
        prisma.order.findMany({
            take: limit,
            skip,
            where: {
                customerId: userId
            },
            orderBy: {
                [sortBy]: sortOrder
            },
            include: {
                orderItems: {
                    select:
                    {
                        id: true,
                        mealName: true,
                        quantity: true,
                        orderId: true,
                        mealId: true,
                        meal: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                                image: true,
                                isAvailable: true,
                                providerId: true,
                                provider: {
                                    select: {
                                        id: true,
                                        restaurantName: true
                                    }
                                }
                            },
                        },
                    }
                },
            },
        }),
        prisma.order.count({
            where: {
                customerId: userId
            },
        })
    ])

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    }
}

const getOrderDetails = async (userId: string, orderId: string,) => {

    const data = await prisma.order.findUnique({
        where: {
            id: orderId
        },
        include: {
            orderItems: {
                select:
                {
                    id: true,
                    mealName: true,
                    quantity: true,
                    orderId: true,
                    mealId: true,
                    meal: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                            image: true,
                            isAvailable: true,
                            providerId: true,
                            provider: {
                                select: {
                                    id: true,
                                    restaurantName: true
                                }
                            }
                        },
                    },
                }
            },
            reviews: {
                select: {
                    id: true,
                    mealId: true,
                    rating: true,
                    comment: true,
                    createdAt: true,
                },
            },
        },
    })

    if (!data) throw new Error("Order not found")
    if (data.customerId !== userId) throw new Error("Permission denied")

    return data
}

const cancelOrder = async (userId: string, orderId: string) => {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: { customerId: true, status: true },
    })

    if (!order) throw new Error("Order not found")
    if (order.customerId !== userId) throw new Error("Permission denied")
    if (order.status !== "PLACED") {
        throw new Error("Only PLACED orders can be cancelled")
    }

    const result = await prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.CANCELLED },
    })

    return result
}




// ----------- PROVIDER ORDER ------------- //

const getProviderOrders = async ({
    userId,
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    userId: string,
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {

    const [data, total] = await prisma.$transaction([
        prisma.order.findMany({
            take: limit,
            skip,
            where: {
                providerId: userId
            },
            orderBy: {
                [sortBy]: sortOrder
            },
            include: {
                orderItems: {
                    select:
                    {
                        id: true,
                        mealName: true,
                        quantity: true,
                        orderId: true,
                        mealId: true,

                        meal: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                                image: true,
                                isAvailable: true,
                                providerId: true,
                            },
                        },
                    }
                },
                customer: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        email: true,
                        image: true
                    }
                }
            },
        }),
        prisma.order.count({
            where: {
                providerId: userId
            },
        })
    ])

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    }
}

const getProviderOrderDetails = async (userId: string, orderId: string,) => {

    const data = await prisma.order.findUnique({
        where: {
            id: orderId
        },
        include: {
            orderItems: {
                select:
                {
                    id: true,
                    mealName: true,
                    quantity: true,
                    orderId: true,
                    mealId: true,
                    meal: {
                        select: {
                            id: true,
                            name: true,
                            price: true,
                            image: true,
                            isAvailable: true,
                        },
                    },
                }
            },
            customer: {
                select: {
                    id: true,
                    name: true,
                    phone: true,
                    email: true,
                    image: true
                }
            }
        },
    })

    if (!data) throw new Error("Order not found")
    if (data.providerId !== userId) throw new Error("Permission denied")

    return data
}

const updateOrderStatus = async (userId: string, orderId: string, newStatus: string,) => {
    const order = await prisma.order.findUnique({
        where: { id: orderId },
        select: { providerId: true, status: true },
    })

    if (!order) throw new Error("Order not found")
    if (order.providerId !== userId) throw new Error("Permission denied")

    const allowed = canTransition(order.status, newStatus as OrderStatus)
    if (!allowed) {
        throw new Error(`Cannot change status from ${order.status} to ${newStatus}`)
    }

    const result = await prisma.order.update({
        where: { id: orderId },
        data: { status: newStatus as OrderStatus },
    })

    return result
}

// ----------- CUSTOMER ORDER ------------- //
const getAllOrders = async ({
    page,
    limit,
    skip,
    sortBy,
    sortOrder
}: {
    page: number,
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: string
}) => {

    const [data, total] = await prisma.$transaction([
        prisma.order.findMany({
            take: limit,
            skip,
            orderBy: {
                [sortBy]: sortOrder
            },
            include: {
                orderItems: {
                    select:
                    {
                        id: true,
                        mealName: true,
                        quantity: true,
                        orderId: true,
                        mealId: true,

                        meal: {
                            select: {
                                id: true,
                                name: true,
                                price: true,
                                image: true,
                                isAvailable: true,
                                providerId: true,
                                provider: {
                                    select: {
                                        id: true,
                                        restaurantName: true,
                                        address: true,
                                        logo: true
                                    }
                                }
                            },
                        },
                    }
                },
                customer: {
                    select: {
                        id: true,
                        name: true,
                        phone: true,
                        email: true,
                        image: true
                    }
                }
            },
        }),
        prisma.order.count({})
    ])

    return {
        data,
        meta: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit)
        }
    }
}

export const orderService = {
    createOrder,
    getMyOrders,
    getOrderDetails,
    cancelOrder,

    getProviderOrders,
    getProviderOrderDetails,
    updateOrderStatus,

    getAllOrders
}