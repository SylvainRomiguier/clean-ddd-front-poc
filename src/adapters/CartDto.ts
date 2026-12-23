import { Cart } from "../domain/cart";
import { OrderControllerDto, OrderPresenterDto } from "./OrderDto";

export interface CartControllerDtoAttributes {
    id?: string;
    creationDate?: Date;
    orders?: OrderControllerDto[];
}

export class CartControllerDto {
    id?: string;
    creationDate?: Date;
    orders?: OrderControllerDto[];

    constructor(attributes: CartControllerDtoAttributes = {}) {
        this.id = attributes.id;
        this.creationDate = attributes.creationDate;
        this.orders = attributes.orders;
    }

    toDomain = () =>
        new Cart({
            id: this.id,
            creationDate: this.creationDate,
            orders: this.orders?.map((order) => order.toDomain()),
        });
}

export interface CartPresenterDtoAttributes {
    id?: string;
    creationDate?: Date;
    orders?: OrderPresenterDto[];
}

export class CartPresenterDto {
    id?: string;
    creationDate?: Date;
    orders?: OrderPresenterDto[];

    constructor(attributes: CartPresenterDtoAttributes = {}) {
        this.id = attributes.id;
        this.creationDate = attributes.creationDate;
        this.orders = attributes.orders;
    }

    toDomain = () =>
        new Cart({
            id: this.id,
            creationDate: this.creationDate,
            orders: this.orders?.map((order) => order.toDomain()),
        });

    toCartControllerDto = () =>
        new CartControllerDto({
            id: this.id,
            creationDate: this.creationDate,
            orders: this.orders?.map((order) => order.toOrderControllerDto()),
        });
}
