import {
  theme as antdTheme,
  blossomThemeConfig,
  bootstrapThemeConfig,
  ConfigProvider,
  type ConfigProviderProps,
  cartoonThemeConfig,
  darkThemeConfig,
  defaultThemeConfig,
  geekThemeConfig,
  glassThemeConfig,
  illustrationThemeConfig,
  larkThemeConfig,
  muiThemeConfig,
  sereneThemeConfig,
  shadcnThemeConfig,
  useBootstrapStyles,
  useCartoonStyles,
  useGeekStyles,
  useGlassStyles,
  useIllustrationStyles,
  useMuiStyles,
  useShadcnStyles,
  v4ThemeConfig,
} from "@libs/ui";
import { buildThemeAlgorithms } from "./algorithms";
import { useAppTheme } from "./context";
import { PRESET_META, type ThemePresetName } from "./types";

type ThemeConfig = NonNullable<ConfigProviderProps["theme"]>;

const normalizeAlgorithms = (algorithm: ThemeConfig["algorithm"]) => {
  if (!algorithm) {
    return [];
  }

  return Array.isArray(algorithm) ? algorithm : [algorithm];
};

const getPresetDark = (preset: ThemePresetName): boolean => PRESET_META[preset]?.dark ?? false;

export const ThemedConfigProvider = (props: ConfigProviderProps) => {
  const { compact, preset } = useAppTheme();
  const dark = getPresetDark(preset);
  const { styles: bootstrapStyles } = useBootstrapStyles();
  const { styles: cartoonStyles } = useCartoonStyles();
  const { styles: geekStyles } = useGeekStyles();
  const { styles: glassStyles } = useGlassStyles();
  const { styles: illustrationStyles } = useIllustrationStyles();
  const { styles: muiStyles } = useMuiStyles();
  const { styles: shadcnStyles } = useShadcnStyles();

  const presetConfig = (() => {
    switch (preset) {
      case "bootstrap":
        return bootstrapThemeConfig(dark, bootstrapStyles);
      case "blossom":
        return blossomThemeConfig(dark);
      case "dark":
        return darkThemeConfig(dark);
      case "cartoon":
        return cartoonThemeConfig(dark, cartoonStyles);
      case "geek":
        return geekThemeConfig(dark, geekStyles);
      case "glass":
        return glassThemeConfig(dark, glassStyles);
      case "illustration":
        return illustrationThemeConfig(dark, illustrationStyles);
      case "lark":
        return larkThemeConfig(dark);
      case "mui":
        return muiThemeConfig(dark, muiStyles);
      case "serene":
        return sereneThemeConfig(dark);
      case "shadcn":
        return shadcnThemeConfig(dark, shadcnStyles);
      case "v4":
        return v4ThemeConfig(dark);
      default:
        return defaultThemeConfig(dark);
    }
  })();

  const { theme: presetTheme, ...otherPresetProps } = presetConfig;
  const generatedAlgorithms = buildThemeAlgorithms(dark, compact, {
    darkAlgorithm: antdTheme.darkAlgorithm,
    compactAlgorithm: antdTheme.compactAlgorithm,
  });

  return (
    <ConfigProvider
      {...props}
      {...otherPresetProps}
      theme={{
        ...props.theme,
        ...presetTheme,
        token: {
          ...props.theme?.token,
          ...presetTheme?.token,
        },
        components: {
          ...props.theme?.components,
          ...presetTheme?.components,
        },
        algorithm: [...generatedAlgorithms, ...normalizeAlgorithms(props.theme?.algorithm)],
      }}
    />
  );
};
