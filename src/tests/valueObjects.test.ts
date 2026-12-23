import {
    UserName,
    Password,
    ProductName,
    Quantity,
    UniqueId,
} from "../domain/ValueObjects";

describe("value objects validation", () => {
    it("rejects an empty username", () => {
        expect(() => new UserName("")).toThrow("Username is mandatory");
    });
    it("rejects a username shorter than 5 characters", () => {
        expect(() => new UserName("Use")).toThrow(
            "Username should have at least 5 characters"
        );
    });
    it("accepts a valid username", () => {
        expect(new UserName("User Name").value).toBe("User Name");
    });
    it("rejects a weak password", () => {
        expect(() => new Password("passwo")).toThrow(
            "Password should have at least 6 characters, one lower case, one upper case, one digit."
        );
    });
    it("accepts a strong password", () => {
        expect(new Password("Password1").value).toBe("Password1");
    });
    it("rejects a product name without a letter", () => {
        expect(() => new ProductName("1234")).toThrow(
            "Product name should have  at least 4 characters with one letter"
        );
    });
    it("rejects a negative quantity", () => {
        expect(() => new Quantity(-1)).toThrow(
            "Quantity can not be less than zero."
        );
    });
    it("UniqueId compares by value and tolerates undefined", () => {
        const id = new UniqueId("abc");
        expect(id.isEqualTo(new UniqueId("abc"))).toBe(true);
        expect(id.isEqualTo(new UniqueId("xyz"))).toBe(false);
        expect(id.isEqualTo(undefined)).toBe(false);
    });
});
