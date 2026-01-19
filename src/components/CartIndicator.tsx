import { View, Text, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { memo } from 'react';
import Icon from 'react-native-vector-icons/Ionicons';
import { useCart } from '../context/cartContext';
import { useNavigation } from '@react-navigation/native';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const { width, height } = Dimensions.get('window');
const isTablet = Math.min(width, height) >= 600;

const CartIndicator = () => {
  const { totalQuantity } = useCart();
  const navigation = useNavigation<any>();

  if (!totalQuantity) return null;

  return (
    <TouchableOpacity
      onPress={() => navigation.navigate('Cart')}
      style={styles.container}
      activeOpacity={0.8}
    >
      <View style={styles.content}>
        <Icon name="cart" size={28} color={colors.text} />
        <View>
          <Text style={styles.text}>View Cart</Text>
          <Text style={styles.badge}>{totalQuantity} {totalQuantity === 1 ? 'item' : 'items'}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 80,
    left: 0,
    right: 0,
    alignItems: 'center',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.highlight,
    paddingVertical: spacing.md,
    paddingHorizontal: isTablet ? spacing.xl : spacing.lg,
    borderRadius: borderRadius.xl,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    minHeight: 48,
    minWidth: isTablet ? 120 : 100,
  },
  text: {
    color: colors.text,
    fontSize: isTablet ? fontSize.xl : fontSize.lg,
    fontWeight: 'bold',
  },
  badge: {
    color: colors.text,
    fontSize: isTablet ? fontSize.md : fontSize.sm,
    opacity: 0.9,
  },
});

export default memo(CartIndicator);
