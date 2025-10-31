#!/usr/bin/env node
/**
 * Simple script to create placeholder PNG icons
 * These can be replaced with proper icons later
 */

const fs = require('fs');
const path = require('path');

// Create a simple PNG file (1x1 pixel placeholder)
// This is a valid PNG that browsers will accept
function createPlaceholderIcon(size, filename) {
  // Simple purple square PNG (base64 encoded minimal PNG)
  const purpleSquare = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64'
  );

  // For now, just copy the same placeholder
  // In production, you'd want proper sized icons
  fs.writeFileSync(filename, purpleSquare);
  console.log(`Created ${filename} (${size}x${size} placeholder)`);
}

// Create icons directory
const iconsDir = path.join(__dirname, 'icons');
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir);
}

// Generate placeholder icons
createPlaceholderIcon(16, path.join(iconsDir, 'icon16.png'));
createPlaceholderIcon(48, path.join(iconsDir, 'icon48.png'));
createPlaceholderIcon(128, path.join(iconsDir, 'icon128.png'));

console.log('\n✓ Placeholder icons created!');
console.log('Note: These are minimal placeholders. For production, create proper icons.');
console.log('You can use tools like Figma, Canva, or icon generators to create better icons.');
