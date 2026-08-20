export class SessionUtil {
  private app: string;

  constructor(app: string) {
    this.app = app;
  }

  getSessionToken(): string | null {
    return localStorage.getItem(this.app + ".auth-token");
  }

  setSessionToken(token: string): void {
    localStorage.setItem(this.app + ".auth-token", token);
  }

  clearSessionToken(): void {
    localStorage.removeItem(this.app + ".auth-token");
  }
}
