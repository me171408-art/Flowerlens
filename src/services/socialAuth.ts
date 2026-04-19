import * as WebBrowser from 'expo-web-browser';
import * as AuthSession from 'expo-auth-session';
import { FacebookAuthProvider, signInWithCredential } from 'firebase/auth';
import { auth, FACEBOOK_APP_ID } from './firebase';

WebBrowser.maybeCompleteAuthSession();

export async function signInWithFacebook(): Promise<void> {
  if (!FACEBOOK_APP_ID) {
    throw new Error('FACEBOOK_APP_ID ayarlanmamış. firebase.ts dosyasına App ID ekleyin.');
  }

  const redirectUri = AuthSession.makeRedirectUri({ scheme: 'flowerlens' });

  const authUrl =
    `https://www.facebook.com/v18.0/dialog/oauth?` +
    `client_id=${FACEBOOK_APP_ID}&` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `scope=public_profile,email&` +
    `response_type=token`;

  const result = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);

  if (result.type !== 'success' || !result.url) {
    throw new Error('Facebook girişi iptal edildi.');
  }

  const fragment = result.url.split('#')[1] || result.url.split('?')[1] || '';
  const params = new URLSearchParams(fragment);
  const accessToken = params.get('access_token');

  if (!accessToken) throw new Error('Facebook token alınamadı.');

  const credential = FacebookAuthProvider.credential(accessToken);
  await signInWithCredential(auth, credential);
}
