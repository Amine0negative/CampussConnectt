2# Images Needed for Campus Connect

## Location: `frontend/src/assets/`

### 1. Logo
- **File Name:** `logo.png` (already exists)
- **Type:** PNG with transparent background
- **Size:** 200x60px (horizontal) or 60x60px (square)
- **Description:** Campus Connect logo - professional, elegant, Harvard Club style
- **Colors:** Navy (#0A1929) or Crimson (#A51C30) background with white text
- **Style:** Modern, clean, prestigious, serif font for text

---

### 2. Homepage Carousel Images (5 images)
- **File Names:** 
  - `carousel-1.jpg`
  - `carousel-2.jpg`
  - `carousel-3.jpg`
  - `carousel-4.jpg`
  - `carousel-5.jpg`
- **Type:** JPG
- **Size:** 1920x700px (16:9 aspect ratio)
- **Description:** High-quality university campus images
- **Keywords/Style:** 
  - University architecture
  - Campus buildings
  - Students studying/interacting
  - University events
  - Academic excellence
  - Prestigious university atmosphere
- **Style:** Professional photography, Harvard Club aesthetic (elegant, traditional, prestigious)

---

### 3. Homepage Gallery Images (6 images)
- **File Names:**
  - `gallery-1.jpg`
  - `gallery-2.jpg`
  - `gallery-3.jpg`
  - `gallery-4.jpg`
  - `gallery-5.jpg`
  - `gallery-6.jpg`
- **Type:** JPG
- **Size:** 400x300px (4:3 aspect ratio)
- **Description:** Campus life scenes
- **Keywords/Style:**
  - Students in library
  - Campus events
  - Club activities
  - University sports
  - Study groups
  - Campus landmarks

---

### 4. Feature Icons (4 icons - OPTIONAL, currently using react-icons)
- **File Names:** (Only if you want custom icons instead of react-icons)
  - `icon-clubs.svg` or `icon-clubs.png`
  - `icon-events.svg` or `icon-events.png`
  - `icon-announcements.svg` or `icon-announcements.png`
  - `icon-meetup.svg` or `icon-meetup.png`
- **Type:** SVG (preferred) or PNG with transparent background
- **Size:** 64x64px or 80x80px
- **Description:** Custom icons for feature cards
- **Style:** Simple, elegant, matches Harvard Club aesthetic
- **Note:** Currently using react-icons (FaUsers, FaCalendarAlt, FaBullhorn, FaMapMarkerAlt), so these are optional

---

### 5. Empty State Illustrations (4 images - OPTIONAL)
- **File Names:**
  - `empty-clubs.svg` or `empty-clubs.png`
  - `empty-events.svg` or `empty-events.png`
  - `empty-announcements.svg` or `empty-announcements.png`
  - `empty-search.svg` or `empty-search.png`
- **Type:** SVG (preferred) or PNG with transparent background
- **Size:** 120x120px to 200x200px
- **Description:** Simple illustrations for empty states
- **Style:** Minimalist, elegant line art
- **Note:** Currently using react-icons, so these are optional

---

### 6. Default Placeholder Images (OPTIONAL - currently using Unsplash API)
These are handled by the `imageUtils.js` which uses Unsplash Source API. If you want to use local images instead:

- **Club Placeholder:** `placeholder-club.jpg` (400x300px)
- **Event Placeholder:** `placeholder-event.jpg` (800x500px)
- **Banner Placeholder:** `placeholder-banner.jpg` (1920x600px)
- **Avatar Placeholder:** `placeholder-avatar.png` (150x150px, circular)

---

## Summary

### Required Images (Must Have):
1. ✅ `logo.png` - Already exists, but verify it matches the style
2. `carousel-1.jpg` through `carousel-5.jpg` (5 images) - 1920x700px
3. `gallery-1.jpg` through `gallery-6.jpg` (6 images) - 400x300px

### Optional Images (Nice to Have):
4. Feature icons (4 icons) - Only if you want custom icons
5. Empty state illustrations (4 images) - Only if you want custom illustrations
6. Placeholder images - Only if you want to replace Unsplash API

---

## Image Sources Recommendations

### For Carousel & Gallery Images:
- **Unsplash:** Search for "university campus", "harvard university", "prestigious university", "academic building"
- **Pexels:** Search for "university", "campus", "students"
- **Pixabay:** Search for "university", "college", "campus life"
- **Free to use with attribution**

### For Logo:
- Design using tools like:
  - Canva (free templates)
  - Figma (free)
  - Adobe Illustrator (if available)
- Or hire a designer on Fiverr/Upwork

### Style Guidelines:
- **Color Palette:** Navy (#0A1929), Crimson (#A51C30), Gold (#C9A961), Cream (#F5F1E8)
- **Mood:** Elegant, prestigious, traditional, academic
- **Aesthetic:** Harvard Club of New York style - sophisticated, refined, classic

---

## File Structure

```
frontend/src/assets/
├── logo.png (already exists)
├── carousel-1.jpg
├── carousel-2.jpg
├── carousel-3.jpg
├── carousel-4.jpg
├── carousel-5.jpg
├── gallery-1.jpg
├── gallery-2.jpg
├── gallery-3.jpg
├── gallery-4.jpg
├── gallery-5.jpg
└── gallery-6.jpg
```

---

## Notes

- All images should be optimized for web (compressed but high quality)
- Use JPG for photos, PNG for logos/icons with transparency, SVG for scalable icons
- Ensure images are properly licensed (free for commercial use or purchased)
- Consider using WebP format for better compression (optional)

