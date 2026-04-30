/**
 * Calculates the distance between two points on the Earth's surface using the Haversine formula.
 * @param {number} lat1 - Latitude of the first point
 * @param {number} lon1 - Longitude of the first point
 * @param {number} lat2 - Latitude of the second point
 * @param {number} lon2 - Longitude of the second point
 * @returns {number} Distance in meters
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371e3; // Earth's radius in meters
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a =
        Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
        Math.cos(φ1) * Math.cos(φ2) *
        Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
};

/**
 * Checks if a location is within a specified geofence radius.
 * @param {object} currentLoc - Current location object { latitude, longitude }
 * @param {object} targetLoc - Target location object { latitude, longitude }
 * @param {number} radiusInMeters - Geofence radius in meters
 * @returns {boolean} True if within radius, false otherwise
 */
export const isWithinGeofence = (currentLoc, targetLoc, radiusInMeters) => {
    if (!currentLoc || !targetLoc) return false;
    const distance = calculateDistance(
        currentLoc.latitude,
        currentLoc.longitude,
        targetLoc.latitude,
        targetLoc.longitude
    );
    return distance <= radiusInMeters;
};
