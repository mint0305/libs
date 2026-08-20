import { Card, Layout, Typography } from "@libs/ui";
import type { ReactNode } from "react";
import styled from "styled-components";
import { LoginForm, type LoginFormLabels, type LoginFormProps, type LoginFormTestId } from "./LoginForm";

const { Title } = Typography;

const LoginContainer = styled(Layout)`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
`;

const LoginCard = styled(Card)`
  width: 100%;
  max-width: 500px;
  padding: 40px 30px;
`;

const LoginHeader = styled.div`
  text-align: center;
  margin-bottom: 30px;
  padding-bottom: 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
`;

export interface LoginPageProps {
  /** App name displayed as the login page title. */
  title?: string;
  /** Logo element rendered above the title. */
  logo?: ReactNode;
  /** CSS background override for the container. */
  background?: string;
  /** Called with form values on submit. Return true on success, false on invalid credentials. */
  onLogin: LoginFormProps["onLogin"];
  /** Override default form labels for i18n or custom text. */
  labels?: LoginFormLabels;
  /** Override default data-testid values. */
  testId?: LoginFormTestId;
}

export const LoginPage = ({ title, logo, background, onLogin, labels, testId }: LoginPageProps) => {
  return (
    <LoginContainer style={background ? { background } : undefined}>
      <LoginCard>
        <LoginHeader>
          {logo}
          {title && <Title level={3}>{title}</Title>}
        </LoginHeader>
        <LoginForm onLogin={onLogin} labels={labels} testId={testId} />
      </LoginCard>
    </LoginContainer>
  );
};
