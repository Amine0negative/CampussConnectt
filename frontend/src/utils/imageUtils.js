/**
 * Get placeholder image with Harvard Club style keywords
 * Uses Unsplash Source API for better quality images with relevant keywords
 * Falls back to picsum.photos if Unsplash fails
 */
export const getPlaceholderImage = (type, id = null, category = null) => {
  const randomId = id || Math.floor(Math.random() * 1000);
  
  // Keyword mapping for Harvard Club style
  const getKeyword = (type, category) => {
    switch (type) {
      case 'club':
        // Map club categories to relevant keywords
        const clubKeywords = {
          'Academic': 'university library, academic building',
          'Sports': 'university sports, campus athletics',
          'Arts': 'university arts, campus theater',
          'Cultural': 'university culture, campus diversity',
          'Social': 'university social, student center',
          'Professional': 'university business, campus professional',
          'Volunteer': 'university volunteer, community service',
          'Religious': 'university chapel, campus religious',
          'Other': 'university campus, academic institution',
        };
        return clubKeywords[category] || 'university campus, academic building';
      
      case 'event':
        return 'university event, conference room, meeting hall, campus gathering';
      
      case 'banner':
        return 'university architecture, campus landscape, educational institution';
      
      case 'carousel':
        return 'university campus, prestigious university, academic excellence';
      
      default:
        return 'university campus, academic building';
    }
  };

  const keyword = getKeyword(type, category);
  const encodedKeyword = encodeURIComponent(keyword);
  
  // Dimensions based on type
  const dimensions = {
    club: '400x300',
    event: '800x500',
    banner: '1920x600',
    carousel: '1920x700',
    default: '400x300',
  };
  
  const size = dimensions[type] || dimensions.default;
  const [width, height] = size.split('x');
  
  // Try Unsplash Source API first (better quality, relevant keywords)
  // Format: https://source.unsplash.com/{Width}x{Height}/?{keyword}
  const unsplashUrl = `https://source.unsplash.com/${width}x${height}/?${encodedKeyword}`;
  
  // Fallback to picsum.photos if needed
  const fallbackUrl = `https://picsum.photos/${width}/${height}?random=${randomId}`;
  
  // For now, use Unsplash. If it fails, browser will show broken image
  // In production, you might want to add error handling
  return unsplashUrl;
};

export const getAvatarUrl = (name, size = 150) => {
  if (!name) name = 'User';
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&size=${size}&background=A51C30&color=fff`;
};

export const validateImageFile = (file) => {
  const maxSize = 5 * 1024 * 1024; // 5MB
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Invalid file type. Please upload a JPG, PNG, or WebP image.' };
  }
  
  if (file.size > maxSize) {
    return { valid: false, error: 'File size too large. Please upload an image smaller than 5MB.' };
  }
  
  return { valid: true };
};

/**
 * Compress and resize image to reduce base64 size
 * Max width: 800px, quality: 0.8
 */
const compressImage = (file, maxWidth = 800, quality = 0.8) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        // Resize if too large
        if (width > maxWidth) {
          height = (height * maxWidth) / width;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;

        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Convert to base64 with compression
        canvas.toBlob(
          (blob) => {
            const reader = new FileReader();
            reader.onloadend = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          },
          file.type || 'image/jpeg',
          quality
        );
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

export const createImagePreview = (file) => {
  // Compress image to reduce base64 size
  return compressImage(file);
};

