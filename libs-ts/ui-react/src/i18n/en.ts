const en: Record<string, object> = {
  ui: {
    status: {
      forbidden: {
        subtitle: "Sorry, you do not have permission to access this page",
        back: "Back",
        home: "Home",
      },
      error: {
        subtitle: "Sorry, the service encountered an error. Please try again later",
        back: "Back",
        reload: "Reload",
        home: "Home",
      },
      notfound: {
        subtitle: "Sorry, the page you are looking for does not exist",
        back: "Back",
        reload: "Reload",
        home: "Home",
      },
    },
    filter: {
      op: {
        eq: "Equals",
        ne: "Not equals",
        contains: "Contains",
        between: "Between",
        in: "In",
        ge: "≥",
        le: "≤",
        isNull: "Is null",
        isNotNull: "Is not null",
      },
      searchValue: "Search value",
      min: "Min",
      max: "Max",
      confirm: "OK",
      reset: "Reset",
    },
    table: {
      search: "Search",
      reset: "Reset",
      expand: "Expand",
      collapse: "Collapse",
      emptyText: "-",
      loadFailed: "Request failed",
      loadDataFailed: "Failed to load data: {{message}}",
    },
    excel: {
      export: "Export Excel",
    },
    drawer: {
      confirm: "Confirm",
    },
    form: {
      placeholderInput: "Please enter {{label}}",
      placeholderSelect: "Please select {{label}}",
      placeholderStart: "Start {{label}}",
      placeholderEnd: "End {{label}}",
    },
    pagination: {
      showTotal: "Total {{total}} items / Current {{start}} - {{end}}",
    },
  },
};

export default en;
