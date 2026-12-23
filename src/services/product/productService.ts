import {
    ProductControllerDto,
    ProductPresenterDto,
} from "../../adapters/ProductDto";
import { Listener } from "../observer/Observer";
import { productObserver, ProductEvent } from "../observers";

export interface ProductUseCases {
    addProduct: (product: ProductControllerDto) => Promise<ProductPresenterDto>;
    updateProduct: (product: ProductControllerDto) => Promise<ProductPresenterDto>;
    getAllProducts: () => Promise<ProductPresenterDto[]>;
    removeAllProducts: () => Promise<void>;
}

export interface ProductService extends ProductUseCases {
    subscribe: (listener: Listener<ProductEvent>) => () => void;
}

export const makeProductService = (
    productUseCases: ProductUseCases
): ProductService => ({
    addProduct: async (product: ProductControllerDto) => {
        const response = await productUseCases.addProduct(product);
        productObserver.publish("CREATE_PRODUCT");
        return response;
    },
    updateProduct: async (product: ProductControllerDto) => {
        const response = await productUseCases.updateProduct(product);
        productObserver.publish("UPDATE_PRODUCT");
        return response;
    },
    getAllProducts: productUseCases.getAllProducts,
    removeAllProducts: productUseCases.removeAllProducts,
    subscribe: (listener: Listener<ProductEvent>) => productObserver.subscribe(listener)
});
