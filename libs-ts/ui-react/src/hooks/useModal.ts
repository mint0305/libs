import { useAppAdapter } from "../adapters/hooks/useAppAdapter";

export const useModal = () => useAppAdapter().modal;
