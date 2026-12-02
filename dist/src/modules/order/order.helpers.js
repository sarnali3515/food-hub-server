const ORDER_TRANSITIONS = {
    PLACED: ["PREPARING"],
    PREPARING: ["READY"],
    READY: ["DELIVERED"],
    DELIVERED: [],
    CANCELLED: [],
};
export const canTransition = (current, next) => {
    return ORDER_TRANSITIONS[current]?.includes(next) ?? false;
};
