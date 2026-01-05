import { env } from "@/shared/config/env";

export function LandingPage() {
  return (
    <div>
      <h1>Club Web</h1>
      <p>Boarding / Login entry</p>
      <button onClick={() => (window.location.href = env.OAUTH_START_URL)}>Google OAuth Login</button>
    </div>
  );
}
