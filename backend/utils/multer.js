import multer from 'multer';

// Store file in memory — we pass the buffer directly to Cloudinary
const storage = multer.memoryStorage();

// Per-file limit: 5MB for image uploads
export const logoUpload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowed.includes(file.mimetype)) {
            return cb(new Error('Only JPEG, PNG, and WebP images are allowed.'));
        }
        cb(null, true);
    }
}).single('logo');
