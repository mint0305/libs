import { type ComponentProps, type ReactNode, useMemo } from "react";
import { Card, type CardProps } from "../components/Card";

export type WithCardProps<T> = {
  title?: ReactNode;
  extra?: ReactNode;
  cardProps?: CardProps;
  wrapCard?: boolean;
} & T;

export const withCard = <T extends React.ElementType>(Component: T) => {
  return (props: WithCardProps<ComponentProps<T>>) => {
    const { wrapCard, title, extra, cardProps = {}, ...restProps } = props;
    const finalCardProps = useMemo(() => {
      return {
        title,
        extra,
        // styles: { body: { paddingTop: 0 } },
        ...cardProps,
      };
    }, [cardProps, extra, title]);

    if (title || extra || wrapCard) {
      return (
        <Card {...finalCardProps}>
          <Component {...(restProps as ComponentProps<T>)} />
        </Card>
      );
    }
    return <Component {...(restProps as ComponentProps<T>)} />;
  };
};
