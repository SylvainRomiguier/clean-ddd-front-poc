import { Order } from "../../domain/order";
import { IUniqueIdGenerator } from "../../adapters/IUniqueIdGenerator";
import { ProductControllerDto } from "../../adapters/ProductDto";
import { ProductPresenterDto } from "../../adapters/ProductDto";
import { UserControllerDto, userToControllerDto } from "../../adapters/UserDto";
import { UserPresenterDto } from "../../adapters/UserDto";

export const makeAddOrder =
    (
        uniqueIdGenerator: IUniqueIdGenerator,
        getProductById: (id: string) => Promise<ProductPresenterDto>,
        getUserById: (id: string) => Promise<UserPresenterDto>,
        updateProduct: (
            product: ProductControllerDto
        ) => Promise<ProductPresenterDto>,
        updateUser: (user: UserControllerDto) => Promise<UserPresenterDto>
    ) =>
    async (
        userId: string,
        cartId: string,
        productId: string,
        quantity: number
    ) => {
        // 1. load the user and validate the cart BEFORE any stock mutation:
        //    an unknown cart must not consume product stock.
        const user = (await getUserById(userId)).toDomain();
        const cart = user.carts.find((c) => c.id?.value === cartId);
        if (!cart)
            throw new Error(`This cart does not exist : id = ${cartId}`);

        // 2. load the product, decrement its stock and persist the product
        const product = (await getProductById(productId)).toDomain();
        product.removeQty(quantity);
        await updateProduct(
            new ProductControllerDto({
                name: product.name.value,
                qtyInStock: product.qtyInStock.value,
                id: product.id?.value,
                picture: product.picture?.value,
            })
        );

        // 3. create or merge the order inside the right cart, then persist the user
        const existingProductOrder = cart.orders.find((order) =>
            order.product.isEqualTo(product)
        );
        if (existingProductOrder) {
            const updatedOrder = new Order({
                id: existingProductOrder.id?.value,
                product,
                qty: quantity + existingProductOrder.qty.value,
            });
            cart.updateOrder(updatedOrder);
        } else {
            const newOrder = new Order({
                id: uniqueIdGenerator(),
                product,
                qty: quantity,
            });
            cart.addOrder(newOrder);
        }
        user.updateCart(cart);

        return updateUser(userToControllerDto(user));
    };
