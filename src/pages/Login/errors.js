const MESSAGES = {
  'auth/invalid-credential': 'The email or the password is wrong.',
  'auth/user-not-found': 'The email or the password is wrong.',
  'auth/wrong-password': 'The password is wrong.',
  'auth/invalid-email': 'That is not a valid email address.',
  'auth/email-already-in-use': 'There is already an account with this email. Log in instead.',
  'auth/weak-password': 'Choose a longer password.',
  'auth/too-many-requests': 'Too many tries. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'You seem to be offline. Check your connection and try again.',
}

export const explain = problem => MESSAGES[problem.code] ?? 'That did not work. Please try again.'
