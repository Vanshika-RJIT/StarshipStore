import { View, Text, Image, TouchableOpacity, StyleSheet, Dimensions } from 'react-native';
import { memo } from 'react';
import { Starship } from '../types/starship';
import { creditsToAED } from '../utils/currency';
import { useCart } from '../context/cartContext';
import { colors, spacing, borderRadius, fontSize } from '../theme/colors';

const { width, height } = Dimensions.get('window');
const isTablet = Math.min(width, height) >= 600;
const MAX_PER_ITEM = 5;

const StarShipCard = ({ ship }: { ship: Starship }) => {
  const { state, dispatch } = useCart();
  const price = creditsToAED(ship.cost_in_credits);
  const cartItem = state.items[ship.name];
  const quantity = cartItem?.quantity ?? 0;

  const addToCart = () => {
    dispatch({ type: 'ADD', ship });
  };

  const decrementFromCart = () => {
    dispatch({ type: 'DECREMENT', ship });
  };

  const imageUrl = `https://picsum.photos/seed/${encodeURIComponent(ship.name)}/400/200`;

  return (
    <View style={styles.card}>
      <Image
        source={{ uri: imageUrl, cache: 'force-cache' }}
        style={styles.image}
        resizeMode="cover"
      />
      <View style={styles.content}>
        <Text style={styles.name}>{ship.name}</Text>
        <Text style={styles.price}>
          {price ? `AED ${price}` : 'Price Not Available'}
        </Text>
        {price && price !== 'unknown' && (
          <Text style={styles.credits}>
            {ship.cost_in_credits} credits
          </Text>
        )}

        {price && price !== 'unknown' ? (
          quantity > 0 ? (
            <View style={styles.quantityContainer}>
              <TouchableOpacity
                onPress={decrementFromCart}
                style={styles.quantityButton}
              >
                <Text style={styles.quantityButtonText}>−</Text>
              </TouchableOpacity>
              <Text style={styles.quantityText}>{quantity}</Text>
              <TouchableOpacity
                onPress={addToCart}
                style={[
                  styles.quantityButton,
                  quantity >= MAX_PER_ITEM && styles.quantityButtonDisabled,
                ]}
                disabled={quantity >= MAX_PER_ITEM}
              >
                <Text style={[
                  styles.quantityButtonText,
                  quantity >= MAX_PER_ITEM && styles.quantityButtonTextDisabled,
                ]}>+</Text>
              </TouchableOpacity>
              {quantity >= MAX_PER_ITEM && (
                <Text style={styles.maxLimitText}>Max limit</Text>
              )}
            </View>
          ) : (
            <TouchableOpacity style={styles.addButton} onPress={addToCart}>
              <Text style={styles.addButtonText}>Add to Cart</Text>
            </TouchableOpacity>
          )
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginHorizontal: '4%',
    marginVertical: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    maxWidth: isTablet ? 600 : '100%',
    alignSelf: 'center',
    width: '92%',
  },
  image: {
    aspectRatio: 16 / 9,
    width: '100%',
    minHeight: 150,
    maxHeight: 250,
  },
  content: {
    padding: isTablet ? spacing.lg : spacing.md,
  },
  name: {
    color: colors.text,
    fontSize: isTablet ? fontSize.xxl : fontSize.xl,
    fontWeight: 'bold',
    marginBottom: spacing.xs,
  },
  price: {
    color: colors.highlight,
    fontSize: isTablet ? fontSize.xl : fontSize.lg,
    fontWeight: '600',
    marginBottom: spacing.xs,
  },
  credits: {
    color: colors.textSecondary,
    fontSize: fontSize.sm,
    marginBottom: spacing.md,
  },
  addButton: {
    backgroundColor: colors.highlight,
    padding: spacing.md,
    borderRadius: borderRadius.md,
    alignItems: 'center',
  },
  addButtonText: {
    color: colors.text,
    fontSize: fontSize.md,
    fontWeight: 'bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  quantityButton: {
    backgroundColor: colors.accent,
    minWidth: 40,
    minHeight: 40,
    aspectRatio: 1,
    borderRadius: borderRadius.md,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityButtonDisabled: {
    backgroundColor: colors.disabled,
  },
  quantityButtonText: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    lineHeight: fontSize.xl,
    textAlign: 'center',
    textAlignVertical: 'center',
  },
  quantityButtonTextDisabled: {
    color: colors.textSecondary,
  },
  quantityText: {
    color: colors.text,
    fontSize: fontSize.xl,
    fontWeight: 'bold',
    marginHorizontal: spacing.lg,
  },
  maxLimitText: {
    color: colors.warning,
    fontSize: fontSize.xs,
    marginLeft: spacing.sm,
  },
});

export default memo(StarShipCard);
