import * as WebBrowser from 'expo-web-browser';
import * as Google from 'expo-auth-session/providers/google';
import { makeRedirectUri } from 'expo-auth-session';
import { 
  GoogleAuthProvider, 
  signInWithCredential, 
  onAuthStateChanged,
  User
} from 'firebase/auth';
import { auth } from './firebaseConfig';
import { useEffect, useState } from 'react';
import { Platform } from 'react-native';

WebBrowser.maybeCompleteAuthSession();

/**
 * To get Google Login working:
 * 1. Go to Google Cloud Console (https://console.cloud.google.com)
 * 2. Select your project: healthmind-ai-39281
 * 3. Go to APIs & Services > Credentials
 * 4. Create "OAuth 2.0 Client IDs":
 *    - Web Client ID: For web and Expo Go development.
 *    - iOS Client ID: For standalone iOS builds.
 *    - Android Client ID: For standalone Android builds.
 * 5. Update the IDs below.
 */

export const useGoogleAuth = () => {
  const [request, response, promptAsync] = Google.useAuthRequest({
    // REPLACE THESE WITH YOUR ACTUAL CLIENT IDS
    webClientId: '690551689750-n4rtcv5ckvqp9avuj6spn60424im2o5k.apps.googleusercontent.com',
    iosClientId: '690551689750-n4rtcv5ckvqp9avuj6spn60424im2o5k.apps.googleusercontent.com',
    androidClientId: '690551689750-n4rtcv5ckvqp9avuj6spn60424im2o5k.apps.googleusercontent.com',
    redirectUri: Platform.OS === 'web' 
      ? 'http://localhost:8082/onboarding' 
      : makeRedirectUri({
          scheme: 'healthmind-ai',
          path: 'onboarding',
        }),
    responseType: 'id_token',
    scopes: ['openid', 'profile', 'email'],
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    console.log('Generated Redirect URI:', Platform.OS === 'web' ? 'http://localhost:8082/onboarding' : makeRedirectUri({
      scheme: 'healthmind-ai',
      path: 'onboarding',
    }));
    if (response) {
      console.log('Google Auth Response:', response.type, response);
      
      if (response.type === 'success') {
        // Robustly extract the token from either authentication object or params
        const idToken = response.authentication?.idToken || response.params?.id_token;

        if (!idToken) {
          console.error('Google Auth Success but no idToken found. Full Response:', JSON.stringify(response, null, 2));
          setLoading(false);
          return;
        }

        console.log('Attempting Firebase Sign-in with token...');
        const credential = GoogleAuthProvider.credential(idToken);
        setLoading(true);
        signInWithCredential(auth, credential)
          .then((result) => {
            console.log('Firebase Login Success:', result.user.email);
            setLoading(false);
          })
          .catch((error) => {
            console.error('Firebase Login error:', error);
            setLoading(false);
          });
      } else if (response.type === 'error' || response.type === 'cancel') {
        setLoading(false);
      }
    }
  }, [response]);

  const handleLogin = async () => {
    try {
      console.log('Starting Google Sign-in...');
      setLoading(true);
      const result = await promptAsync();
      console.log('Prompt result:', result);
    } catch (error) {
      console.error('Prompt error:', error);
      setLoading(false);
    }
  };

  return {
    loading,
    promptAsync: handleLogin,
    request
  };
};

export const logout = () => auth.signOut();
