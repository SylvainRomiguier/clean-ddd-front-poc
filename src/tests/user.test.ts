import { makeAddUser } from "../application/user/addUser";
import { makeInMemoryUserRepository } from "../frameworks/repositories/InMemoryUserRepository";
import { UserControllerDto, UserPresenterDto } from "../adapters/UserDto";
import { makeUpdateUser } from "../application/user/updateUser";
import { User } from "../domain/user";

describe("test User", () => {
    const uniqueIdGenerator = () => "12345";
    const userRepository = makeInMemoryUserRepository(uniqueIdGenerator);
    const addUser = makeAddUser(userRepository);
    const updateUser = makeUpdateUser(userRepository);
    it("add a valid user", async () => {
        const user = await addUser(
            new UserControllerDto({
                userName: "User Name",
                password: "Password1",
                firstName: "Sylvain",
                lastName: "Romiguier",
            })
        );
        return expect(JSON.stringify(user)).toBe(
            JSON.stringify(
                new UserPresenterDto({
                    id: "12345",
                    userName: "User Name",
                    firstName: "Sylvain",
                    lastName: "Romiguier",
                    carts: [],
                })
            )
        );
    });
    it("add a user with a bad user name", async () => {
        await expect(
            addUser(
                new UserControllerDto({
                    userName: "Use",
                    password: "Password1",
                    firstName: "Sylvain",
                    lastName: "Romiguier",
                })
            )
        ).rejects.toThrow("Username should have at least 5 characters");
    });
    it("add a user with a bad password", async () => {
        await expect(
            addUser(
                new UserControllerDto({
                    userName: "User Name",
                    password: "Passwo",
                    firstName: "Sylvain",
                    lastName: "Romiguier",
                })
            )
        ).rejects.toThrow(
            "Password should have at least 6 characters, one lower case, one upper case, one digit."
        );
    });
    it("update a valid user", async () => {
        const user = await updateUser(
            new UserControllerDto({
                id: "12345",
                userName: "An other username",
                password: "Password1",
                firstName: "Raoul",
                lastName: "Volfoni",
            })
        );
        return expect(JSON.stringify(user)).toBe(
            JSON.stringify(
                new UserPresenterDto({
                    id: "12345",
                    userName: "An other username",
                    firstName: "Raoul",
                    lastName: "Volfoni",
                    carts: [],
                })
            )
        );
    });
    it("update a user without providing an explicit id", async () =>
        await expect(
            updateUser(
                new UserControllerDto({
                    userName: "User Name",
                    password: "Password1",
                    firstName: "Sylvain",
                    lastName: "Romiguier",
                })
            )
        ).rejects.toThrow("Unable to update an user without explicit id"));
    it("test equality between 2 domain users", async () => {
        const user = new User({ userName: "user name", id: "12345", password: "Password1", firstName: "Sylvain", lastName: "Romiguier" });
        const otherUser = new User({ userName: "user name", id: "12345", password: "Password1", firstName: "Sylvain", lastName: "Romiguier" });
        return expect(user.isEqualTo(otherUser)).toBe(true);
    });
    it("test inequality between 2 domain users", async () => {
        const user = new User({ userName: "user name", id: "12345", password: "Password1", firstName: "Sylvain", lastName: "Romiguier" });
        const otherUser = new User({ userName: "user name", id: "12346", password: "Password1", firstName: "Sylvain", lastName: "Romiguier" });
        return expect(user.isEqualTo(otherUser)).toBe(false);
    });
});
