import express from "express";
import validate from "../../middleware/validate.js";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerIdSchema,
  customerListSchema,
} from "../../validator/admin/customerSchema.js";
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  deleteCustomer,
} from "../../services/admin/customerService.js";
import { NotFoundError } from "../../errors/AppError.js";
const router = express.Router();

router.post("/", validate(createCustomerSchema), async (req, res, next) => {
  try {
    const customer = await createCustomer(req.validated.body);

    return res.status(200).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/", validate(customerListSchema), async (req, res, next) => {
  try {
    const { page, limit } = req.validated.query;
    const result = await getCustomers(page, limit);

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

router.get("/:id", validate(customerIdSchema), async (req, res, next) => {
  try {
    const customer = await getCustomerById(req.validated.params.id);
    if (!customer) {
      throw new NotFoundError("Customer not found");
    }

    return res.status(201).json({
      success: true,
      data: customer,
    });
  } catch (error) {
    next(error);
  }
});
