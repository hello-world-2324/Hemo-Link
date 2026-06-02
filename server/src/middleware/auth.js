import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { loadUserContext } from "../utils/scope.js";

function getBearerToken(req) {
  const h = req.headers.authorization || "";
  const [type, token] = h.split(" ");
  if (type !== "Bearer" || !token) return null;
  return token;
}

export function requireAuth(roles) {
  return async (req, res, next) => {
    try {
      const token = getBearerToken(req);
      if (!token) return res.status(401).json({ message: "Unauthorized" });

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(payload.sub).lean();
      if (!user) return res.status(401).json({ message: "Unauthorized" });

      if (roles && roles.length && !roles.includes(user.role)) {
        return res.status(403).json({ message: "Forbidden" });
      }

      req.user = await loadUserContext(user);
      next();
    } catch {
      return res.status(401).json({ message: "Unauthorized" });
    }
  };
}
