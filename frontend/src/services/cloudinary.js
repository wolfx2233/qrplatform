const CLOUD_NAME   = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

/**
 * Uploads a single image directly to Cloudinary from the browser.
 * Accepts a base64 data URI or a File object.
 * Returns the secure_url string.
 */
export const uploadImageToCloudinary = async (input, folder = 'menu_items') => {
    // Already a remote URL — skip upload
    if (typeof input === 'string' && input.startsWith('https://')) {
        return input;
    }

    const formData = new FormData();
    formData.append('upload_preset', UPLOAD_PRESET);
    formData.append('folder', folder);

    if (input instanceof File) {
        formData.append('file', input);
    } else if (typeof input === 'string' && input.startsWith('data:image')) {
        formData.append('file', input);
    } else {
        throw new Error('Invalid image input');
    }

    const res = await fetch(
        `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`,
        { method: 'POST', body: formData }
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || 'Cloudinary upload failed');
    }

    const data = await res.json();
    return data.secure_url;
};

/**
 * Uploads multiple images in parallel (max 5).
 */
export const uploadImagesToCloudinary = async (inputs = [], folder = 'menu_items') => {
    const valid = inputs.filter(Boolean).slice(0, 5);
    return Promise.all(valid.map(img => uploadImageToCloudinary(img, folder)));
};