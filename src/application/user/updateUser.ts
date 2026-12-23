import { IsErrorUserResult, IUserRepository } from "../../adapters/IUserRepository";
import { UserControllerDto, userToControllerDto } from "../../adapters/UserDto";

export const makeUpdateUser =
    (repository: IUserRepository) =>
    async (userController: UserControllerDto) => {
        const user = userController.toDomain();
        if (!user.id?.value)
            throw new Error("Unable to update an user without explicit id");
        const response = await repository.updateUser(
            userToControllerDto(user)
        );
        if (!IsErrorUserResult(response)) {
            return response.result;
        }
        throw new Error(response.reason);
    };
