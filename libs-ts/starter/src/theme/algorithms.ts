export const buildThemeAlgorithms = <TAlgorithm>(
  dark: boolean,
  compact: boolean,
  algorithms: {
    darkAlgorithm: TAlgorithm;
    compactAlgorithm: TAlgorithm;
  },
) => {
  const themeAlgorithms: TAlgorithm[] = [];

  if (dark) {
    themeAlgorithms.push(algorithms.darkAlgorithm);
  }

  if (compact) {
    themeAlgorithms.push(algorithms.compactAlgorithm);
  }

  return themeAlgorithms;
};
