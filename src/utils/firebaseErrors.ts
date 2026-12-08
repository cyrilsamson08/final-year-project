// ============================================
// Firebase Auth Error Message Mapper
// ============================================

export function getFirebaseAuthErrorMessage(error: unknown): string {
    if (!error) return 'An unexpected error occurred. Please try again.';

    const err = error as { code?: string; message?: string };
    const code = err.code || '';

    switch (code) {
        case 'auth/invalid-email':
            return 'Please enter a valid email address.';
        case 'auth/user-disabled':
            return 'This user account has been disabled. Please contact support.';
        case 'auth/user-not-found':
            return 'No account found with this email address. Please check your email or register.';
        case 'auth/wrong-password':
            return 'Incorrect password. Please verify your credentials and try again.';
        case 'auth/invalid-credential':
            return 'Invalid email or password. Please verify your credentials.';
        case 'auth/email-already-in-use':
            return 'An account with this email address already exists. Please log in.';
        case 'auth/weak-password':
            return 'Password is too weak. Please use at least 6 characters.';
        case 'auth/operation-not-allowed':
            return 'Email/Password sign-in is not enabled in the Firebase Console.';
        case 'auth/too-many-requests':
            return 'Access temporarily disabled due to multiple failed login attempts. Please reset password or try again later.';
        case 'auth/network-request-failed':
            return 'Network connection error. Please check your internet connection and try again.';
        case 'auth/popup-closed-by-user':
            return 'The authentication popup was closed before completing.';
        case 'auth/requires-recent-login':
            return 'This operation requires recent authentication. Please sign in again.';
        case 'auth/missing-password':
            return 'Password cannot be empty.';
        case 'auth/missing-email':
            return 'Email address is required.';
        case 'auth/quota-exceeded':
            return 'Firebase quota exceeded. Please try again later.';
        default:
            if (err.message && typeof err.message === 'string') {
                // If it contains a raw Firebase message, format it nicely
                if (err.message.includes('Firebase: Error (auth/')) {
                    const match = err.message.match(/\(auth\/([a-z-]+)\)/);
                    if (match && match[1]) {
                        return getFirebaseAuthErrorMessage({ code: `auth/${match[1]}` });
                    }
                }
                return err.message;
            }
            return 'Authentication request failed. Please check your credentials and connection.';
    }
}
