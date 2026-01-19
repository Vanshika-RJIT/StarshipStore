import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { StyleSheet } from 'react-native';
import { useCallback } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/HomeScreen';
import SearchScreen from '../screens/SearchScreen';
import CartScreen from '../screens/CartScreen';
import { colors, fontSize } from '../theme/colors';

const Tab = createBottomTabNavigator();

const icons = {
  Home: 'home',
  Search: 'search',
  Cart: 'cart',
};

const TabIcon = ({ iconName, color }: { iconName: string; color: string }) => (
  <Icon name={iconName} size={24} color={color} />
);

export default function TabNavigator() {
  const renderTabIcon = useCallback((routeName: string) => {
    return ({ color }: { color: string }) => <TabIcon iconName={icons[routeName as keyof typeof icons]} color={color} />;
  }, []);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          elevation: 8,
          backgroundColor: colors.primary,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          paddingBottom: 8,
          paddingTop: 8,
          height: 64,
        },
        tabBarLabelStyle: {
          fontSize: fontSize.xs,
          fontWeight: '600',
          marginBottom: 4,
        },
        tabBarActiveTintColor: colors.highlight,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarIcon: renderTabIcon(route.name),
      })}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          title: 'Home',
        }}
      />
      <Tab.Screen
        name="Search"
        component={SearchScreen}
        options={{
          title: 'Search',
        }}
      />
      <Tab.Screen
        name="Cart"
        component={CartScreen}
        options={{
          title: 'Cart',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({});