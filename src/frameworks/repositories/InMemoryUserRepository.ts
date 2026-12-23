import {
    IUserRepository,
    UserResult,
    UsersResult,
} from "../../adapters/IUserRepository";
import { IUniqueIdGenerator } from "../../adapters/IUniqueIdGenerator";
import { UserControllerDto, UserPresenterDto } from "../../adapters/UserDto";
import { CartPresenterDto } from "../../adapters/CartDto";
import { OrderPresenterDto } from "../../adapters/OrderDto";
import { ProductPresenterDto } from "../../adapters/ProductDto";

let users: Record<string, UserControllerDto> = {};

const userControllerDtoToUserPresenterDto = (user: UserControllerDto) =>
    new UserPresenterDto({
        id: user.id || "User id error in repository",
        userName: user.userName || "User name error in repository",
        firstName: user.firstName,
        lastName: user.lastName,
        carts: user.carts?.map(
            (cart) =>
                new CartPresenterDto({
                    id: cart.id,
                    creationDate: cart.creationDate,
                    orders: cart.orders?.map(
                        (order) =>
                            new OrderPresenterDto({
                                id: order.id || "Order id error in repository",
                                product: new ProductPresenterDto({
                                    name: order.product.name,
                                    qtyInStock: order.product.qtyInStock,
                                    id: order.product.id,
                                }),
                                qty: order.qty,
                            })
                    ),
                })
        ),
    });

const inMemoryUsersToUsersPresenterDto = (
    _users: Record<string, UserControllerDto>
) => {
    const usersPresenterDto: UserPresenterDto[] = [];
    for (const id in _users) {
        const _user = userControllerDtoToUserPresenterDto(_users[id]);
        usersPresenterDto.push(_user);
    }
    return usersPresenterDto;
};

export const makeInMemoryUserRepository = (
    uniqueIdGenerator: IUniqueIdGenerator
): IUserRepository => ({
    createUser: (user: UserControllerDto) => {
        const id = uniqueIdGenerator();
        user.id = id;
        users[id] = user;
        const _user = userControllerDtoToUserPresenterDto(users[id]);
        return new Promise<UserResult>((resolve) => resolve({ result: _user }));
    },
    updateUser: (user: UserControllerDto) => {
        if (!user.id) throw new Error(`Repository : user id is undefined !`);
        const currentUser = users[user.id];
        users[user.id] = new UserControllerDto({
            id: user.id,
            userName: user.userName,
            password: user.password || currentUser.password,
            firstName: user.firstName,
            lastName: user.lastName,
            carts: user.carts || currentUser.carts,
        });
        const _user = userControllerDtoToUserPresenterDto(users[user.id]);
        return new Promise<UserResult>((resolve) => resolve({ result: _user }));
    },
    deleteUser: (_user: UserControllerDto) => {
        throw Error("Not implemented");
    },
    getUserById: (id: string) => {
        return new Promise<UserResult>((resolve) => {
            if (users[id]) {
                const _user = userControllerDtoToUserPresenterDto(users[id]);
                resolve({ result: _user });
            } else resolve({ reason: `Unknown user with id ${id}` });
        });
    },
    getAllUsers: () => {
        return new Promise<UsersResult>((resolve) =>
            resolve({
                result: inMemoryUsersToUsersPresenterDto(users),
            })
        );
    },
    removeAllUsers: () => {
        return new Promise<void>((resolve) => {
            users = {};
            return resolve();
        });
    },
});
