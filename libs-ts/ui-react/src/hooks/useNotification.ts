import { useAppAdapter } from "../adapters/hooks/useAppAdapter";

export const useNotification = () => useAppAdapter().notification;
