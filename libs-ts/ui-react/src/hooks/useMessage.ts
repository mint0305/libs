import { useAppAdapter } from "../adapters/hooks/useAppAdapter";

export const useMessage = () => useAppAdapter().message;
