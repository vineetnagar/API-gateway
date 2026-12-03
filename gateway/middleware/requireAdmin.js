import { UnauthorizedError } from "../errors/AppError.js";

const requireAdmin = (req, res, next) => {
  const secret = process.env.ADMIN_SECRET;

  if (!secret || req.get("x-admin-secret") !== secret) {
    return next(new UnauthorizedError("Invalid admin secret"));
  }

  next();
};

export default requireAdmin;
