import axios from "axios";

export const getOAuthToken = async (code: string, codeVerifier: string) => {
  const response = await axios.post('https://openrouter.ai/api/v1/auth/keys', {
    code: code,
    code_verifier: codeVerifier,
    code_challenge_method: 'S256',
  });
  const { key } = response.data;
  return key;
}