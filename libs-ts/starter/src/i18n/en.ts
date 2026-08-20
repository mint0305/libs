const en: Record<string, object> = {
  starter: {
    auth: {
      login: {
        username: "Username",
        password: "Password",
        submit: "Login",
        errorNetwork: "Network error occurred",
        errorInvalid: "Invalid username or password",
      },
      logout: {
        confirmMessage: "Confirm logout?",
        button: "Logout",
        failed: "Logout failed, please try again",
        title: "Logout",
        okText: "Confirm",
        cancelText: "Cancel",
      },
    },
    notFound: {
      subtitle: "Sorry, the page you are looking for does not exist",
    },
    export: {
      failed: "Export failed, please try again later",
    },
    theme: {
      compact: {
        on: "Compact mode",
        off: "Expand mode",
        close: "Disable compact mode",
        open: "Enable compact mode",
      },
      happyWork: {
        on: "Happy work",
        off: "Disable happy work",
      },
      preset: {
        default: "Default",
        dark: "Dark",
        cartoon: "Cartoon",
        geek: "Geek",
        illustration: "Illustration",
        mui: "Material",
        shadcn: "shadcn",
        bootstrap: "Bootstrap",
        glass: "Glass",
        blossom: "Blossom",
        serene: "Serene",
        v4: "Ant Design V4",
        lark: "Document",
      },
    },
    userMenu: {
      logout: "Logout",
    },
  },
};

export default en;
