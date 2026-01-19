# ⭐ Star Wars Starship Store

A production-ready React Native mobile application for browsing and purchasing Star Wars starships. Built with TypeScript, the app fetches real-time data from SWAPI.tech and provides a seamless shopping experience with advanced features like search, cart management, and optimized performance.

## 📱 Features

### 🏠 Home Screen
- **Starship Listing**: Browse all available Star Wars starships with infinite scroll pagination
- **Starship Cards**: Each card displays:
  - High-quality unique thumbnail image (via Picsum Photos)
  - Starship name
  - Price in AED (converted from credits: 1 AED = 10,000 credits)
  - Original price in space credits
  - Add to Cart button / Quantity controls (−/+)
- **Pull-to-Refresh**: Swipe down to reload fresh data
- **Performance Optimized**: 
  - React.memo for component memoization
  - Parallel API fetching (3 concurrent pages)
  - 10-minute intelligent caching
  - FlatList optimizations (windowing, batch rendering)
- **Floating Cart Indicator**: Always visible cart button showing total items

### 🔍 Search Screen
- **Real-Time Search**: Debounced search (300ms) for instant results
- **Client-Side Filtering**: Fast, cached search across all starships
- **Smart UX**:
  - Search icon and clear button
  - Empty state messages
  - Error handling with retry button
  - Loading indicators
- **Same Card Layout**: Consistent UI with Home screen
- **Infinite Scroll**: Load more results as you scroll

### 🛒 Cart Screen
- **Cart Management**:
  - View all cart items with quantities
  - Increment/Decrement controls (max 5 per item)
  - Remove individual items
  - Clear all items on order completion
- **Payment Methods**: Select between Credit Card or Cash
- **Order Summary**:
  - Subtotal calculation
  - Tax (5% VAT)
  - Total amount in AED
- **Responsive Layout**: Adapts to different screen sizes
- **Place Order**: 
  - Validates non-empty cart
  - Shows success confirmation
  - Automatically clears cart

### 🧭 Navigation
- **Bottom Tab Navigation**: Three intuitive tabs (Home, Search, Cart)
- **Vector Icons**: Professional Ionicons for all UI elements
- **Dark Theme**: Eye-friendly dark color scheme
- **Responsive Design**: Works on phones, phablets, and tablets (Android & iOS)
- **Safe Area Support**: Proper handling of notches and system UI

### 🎨 UI/UX Excellence
- **Responsive Design**: 
  - Flex-based layouts
  - Percentage-based margins
  - Dynamic sizing for all devices
  - Tablet optimization (600px+ screens)
  - Portrait and landscape support
- **Professional Theme**:
  - Consistent dark color palette
  - Proper spacing system
  - Border radius standards
  - Typography hierarchy
- **Loading States**: Spinners and progress indicators
- **Error States**: Clear messages with retry buttons
- **Empty States**: Helpful placeholder content

## 🛠 Technologies Used

- **React Native 0.83.1** - Latest cross-platform mobile framework
- **TypeScript** - Full type safety and IntelliSense
- **React Navigation v6** - Bottom tabs navigation
- **React Context API + useReducer** - Global state management
- **SWAPI.tech** - The Star Wars API (swapi.tech/api)
- **React Native Vector Icons** - Ionicons icon set
- **React Native Safe Area Context** - Safe area handling for modern devices

## 📦 Installation & Setup

### Prerequisites
- **Node.js** >= 20.0.0
- **npm** or **yarn**
- **React Native CLI** (installed globally)
- **Android Studio** (for Android development)
- **Xcode** (for iOS development - macOS only)
- **JDK 17** (for Android)

### Step-by-Step Installation

1. **Clone the repository:**
   ```bash
   git clone <repository-url>
   cd StarshipStore
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Install iOS dependencies** (macOS only):
   ```bash
   cd ios && pod install && cd ..
   ```

4. **Configure Android (if needed):**
   - Ensure Android SDK is installed
   - Set up `local.properties` with SDK path
   - React Native Vector Icons automatically linked

5. **Start Metro bundler:**
   ```bash
   npm start
   # Or with cache reset:
   npm start -- --reset-cache
   ```

6. **Run on Android:**
   ```bash
   # Connect device or start emulator first
   npm run android
   ```

7. **Run on iOS** (macOS only):
   ```bash
   npm run ios
   # Or specify simulator:
   npx react-native run-ios --simulator="iPhone 15 Pro"
   ```

### Troubleshooting

**Metro bundler cache issues:**
```bash
npm start -- --reset-cache
```

**Android build errors:**
```bash
cd android && ./gradlew clean && cd ..
npm run android
```

**iOS build errors:**
```bash
cd ios && pod install && cd ..
npm run ios
```

**Vector icons not showing:**
- Android: Already configured in `android/app/build.gradle`
- iOS: Run `pod install` in ios folder

## 🚀 Available Scripts

- `npm start` - Start Metro bundler
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS simulator (macOS only)
- `npm run lint` - Run ESLint code analysis
- `npm test` - Run Jest tests

## 📁 Project Structure

```
StarshipStore/
├── src/
│   ├── api/
│   │   └── swapi.ts              # SWAPI.tech integration with caching
│   ├── components/
│   │   ├── CartIndicator.tsx     # Floating cart button (memoized)
│   │   ├── ErrorDisplay.tsx      # Error state component
│   │   └── StarShipCard.tsx      # Starship card (memoized, responsive)
│   ├── context/
│   │   └── cartContext.tsx       # Cart state (Context + useReducer)
│   ├── navigation/
│   │   └── TabNavigator.tsx      # Bottom tab navigator
│   ├── screens/
│   │   ├── HomeScreen.tsx        # Main listing with pagination
│   │   ├── SearchScreen.tsx      # Real-time search
│   │   └── CartScreen.tsx        # Cart & checkout
│   ├── theme/
│   │   └── colors.ts             # Design system (colors, spacing, fonts)
│   ├── types/
│   │   └── starship.ts           # TypeScript interfaces
│   └── utils/
│       └── currency.ts           # Currency conversion (Credits → AED)
├── android/                      # Android native code
├── ios/                          # iOS native code
├── __tests__/                    # Jest tests
├── App.tsx                       # Root component
├── index.js                      # Entry point
├── package.json                  # Dependencies
├── tsconfig.json                 # TypeScript config
└── README.md                     # This file
```

## 🔑 Key Implementation Details

### API Integration & Performance

**Base URL:** `https://swapi.tech/api`

