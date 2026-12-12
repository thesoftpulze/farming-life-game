// Rewarded-video ads. One call for the whole game: `await showRewarded()` resolves true when the
// player earned the reward. It picks whichever ad system is present:
//  - CrazyGames SDK v3 (window.CrazyGames, added by their portal page)
//  - AdMob through the Capacitor plugin @capacitor-community/admob (Android app)
//  - otherwise (local testing) a short placeholder that always rewards, so the game is playable.
// Never click your own ads, and never reward without the ad finishing (AdMob policy).

export const ADMOB_REWARDED_ID = 'ca-app-pub-3940256099942544/5224354917'; // Google's public TEST id: replace before release

let admobReady = false;
async function admob() {
  const cap = window.Capacitor;
  const AdMob = cap && cap.Plugins && cap.Plugins.AdMob;
  if (!AdMob) return null;
  if (!admobReady) { await AdMob.initialize({ initializeForTesting: true }); admobReady = true; }
  return AdMob;
}

export function adSystem() {
  if (window.CrazyGames && window.CrazyGames.SDK) return 'crazygames';
  if (window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.AdMob) return 'admob';
  return 'placeholder';
}

export async function showRewarded(onPause, onResume) {
  const sys = adSystem();
  onPause && onPause();
  try {
    if (sys === 'crazygames') {
      return await new Promise(res => window.CrazyGames.SDK.ad.requestAd('rewarded', {
        adFinished: () => res(true), adError: () => res(false),
      }));
    }
    if (sys === 'admob') {
      const AdMob = await admob();
      await AdMob.prepareRewardVideoAd({ adId: ADMOB_REWARDED_ID });
      const r = await AdMob.showRewardVideoAd();
      return !!r;
    }
    await new Promise(r => setTimeout(r, 600)); // placeholder while developing
    return true;
  } catch (e) {
    console.warn('ad failed', e);
    return false;
  } finally { onResume && onResume(); }
}
