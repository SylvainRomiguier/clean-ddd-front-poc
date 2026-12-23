import { Order } from "./order";
import { UniqueId } from "./ValueObjects";

export interface CartAttributes {
    id?: string;
    creationDate?: Date;
    orders?: Order[];
}

export class Cart {
    id?: UniqueId;
    creationDate: Date;
    orders: Order[];

    constructor(attributes: CartAttributes = {}) {
        this.id = new UniqueId(attributes.id);
        this.creationDate = attributes.creationDate || new Date();
        this.orders = attributes.orders || [];
    }

    isEqualTo(objectToCheck: Cart): boolean {
        return !!this.id?.isEqualTo(objectToCheck.id);
    }

    addOrder = (order: Order) => {
        if (this.orders.find((o) => o.isEqualTo(order)) === undefined) {
            this.orders.push(order);
        } else {
            throw new Error("This order has already been added");
        }
    };
    updateOrder = (order: Order) => {
        const _orders = this.orders.filter((o) => !o.isEqualTo(order));
        _orders.push(order);
        this.orders = _orders;
    };
    removeOrder = (order: Order) => {
        this.orders = this.orders.filter((o) => !o.isEqualTo(order));
    };
}
