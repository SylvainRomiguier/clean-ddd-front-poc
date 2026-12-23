import { Product } from "./product";
import { UniqueId, Quantity } from "./ValueObjects";

export interface OrderAttributes {
    product: Product;
    qty: number;
    id?: string;
}

export class Order {
    id?: UniqueId;
    product: Product;
    qty: Quantity;

    constructor(attributes: OrderAttributes) {
        if (!attributes.product)
            throw new Error(
                "Unable to create order without an explicit product"
            );
        if (!attributes.qty)
            throw new Error("Unable to create order without a quantity");
        this.id = new UniqueId(attributes.id);
        this.product = attributes.product;
        this.qty = new Quantity(attributes.qty);
    }

    isEqualTo(objectToCheck: Order): boolean {
        return !!this.id?.isEqualTo(objectToCheck.id);
    }
}
