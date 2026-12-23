import { Cart } from "../../domain/cart";
import { IUniqueIdGenerator } from "../../adapters/IUniqueIdGenerator";
import { IsErrorUserResult, IUserRepository } from "../../adapters/IUserRepository";
import { userToControllerDto, UserPresenterDto } from "../../adapters/UserDto";

export const makeAddCart = (
    uniqueIdGenerator: IUniqueIdGenerator,
    repository: IUserRepository,
    getUserById: (id: string) => Promise<UserPresenterDto>
) => async (userId: string) => {
    const user = (await getUserById(userId)).toDomain();
    const newCart = new Cart({
        id: uniqueIdGenerator(),
        creationDate: new Date(),
        orders: [],
    });
    user.addCart(newCart);
    const response = await repository.updateUser(userToControllerDto(user));
    if (!IsErrorUserResult(response)) {
        return response.result;
    }
    throw new Error(response.reason);
};
