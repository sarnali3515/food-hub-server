export type createReviewInput = {
    orderId: string
    rating: number
    comment: string
}

export type updateReviewInput = {
    rating?: number
    comment?: string
}