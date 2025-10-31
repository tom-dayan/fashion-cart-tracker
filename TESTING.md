# Testing Guide

## Changes Made

### 1. Generic Store Detection
- **Removed** store-specific selectors for Zara, H&M, ASOS, Gap, Uniqlo
- **Added** universal detection that works with ANY e-commerce store
- Finds "Add to Cart" buttons by text content (works in multiple languages)
- Smart product info extraction with multiple fallbacks

### 2. Improved UI/UX
- **Cleaner, minimal design** - removed aggressive gradients and shadows
- **Softer colors** - neutral grays with subtle accents
- **Gentle hover effects** - subtle 1px lift instead of aggressive transforms
- **Better notification** - glass-morphism style with checkmark icon
- **Remove button** - only appears on hover for cleaner look

## How to Test

### Step 1: Reload Extension
1. Go to `chrome://extensions/`
2. Toggle "Fashion Cart Tracker" **OFF** then **ON**
3. Click the **reload** icon
4. Close ALL shopping tabs

### Step 2: Test on Multiple Stores

Try these stores to verify it works universally:

**H&M**
- URL: https://www2.hm.com/en_us/productpage.1303132004.html
- Look for "Add to Bag" button
- Should show gentle notification with checkmark

**Zara**
- URL: https://www.zara.com/us/ (pick any product)
- Look for "Add" or "Add to Cart" button
- Should track automatically

**ASOS**
- URL: https://www.asos.com/ (pick any product)
- Should work with their cart system

**Any Other Store**
- Gap, Uniqlo, Nike, Adidas, etc.
- Any button containing "add to cart", "add to bag", or "add to basket"

### Step 3: Check the Popup
1. Click the extension icon
2. Should see:
   - Clean white interface
   - Minimal styling
   - Store badges in soft purple
   - Remove buttons only on hover
   - Gentle hover effects

## What Should Work

✅ Any e-commerce store with "add to cart" buttons
✅ Multi-language support (English, Spanish, French)
✅ Generic product detection (title, price, image)
✅ Clean, non-aggressive UI
✅ Subtle notifications

## Known Limitations

- Some stores with complex React/Vue apps may need page refresh
- Prices in non-$ currencies work but show as-is
- Images may not always be the main product image (picks first available)
