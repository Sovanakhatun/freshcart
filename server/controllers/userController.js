import User from "../models/User.js";
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { sendWelcomeEmail } from '../configs/mailer.js';


//Register User: /api/user/register
export const register = async (req, res)=>{
    try{
        const {name,email,password} = req.body;

        if(!name || !email || !password){
            return res.json({success: false, message: 'Missing Details'})
        }

        const existingUser = await User.findOne({email})

        if(existingUser)
            return res.json({success: false, message: 'User Already Exists'})

        const hashedPassword = await bcrypt.hash(password, 10)

        const user = await User.create({name,email,password: hashedPassword})

        try {
            await sendWelcomeEmail(user);
        } catch (emailError) {
            console.error('Welcome email failed:', emailError.message);
        }

        const token =jwt.sign({id: user._id},process.env.JWT_SECRET, {expiresIn:'7d'});

        res.cookie('token', token, {
            httpOnly: true, //Prevent Javascript to access cookie
            secure: process.env.NODE_ENV === 'production', //Use secure cookies in production
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict', //CSRF protection 
            maxAge: 7 * 24 * 60 * 60 * 1000, // cookie expiration time
        })
        return res.json({
            success: true,
            message: 'Account created successfully',
            user: {
                _id: user._id,
                email: user.email,
                name: user.name,
                cartItems: user.cartItems || {}
            }
        })
    }catch (error){
        console.log(error.message);
        res.json({success: false, message: error.message});

    }
}

// Login User: /api/user/login

export const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.json({success: false, message: 'Email and password are required'});

        const user = await User.findOne({email});

        if (!user){
            return res.json({success: false, message: 'Invalid email or password'});
        }

        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch)
            return res.json({success: false, message: 'Invalid email or password'});

        const token = jwt.sign({id: user._id}, process.env.JWT_SECRET, {expiresIn: '7d'});

        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000,
        })

        return res.json({
            success: true,
            user: {
                _id: user._id,
                email: user.email,
                name: user.name,
                cartItems: user.cartItems || {}
            }
        })
    } catch (error) {
         console.log(error.message);
        res.json({success: false, message: error.message});

    }
}

// Check Auth : /api/user/is-auth
export const isAuth = async (req, res) => {
    try {
        const userId = req.userId;

        if (!userId) {
            return res.status(401).json({ success: false, message: 'Not Authorized' });
        }

        const user = await User.findById(userId).select("-password")
        return res.json({ success: true, user })

    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}

// Update the authenticated user's profile.
export const updateProfile = async (req, res) => {
    try {
        const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
        const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
        if (!name || !email || !email.includes('@')) {
            return res.json({ success: false, message: 'Name and email are required' });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        user.name = name;
        user.email = email;
        await user.save();

        return res.json({
            success: true,
            message: 'Profile updated successfully',
            user: { _id: user._id, name: user.name, email: user.email, cartItems: user.cartItems || {} },
        });
    } catch (error) {
        const message = error.code === 11000 ? 'That email is already in use' : error.message;
        return res.json({ success: false, message });
    }
}

// Change the authenticated user's password after verifying the current password.
export const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body || {};
        if (typeof currentPassword !== 'string' || typeof newPassword !== 'string' || !currentPassword || !newPassword) {
            return res.json({ success: false, message: 'Current and new passwords are required' });
        }
        if (newPassword.length < 8) {
            return res.json({ success: false, message: 'New password must be at least 8 characters' });
        }

        const user = await User.findById(req.userId);
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const currentPasswordMatches = await bcrypt.compare(currentPassword, user.password);
        if (!currentPasswordMatches) {
            return res.json({ success: false, message: 'Current password is incorrect' });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        await user.save();
        return res.json({ success: true, message: 'Password changed successfully' });
    } catch (error) {
        return res.json({ success: false, message: error.message });
    }
}

// Logout User : /api/user/logout

export const logout = async (req, res) => {
    try {
        res.clearCookie('token', {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'strict',
        });
        return res.json({ success: true, message: "Logged Out" })
    } catch (error) {
        console.log(error.message);
        res.json({ success: false, message: error.message });
    }
}