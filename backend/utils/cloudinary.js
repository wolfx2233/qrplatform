import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key:    process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export const uploadImage = async (input, folder = 'menu_items') => {
    // Already a remote URL — skip upload
    if (typeof input === 'string' && input.startsWith('https://')) {
        return input;
    }

    // Must be a base64 data URI at this point
    if (!input || !input.startsWith('data:image')) {
        throw new Error('Invalid image input — expected base64 data URI or https URL');
    }

    const result = await cloudinary.uploader.upload(input, {
        folder,
        resource_type: 'image',
        transformation: [
            { width: 800, height: 800, crop: 'limit' }, // cap dimensions
            { quality: 'auto:good' },                   // auto compress
            { fetch_format: 'auto' }                    // serve webp/avif
        ]
    });

    return result.secure_url;
};

export const deleteImage = async (publicIdOrUrl) => {
    if (!publicIdOrUrl) return;

    let publicId = publicIdOrUrl;
    if (publicIdOrUrl.startsWith('https://')) {
        const parts = publicIdOrUrl.split('/upload/');
        if (parts[1]) {
            publicId = parts[1].replace(/v\d+\//, '').replace(/\.[^.]+$/, '');
        }
    }

    await cloudinary.uploader.destroy(publicId);
};

export const uploadImages = async (inputs = [], folder = 'menu_items') => {
    const valid = inputs.filter(Boolean).slice(0, 5);
    return Promise.all(valid.map(img => uploadImage(img, folder)));
};