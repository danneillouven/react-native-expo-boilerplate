import { renderRouter, screen } from 'expo-router/testing-library';
import RootLayout from '@/app/_layout';
import HomeRoute from '@/app/index';
import NotFoundRoute from '@/app/+not-found';

jest.mock('expo-network', () => ({
  addNetworkStateListener: jest.fn(() => ({ remove: jest.fn() })),
  getNetworkStateAsync: jest.fn(async () => ({
    isConnected: true,
    isInternetReachable: true,
  })),
}));

it('resolves the initial route with real application providers', async () => {
  await renderRouter(
    { _layout: RootLayout, index: HomeRoute, '+not-found': NotFoundRoute },
    { initialUrl: '/' },
  );
  expect(await screen.findByText('Welcome to Expo')).toBeTruthy();
  expect(screen).toHavePathname('/');
});
