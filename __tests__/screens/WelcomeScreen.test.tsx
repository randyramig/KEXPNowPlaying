import React from 'react';
import { render } from '@testing-library/react-native';
import { ScrollView } from 'react-native';
import WelcomeScreen from '../../app/index';
import { tokens } from '../../src/constants/tokens';

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }: { children?: React.ReactNode }) => (
      <View {...props}>{children}</View>
    ),
  };
});

describe('WelcomeScreen', () => {
  it('renders the WELCOME text', () => {
    const { getByText } = render(<WelcomeScreen />);
    expect(getByText('WELCOME')).toBeTruthy();
  });

  it('has accessibilityRole="header" on the WELCOME text', () => {
    const { getByRole } = render(<WelcomeScreen />);
    const header = getByRole('header');
    expect(header).toBeTruthy();
    expect(header.props.children).toBe('WELCOME');
  });

  it('does not use a ScrollView', () => {
    const { UNSAFE_queryAllByType } = render(<WelcomeScreen />);
    const scrollViews = UNSAFE_queryAllByType(ScrollView);
    expect(scrollViews).toHaveLength(0);
  });

  it('uses token-based background color', () => {
    const { toJSON } = render(<WelcomeScreen />);
    const tree = toJSON();
    // The root view should have backgroundColor from tokens
    expect(JSON.stringify(tree)).toContain(tokens.colors.background.default);
  });

  it('uses token-based text color', () => {
    const { getByText } = render(<WelcomeScreen />);
    const welcomeText = getByText('WELCOME');
    const style = Array.isArray(welcomeText.props.style)
      ? Object.assign({}, ...welcomeText.props.style)
      : welcomeText.props.style;
    expect(style.color).toBe(tokens.colors.text.primary);
  });

  it('uses flex: 1 on the container for full-screen layout', () => {
    const { toJSON } = render(<WelcomeScreen />);
    const tree = toJSON();
    // Root container should have flex: 1
    expect(tree?.props?.style).toEqual(expect.objectContaining({ flex: 1 }));
  });

  it('does not clip text with numberOfLines', () => {
    const { getByText } = render(<WelcomeScreen />);
    const welcomeText = getByText('WELCOME');
    expect(welcomeText.props.numberOfLines).toBeUndefined();
  });
});
