import { View, Text, TouchableOpacity, Alert, FlatList, StyleSheet, Dimensions } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useCart } from '../context/cartContext';
import { creditsToAED } from '../utils/currency';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';
import { Starship } from '../types/starship';

const { width, height } = Dimensions.get('window');
const isTablet = Math.min(width, height) >= 600;

type CartItem = Starship & { quantity: number };
type PaymentMethod = 'credit' | 'cash';

export default function CartScreen() {
  const { state, dispatch } = useCart();
  const items = Object.values(state.items) as CartItem[];
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('credit');

  const subtotal = items.reduce((sum: number, i: CartItem) => {
    const price = creditsToAED(i.cost_in_credits);
    return price ? sum + Number(price) * i.quantity : sum;
  }, 0);

  const tax = subtotal * 0.05;
  const total = subtotal + tax;

  const placeOrder = () => {
    if (items.length === 0) {
      Alert.alert('Empty Cart', 'Your cart is empty');
      return;
    }
    dispatch({ type: 'CLEAR' });
    Alert.alert('Order Placed', 'Your order was placed successfully! May the Force be with you.');
  };

  const removeItem = (name: string) => {
    dispatch({ type: 'REMOVE', name });
  };

  const incrementItem = (ship: Starship) => {
    dispatch({ type: 'ADD', ship });
  };

  const decrementItem = (ship: Starship) => {
    dispatch({ type: 'DECREMENT', ship });
  };

  if (items.length === 0) {
    return (
      <SafeAreaView style={styles.emptyContainer} edges={['top']}>
        <Text style={styles.emptyText}>Your cart is empty</Text>
        <Text style={styles.emptySubtext}>Add some starships to get started!</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={items}
        keyExtractor={(i: CartItem) => i.name}
        ListHeaderComponent={
          <Text style={styles.sectionTitle}>Cart Items</Text>
        }
        renderItem={({ item }: { item: CartItem }) => {
          const price = creditsToAED(item.cost_in_credits);
          return (
            <View style={styles.cartItem}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>
                  AED {price} × {item.quantity} = AED {(Number(price) * item.quantity).toFixed(2)}
                </Text>
              </View>
              <View style={styles.quantityControls}>
                <TouchableOpacity
                  onPress={() => decrementItem(item)}
                  style={styles.controlButton}
                >
                  <Text style={styles.controlText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.quantityText}>{item.quantity}</Text>
                <TouchableOpacity
                  onPress={() => incrementItem(item)}
                  style={styles.controlButton}
                >
                  <Text style={styles.controlText}>+</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => removeItem(item.name)}
                  style={styles.removeButton}
                >
                  <Icon name="trash-outline" size={20} color={colors.error} />
                </TouchableOpacity>
              </View>
            </View>
          );
        }}
        ListFooterComponent={
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Payment Method</Text>
              <View style={styles.paymentOptions}>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'credit' && styles.paymentOptionSelected,
                  ]}
                  onPress={() => setPaymentMethod('credit')}
                >
                  <Text
                    style={[
                      styles.paymentText,
                      paymentMethod === 'credit' && styles.paymentTextSelected,
                    ]}
                  >
                    💳 Credit Card
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.paymentOption,
                    paymentMethod === 'cash' && styles.paymentOptionSelected,
                  ]}
                  onPress={() => setPaymentMethod('cash')}
                >
                  <Text
                    style={[
                      styles.paymentText,
                      paymentMethod === 'cash' && styles.paymentTextSelected,
                    ]}
                  >
                    💵 Cash
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Order Summary</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Subtotal:</Text>
                <Text style={styles.summaryValue}>AED {subtotal.toFixed(2)}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Tax (5%):</Text>
                <Text style={styles.summaryValue}>AED {tax.toFixed(2)}</Text>
              </View>
              <View style={[styles.summaryRow, styles.totalRow]}>
                <Text style={styles.totalLabel}>Total:</Text>
                <Text style={styles.totalValue}>AED {total.toFixed(2)}</Text>
              </View>
            </View>
          </>
        }
        contentContainerStyle={styles.listContent}
      />

      <TouchableOpacity style={styles.placeOrderButton} onPress={placeOrder}>
        <Text style={styles.placeOrderText}>Place Order</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  listContent: {
    paddingBottom: 100,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  emptyText: {
    fontSize: fontSize.xxl,
    color: colors.text,
    fontWeight: 'bold',
  },
  emptySubtext: {
    fontSize: fontSize.lg,
    color: colors.textSecondary,
    marginTop: spacing.sm,
  },
  sectionTitle: {
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: spacing.md,
    marginHorizontal: spacing.md,
    marginTop: spacing.md,
  },
  cartItem: {
    backgroundColor: colors.surface,
    padding: spacing.md,
    marginHorizontal: spacing.md,
    marginBottom: spacing.sm,
    borderRadius: borderRadius.md,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: fontSize.lg,
    color: colors.text,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  itemPrice: {
    fontSize: fontSize.sm,
    color: colors.textSecondary,
  },
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    width: 32,
    height: 32,
    backgroundColor: colors.accent,
    borderRadius: borderRadius.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  controlText: {
    fontSize: fontSize.xl,
    color: colors.text,
    fontWeight: 'bold',
  },
  quantityText: {
    fontSize: fontSize.lg,
    color: colors.text,
    marginHorizontal: spacing.md,
    fontWeight: '600',
  },
  removeButton: {
    marginLeft: spacing.sm,
    padding: spacing.xs,
  },
  section: {
    marginTop: spacing.lg,
  },
  paymentOptions: {
    flexDirection: 'row',
    marginHorizontal: '4%',
    gap: spacing.sm,
  },
  paymentOption: {
    flex: 1,
    padding: isTablet ? spacing.lg : spacing.md,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.md,
    borderWidth: 2,
    borderColor: colors.border,
    minHeight: 48,
    justifyContent: 'center',
  },
  paymentOptionSelected: {
    borderColor: colors.highlight,
    backgroundColor: colors.accent,
  },
  paymentText: {
    fontSize: fontSize.md,
    color: colors.textSecondary,
    textAlign: 'center',
    fontWeight: '600',
  },
  paymentTextSelected: {
    color: colors.text,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: '4%',
    marginBottom: spacing.sm,
  },
  summaryLabel: {
    fontSize: isTablet ? fontSize.lg : fontSize.md,
    color: colors.textSecondary,
  },
  summaryValue: {
    fontSize: isTablet ? fontSize.lg : fontSize.md,
    color: colors.text,
    fontWeight: '600',
  },
  totalRow: {
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  totalLabel: {
    fontSize: fontSize.xl,
    color: colors.text,
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: fontSize.xl,
    color: colors.highlight,
    fontWeight: 'bold',
  },
  placeOrderButton: {
    position: 'absolute',
    bottom: 70,
    left: '4%',
    right: '4%',
    backgroundColor: colors.highlight,
    padding: isTablet ? spacing.xl : spacing.lg,
    borderRadius: borderRadius.md,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  placeOrderText: {
    fontSize: isTablet ? fontSize.xxl : fontSize.xl,
    color: colors.text,
    fontWeight: 'bold',
  },
});
