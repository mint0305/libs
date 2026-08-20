import {
  TypographyLinkAdapter,
  type TypographyLinkAdapterProps,
  TypographyParagraphAdapter,
  type TypographyParagraphAdapterProps,
  TypographyTextAdapter,
  type TypographyTextAdapterProps,
  TypographyTitleAdapter,
  type TypographyTitleAdapterProps,
} from "../adapters";

export type {
  TypographyLinkAdapterProps as TypographyLinkProps,
  TypographyParagraphAdapterProps as TypographyParagraphProps,
  TypographyTextAdapterProps as TypographyTextProps,
  TypographyTitleAdapterProps as TypographyTitleProps,
};

export const Typography = {
  Text: TypographyTextAdapter,
  Title: TypographyTitleAdapter,
  Link: TypographyLinkAdapter,
  Paragraph: TypographyParagraphAdapter,
};
