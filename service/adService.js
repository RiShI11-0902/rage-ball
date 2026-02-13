import {
  RewardedAd,
  RewardedAdEventType,
  TestIds,
} from 'react-native-google-mobile-ads';

const reviveAdUnitId = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-5389127810324493/2422380988';

const coinsAdUnitId = __DEV__
  ? TestIds.REWARDED
  : 'ca-app-pub-5389127810324493/1348236378';

export const reviveAd = RewardedAd.createForAdRequest(reviveAdUnitId);
export const coinsAd = RewardedAd.createForAdRequest(coinsAdUnitId);
