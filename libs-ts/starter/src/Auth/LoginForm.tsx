import { useTranslation } from "@libs/i18n";
import { Alert, Button, Form, FormItemPassword, FormItemText } from "@libs/ui";
import { useState } from "react";

export interface LoginFormTestId {
  username?: string;
  password?: string;
  submit?: string;
  alert?: string;
}

const DEFAULT_TEST_ID: Required<LoginFormTestId> = {
  username: "starter:login-form:username",
  password: "starter:login-form:password",
  submit: "starter:login-form:submit",
  alert: "starter:login-form:alert",
};

export interface LoginFormLabels {
  username?: string;
  password?: string;
  submit?: string;
  errorNetwork?: string;
  errorInvalid?: string;
}

function getI18nLabels(t: (key: string) => string): Required<LoginFormLabels> {
  const pairs: [keyof LoginFormLabels, string][] = [
    ["username", "starter:auth.login.username"],
    ["password", "starter:auth.login.password"],
    ["submit", "starter:auth.login.submit"],
    ["errorNetwork", "starter:auth.login.errorNetwork"],
    ["errorInvalid", "starter:auth.login.errorInvalid"],
  ];
  return Object.fromEntries(pairs.map(([k, key]) => [k, t(key)])) as Required<LoginFormLabels>;
}

export interface LoginFormProps {
  /** Called with form values on submit. Return true on success, false on invalid credentials. */
  onLogin: (values: { username: string; password: string }) => Promise<boolean>;
  /** Override default labels for i18n or custom text. */
  labels?: LoginFormLabels;
  /** Override default data-testid values. */
  testId?: LoginFormTestId;
}

export const LoginForm = ({ onLogin, labels, testId }: LoginFormProps) => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mergedLabels = { ...getI18nLabels(t), ...labels } as Required<LoginFormLabels>;
  const mergedTestId = { ...DEFAULT_TEST_ID, ...testId };

  const onFinish = async (values: { username: string; password: string }) => {
    if (loading) return;
    try {
      setLoading(true);
      setError(null);
      const success = await onLogin(values);
      if (!success) {
        setError(mergedLabels.errorInvalid);
      }
    } catch {
      setError(mergedLabels.errorNetwork);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {error && <Alert title={error} type="error" showIcon style={{ marginBottom: 20 }} data-testid={mergedTestId.alert} />}

      <Form name="login" onFinish={onFinish} labelColSpan={5}>
        <FormItemText label={mergedLabels.username} name="username" rules={[{ required: true }]} fieldProps={{ "data-testid": mergedTestId.username }} />
        <FormItemPassword label={mergedLabels.password} name="password" rules={[{ required: true }]} fieldProps={{ "data-testid": mergedTestId.password }} />

        <Form.Item>
          <Button type="primary" htmlType="submit" loading={loading} block data-testid={mergedTestId.submit}>
            {mergedLabels.submit}
          </Button>
        </Form.Item>
      </Form>
    </>
  );
};
