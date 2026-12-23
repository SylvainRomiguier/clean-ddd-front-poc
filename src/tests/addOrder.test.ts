import { makeAddOrder } from "../application/order/addOrder";
import { makeAddProduct } from "../application/product/addProduct";
import { makeGetProductById } from "../application/product/getProductById";
import { makeUpdateProduct } from "../application/product/updateProduct";
import { makeAddUser } from "../application/user/addUser";
import { makeAddCart } from "../application/cart/addCart";
import { makeGetUserById } from "../application/user/getUserById";
import { makeUpdateUser } from "../application/user/updateUser";
import { makeInMemoryProductRepository } from "../frameworks/repositories/InMemoryProductRepository";
import { makeInMemoryUserRepository } from "../frameworks/repositories/InMemoryUserRepository";
import { UserControllerDto } from "../adapters/UserDto";
import { ProductControllerDto } from "../adapters/ProductDto";

// Wires the real use cases together through the in-memory repositories,
// exactly like the composition root (src/services/ioc.ts) does.
describe("addOrder use case", () => {
    let nextId = 0;
    const uniqueIdGenerator = () => String(++nextId);
    const userRepository = makeInMemoryUserRepository(uniqueIdGenerator);
    const productRepository = makeInMemoryProductRepository(uniqueIdGenerator);

    const addUser = makeAddUser(userRepository);
    const updateUser = makeUpdateUser(userRepository);
    const getUserById = makeGetUserById(userRepository);
    const addProduct = makeAddProduct(productRepository);
    const getProductById = makeGetProductById(productRepository);
    const updateProduct = makeUpdateProduct(productRepository);
    const addCart = makeAddCart(uniqueIdGenerator, userRepository, getUserById);
    const addOrder = makeAddOrder(
        uniqueIdGenerator,
        getProductById,
        getUserById,
        updateProduct,
        updateUser
    );

    beforeEach(() => {
        userRepository.removeAllUsers();
        productRepository.removeAllProducts();
    });

    const seed = async () => {
        const user = await addUser(
            new UserControllerDto({
                userName: "userName",
                password: "Password1",
            })
        );
        await addCart(user.id);
        const userWithCart = await getUserById(user.id);
        const cartId = userWithCart.carts?.[0]?.id;
        if (cartId === undefined) throw new Error("cart was not seeded");
        const product = await addProduct(
            new ProductControllerDto({ name: "Apple", qtyInStock: 10 })
        );
        return { user, cartId, product };
    };

    it("adds an order and decrements the product stock", async () => {
        const { user, cartId, product } = await seed();
        const productId = product.id ?? "";
        const updatedUser = await addOrder(user.id, cartId, productId, 2);
        expect(updatedUser.carts?.[0]?.orders?.[0].qty).toBe(2);
        const productAfter = await getProductById(productId);
        expect(productAfter.qtyInStock).toBe(8);
    });

    it("merges repeated orders of the same product into one", async () => {
        const { user, cartId, product } = await seed();
        const productId = product.id ?? "";
        await addOrder(user.id, cartId, productId, 2);
        await addOrder(user.id, cartId, productId, 3);
        const updatedUser = await getUserById(user.id);
        expect(updatedUser.carts?.[0]?.orders?.[0].qty).toBe(5);
        const productAfter = await getProductById(productId);
        expect(productAfter.qtyInStock).toBe(5);
    });

    it("rejects an order for a non-existent cart without touching the stock", async () => {
        const { user, product } = await seed();
        const productId = product.id ?? "";
        await expect(
            addOrder(user.id, "unknown-cart-id", productId, 2)
        ).rejects.toThrow("This cart does not exist : id = unknown-cart-id");
        const productAfter = await getProductById(productId);
        expect(productAfter.qtyInStock).toBe(10);
    });
});
