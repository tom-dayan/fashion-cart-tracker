#!/usr/bin/env python3
"""Generate simple PNG icons for the Chrome extension."""

from PIL import Image, ImageDraw
import os

def create_icon(size, filename):
    # Create image with gradient-like background
    img = Image.new('RGB', (size, size), '#667eea')
    draw = ImageDraw.Draw(img)

    # Simple gradient effect
    for y in range(size):
        color_value = int(102 + (118 - 102) * (y / size))  # Interpolate between colors
        draw.line([(0, y), (size, y)], fill=(102, 126, 234 - int(y * 0.5)))

    # Draw shopping bag icon
    scale = size / 128
    stroke_width = max(1, int(size / 20))

    # Bag body (rectangle)
    left = int(32 * scale)
    top = int(45 * scale)
    right = int(96 * scale)
    bottom = int(95 * scale)
    draw.rectangle([left, top, right, bottom], outline='white', width=stroke_width)

    # Handle (arc)
    handle_left = int(44 * scale)
    handle_top = int(30 * scale)
    handle_right = int(84 * scale)
    handle_bottom = int(50 * scale)
    draw.arc([handle_left, handle_top, handle_right, handle_bottom],
             start=180, end=0, fill='white', width=stroke_width)

    # Save
    img.save(filename, 'PNG')
    print(f"Created {filename}")

# Create icons directory if it doesn't exist
os.makedirs('icons', exist_ok=True)

# Generate icons in different sizes
create_icon(16, 'icons/icon16.png')
create_icon(48, 'icons/icon48.png')
create_icon(128, 'icons/icon128.png')

print("All icons created successfully!")