**Caching Strategy:**
- **3-Tier Caching System:**
  1. Details Cache: Individual starship data
  2. Response Cache: Paginated API responses
  3. All Starships Cache: Full dataset for search
- **Cache Duration:** 10 minutes
- **Cache Size Management:** Max 100 entries with LRU eviction
- **Timeouts:** 15-20 second request timeouts with AbortController

**Performance Optimizations:**
- **Parallel Fetching:** Loads 3 pages concurrently (30 starships)
- **Promise.allSettled:** Graceful handling of partial failures
- **Image Caching:** Force-cache for images
- **Debouncing:** 300ms search debounce
- **React.memo:** Component-level memoization
- **useCallback:** Event handler optimization
- **useMemo:** Expensive calculation caching
- **FlatList Optimization:**
  - `initialNumToRender={2}`
  - `maxToRenderPerBatch={2}`
  - `windowSize={3}`
  - `removeClippedSubviews={true}`

### Currency Conversion
**Exchange Rate:** 1 AED = 10,000 Space Credits

```typescript
// Example: Starship costs 3,500,000 credits
// Converts to: 350.00 AED
creditsToAED("3500000") // Returns "350.00"
```

### Cart Management (Context API + Reducer)

**Actions:**
- `ADD` - Add item or increment quantity (max 5 per item)
- `DECREMENT` - Decrease quantity or remove if 0
- `REMOVE` - Remove item completely
- `CLEAR` - Empty entire cart

**State Structure:**
```typescript
{
  items: {
    [starshipName]: {
      ...starship,
      quantity: number
    }
  }
}
```

**Features:**
- Maximum 5 units per starship enforced
- Total quantity calculated with useMemo
- Context value memoized for performance
- Persists across screen navigation

### Responsive Design System

**Breakpoints:**
- **Small Phones:** < 360px width
- **Regular Phones:** 360px - 600px
- **Tablets:** >= 600px (using min(width, height))
- **Landscape:** width > height

**Design Tokens:**
```typescript
colors: {
  background: '#0d1117',
  surface: '#161b22',
  primary: '#1f2937',
  accent: '#374151',
  highlight: '#f472b6',
  text: '#e6edf3',
  // ...more
}

spacing: {
  xs: 4, sm: 8, md: 16, 
  lg: 24, xl: 32, xxl: 48
}

fontSize: {
  xs: 12, sm: 14, md: 16,
  lg: 18, xl: 20, xxl: 24
}
```

**Responsive Techniques:**
- Percentage-based margins (`marginHorizontal: '4%'`)
- Aspect ratios (`aspectRatio: 16/9`)
- Min/max constraints (`minHeight: 48`)
- Flex layouts
- Dynamic calculations based on device type

### Error Handling & UX

**Network Errors:**
- 15-20 second timeouts prevent infinite hangs
- Retry buttons on all error states
- Clear error messages
- Graceful degradation (show 'unknown' for failed prices)

**Validation:**
- Empty cart validation before checkout
- Maximum quantity limits
- Query validation for search

**Loading States:**
- Initial load spinners
- "Loading more..." indicators
- Refresh indicators
- Debounced search feedback

## 🎯 Core Functionalities

### 1. Browse Starships
- View paginated list of all Star Wars starships
- Auto-load more on scroll
- Pull-to-refresh for latest data
- See prices, images, and details

### 2. Search Starships
- Type to search in real-time
- Client-side filtering for speed
- Cached results for instant response
- Clear search easily

### 3. Manage Cart
- Add starships to cart
- Adjust quantities (1-5 per item)
- Remove unwanted items
- View running total with tax

### 4. Checkout
- Select payment method
- Review order summary
- Place order with confirmation
- Auto-clear cart on success

**Memory:**
- Cache size limited to prevent memory bloat
- LRU eviction for old entries
- Optimized FlatList rendering

## 🐛 Known Issues & Limitations

- **SWAPI.tech Limitations:**
  - No native search endpoint for starships
  - Client-side filtering required
  - Occasional API timeouts (handled with retry)

- **Performance:**
  - Initial load requires fetching all pages
  - Large dataset (30+ starships) may be slow on first load
  - Cached after first successful load

## 🤝 Contributing

This is an evaluation project. For suggestions or improvements:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 📄 License

This project is for educational and evaluation purposes only.

## 🙏 Acknowledgments

- **SWAPI.tech** - The Star Wars API (https://swapi.tech)
- **Lorem Picsum** - Placeholder images (https://picsum.photos)
- **React Native Community** - Amazing ecosystem and tools
- **Ionicons** - Beautiful open-source icons

## 📧 Contact

For questions or feedback about this project, please open an issue on GitHub.

---

**Built with ❤️ using React Native & TypeScript**