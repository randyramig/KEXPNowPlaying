import React from 'react';
import { render, act } from '@testing-library/react-native';

const mockPreventAutoHideAsync = jest.fn(() => Promise.resolve(true));
const mockHideAsync = jest.fn(() => Promise.resolve(true));

jest.mock('expo-splash-screen', () => ({
  preventAutoHideAsync: mockPreventAutoHideAsync,
  hideAsync: mockHideAsync,
}));

jest.mock('expo-router', () => {
  const { View } = require('react-native');
  return {
    Stack: ({ children }: { children?: React.ReactNode }) => <View>{children}</View>,
  };
});

describe('RootLayout', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    mockPreventAutoHideAsync.mockClear();
    mockHideAsync.mockClear();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('calls SplashScreen.preventAutoHideAsync() at module scope before render', () => {
    require('../../app/_layout');
    expect(mockPreventAutoHideAsync).toHaveBeenCalled();
  });

  it('calls SplashScreen.hideAsync() after 1500ms delay', () => {
    const { default: RootLayout } = require('../../app/_layout');

    render(<RootLayout />);

    mockHideAsync.mockClear();

    act(() => {
      jest.advanceTimersByTime(1499);
    });
    expect(mockHideAsync).not.toHaveBeenCalled();

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(mockHideAsync).toHaveBeenCalledTimes(1);
  });

  it('does not call SplashScreen.hideAsync() again on re-render', () => {
    const { default: RootLayout } = require('../../app/_layout');

    const { rerender } = render(<RootLayout />);

    mockHideAsync.mockClear();

    act(() => {
      jest.advanceTimersByTime(1500);
    });
    expect(mockHideAsync).toHaveBeenCalledTimes(1);

    mockHideAsync.mockClear();

    rerender(<RootLayout />);

    act(() => {
      jest.advanceTimersByTime(1500);
    });

    expect(mockHideAsync).not.toHaveBeenCalled();
  });

  it('renders the root layout without exposing a blank state', () => {
    const { default: RootLayout } = require('../../app/_layout');

    const tree = render(<RootLayout />);

    expect(tree.toJSON()).not.toBeNull();
  });
});
