import { Order } from "../domain/order";
import {
    ProductControllerDto,
    ProductPresenterDto,
} from "./ProductDto";

export interface OrderControllerDtoAttributes {
    product: ProductControllerDto;
    qty: number;
    id?: string;
}

export class OrderControllerDto {
    id?: string;
    product: ProductControllerDto;
    qty: number;

    constructor(attributes: OrderControllerDtoAttributes) {
        this.id = attributes.id;
        this.product = attributes.product;
        this.qty = attributes.qty;
    }

    toDomain = () =>
        new Order({
            id: this.id,
            product: this.product.toDomain(),
            qty: this.qty,
        });
}

export interface OrderPresenterDtoAttributes {
    id: string;
    product: ProductPresenterDto;
    qty: number;
}

export class OrderPresenterDto {
    id: string;
    product: ProductPresenterDto;
    qty: number;

    constructor(attributes: OrderPresenterDtoAttributes) {
        this.id = attributes.id;
        this.product = attributes.product;
        this.qty = attributes.qty;
    }

    toDomain = () =>
        new Order({
            id: this.id,
            product: this.product.toDomain(),
            qty: this.qty,
        });

    toOrderControllerDto = () =>
        new OrderControllerDto({
            product: this.product.toProductControllerDto(),
            qty: this.qty,
            id: this.id,
        });
}
