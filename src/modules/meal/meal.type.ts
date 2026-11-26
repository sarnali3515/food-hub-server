export type CreateMealInput = {
    categoryId: string
    name: string
    price: number
    description?: string
    image?: string
    cuisine?: string
    dietaryType?: string
    isAvailable?: boolean
}

export type UpdateMealInput = {
    categoryId?: string
    name?: string
    price?: number
    description?: string | null
    image?: string | null
    cuisine?: string | null
    dietaryType?: string | null
    isAvailable?: boolean
}