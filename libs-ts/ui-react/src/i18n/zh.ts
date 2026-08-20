const zh: Record<string, object> = {
  ui: {
    status: {
      forbidden: {
        subtitle: "抱歉，您没有权限访问此页面",
        back: "返回",
        home: "首页",
      },
      error: {
        subtitle: "抱歉，服务出现异常，请稍后重试",
        back: "返回",
        reload: "刷新",
        home: "首页",
      },
      notfound: {
        subtitle: "抱歉，您访问的页面不存在",
        back: "返回",
        reload: "刷新",
        home: "首页",
      },
    },
    filter: {
      op: {
        eq: "等于",
        ne: "不等于",
        contains: "包含",
        between: "范围",
        in: "属于",
        ge: "大于等于",
        le: "小于等于",
        isNull: "为空",
        isNotNull: "不为空",
      },
      searchValue: "搜索值",
      min: "最小值",
      max: "最大值",
      confirm: "确定",
      reset: "重置",
    },
    table: {
      search: "搜索",
      reset: "重置",
      expand: "展开",
      collapse: "收起",
      emptyText: "-",
      loadFailed: "请求失败",
      loadDataFailed: "加载数据失败: {{message}}",
    },
    excel: {
      export: "导出 Excel",
    },
    drawer: {
      confirm: "确认",
    },
    form: {
      placeholderInput: "请输入{{label}}",
      placeholderSelect: "请选择{{label}}",
      placeholderStart: "开始{{label}}",
      placeholderEnd: "结束{{label}}",
    },
    pagination: {
      showTotal: "共 {{total}} 条 / 当前 {{start}} - {{end}} 条",
    },
  },
};

export default zh;
