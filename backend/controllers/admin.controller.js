import models from '../models/index.js';
import { successResponse, forbiddenResponse, errorResponse } from '../utils/response.js';

const { User } = models; 

export const getCurrentAdmin = async (req, res) => {
    try {
        const dbUser = await User.findByPk(req.user.id);

        if (!dbUser || !['SUPER_ADMIN', 'RESTAURANT_ADMIN'].includes(dbUser.role)) {
            return forbiddenResponse(res, 'Access denied');
        }

        return successResponse(res, 'Admin verified', {
            id: dbUser.id,
            name: dbUser.name, 
            email: dbUser.email,
            role: dbUser.role
        });
    } catch (error) {
        console.error("Error fetching current admin:", error);
        return errorResponse(res, 'Server error while verifying admin');
    }
};