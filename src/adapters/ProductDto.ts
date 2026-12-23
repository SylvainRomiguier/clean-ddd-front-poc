import { Product } from "../domain/product";

export interface ProductControllerDtoAttributes {
    name: string;
    qtyInStock: number;
    id?: string;
    picture?: string;
}

export class ProductControllerDto {
    id?: string;
    name: string;
    qtyInStock: number;
    picture?: string;

    constructor(attributes: ProductControllerDtoAttributes) {
        this.id = attributes.id;
        this.name = attributes.name;
        this.qtyInStock = attributes.qtyInStock;
        this.picture = attributes.picture;
    }

    toDomain = () =>
        new Product({
            name: this.name,
            qtyInStock: this.qtyInStock,
            id: this.id,
            picture: this.picture,
        });

    toProductPresenterDto = () =>
        new ProductPresenterDto({
            name: this.name,
            qtyInStock: this.qtyInStock,
            id: this.id,
            picture: this.picture,
        });
}

export interface ProductPresenterDtoAttributes {
    name: string;
    qtyInStock: number;
    id?: string;
    picture?: string;
}

export class ProductPresenterDto {
    id?: string;
    name: string;
    qtyInStock: number;
    picture?: string;

    constructor(attributes: ProductPresenterDtoAttributes) {
        this.id = attributes.id;
        this.name = attributes.name;
        this.qtyInStock = attributes.qtyInStock;
        this.picture = attributes.picture;
    }

    toDomain = () =>
        new Product({
            name: this.name,
            qtyInStock: this.qtyInStock,
            id: this.id,
            picture: this.picture,
        });

    toProductControllerDto = () =>
        new ProductControllerDto({
            name: this.name,
            qtyInStock: this.qtyInStock,
            id: this.id,
            picture: this.picture,
        });
}
