import { UniqueId, ProductName, Quantity, URLString } from "./ValueObjects";

export interface ProductAttributes {
    name: string;
    qtyInStock: number;
    id?: string;
    picture?: string;
}

export class Product {
    id?: UniqueId;
    name: ProductName;
    qtyInStock: Quantity;
    picture: URLString;

    constructor(attributes: ProductAttributes) {
        this.id = new UniqueId(attributes.id);
        this.name = new ProductName(attributes.name);
        this.qtyInStock = new Quantity(attributes.qtyInStock);
        this.picture = new URLString(attributes.picture);
    }

    isEqualTo(objectToCheck: Product): boolean {
        return !!this.id?.isEqualTo(objectToCheck.id);
    }

    addQty = (qty: number) =>
        (this.qtyInStock = new Quantity((this.qtyInStock.value || 0) + qty));

    removeQty = (qty: number) =>
        (this.qtyInStock = new Quantity((this.qtyInStock.value || 0) - qty));
}
