import { useGoogle } from '../lib/google';
import { navigate } from '../lib/router';
import { notify } from '../lib/toast';
import { GoogleMark } from './GoogleMark';

interface GoogleSignInButtonProps {
  className?: string;
  label?: string;
  navigateOnSuccess?: boolean;
}

export function GoogleSignInButton({
  className = 'btn btn-google',
  label = 'Continue with Google',
  navigateOnSuccess = true,
}: GoogleSignInButtonProps) {
  const { signIn, status } = useGoogle();
  const busy = status === 'connecting';

  return (
    <button
      type="button"
      className={className}
      disabled={busy}
      onClick={async () => {
        const ok = await signIn();
        if (!ok) return;
        notify('Signed in with Google');
        if (navigateOnSuccess) navigate('/you');
      }}
    >
      <GoogleMark />
      {busy ? 'Connecting…' : label}
    </button>
  );
}
