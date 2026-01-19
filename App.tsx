import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'react-native';
import { CartProvider } from './src/context/cartContext';
import TabNavigator from './src/navigation/TabNavigator';
import { colors } from './src/theme/colors';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar
        barStyle="light-content"
        backgroundColor={colors.background}
        translucent={false}
      />
      <CartProvider>
        <NavigationContainer
          theme={{
            dark: true,
            colors: {
              primary: colors.highlight,
              background: colors.background,
              card: colors.surface,
              text: colors.text,
              border: colors.border,
              notification: colors.error,
            },
          }}
        >
          <TabNavigator />
        </NavigationContainer>
      </CartProvider>
    </SafeAreaProvider>
  );
}
