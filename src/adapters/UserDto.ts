import { User } from "../domain/user";
import { CartControllerDto, CartPresenterDto } from "./CartDto";
import { OrderControllerDto } from "./OrderDto";
import { ProductControllerDto } from "./ProductDto";

export interface UserControllerDtoAttributes {
    id?: string;
    userName?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    carts?: CartControllerDto[];
}

export class UserControllerDto {
    id?: string;
    userName?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    carts?: CartControllerDto[];

    constructor(attributes: UserControllerDtoAttributes = {}) {
        this.id = attributes.id;
        this.userName = attributes.userName;
        this.password = attributes.password;
        this.firstName = attributes.firstName;
        this.lastName = attributes.lastName;
        this.carts = attributes.carts;
    }

    toDomain = () =>
        new User({
            userName: this.userName,
            id: this.id,
            password: this.password,
            firstName: this.firstName,
            lastName: this.lastName,
            carts: this.carts?.map((cart) => cart.toDomain()),
        });
}

export interface UserPresenterDtoAttributes {
    id: string;
    userName: string;
    firstName?: string;
    lastName?: string;
    carts?: CartPresenterDto[];
}

export class UserPresenterDto {
    id: string;
    userName: string;
    firstName?: string;
    lastName?: string;
    carts?: CartPresenterDto[];

    constructor(attributes: UserPresenterDtoAttributes) {
        this.id = attributes.id;
        this.userName = attributes.userName;
        this.firstName = attributes.firstName;
        this.lastName = attributes.lastName;
        this.carts = attributes.carts;
    }

    toDomain = () =>
        new User({
            userName: this.userName,
            id: this.id,
            firstName: this.firstName,
            lastName: this.lastName,
            carts: this.carts?.map((cart) => cart.toDomain()),
        });

    toUserControllerDto = () =>
        new UserControllerDto({
            id: this.id,
            userName: this.userName,
            firstName: this.firstName,
            lastName: this.lastName,
            carts: this.carts?.map((cart) => cart.toCartControllerDto()),
        });
}

/**
 * Single place mapping a domain User to its controller DTO.
 * Was copy-pasted inside the addUser / updateUser / addCart / addOrder
 * use cases before; the domain stays unaware of DTOs, the adapters own this.
 */
export const userToControllerDto = (user: User): UserControllerDto =>
    new UserControllerDto({
        id: user.id?.value,
        userName: user.userName.value,
        password: user.password?.value,
        firstName: user.firstName?.value,
        lastName: user.lastName?.value,
        carts: user.carts.map((cart) =>
            new CartControllerDto({
                id: cart.id?.value,
                creationDate: cart.creationDate,
                orders: cart.orders.map((order) =>
                    new OrderControllerDto({
                        product: new ProductControllerDto({
                            name: order.product.name.value,
                            qtyInStock: order.product.qtyInStock.value,
                            id: order.product.id?.value,
                        }),
                        qty: order.qty.value,
                        id: order.id?.value,
                    })
                ),
            })
        ),
    });
