import { createObserver } from "./observer/Observer";

export type UserEvent = "CREATE_USER" | "UPDATE_USER" | "REMOVE_USER";
export type ProductEvent =
    | "CREATE_PRODUCT"
    | "UPDATE_PRODUCT"
    | "REMOVE_PRODUCT";

// Single home for the event buses: services import from here, never from
// each other. Only the composition root (ioc.ts) knows about both services.
export const userObserver = createObserver<UserEvent>();
export const productObserver = createObserver<ProductEvent>();
