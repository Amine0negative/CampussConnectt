# Quick Setup Checklist - Continue When You Get Home

## ✅ What You're Doing Now (Images)
- Download images to `frontend/src/assets/` folder
- See `IMAGES_NEEDED.md` for exact file names and sizes

---

## 📋 What to Do When You Get Home

### 1. Update Home.js to Use Local Images (5 minutes)
Once you have the carousel and gallery images downloaded:

**File:** `frontend/src/components/Home.js`

**Change carousel images (around line 8-14):**
```javascript
// FROM:
const carouselImages = [
  getPlaceholderImage('carousel', 1),
  // ...
];

// TO:
import carousel1 from '../assets/carousel-1.jpg';
import carousel2 from '../assets/carousel-2.jpg';
import carousel3 from '../assets/carousel-3.jpg';
import carousel4 from '../assets/carousel-4.jpg';
import carousel5 from '../assets/carousel-5.jpg';

const carouselImages = [
  carousel1,
  carousel2,
  carousel3,
  carousel4,
  carousel5,
];
```

**Change gallery images (around line 161-169):**
```javascript
// FROM:
<img src={`https://picsum.photos/400/300?random=${num + 10}`} />

// TO:
import gallery1 from '../assets/gallery-1.jpg';
import gallery2 from '../assets/gallery-2.jpg';
import gallery3 from '../assets/gallery-3.jpg';
import gallery4 from '../assets/gallery-4.jpg';
import gallery5 from '../assets/gallery-5.jpg';
import gallery6 from '../assets/gallery-6.jpg';

const galleryImages = [gallery1, gallery2, gallery3, gallery4, gallery5, gallery6];

// Then in the map:
<img src={galleryImages[num - 1]} alt={`Gallery ${num}`} />
```

---

### 2. Verify Environment Setup (2 minutes)
Make sure you have:
- ✅ Node.js installed (check: `node --version`)
- ✅ All dependencies installed: `cd frontend && npm install`
- ✅ Backend services running (if testing with backend)

---

### 3. Test the App (5 minutes)
```bash
cd frontend
npm start
```

Check:
- ✅ App loads without errors
- ✅ Splash screen works
- ✅ Navigation works
- ✅ Images display correctly
- ✅ No console errors

---

### 4. Optional: Update Image Utils (if you want local placeholders)
**File:** `frontend/src/utils/imageUtils.js`

If you want to use local placeholder images instead of Unsplash API, you can import them here. But this is optional - Unsplash API works fine.

---

## 🎯 Priority Order

1. **NOW (in class):** Download images to `frontend/src/assets/`
2. **When home:** Update Home.js to use local images (step 1 above)
3. **When home:** Test the app (step 3 above)
4. **Optional:** Any other customizations

---

## 📝 Quick Commands Reference

```bash
# Navigate to frontend
cd frontend

# Install dependencies (if needed)
npm install

# Start development server
npm start

# Build for production (when ready)
npm run build
```

---

## 🔍 What's Already Done ✅

- ✅ All emojis removed (replaced with react-icons)
- ✅ Map privacy filtering implemented
- ✅ Geocoding for events/clubs added
- ✅ Announcements on map added
- ✅ Image placeholders using Unsplash API
- ✅ Profile location sync working
- ✅ All syntax errors fixed

---

## 🚨 If You Get Stuck

1. Check browser console for errors
2. Check terminal for compilation errors
3. Make sure all image file names match exactly (case-sensitive)
4. Verify image paths are correct in imports

---

## 📦 Image Files Needed (Reminder)

**Location:** `E:\UniLife\frontend\src\assets\`

**Required:**
- `carousel-1.jpg` through `carousel-5.jpg` (1920x700px)
- `gallery-1.jpg` through `gallery-6.jpg` (400x300px)
- `logo.png` (already exists - verify it's good)

That's it! Just download the images now, and when you get home, update Home.js and test. Everything else is already working! 🎉

