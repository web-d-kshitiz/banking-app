import { z } from "zod";

export const insertAccountSchema = z.object({
accNo: z.coerce.number().positive({ message: "Account number must be positive" }),
  name: z.string().min(3, { message: "Name must be at least 3 characters" }),
  accType: z.enum(["Savings", "Current"], { message: "Invalid account type" }),
  balance: z.string().refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) >= 0, {
    message: "Balance must be a non-negative number",
  }),
});

export const depositWithdrawSchema = z.object({
  accNo: z.coerce.number().positive(),
  amount: z.coerce.number().positive(),
});

export const transferSchema = z.object({
  fromAccNo: z.coerce.number().positive(),
  toAccNo: z.coerce.number().positive(),
  amount: z.coerce.number().positive(),
});

export const searchSchema = z.object({
  searchName: z.string().min(1),
});

export const deleteAccountSchema = z.object({
  accNo: z.number().positive(),
});