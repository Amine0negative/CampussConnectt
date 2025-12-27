/**
 * Geocoding utility using OpenStreetMap Nominatim API (free, no API key required)
 */

/**
 * Geocode an address to coordinates [lat, lng]
 * @param {string} address - The address to geocode
 * @returns {Promise<[number, number]|null>} - Coordinates [latitude, longitude] or null if not found
 */
export const geocodeAddress = async (address) => {
  if (!address || typeof address !== 'string' || address.trim().length === 0) {
    return null;
  }

  try {
    // OpenStreetMap Nominatim API (free, no API key needed)
    // Rate limit: 1 request per second (we'll add a small delay)
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address.trim())}&limit=1`,
      {
        headers: {
          'User-Agent': 'CampusConnect/1.0', // Required by Nominatim
        },
      }
    );

    if (!response.ok) {
      console.error('Geocoding API error:', response.status);
      return null;
    }

    const data = await response.json();
    
    if (data && data.length > 0) {
      const lat = parseFloat(data[0].lat);
      const lon = parseFloat(data[0].lon);
      
      if (!isNaN(lat) && !isNaN(lon)) {
        return [lat, lon];
      }
    }
    
    return null;
  } catch (error) {
    console.error('Geocoding error:', error);
    return null;
  }
};

/**
 * Reverse geocode coordinates to address
 * @param {number} lat - Latitude
 * @param {number} lng - Longitude
 * @returns {Promise<string|null>} - Address string or null if not found
 */
export const reverseGeocode = async (lat, lng) => {
  if (typeof lat !== 'number' || typeof lng !== 'number' || isNaN(lat) || isNaN(lng)) {
    return null;
  }

  try {
    const response = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}`,
      {
        headers: {
          'User-Agent': 'CampusConnect/1.0',
        },
      }
    );

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    if (data && data.display_name) {
      return data.display_name;
    }
    
    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    return null;
  }
};

