import { useEffect, useState, type PropsWithChildren } from 'react';
import { AppState, Platform } from 'react-native';
import {
  focusManager,
  onlineManager,
  QueryClientProvider,
} from '@tanstack/react-query';
import * as Network from 'expo-network';
import { createQueryClient } from './query-client';

export function QueryProvider({ children }: PropsWithChildren) {
  const [client] = useState(createQueryClient);
  useEffect(() => {
    if (Platform.OS === 'web') return;
    let disposed = false;
    let receivedEvent = false;
    const updateOnline = (state: Network.NetworkState) => {
      onlineManager.setOnline(
        state.isConnected !== false && state.isInternetReachable !== false,
      );
    };
    const networkSubscription = Network.addNetworkStateListener((state) => {
      receivedEvent = true;
      updateOnline(state);
    });
    void Network.getNetworkStateAsync()
      .then((state) => {
        if (!disposed && !receivedEvent) updateOnline(state);
      })
      .catch(() => {
        /* Unknown connectivity must not disable requests indefinitely. */
      });
    if (AppState.currentState)
      focusManager.setFocused(AppState.currentState === 'active');
    const appSubscription = AppState.addEventListener('change', (state) =>
      focusManager.setFocused(state === 'active'),
    );
    return () => {
      disposed = true;
      networkSubscription.remove();
      appSubscription.remove();
      focusManager.setFocused(undefined);
      onlineManager.setOnline(true);
    };
  }, []);
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
