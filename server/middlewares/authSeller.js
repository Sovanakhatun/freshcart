import jwt from 'jsonwebtoken';

const authSeller = async (req, res, next) => {
    const { sellerToken } = req.cookies;
    console.log("All Cookies:", req.cookies);

    if (!sellerToken) {
        return res.json({ success: false, message: 'Not Authorized' });
    }

    try {
        const tokenDecode = jwt.verify(sellerToken, process.env.JWT_SECRET);
        console.log("Token-er email:", tokenDecode.email);
        console.log("Env-er email:", process.env.SELLER_EMAIL);
        if (tokenDecode.email === process.env.SELLER_EMAIL) {
            next();
        } else {
            return res.json({ success: false, message: 'Not Authorized' });
        }
    } catch (error) {
        console.log("JWT Error:", error.message);
        res.json({ success: false, message: error.message+error.log});
    }
};

export default authSeller;