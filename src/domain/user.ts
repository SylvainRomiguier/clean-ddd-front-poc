import { Cart } from "./cart";
import {
    UniqueId,
    UserName,
    Password,
    FirstName,
    LastName,
} from "./ValueObjects";

export interface UserAttributes {
    userName?: string;
    id?: string;
    password?: string;
    firstName?: string;
    lastName?: string;
    carts?: Cart[];
}

export class User {
    id?: UniqueId;
    userName: UserName;
    password?: Password;
    firstName?: FirstName;
    lastName?: LastName;
    carts: Cart[];

    constructor(attributes: UserAttributes) {
        this.id = new UniqueId(attributes.id);
        this.userName = new UserName(attributes.userName);
        this.password = new Password(attributes.password);
        this.firstName = new FirstName(attributes.firstName);
        this.lastName = new LastName(attributes.lastName);
        this.carts = attributes.carts || [];
    }

    isEqualTo(objectToCheck: User): boolean {
        return !!this.id?.isEqualTo(objectToCheck.id);
    }

    addCart = (cart: Cart) => {
        if (this.carts.find((c) => c.isEqualTo(cart)) === undefined) {
            this.carts.push(cart);
        } else {
            throw new Error("This cart has already been added");
        }
    };

    updateCart = (cart: Cart) => {
        const _carts = this.carts.filter((c) => !c.isEqualTo(cart));
        _carts.push(cart);
        this.carts = _carts;
    };

    removeCart = (cart: Cart) => {
        this.carts = this.carts.filter((c) => !c.isEqualTo(cart));
    };
}
