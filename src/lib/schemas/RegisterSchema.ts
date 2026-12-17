import { z } from "zod";

export const getRegisterSchema = (t: (key: string, options?: any) => string) =>
  z.object({
    name: z.string().min(3, t("validation.min", { count: 3 })),
    // email: isEmailRequired
    //   z.string().min(1, t("validation.required")).email(t("validation.email"))
    //   : z
    //       .string()
    //       .optional()
    //       .refine(
    //         (val) => !val || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val),
    //         { message: t("validation.email") }
    //       ),
    email: z.string().optional().or(z.literal('')).refine((value) => !value || z.string().email().safeParse(value).success, t("validation.email")),
    codeCountry: z.string().optional().or(z.literal('')),
    phone: z.string().optional().or(z.literal('')),
    parentNumber: z.string().optional().or(z.literal('')),
    rankId: z.string().min(1, t("validation.required")),
    stageId: z.string().optional(),
    birth_date: z
      .string()
      .refine((val) => val !== "", { message: t("validation.required") }),
    gender: z.string().min(1, t("validation.required")),
    country: z.string().min(1, t("validation.required")),
    password: z.string()
      .min(8, t("validation.passwordMin"))
      .regex(/[a-z]/, t("validation.passwordLowercase"))
      .regex(/[A-Z]/, t("validation.passwordUppercase"))
      .regex(/[0-9]/, t("validation.passwordNumber"))
      .regex(/[@$!%*?&^#]/, t("validation.passwordSpecial")),
    plan_id: z.string().optional(),
    image: z
      .union([z.instanceof(File), z.string()])
      .optional()
      .nullable()
      .refine((file) => {
        if (!file || typeof file === "string") return true;
        return file.size <= 5 * 1024 * 1024;
      }, t("validation.imageMax"))
      .refine((file) => {
        if (!file || typeof file === "string") return true;
        return ["image/jpeg", "image/jpg", "image/png", "image/webp"].includes(file.type);
      }, t("validation.imageFormat")),
  })
  .superRefine((data, ctx) => {
    const { codeCountry, phone, parentNumber } = data;

    if (!data.email?.trim() && !phone?.trim()) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: t("validation.required"), path: ["phone"] });
    }
    
    // Check if phone only contains digits
    if (phone && !/^[0-9]+$/.test(phone)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: t("validation.invalidPhone"),
        path: ["phone"],
      });
      return;
    }

    if (parentNumber) {
      if (!/^[0-9]+$/.test(parentNumber)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["parentNumber"],
        });
      } else if (codeCountry === "+20") {
        const reg = /^(01)[0125][0-9]{8}$|^(1)[0125][0-9]{8}$/;
        if (!reg.test(parentNumber)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("validation.invalidPhone"),
            path: ["parentNumber"],
          });
        }
      } else if (codeCountry === "+966" || codeCountry === "+971") {
        const reg = /^(05|5)[0-9]{8}$/;
        if (!reg.test(parentNumber)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("validation.invalidPhone"),
            path: ["parentNumber"],
          });
        }
      } else if (codeCountry === "+965") {
        const reg = /^[569][0-9]{7}$/;
        if (!reg.test(parentNumber)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: t("validation.invalidPhone"),
            path: ["parentNumber"],
          });
        }
      } else if (parentNumber.length < 7 || parentNumber.length > 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["parentNumber"],
        });
      }
    }

    if (phone && codeCountry === "+20") {
      // Egypt: starts with 01 (11 digits) or 1 (10 digits)
      const reg = /^(01)[0125][0-9]{8}$|^(1)[0125][0-9]{8}$/;
      if (!reg.test(phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["phone"],
        });
      }
    } else if (phone && codeCountry === "+966") {
      // Saudi Arabia: starts with 5 (9 digits) or 05 (10 digits)
      const reg = /^(05|5)[0-9]{8}$/;
      if (!reg.test(phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["phone"],
        });
      }
    } else if (phone && codeCountry === "+971") {
      // UAE: starts with 5 (9 digits) or 05 (10 digits)
      const reg = /^(05|5)[0-9]{8}$/;
      if (!reg.test(phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["phone"],
        });
      }
    } else if (phone && codeCountry === "+965") {
      // Kuwait: starts with 5, 6, 9 (8 digits)
      const reg = /^[569][0-9]{7}$/;
      if (!reg.test(phone)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["phone"],
        });
      }
    } else if (phone) {
      // General fallback validation
      if (phone.length < 7 || phone.length > 15) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: t("validation.invalidPhone"),
          path: ["phone"],
        });
      }
    }
  });

export type RegisterInput = z.infer<ReturnType<typeof getRegisterSchema>>;
