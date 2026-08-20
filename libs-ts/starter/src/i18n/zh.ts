const zh: Record<string, object> = {
  starter: {
    auth: {
      login: {
        username: "用户名",
        password: "密码",
        submit: "登录",
        errorNetwork: "Network error occurred",
        errorInvalid: "Invalid username or password",
      },
      logout: {
        confirmMessage: "确认退出登录？",
        button: "退出登录",
        failed: "退出登录失败，请重试",
        title: "退出登录",
        okText: "确认",
        cancelText: "取消",
      },
    },
    notFound: {
      subtitle: "抱歉，您访问的页面不存在",
    },
    export: {
      failed: "导出失败，请稍后重试",
    },
    theme: {
      compact: {
        on: "紧凑模式",
        off: "展开模式",
        close: "关闭紧凑模式",
        open: "开启紧凑模式",
      },
      happyWork: {
        on: "快乐工作",
        off: "关闭快乐工作",
      },
      preset: {
        default: "默认",
        dark: "深色",
        cartoon: "卡通",
        geek: "极客",
        illustration: "插画",
        mui: "Material",
        shadcn: "shadcn",
        bootstrap: "Bootstrap",
        glass: "玻璃",
        blossom: "桃花缘",
        serene: "静谧",
        v4: "Ant Design V4",
        lark: "知识协作",
      },
    },
    userMenu: {
      logout: "退出登录",
    },
  },
};

export default zh;
