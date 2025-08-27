import { getOAuthToken } from "@/shared/api/get-oauth-token";
import useAuthorizationCodePKCE from "@/shared/stores/use-auth-store";
import { addToast } from "@heroui/react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import z from "zod";

const CallbackSchema = z.object({
  code: z.string()
})

export const Route = createFileRoute('/callback')({
  component: OAuthCallback,
  validateSearch: CallbackSchema,
});

function OAuthCallback() {
  const { code } = Route.useSearch();
  const codeVerifier = useAuthorizationCodePKCE(state => state.codeVerifier);
  const setOrKey = useAuthorizationCodePKCE(state => state.setOrKey);
  const navigate = useNavigate();

  useEffect(() => {
    if (!code || !codeVerifier) {
      alert("Missing code or code verifier");

      return;
    }

    const handleOAuthCallback = async () => {
      const orKey = await getOAuthToken(code, codeVerifier);
      if (!orKey) {
        setOrKey(null);
        addToast({
          title: "Error",
          description: "Falha ao obter o token de acesso",
          color: "danger",
        });

        return;
      }

      setOrKey(orKey);
      addToast({
        title: "Success",
        description: "Token de acesso obtido com sucesso",
        color: "success",
      });

      navigate({
        to: "/",
        replace: true,
      });
    }

    handleOAuthCallback();

  }, [code, codeVerifier]);

  return (
    <h1>OAuth Callback</h1>
  )
};
