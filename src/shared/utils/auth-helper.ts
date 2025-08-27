export class AuthHelper {
  static async createSHA256CodeChallenge(codeVerifier: string) {
    const encoder = new TextEncoder();
    const data = encoder.encode(codeVerifier);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const base64 = btoa(hashArray.map(b => String.fromCharCode(b)).join(''));
    // Convert base64 to base64url
    const base64url = base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    return base64url;
  }


  static generateCodeVerifier(): string {
    const randomBytes = new Uint8Array(32); // 32 bytes for a 43-128 char verifier
    window.crypto.getRandomValues(randomBytes);
    const codeVerifier = btoa(String.fromCharCode(...randomBytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=/g, ''); // Remove padding
    return codeVerifier;
  }

  static getAuthorizationUrl(redirectUri: string, codeChallenge: string): string {
    return `https://openrouter.ai/auth?callback_url=${encodeURIComponent(redirectUri)}&code_challenge=${codeChallenge}&code_challenge_method=S256`;
  }
}