import { IsErrorUserResult, IUserRepository } from "../../adapters/IUserRepository";
import { UserControllerDto, userToControllerDto } from "../../adapters/UserDto";

export const makeAddUser =
    (repository: IUserRepository) =>
    async (userController: UserControllerDto) => {
        const user = userController.toDomain();
        if (user.password?.value.length === 0)
            throw new Error("Password is mandatory");
        const response = await repository.createUser(
            userToControllerDto(user)
        );
        if (!IsErrorUserResult(response)) {
            return response.result;
        }
        throw new Error(response.reason);
    };
