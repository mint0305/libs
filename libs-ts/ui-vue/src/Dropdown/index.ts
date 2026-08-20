import { type dropdownProps, ElDropdown, ElDropdownItem, ElDropdownMenu } from "element-plus";
import type { ExtractPropTypes } from "vue";

export const Dropdown = ElDropdown;
export const DropdownItem = ElDropdownItem;
export const DropdownMenu = ElDropdownMenu;
export type DropdownProps = ExtractPropTypes<typeof dropdownProps>;
