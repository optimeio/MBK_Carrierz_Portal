import { useState } from 'react';
import { Upload, X, Image, Video } from 'lucide-react';

const MediaUpload = ({ type = 'photo', multiple = true, maxFiles = null, onFilesSelected }) => {
    const [previews, setPreviews] = useState([]);
    const [files, setFiles] = useState([]);

    const handleFileChange = (e) => {
        const selectedFiles = Array.from(e.target.files);

        // Check if adding new files would exceed max limit
        if (maxFiles && (files.length + selectedFiles.length) > maxFiles) {
            alert(`You can only upload up to ${maxFiles} ${type === 'photo' ? 'photos' : 'videos'}`);
            return;
        }

        const newFiles = [...files, ...selectedFiles];
        setFiles(newFiles);
        onFilesSelected(newFiles);

        // Generate previews
        selectedFiles.forEach(file => {
            const reader = new FileReader();
            reader.onloadend = () => {
                setPreviews(prev => [...prev, { file: file.name, url: reader.result, type: file.type }]);
            };
            reader.readAsDataURL(file);
        });
    };

    const removeFile = (index) => {
        const newFiles = files.filter((_, i) => i !== index);
        const newPreviews = previews.filter((_, i) => i !== index);
        setFiles(newFiles);
        setPreviews(newPreviews);
        onFilesSelected(newFiles);
    };

    const accept = type === 'photo' ? 'image/*' : 'video/*';
    const icon = type === 'photo' ? Image : Video;
    const Icon = icon;

    return (
        <div className="space-y-3">
            <div className="flex items-center justify-between">
                <label className="block text-sm font-medium text-gray-700">
                    {type === 'photo' ? 'Photos (Optional)' : 'Videos (Optional)'}
                </label>
            </div>

            <div className="flex items-center justify-center w-full">
                <label className={`flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100 ${maxFiles && files.length >= maxFiles ? 'opacity-50 cursor-not-allowed' : ''}`}>
                    <div className="flex flex-col items-center justify-center pt-5 pb-6">
                        <Upload className="w-8 h-8 mb-2 text-gray-400" />
                        <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> or drag and drop
                        </p>
                        <p className="text-xs text-gray-500">
                            {type === 'photo' ? 'PNG, JPG (MAX. 5MB)' : 'MP4, MOV (MAX. 50MB)'}
                        </p>
                        {maxFiles && (
                            <p className="text-xs text-indigo-600 font-medium mt-1">
                                {files.length}/{maxFiles} uploaded
                            </p>
                        )}
                    </div>
                    <input
                        type="file"
                        className="hidden"
                        accept={accept}
                        multiple={multiple}
                        onChange={handleFileChange}
                        disabled={maxFiles && files.length >= maxFiles}
                    />
                </label>
            </div>

            {previews.length > 0 && (
                <div className="grid grid-cols-2 gap-3">
                    {previews.map((preview, index) => (
                        <div key={index} className="relative group">
                            {preview.type.startsWith('image/') ? (
                                <img
                                    src={preview.url}
                                    alt={preview.file}
                                    className="w-full h-24 object-cover rounded-lg border border-gray-300"
                                />
                            ) : (
                                <div className="w-full h-24 bg-gray-200 rounded-lg border border-gray-300 flex items-center justify-center">
                                    <Video className="h-8 w-8 text-gray-400" />
                                </div>
                            )}
                            <button
                                onClick={() => removeFile(index)}
                                className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <X className="h-3 w-3" />
                            </button>
                            <p className="text-xs text-gray-600 mt-1 truncate">{preview.file}</p>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default MediaUpload;
