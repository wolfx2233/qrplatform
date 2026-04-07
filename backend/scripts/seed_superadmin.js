import models from '../models/index.js';
import bcrypt from 'bcryptjs';

const { User } = models;

const createDefaultSuperAdmin = async () => {
    try {
        const email = 'superadmin@system.com';
        const backupEmail = 'testpanel@gmail.com';
        const password = 'masterpassword123';

        const existing = await User.findOne({ where: { email } });
        const existingBackup = await User.findOne({ where: { email: backupEmail } });

        const hashedPassword = await bcrypt.hash(password, 12);

        if (existing) {
            existing.password = hashedPassword;
            existing.role = 'SUPER_ADMIN';
            await existing.save();
            console.log(`Updated existing Super Admin: ${email}`);
        } else {
            await User.create({
                name: 'System Master',
                email: email,
                password: hashedPassword,
                role: 'SUPER_ADMIN'
            });
            console.log(`Created new Super Admin: ${email}`);
        }

        if (existingBackup) {
            existingBackup.password = hashedPassword;
            existingBackup.role = 'SUPER_ADMIN';
            await existingBackup.save();
            console.log(`Updated existing Backup Super Admin: ${backupEmail}`);
        } else {
            await User.create({
                name: 'Raj Backup',
                email: backupEmail,
                password: hashedPassword,
                role: 'SUPER_ADMIN'
            });
            console.log(`Created new Backup Super Admin: ${backupEmail}`);
        }

        console.log('-----------------------------------');
        console.log(`MASTER EMAIL: ${email}`);
        console.log(`SECURITY KEY: ${password}`);
        console.log('-----------------------------------');

    } catch (err) {
        console.error("Error creating Super Admin:", err);
    } finally {
        process.exit();
    }
};

createDefaultSuperAdmin();
