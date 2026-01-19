import { createContext, useContext, useReducer, useMemo } from 'react';
import { Starship } from '../types/starship';

const MAX_PER_ITEM = 5;

type CartItem = Starship & { quantity: number };

type State = {
  items: Record<string, CartItem>;
};

type Action =
  | { type: 'ADD'; ship: Starship }
  | { type: 'DECREMENT'; ship: Starship }
  | { type: 'REMOVE'; name: string }
  | { type: 'CLEAR' };

const CartContext = createContext<any>(null);

const reducer = (state: State, action: Action): State => {
  switch (action.type) {
    case 'ADD': {
      const item = state.items[action.ship.name];
      if (item && item.quantity >= MAX_PER_ITEM) return state;

      return {
        items: {
          ...state.items,
          [action.ship.name]: {
            ...action.ship,
            quantity: (item?.quantity ?? 0) + 1,
          },
        },
      };
    }

    case 'DECREMENT': {
      const item = state.items[action.ship.name];
      if (!item) return state;

      if (item.quantity <= 1) {
        const copy = { ...state.items };
        delete copy[action.ship.name];
        return { items: copy };
      }

      return {
        items: {
          ...state.items,
          [action.ship.name]: {
            ...item,
            quantity: item.quantity - 1,
          },
        },
      };
    }

    case 'REMOVE': {
      const copy = { ...state.items };
      delete copy[action.name];
      return { items: copy };
    }

    case 'CLEAR':
      return { items: {} };

    default:
      return state;
  }
};

export const CartProvider = ({ children }: any) => {
  const [state, dispatch] = useReducer(reducer, { items: {} });

  const totalQuantity = useMemo(
    () => Object.values(state.items).reduce((sum, i) => sum + i.quantity, 0),
    [state.items]
  );

  const value = useMemo(
    () => ({ state, dispatch, totalQuantity }),
    [state, totalQuantity]
  );

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => useContext(CartContext);