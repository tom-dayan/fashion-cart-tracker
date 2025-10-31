// Background service worker for managing cart data
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'ADD_TO_CART') {
    addToCart(message.product);
  }
});

async function addToCart(product) {
  try {
    const { cartItems = [] } = await chrome.storage.local.get('cartItems');

    // Create unique ID for the product
    const productId = `${product.store}-${product.title}-${Date.now()}`;
    const newProduct = { ...product, id: productId };

    cartItems.push(newProduct);

    await chrome.storage.local.set({ cartItems });

    // Update badge to show cart count
    chrome.action.setBadgeText({ text: cartItems.length.toString() });
    chrome.action.setBadgeBackgroundColor({ color: '#10b981' });

    console.log('Product added to cart tracker:', newProduct);
  } catch (error) {
    console.error('Error adding to cart:', error);
  }
}

// Initialize badge on install
chrome.runtime.onInstalled.addListener(async () => {
  const { cartItems = [] } = await chrome.storage.local.get('cartItems');
  if (cartItems.length > 0) {
    chrome.action.setBadgeText({ text: cartItems.length.toString() });
    chrome.action.setBadgeBackgroundColor({ color: '#10b981' });
  }
});
