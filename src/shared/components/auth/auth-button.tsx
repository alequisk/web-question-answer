import useAuthorizationCodePKCE from "@/shared/stores/use-auth-store";
import { AuthHelper } from "@/shared/utils/auth-helper";
import { Button } from "@heroui/react";
import { Link } from '@tanstack/react-router';
import { LockKeyhole } from "lucide-react";
import { useEffect } from "react";

export const AuthButton = () => {
  const setCodeVerifier = useAuthorizationCodePKCE(state => state.setCodeVerifier)
  const codeChallenge = useAuthorizationCodePKCE(state => state.codeChallenge)
  const setCodeChallenge = useAuthorizationCodePKCE(state => state.setCodeChallenge)

  useEffect(() => {
    const handleRequestToken = async () => {
      const generateCodeVerifier = AuthHelper.generateCodeVerifier();
      const codeChallengeGenerated = await AuthHelper.createSHA256CodeChallenge(generateCodeVerifier);

      setCodeVerifier(generateCodeVerifier);
      setCodeChallenge(codeChallengeGenerated);
    }

    handleRequestToken();
  }, []);

  if (!codeChallenge) {
    return null;
  }

  console.log({ codeChallenge })


  return (
    <Button as={Link} to={AuthHelper.getAuthorizationUrl("http://localhost:3000/callback", codeChallenge)} color="primary">
      Obter Token <LockKeyhole size={18} />
    </Button>
  );
};
