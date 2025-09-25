import { useAuth, useClerk } from '@clerk/clerk-react';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

export const Home = () => {
  const _auth = useAuth();
  const clerk = useClerk();
  const _navigate = useNavigate();

  useEffect(() => {
    if (_auth.isSignedIn) {
      _navigate('/files');
    } else {
      clerk.openSignIn();
    }
  }, [_auth.isSignedIn, _navigate, clerk]);
  return null;
};
