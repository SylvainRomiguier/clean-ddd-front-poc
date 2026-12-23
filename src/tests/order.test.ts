import { Order } from "../domain/order";
import { Product } from "../domain/product";

describe("test Order", () => {
    const product = new Product({ name: "produit A", qtyInStock: 25, id: "12345" });
    const order = new Order({ id: "12345", product, qty: 10 });
    it("test equality between 2 domain orders", async () => {
        const otherOrder = new Order({ id: "12345", product, qty: 54 });
        return expect(order.isEqualTo(otherOrder)).toBe(true);
    });
    it("test inequality between 2 domain orders", async () => {
        const otherOrder = new Order({ id: "12346", product, qty: 54 });
        return expect(order.isEqualTo(otherOrder)).toBe(false);
    });
});
