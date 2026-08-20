import { theme } from "@libs/ui";
import type React from "react";

export interface LanguageStateIconProps {
  lang: string;
  onChange?: (nextLang: "zh" | "en") => void;
}

const BASE_SIZE = "1.55em";

const isChineseLang = (lang: string) => {
  const normalized = lang.toLowerCase();
  return normalized.startsWith("zh") || normalized.startsWith("cn");
};

export const LanguageStateIcon = ({ lang, onChange }: LanguageStateIconProps) => {
  const isZh = isChineseLang(lang);
  const nextLang: "zh" | "en" = isZh ? "en" : "zh";
  const handleToggle = () => onChange?.(nextLang);

  const {
    token: { colorBgContainer, colorText, motionDurationMid },
  } = theme.useToken();

  const buttonStyle: React.CSSProperties = {
    display: "inline-flex",
    alignItems: "center",
    justifyContent: "center",
    padding: 0,
    width: BASE_SIZE,
    height: BASE_SIZE,
    border: "1px solid transparent",
    borderRadius: 2,
    background: "transparent",
    color: colorText,
    lineHeight: 1,
    boxSizing: "border-box",
    cursor: onChange ? "pointer" : "inherit",
    fontSize: 13,
  };

  const innerStyle: React.CSSProperties = {
    position: "relative",
    width: BASE_SIZE,
    height: BASE_SIZE,
  };

  const labelStyle: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    fontSize: BASE_SIZE,
    lineHeight: 1,
    boxSizing: "border-box",
    border: `1px solid ${colorText}`,
    color: colorText,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    userSelect: "none",
    transition: `all ${motionDurationMid}`,
  };

  const label1Style: React.CSSProperties = isZh
    ? {
        insetInlineStart: "-5%",
        top: 0,
        zIndex: 1,
        backgroundColor: colorText,
        color: colorBgContainer,
        transform: "scale(0.75)",
        transformOrigin: "0 0",
      }
    : {
        insetInlineEnd: "-5%",
        bottom: 0,
        zIndex: 0,
        transform: "scale(0.58)",
        transformOrigin: "100% 100%",
      };

  const label2Style: React.CSSProperties = isZh
    ? {
        insetInlineEnd: "-5%",
        bottom: 0,
        zIndex: 0,
        transform: "scale(0.58)",
        transformOrigin: "100% 100%",
      }
    : {
        insetInlineStart: "-5%",
        top: 0,
        zIndex: 1,
        backgroundColor: colorText,
        color: colorBgContainer,
        transform: "scale(0.75)",
        transformOrigin: "0 0",
      };

  return (
    <span
      aria-label={isZh ? "中文" : "English"}
      data-active-lang={isZh ? "zh" : "en"}
      onClick={onChange ? handleToggle : undefined}
      role={onChange ? "button" : undefined}
      tabIndex={onChange ? 0 : undefined}
      style={buttonStyle}
      onKeyDown={(event) => {
        if (!onChange) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          handleToggle();
        }
      }}
    >
      <span style={innerStyle}>
        <span style={{ ...labelStyle, ...label1Style }}>中</span>
        <span style={{ ...labelStyle, ...label2Style }}>En</span>
      </span>
    </span>
  );
};
