import { z } from "zod";

const phone = z.string().min(8).max(20);
const password = z.string().min(8).max(128);

export const registerSchema = z.object({
  name: z.string().min(2).max(80),
  email: z.string().email(),
  phone: phone.optional(),
  password,
  role: z.enum(["BUYER", "AGENT"]).default("BUYER")
});

export const loginSchema = z.object({
  email: z.string().email(),
  password
});

export const agentApplicationSchema = z.object({
  yearsExperience: z.coerce.number().int().min(0).max(60),
  specialization: z.array(z.string()).min(1),
  serviceAreas: z.array(z.string()).min(1),
  reraRegistrationNo: z.string().min(3).max(80).optional().or(z.literal("")),
  companyAffiliation: z.string().max(140).optional().or(z.literal("")),
  preferredContact: z.string().max(40).default("Phone")
});

export const propertySchema = z.object({
  title: z.string().min(6).max(140),
  description: z.string().min(30).max(2500),
  price: z.coerce.number().int().positive(),
  address: z.string().min(6).max(220),
  city: z.string().min(2).max(60),
  locality: z.string().min(2).max(80),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  propertyType: z.enum(["APARTMENT", "VILLA", "PLOT", "OFFICE", "SHOP", "COMMERCIAL", "FARMHOUSE"]),
  intent: z.enum(["SALE", "RENT"]),
  bedrooms: z.coerce.number().int().min(0).max(12).optional().nullable(),
  bathrooms: z.coerce.number().int().min(0).max(12).optional().nullable(),
  balconies: z.coerce.number().int().min(0).max(8).optional().nullable(),
  parking: z.coerce.number().int().min(0).max(20).optional().nullable(),
  furnishing: z.enum(["UNFURNISHED", "SEMI_FURNISHED", "FULLY_FURNISHED"]),
  floorNumber: z.coerce.number().int().min(-2).max(150).optional().nullable(),
  totalFloors: z.coerce.number().int().min(0).max(150).optional().nullable(),
  carpetAreaSqFt: z.coerce.number().int().min(0).optional().nullable(),
  builtUpAreaSqFt: z.coerce.number().int().min(0).optional().nullable(),
  plotAreaSqFt: z.coerce.number().int().min(0).optional().nullable(),
  possessionStatus: z.enum(["READY_TO_MOVE", "UNDER_CONSTRUCTION", "NEW_LAUNCH", "RESALE"]),
  constructionStatus: z.enum(["COMPLETED", "UNDER_CONSTRUCTION", "PLANNING"]),
  ownershipType: z.enum(["FREEHOLD", "LEASEHOLD", "COOPERATIVE", "POWER_OF_ATTORNEY"]),
  reraProjectNo: z.string().max(80).optional().or(z.literal("")),
  contactName: z.string().min(2).max(80),
  contactPhone: phone,
  contactEmail: z.string().email(),
  preferredContact: z.string().max(40),
  amenities: z.array(z.string()).default([]),
  images: z.array(z.string().url()).default([]),
  submitForReview: z.boolean().default(false)
});

export const inquirySchema = z.object({
  message: z.string().min(8).max(1000),
  type: z.enum(["MESSAGE", "CALLBACK", "VISIT"]).default("MESSAGE"),
  phone: phone.optional(),
  preferredDate: z.string().optional()
});

export const approvalSchema = z.object({
  decision: z.enum(["APPROVED", "REJECTED", "SUSPENDED"]),
  note: z.string().max(1000).optional(),
  verified: z.boolean().optional(),
  featured: z.boolean().optional(),
  companyApproved: z.boolean().optional()
});
