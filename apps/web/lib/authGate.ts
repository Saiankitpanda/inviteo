/** What to do while Firebase Auth and React disagree for a moment. */
export function authGate(
  loading: boolean,
  reactSignedIn: boolean,
  firebaseSignedIn: boolean,
): 'wait' | 'allow' | 'login' {
  if (reactSignedIn) return 'allow';
  if (loading || firebaseSignedIn) return 'wait';
  return 'login';
}
