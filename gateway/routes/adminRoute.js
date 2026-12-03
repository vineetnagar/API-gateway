import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import {
  getApiKeys,
  getApiKeyById,
  updateApiKey,
  revokeApiKey,
} from "../services/admin/keyService.js";
import { generateApiKey } from "../services/KeyService.js";
import { updateApiKeySchema } from "../validator/admin/keySchema.js";
import validate from "../middleware/validate.js";
import requireAdmin from "../middleware/requireAdmin.js";
import {
  createRoute,
  getRoutes,
  getRouteById,
  updateRoute,
  deleteRoute,
} from "../services/admin/routeService.js";
import {
  createRouteSchema,
  listRoutesSchema,
  getRouteByIdSchema,
  updateRouteSchema,
} from "../validator/admin/routeSchema.js";
import {
  UnauthorizedError,
  ValidationError,
  NotFoundError,
} from "../errors/AppError.js";
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../services/admin/customerService.js";

const adminRouter = Router();
adminRouter.use(requireAdmin);
const createAPIKey = async (req, res, next) => {
  try {
    const { customerId, allowedPaths } = req.body ?? {};

    if (!Number.isInteger(customerId)) {
      throw new ValidationError("customerId must be a whole number");
    }

    if (
      !Array.isArray(allowedPaths) ||
      allowedPaths.length === 0 ||
      !allowedPaths.every((p) => typeof p === "string" && p.startsWith("/"))
    ) {
      throw new ValidationError(
        "allowedPaths must be a non-empty list of paths starting with /",
      );
    }

    const customer = await prisma.customer.findUnique({
      where: { id: customerId },
    });
    if (!customer) throw new NotFoundError("Customer not found");

    const generated = generateApiKey();

    const data = {
      customerId,
      keyHash: generated.hash,
      keyPrefix: generated.prefix,
      allowedPaths,
    };

    await prisma.apiKey.create({ data });

    res.set("Cache-Control", "no-store");
    res.status(201).json({
      key: generated.key,
      prefix: generated.prefix,
      allowedPaths,
      note: "Copy this key now. You will not see it again.",
    });
  } catch (error) {
    next(error);
  }
};

adminRouter.post("/keys", createAPIKey);

adminRouter.post(
  "/routes",
  validate(createRouteSchema),
  async (req, res, next) => {
    try {
      const route = await createRoute(req.validated.body);

      return res.status(201).json({
        success: true,
        message: "Route created successfully",
        data: route,
      });
    } catch (error) {
      if (error.code === "P2002") {
        return next(new ValidationError("This route path already exists"));
      }

      next(error);
    }
  },
);

adminRouter.get("/keys", async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      throw new ValidationError("Invalid page or limit");
    }

    const result = await getApiKeys(page, limit);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/keys/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      throw new ValidationError("Invalid API key ID");
    }

    const key = await getApiKeyById(id);

    if (!key) {
      throw new NotFoundError("API key not found");
    }

    return res.status(200).json({
      success: true,
      data: key,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.patch(
  "/keys/:id",
  validate(updateApiKeySchema),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;

      const updatedKey = await updateApiKey(id, data);

      return res.status(200).json({
        success: true,
        data: updatedKey,
      });
    } catch (error) {
      if (error.code === "P2025") {
        return next(new NotFoundError("API key not found"));
      }

      next(error);
    }
  },
);

adminRouter.patch("/keys/:id/revoke", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      throw new ValidationError("Invalid API key ID");
    }

    const revokedKey = await revokeApiKey(id);

    return res.status(200).json({
      success: true,
      message: "API key revoked successfully",
      data: revokedKey,
    });
  } catch (error) {
    if (error.code === "P2025") {
      return next(new NotFoundError("API key not found"));
    }

    next(error);
  }
});

adminRouter.post("/customers", async (req, res, next) => {
  try {
    const { name, email } = req.body ?? {};

    if (
      typeof name !== "string" ||
      name.trim().length < 2 ||
      typeof email !== "string" ||
      !email.includes("@")
    ) {
      throw new ValidationError("Valid name and email are required");
    }

    const customer = await createCustomer({
      name: name.trim(),
      email: email.trim(),
    });

    return res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/customers", async (req, res, next) => {
  try {
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 10;

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      throw new ValidationError("Invalid page or limit");
    }

    const result = await getCustomers(page, limit);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get("/customers/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      throw new ValidationError("Invalid customer ID");
    }

    const customer = await getCustomerById(id);

    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.patch("/customers/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const { name, email } = req.body ?? {};

    if (!Number.isInteger(id) || id < 1) {
      throw new ValidationError("Invalid customer ID");
    }

    if (
      (name === undefined && email === undefined) ||
      (name !== undefined &&
        (typeof name !== "string" || name.trim().length < 2)) ||
      (email !== undefined &&
        (typeof email !== "string" || !email.includes("@")))
    ) {
      throw new ValidationError("Invalid customer update data");
    }

    const customer = await updateCustomer(id, {
      ...(name !== undefined && { name: name.trim() }),
      ...(email !== undefined && { email: email.trim() }),
    });

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.delete("/customers/:id", async (req, res, next) => {
  try {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id < 1) {
      throw new ValidationError("Invalid customer ID");
    }

    await deleteCustomer(id);

    return res.status(200).json({
      success: true,
      message: "Customer and associated API keys deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

adminRouter.get(
  "/routes",
  validate(listRoutesSchema),
  async (req, res, next) => {
    try {
      const { page, limit } = req.validated.query;

      const result = await getRoutes(page, limit);

      return res.status(200).json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.get(
  "/routes/:id",
  validate(getRouteByIdSchema),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;

      const route = await getRouteById(id);

      if (!route) {
        throw new NotFoundError("Route not found");
      }

      return res.status(200).json({
        success: true,
        data: route,
      });
    } catch (error) {
      next(error);
    }
  },
);

adminRouter.patch(
  "/routes/:id",
  validate(updateRouteSchema),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;
      const data = req.validated.body;

      const route = await updateRoute(id, data);

      return res.status(200).json({
        success: true,
        message: "Route updated successfully",
        data: route,
      });
    } catch (error) {
      if (error.code === "P2025") {
        return next(new NotFoundError("Route not found"));
      }

      if (error.code === "P2002") {
        return next(new ConflictError("This route path already exists"));
      }

      next(error);
    }
  },
);

adminRouter.delete(
  "/routes/:id",
  validate(getRouteByIdSchema),
  async (req, res, next) => {
    try {
      const { id } = req.validated.params;

      const deletedRoute = await deleteRoute(id);

      return res.status(200).json({
        success: true,
        message: "Route deleted successfully",
        data: deletedRoute,
      });
    } catch (error) {
      if (error.code === "P2025") {
        return next(new NotFoundError("Route not found"));
      }

      next(error);
    }
  },
);

export default adminRouter;
