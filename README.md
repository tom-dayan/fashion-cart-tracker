# Fashion Cart Tracker

A lightweight Chrome extension POC that tracks fashion items you add to cart across different online stores and aggregates them in one beautiful interface.

## Features

- **Multi-Store Tracking**: Automatically detects when you add items to cart on fashion websites
- **Unified View**: See all your cart items from different stores in one place
- **Beautiful Gallery**: Nicely styled card layout showing product images, titles, prices, and store names
- **Price Summary**: Instant calculation of total items and total cost
- **Easy Management**: Remove individual items or clear all with one click
- **Supported Stores**: Zara, H&M, ASOS, Gap, Uniqlo, and generic detection for other stores

## Installation

### Load as Unpacked Extension

1. **Clone or Download** this repository to your computer

2. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or click the three dots menu → More Tools → Extensions

3. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

4. **Load the Extension**
   - Click "Load unpacked"
   - Select the `fashion-cart-tracker` folder

5. **Pin the Extension** (Optional)
   - Click the puzzle icon in Chrome toolbar
   - Find "Fashion Cart Tracker" and click the pin icon

## Usage

### Adding Items

1. **Browse Fashion Stores**
   - Visit supported fashion websites (Zara, H&M, ASOS, Gap, Uniqlo, etc.)

2. **Add to Cart**
   - When you click "Add to Cart" on a product page, the extension automatically tracks it
   - You'll see a brief "Item tracked!" notification

3. **Badge Counter**
   - The extension icon shows a badge with the number of tracked items

### Viewing Your Aggregated Cart

1. **Click the Extension Icon**
   - Click the Fashion Cart Tracker icon in your Chrome toolbar

2. **See All Items**
   - View all tracked items in a beautiful card layout
   - Each card shows:
     - Product image
     - Store name (with colored badge)
     - Product title
     - Price
   - Summary at the top shows total items and total cost

3. **Interact with Items**
   - **Click on a card** to open the product page in that store
   - **Click the × button** to remove an item from tracking
   - **Click "Clear All"** to remove all tracked items

## How It Works

### Technical Overview

1. **Content Script** (`content.js`)
   - Injects into all web pages
   - Monitors "Add to Cart" button clicks
   - Extracts product information (title, price, image, URL)
   - Uses store-specific selectors for major fashion retailers
   - Falls back to generic detection for other sites

2. **Background Service** (`background.js`)
   - Receives product data from content script
   - Stores cart items in Chrome's local storage
   - Updates extension badge counter

3. **Popup UI** (`popup.html/js/css`)
   - Beautiful, responsive interface
   - Displays all tracked items in a grid layout
   - Real-time totals calculation
   - Item management (remove, clear all)

## Supported Stores

The extension has optimized detection for:
- Zara
- H&M
- ASOS
- Gap
- Uniqlo

It also includes generic detection that works with many other fashion e-commerce sites.

## Customization

### Adding More Stores

Edit `content.js` and add store patterns to the `storePatterns` object:

```javascript
'example.com': {
  name: 'Example Store',
  productSelector: '.product-container',
  priceSelector: '.price',
  titleSelector: '.product-title',
  imageSelector: '.product-image img',
  cartButton: '.add-to-cart-btn'
}
```

### Styling

Modify `popup.css` to customize the look and feel of the popup interface.

## Limitations (POC)

This is a proof-of-concept with some intentional limitations:

- **No payment integration** - This only tracks items, doesn't process payments
- **Local storage only** - Items are stored locally, not synced across devices
- **No inventory sync** - Doesn't check if items are still in stock
- **Detection may vary** - Some sites use dynamic loading that may not be detected perfectly
- **Price format** - Assumes USD formatting for prices

## Future Enhancements

For a full product, consider adding:
- User accounts and cloud sync
- Price change alerts
- Stock availability monitoring
- Integration with cashback/rewards programs
- Mobile app companion
- Payment processing (requires legal/financial infrastructure)
- Multi-currency support
- Shipping cost aggregation

## Development

### File Structure

```
fashion-cart-tracker/
├── manifest.json          # Extension configuration
├── content.js            # Product detection and tracking
├── background.js         # Data management
├── popup.html           # UI structure
├── popup.js             # UI logic
├── popup.css            # UI styling
├── icons/               # Extension icons
└── README.md            # This file
```

### Testing

1. Make changes to the code
2. Go to `chrome://extensions/`
3. Click the refresh icon on the Fashion Cart Tracker card
4. Test on various fashion websites

## Privacy

- All data is stored locally in your browser
- No data is sent to external servers
- No tracking or analytics
- Product information is only stored when you explicitly add items to cart

## License

This is a proof-of-concept project for educational purposes.

## Support

For issues or questions, please file an issue in the repository.

---

**Note**: This extension is a POC and not affiliated with any fashion retailers. For production use, you would need partnerships with stores, payment processing licenses, and compliance with e-commerce regulations.
