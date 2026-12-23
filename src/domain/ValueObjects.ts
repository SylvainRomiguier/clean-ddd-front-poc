export interface ValueObject<T> {
    readonly value: T;
    validate(value: T): boolean;
    isEqualTo(objectToCheck: ValueObject<T>): boolean;
}

export class UserName implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(value: string): boolean {
        if (value.length === 0) throw new Error("Username is mandatory");
        if (value.length < 5)
            throw new Error("Username should have at least 5 characters");
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class Password implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(value: string): boolean {
        if (value.length > 0 && !value.match(/^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])[0-9a-zA-Z]{6,}$/))
            throw new Error(
                "Password should have at least 6 characters, one lower case, one upper case, one digit."
            );
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class UniqueId implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(_value: string = ""): boolean {
        return true;
    }
    isEqualTo(objectToCheck: UniqueId | undefined): boolean {
        return (objectToCheck?.value ?? "") === this.value;
    }
}

export class FirstName implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(_value: string = ""): boolean {
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class LastName implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(_value: string = ""): boolean {
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class ProductName implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(value: string = ""): boolean {
        if (!value.match(/^(?=.*[a-zA-Z])[0-9a-zA-Z ]{4,}$/))
            throw new Error(
                "Product name should have  at least 4 characters with one letter"
            );
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class Quantity implements ValueObject<number> {
    readonly value: number;
    constructor(value: number = 0) {
        this.validate(value);
        this.value = value;
    }
    validate(value: number = 0): boolean {
        if (value < 0) throw new Error("Quantity can not be less than zero.");
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<number>): boolean {
        return objectToCheck.value === this.value;
    }
}

export class URLString implements ValueObject<string> {
    readonly value: string;
    constructor(value: string = "") {
        this.validate(value);
        this.value = value;
    }
    validate(_value: string = ""): boolean {
        return true;
    }
    isEqualTo(objectToCheck: ValueObject<string>): boolean {
        return objectToCheck.value === this.value;
    }
}
