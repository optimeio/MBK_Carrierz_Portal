import { useState, useEffect } from 'react';
import { MapPin, RefreshCw } from 'lucide-react';

const LocationCapture = ({ onLocationCaptured }) => {
    const [location, setLocation] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const captureLocation = () => {
        setLoading(true);
        setError(null);

        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser');
            setLoading(false);
            return;
        }

        navigator.geolocation.getCurrentPosition(
            (position) => {
                const locationData = {
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: new Date().toISOString()
                };
                setLocation(locationData);
                onLocationCaptured(locationData);
                setLoading(false);
            },
            (err) => {
                setError(err.message);
                setLoading(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    };

    useEffect(() => {
        // Auto-capture location on mount
        captureLocation();
    }, []);

    return (
        <div className="bg-white border border-gray-300 rounded-lg p-4">
            <div className="flex items-center justify-between mb-3">
                <h4 className="text-sm font-medium text-gray-900 flex items-center">
                    <MapPin className="h-4 w-4 mr-2 text-indigo-600" />
                    Location Verification
                </h4>
                <button
                    onClick={captureLocation}
                    disabled={loading}
                    className="text-sm text-indigo-600 hover:text-indigo-700 flex items-center"
                >
                    <RefreshCw className={`h-4 w-4 mr-1 ${loading ? 'animate-spin' : ''}`} />
                    Refresh
                </button>
            </div>

            {loading && (
                <p className="text-sm text-gray-500">Capturing location...</p>
            )}

            {error && (
                <div className="bg-red-50 border border-red-200 rounded p-3">
                    <p className="text-sm text-red-800">Error: {error}</p>
                </div>
            )}

            {location && !loading && (
                <div className="bg-green-50 border border-green-200 rounded p-3 space-y-1">
                    <p className="text-xs text-green-800">
                        <strong>Latitude:</strong> {location.latitude.toFixed(6)}
                    </p>
                    <p className="text-xs text-green-800">
                        <strong>Longitude:</strong> {location.longitude.toFixed(6)}
                    </p>
                    <p className="text-xs text-green-700">
                        Accuracy: {location.accuracy.toFixed(0)}m
                    </p>
                    <p className="text-xs text-gray-600">
                        Captured at: {new Date(location.timestamp).toLocaleTimeString()}
                    </p>
                </div>
            )}
        </div>
    );
};

export default LocationCapture;
