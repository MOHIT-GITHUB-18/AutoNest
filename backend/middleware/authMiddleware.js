
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    try {
        const token = req.headers.authorization.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.userId = decoded.userId;
        req.userRole = decoded.role;

        next();

    } catch (error) {
        res.status(401).json({
            message: "Please login first"
        });
    }
};

module.exports = authMiddleware;
