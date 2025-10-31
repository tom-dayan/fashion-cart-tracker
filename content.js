// Content script that detects cart additions and product information
(function() {
  'use strict';

  // Generic detector that works for all stores
  function detectStore() {
    const hostname = window.location.hostname;
    const storeName = hostname
      .replace('www.', '')
      .replace('www2.', '')
      .split('.')[0]
      .charAt(0).toUpperCase() + hostname.replace('www.', '').replace('www2.', '').split('.')[0].slice(1);

    return {
      name: storeName,
      productSelector: 'body',
      priceSelector: '[class*="price"], [itemprop="price"], [data-price]',
      titleSelector: 'h1, [itemprop="name"], [class*="product-name"], [class*="product-title"]',
      imageSelector: 'img[src*="product"], img[alt*="product"], img[srcset], main img, article img',
      cartButton: null // We'll find it by text
    };
  }

  function extractProductInfo() {
    const store = detectStore();

    try {
      // Find title - try multiple approaches
      let title = '';
      const h1 = document.querySelector('h1');
      if (h1) {
        title = h1.textContent?.trim() || '';
      }
      if (!title) {
        const titleEl = document.querySelector('[itemprop="name"], [class*="product-name"], [class*="product-title"]');
        title = titleEl?.textContent?.trim() || '';
      }

      // Find price - very flexible
      let priceText = '';
      let price = 0;

      // Try common price selectors
      const priceSelectors = [
        '[class*="price"]',
        '[itemprop="price"]',
        '[data-price]'
      ];

      for (const selector of priceSelectors) {
        const elements = document.querySelectorAll(selector);
        for (const el of elements) {
          const text = el.textContent?.trim() || '';
          // Match price patterns: $XX.XX, XX.XX$, XX,XX €, etc.
          // Allow elements with few children (price containers often have currency symbols as children)
          if (/[\$€£¥]\s*[\d,]+\.?\d*|[\d,]+\.?\d*\s*[\$€£¥]/.test(text) && el.children.length <= 2) {
            priceText = text;
            price = parsePrice(text);
            console.log('[Fashion Cart Tracker] Found price:', priceText, '→', price);
            break;
          }
        }
        if (priceText) break;
      }

      // Fallback: scan all text nodes for price pattern
      if (!priceText) {
        const walker = document.createTreeWalker(
          document.body,
          NodeFilter.SHOW_TEXT,
          null,
          false
        );

        let node;
        while (node = walker.nextNode()) {
          const text = node.textContent?.trim() || '';
          if (/^\s*[\$€£¥]\s*[\d,]+\.?\d*\s*$|^\s*[\d,]+\.?\d*\s*[\$€£¥]\s*$/.test(text)) {
            priceText = text;
            price = parsePrice(text);
            console.log('[Fashion Cart Tracker] Found price (fallback):', priceText, '→', price);
            break;
          }
        }
      }

      // Find image - get the largest visible product image
      let imageElement = null;
      const images = document.querySelectorAll('img');
      const productImages = Array.from(images).filter(img => {
        const src = img.src || '';
        const srcset = img.srcset || '';
        const alt = img.alt?.toLowerCase() || '';

        // Must be loaded, visible, and reasonably large
        // Exclude transparent placeholders, logos, icons
        return img.complete &&
               img.naturalWidth > 100 &&
               !src.includes('transparent') &&
               !src.includes('logo') &&
               !src.includes('icon') &&
               !alt.includes('logo') &&
               (src.includes('http') || srcset.includes('http'));
      });

      // Get the largest image
      imageElement = productImages.reduce((largest, img) => {
        if (!largest) return img;
        return img.naturalWidth > largest.naturalWidth ? img : largest;
      }, null);

      // For images with srcset, extract the highest resolution URL
      let image = imageElement?.src || imageElement?.currentSrc || '';
      if (imageElement?.srcset) {
        const srcsetUrls = imageElement.srcset.split(',').map(s => s.trim().split(' ')[0]);
        if (srcsetUrls.length > 0) {
          image = srcsetUrls[srcsetUrls.length - 1]; // Get highest resolution
        }
      }

      console.log('[Fashion Cart Tracker] Extracted:', { title, priceText, price, image: image.substring(0, 50) });

      return {
        title: title || 'Product',
        price,
        priceText: priceText || '$0.00',
        image,
        url: window.location.href,
        store: store.name,
        addedAt: Date.now()
      };
    } catch (error) {
      console.error('[Fashion Cart Tracker] Error extracting product info:', error);
      return null;
    }
  }

  function parsePrice(priceText) {
    // Extract numeric value from price string
    const match = priceText.match(/[\d,]+\.?\d*/);
    if (match) {
      return parseFloat(match[0].replace(/,/g, ''));
    }
    return 0;
  }

  function isCartButton(btn) {
    const text = btn.textContent.toLowerCase().trim();
    const ariaLabel = (btn.getAttribute('aria-label') || '').toLowerCase();
    const className = (btn.className || '').toLowerCase();
    const id = (btn.id || '').toLowerCase();

    // Very broad detection - catches add to cart/bag buttons across all stores
    const cartKeywords = [
      'add', 'cart', 'bag', 'basket', 'buy',
      'añadir', 'ajouter', 'aggiungi', 'adicionar', // Multi-language
      'comprar', 'acheter', 'comprare', 'kaufen'
    ];

    const hasCartKeyword = cartKeywords.some(keyword =>
      text.includes(keyword) ||
      ariaLabel.includes(keyword) ||
      className.includes(keyword) ||
      id.includes(keyword)
    );

    // Exclude navigation, search, and common non-cart buttons
    // But keep size selection buttons
    const excludeKeywords = [
      'search', 'menu', 'close', 'filter', 'sort', 'login', 'sign',
      'newsletter', 'subscribe', 'cookie', 'accept', 'reject',
      'previous', 'next', 'slide', 'gallery', 'image', 'zoom',
      'wishlist', 'favorite', 'share', 'remove'
    ];

    const isExcluded = excludeKeywords.some(keyword =>
      text.includes(keyword) ||
      ariaLabel.includes(keyword) ||
      className.includes(keyword)
    );

    return hasCartKeyword && !isExcluded;
  }

  // Deduplication system - tracks recent product additions
  let recentlyTracked = new Map(); // productKey -> timestamp

  function getProductKey(productInfo) {
    // Create unique key based on title and URL
    return `${productInfo.store}:${productInfo.title}:${productInfo.url}`.toLowerCase();
  }

  function shouldTrackProduct(productInfo) {
    const key = getProductKey(productInfo);
    const now = Date.now();
    const lastTracked = recentlyTracked.get(key);

    // If we tracked this product in the last 30 seconds, it's a duplicate
    if (lastTracked && (now - lastTracked) < 30000) {
      console.log('[Fashion Cart Tracker] Duplicate detected, skipping');
      return false;
    }

    // Track this product
    recentlyTracked.set(key, now);

    // Clean up old entries (older than 60 seconds)
    for (const [k, timestamp] of recentlyTracked.entries()) {
      if (now - timestamp > 60000) {
        recentlyTracked.delete(k);
      }
    }

    return true;
  }

  function trackProduct(productInfo) {
    if (!productInfo || !productInfo.title) {
      console.log('[Fashion Cart Tracker] Invalid product info');
      return;
    }

    if (!shouldTrackProduct(productInfo)) {
      return;
    }

    console.log('[Fashion Cart Tracker] Tracking product:', productInfo.title);

    chrome.runtime.sendMessage({
      type: 'ADD_TO_CART',
      product: productInfo
    }, (response) => {
      if (chrome.runtime.lastError) {
        console.error('[Fashion Cart Tracker] Error:', chrome.runtime.lastError);
      } else {
        console.log('[Fashion Cart Tracker] Successfully tracked');
        showNotification('Added to tracker');
      }
    });
  }

  function monitorCartButtons() {
    // Find all buttons by text content - works universally
    const allButtons = document.querySelectorAll('button, a[role="button"], input[type="button"], input[type="submit"]');
    const buttons = Array.from(allButtons).filter(btn => isCartButton(btn));

    console.log('[Fashion Cart Tracker] Found', buttons.length, 'cart buttons');

    buttons.forEach(button => {
      if (button.dataset.fashionTrackerMonitored) return;
      button.dataset.fashionTrackerMonitored = 'true';

      button.addEventListener('click', (e) => {
        console.log('[Fashion Cart Tracker] Cart button clicked:', button.textContent.trim());

        // Wait a moment for any UI updates, then extract and track
        setTimeout(() => {
          const productInfo = extractProductInfo();
          console.log('[Fashion Cart Tracker] Extracted product:', productInfo);

          // Track immediately - deduplication handles the rest
          trackProduct(productInfo);
        }, 800); // Wait 800ms for page updates
      });
    });
  }

  function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 24px;
      right: 24px;
      background: rgba(255, 255, 255, 0.98);
      color: #374151;
      padding: 12px 20px;
      border-radius: 12px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      font-size: 14px;
      font-weight: 500;
      z-index: 999999;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1), 0 0 0 1px rgba(0, 0, 0, 0.05);
      backdrop-filter: blur(10px);
      animation: slideIn 0.4s cubic-bezier(0.16, 1, 0.3, 1);
      display: flex;
      align-items: center;
      gap: 8px;
    `;

    // Add checkmark icon
    const icon = document.createElement('span');
    icon.style.cssText = `
      width: 18px;
      height: 18px;
      background: #10b981;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 12px;
      flex-shrink: 0;
    `;
    icon.textContent = '✓';
    icon.style.color = 'white';

    notification.appendChild(icon);
    notification.appendChild(document.createTextNode(message));

    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateY(-10px);
          opacity: 0;
        }
        to {
          transform: translateY(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.transition = 'all 0.3s cubic-bezier(0.4, 0, 1, 1)';
      notification.style.transform = 'translateY(-10px)';
      notification.style.opacity = '0';
      setTimeout(() => notification.remove(), 300);
    }, 2500);
  }

  // Initialize monitoring
  function init() {
    console.log('[Fashion Cart Tracker] Initializing...');

    if (!document.body) {
      console.log('[Fashion Cart Tracker] Body not ready, waiting...');
      setTimeout(init, 100);
      return;
    }

    monitorCartButtons();
    console.log('[Fashion Cart Tracker] Initial monitoring complete');

    // Re-monitor when DOM changes (for dynamic content)
    const observer = new MutationObserver(() => {
      monitorCartButtons();
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  // Start when page is loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  console.log('[Fashion Cart Tracker] Content script loaded on:', window.location.hostname);
})();
