import { create, type StoreApi, type UseBoundStore } from "zustand";

export interface PageTreeNode {
  code: string;
  title: string;
  path: string;
  children?: PageTreeNode[];
}

export interface BaseAppUiState {
  username: string | null;
  operationCodes: Set<string>;
  setUsername: (username: string | null) => void;
  setOperationCodes: (codes: string[]) => void;
}

export interface ExtendedAppUiState extends BaseAppUiState {
  activeTopMenu: PageTreeNode | undefined;
  selectedPage: PageTreeNode | undefined;
  showSiderMenu: boolean;
  pageCodes: Set<string>;
  setActiveTopMenu: (menu: PageTreeNode | undefined) => void;
  setSelectedPage: (page: PageTreeNode | undefined) => void;
  setShowSiderMenu: (show: boolean) => void;
  setPageCodes: (codes: string[]) => void;
}

export function createAppUiStore(extended: true): UseBoundStore<StoreApi<ExtendedAppUiState>>;
export function createAppUiStore(extended?: false): UseBoundStore<StoreApi<BaseAppUiState>>;
export function createAppUiStore(extended?: boolean) {
  if (extended) {
    return create<ExtendedAppUiState>((set) => ({
      username: null,
      activeTopMenu: undefined,
      selectedPage: undefined,
      showSiderMenu: false,
      pageCodes: new Set<string>(),
      operationCodes: new Set<string>(),
      setUsername: (username) => set({ username }),
      setActiveTopMenu: (activeTopMenu) => set({ activeTopMenu }),
      setSelectedPage: (selectedPage) => set({ selectedPage }),
      setShowSiderMenu: (showSiderMenu) => set({ showSiderMenu }),
      setPageCodes: (codes) => set({ pageCodes: new Set(codes) }),
      setOperationCodes: (codes) => set({ operationCodes: new Set(codes) }),
    }));
  }

  return create<BaseAppUiState>((set) => ({
    username: null,
    operationCodes: new Set<string>(),
    setUsername: (username) => set({ username }),
    setOperationCodes: (codes) => set({ operationCodes: new Set(codes) }),
  }));
}
