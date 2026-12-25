import { Alert, Button, Result, Spin } from "antd";
import axios from "axios";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate, useParams, useSearchParams } from "react-router";

import { getApiErrorCode } from "@/api/get-api-error-code";
import { pagesMap } from "@/app/router/pages-map";
import { authApi } from "@/features/auth/api/auth-api";
import { REGISTRATION_ERROR_CODES } from "@/features/auth/api/registration-error-codes";

import * as S from "./register-page.styled";

type ConfirmationState =
  | { status: "loading" }
  | { status: "success" }
  | { status: "missing-token" }
  | { status: "error"; error: unknown };

type ConfirmationResult =
  { status: "success" } | { status: "error"; error: unknown };

const confirmationRequests = new Map<string, Promise<ConfirmationResult>>();

const confirmRegistrationToken = (
  token: string,
): Promise<ConfirmationResult> => {
  const existingRequest = confirmationRequests.get(token);

  if (existingRequest) {
    return existingRequest;
  }

  const request = authApi
    .registerConfirm({ token })
    .then((): ConfirmationResult => ({ status: "success" }))
    .catch((error): ConfirmationResult => {
      confirmationRequests.delete(token);

      return { status: "error", error };
    });

  confirmationRequests.set(token, request);

  return request;
};

export const RegisterConfirmPage = () => {
  const navigate = useNavigate();
  const { token: pathToken } = useParams<{ token?: string }>();
  const [searchParams] = useSearchParams();

  const confirmationToken =
    searchParams.get("token") ?? searchParams.get("hash") ?? pathToken;

  const [confirmationResult, setConfirmationResult] = useState<{
    token: string;
    result: ConfirmationResult;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const state: ConfirmationState = (() => {
    if (!confirmationToken) {
      return { status: "missing-token" };
    }

    if (confirmationResult?.token === confirmationToken) {
      return confirmationResult.result;
    }

    return { status: "loading" };
  })();

  useEffect(() => {
    if (!confirmationToken) {
      return;
    }

    let isActive = true;

    const confirmRegistration = async () => {
      const result = await confirmRegistrationToken(confirmationToken);

      if (isActive) {
        setConfirmationResult({
          token: confirmationToken,
          result,
        });
      }
    };

    void confirmRegistration();

    return () => {
      isActive = false;
    };
  }, [confirmationToken, attempt]);

  const handleRetry = () => {
    setConfirmationResult(null);
    setAttempt((current) => current + 1);
  };

  useEffect(() => {
    if (state.status !== "success") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      navigate(pagesMap.login, { replace: true });
    }, 3000);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [navigate, state.status]);

  return (
    <S.Page>
      <S.FormSide>
        <S.RegisterCard>
          <RegisterConfirmContent state={state} onRetry={handleRetry} />
        </S.RegisterCard>
      </S.FormSide>

      <S.ImageSide />
    </S.Page>
  );
};

type RegisterConfirmContentProps = {
  state: ConfirmationState;
  onRetry: () => void;
};

const RegisterConfirmContent = ({
  state,
  onRetry,
}: RegisterConfirmContentProps) => {
  const { t } = useTranslation();

  switch (state.status) {
    case "loading":
      return (
        <S.StateCard>
          <Spin />
        </S.StateCard>
      );

    case "success":
      return (
        <Result
          status="success"
          title={t("register.confirmSuccessTitle")}
          subTitle={t("register.confirmSuccessDescription")}
          extra={
            <Link to={pagesMap.login}>
              <Button type="primary">{t("register.goToLogin")}</Button>
            </Link>
          }
        />
      );

    case "missing-token":
      return (
        <RegisterConfirmError
          message={t("register.confirmMissingToken")}
          action="register"
          onRetry={onRetry}
        />
      );

    case "error": {
      const { messageKey, action } = getConfirmErrorView(state.error);

      return (
        <RegisterConfirmError
          message={t(messageKey)}
          action={action}
          onRetry={onRetry}
        />
      );
    }
  }
};

type ConfirmErrorAction = "register" | "login" | "retry";

const getConfirmErrorView = (error: unknown) => {
  if (axios.isAxiosError(error) && error.response?.status === 409) {
    return { messageKey: "register.emailExists", action: "login" } as const;
  }

  switch (getApiErrorCode(error)) {
    case REGISTRATION_ERROR_CODES.tokenUsed:
      return { messageKey: "register.confirmUsed", action: "login" } as const;

    case REGISTRATION_ERROR_CODES.tokenExpired:
      return {
        messageKey: "register.confirmExpired",
        action: "register",
      } as const;

    case REGISTRATION_ERROR_CODES.tokenInvalid:
      return {
        messageKey: "register.confirmInvalid",
        action: "register",
      } as const;

    default:
      // The server keeps the link valid when setup fails, so it can be retried.
      return { messageKey: "register.confirmError", action: "retry" } as const;
  }
};

type RegisterConfirmErrorProps = {
  message: string;
  action: ConfirmErrorAction;
  onRetry: () => void;
};

const RegisterConfirmError = ({
  message,
  action,
  onRetry,
}: RegisterConfirmErrorProps) => {
  const { t } = useTranslation();

  return (
    <>
      <Alert
        type={action === "login" ? "info" : "error"}
        showIcon
        title={message}
        style={{ marginBottom: 24 }}
      />

      {action === "retry" && (
        <Button type="primary" block onClick={onRetry}>
          {t("register.confirmRetry")}
        </Button>
      )}

      {action === "register" && (
        <Link to={pagesMap.register}>
          <Button type="primary" block>
            {t("register.registerAgain")}
          </Button>
        </Link>
      )}

      {action === "login" ? (
        <Link to={pagesMap.login}>
          <Button type="primary" block>
            {t("register.goToLogin")}
          </Button>
        </Link>
      ) : (
        <S.Footer>
          <Link to={pagesMap.login}>{t("register.goToLogin")}</Link>
        </S.Footer>
      )}
    </>
  );
};
