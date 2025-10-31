// Popup UI logic
document.addEventListener('DOMContentLoaded', async () => {
  await loadCart();

  // Set up event listeners
  document.getElementById('clearBtn').addEventListener('click', clearCart);
});

async function loadCart() {
  try {
    const { cartItems = [] } = await chrome.storage.local.get('cartItems');
    renderCart(cartItems);
  } catch (error) {
    console.error('Error loading cart:', error);
  }
}

function renderCart(items) {
  const emptyState = document.getElementById('emptyState');
  const cartContent = document.getElementById('cartContent');
  const itemsList = document.getElementById('itemsList');

  if (items.length === 0) {
    emptyState.style.display = 'flex';
    cartContent.style.display = 'none';
    return;
  }

  emptyState.style.display = 'none';
  cartContent.style.display = 'flex';

  // Calculate totals
  const totalItems = items.length;
  const totalCost = items.reduce((sum, item) => sum + (item.price || 0), 0);

  document.getElementById('totalItems').textContent = totalItems;
  document.getElementById('totalCost').textContent = formatCurrency(totalCost);

  // Render items
  itemsList.innerHTML = items.map(item => createItemCard(item)).join('');

  // Add remove button listeners
  document.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      removeItem(btn.dataset.itemId);
    });
  });
}

function getStoreLogo(storeName) {
  const logos = {
    'hm': 'https://logo.clearbit.com/hm.com',
    'zara': 'https://logo.clearbit.com/zara.com',
    'asos': 'https://logo.clearbit.com/asos.com',
    'gap': 'https://logo.clearbit.com/gap.com',
    'uniqlo': 'https://logo.clearbit.com/uniqlo.com',
    'nike': 'https://logo.clearbit.com/nike.com',
    'adidas': 'https://logo.clearbit.com/adidas.com',
  };

  const storeKey = storeName.toLowerCase();
  return logos[storeKey] || null;
}

function createItemCard(item) {
  const placeholderImage = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="80" height="80"%3E%3Crect fill="%23f3f4f6" width="80" height="80"/%3E%3Ctext x="50%25" y="50%25" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-family="system-ui" font-size="12"%3ENo Image%3C/text%3E%3C/svg%3E';
  const imageUrl = item.image || placeholderImage;
  const storeLogo = getStoreLogo(item.store);

  return `
    <div class="item-card">
      <a href="${item.url}" target="_blank" class="item-link">
        <img src="${imageUrl}" alt="${item.title}" class="item-image" onerror="this.src='${placeholderImage}'">
        <div class="item-details">
          ${storeLogo
            ? `<div class="item-store-logo">
                <img src="${storeLogo}" alt="${item.store}" class="store-logo-img" onerror="this.style.display='none';">
                <span class="store-name-text">${escapeHtml(item.store)}</span>
              </div>`
            : `<span class="item-store">${escapeHtml(item.store)}</span>`
          }
          <div class="item-title">${escapeHtml(item.title)}</div>
          <div class="item-price">${item.priceText || formatCurrency(item.price)}</div>
        </div>
      </a>
      <button class="remove-btn" data-item-id="${item.id}" title="Remove item">×</button>
    </div>
  `;
}

async function removeItem(itemId) {
  try {
    const { cartItems = [] } = await chrome.storage.local.get('cartItems');
    const updatedItems = cartItems.filter(item => item.id !== itemId);
    await chrome.storage.local.set({ cartItems: updatedItems });

    // Update badge
    if (updatedItems.length > 0) {
      chrome.action.setBadgeText({ text: updatedItems.length.toString() });
    } else {
      chrome.action.setBadgeText({ text: '' });
    }

    renderCart(updatedItems);
  } catch (error) {
    console.error('Error removing item:', error);
  }
}

async function clearCart() {
  if (confirm('Are you sure you want to clear all items?')) {
    try {
      await chrome.storage.local.set({ cartItems: [] });
      chrome.action.setBadgeText({ text: '' });
      renderCart([]);
    } catch (error) {
      console.error('Error clearing cart:', error);
    }
  }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2
  }).format(amount);
}

function escapeHtml(unsafe) {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
