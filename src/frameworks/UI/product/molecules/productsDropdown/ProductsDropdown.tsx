import React from "react";
import { Dropdown } from "../../../components/molecules/dropdown/Dropdown";

export const ProductsDropdown:React.FC<{ children?: React.ReactNode }> = ({children}) => (
    <Dropdown label="Select product">
       {children}
    </Dropdown>
);