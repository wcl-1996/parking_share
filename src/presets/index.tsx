import Taro, { useLaunch } from '@tarojs/taro';
import { PropsWithChildren } from 'react';
import { Network } from '@/network';
import { injectH5Styles } from './h5-styles';
import { devDebug } from './dev-debug';
import { H5Container } from './h5-container';
import {
  H5ErrorBoundary,
  initializeH5ErrorHandling,
} from './h5-error-boundary';
import { IS_H5_ENV } from './env';

async function ensureLogin() {
  const existingId = Taro.getStorageSync('userId');
  if (existingId) return;
  try {
    const res = await Network.request({
      url: '/api/users/login',
      method: 'POST',
      data: { phone: '13800138000' },
    });
    const result = res.data;
    if (result?.code === 200 && result?.data?.id) {
      Taro.setStorageSync('userId', result.data.id);
      console.log('[App] auto login success, userId:', result.data.id);
    }
  } catch (err) {
    console.error('[App] auto login error:', err);
  }
}

export const Preset = ({ children }: PropsWithChildren) => {
  if (IS_H5_ENV) {
    initializeH5ErrorHandling();
  }

  useLaunch(() => {
    devDebug();
    injectH5Styles();
    ensureLogin();
  });

  if (IS_H5_ENV) {
    return (
      <H5ErrorBoundary>
        <H5Container>{children}</H5Container>
      </H5ErrorBoundary>
    );
  }

  return <>{children}</>;
};
