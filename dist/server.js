
      import { createRequire } from 'module';
      const require = createRequire(import.meta.url);
    
var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/app.ts
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";

// src/app/config/index.ts
import path from "path";
import process2, { env } from "process";
import dotenv from "dotenv";
var envPath = path.join(process2.cwd(), "/.env");
dotenv.config({ path: envPath, quiet: true });
var config_default = {
  environment: env.ENVIRONMENT,
  port: env.PORT,
  frontend_url: env.FRONTEND_URL || "http://localhost:3000",
  database_url: env.DATABASE_URL,
  bcrypt_salt_rounds: env.BCRYPT_SALT_ROUNDS,
  // JWT credentials
  jwt_access_secret: env.JWT_ACCESS_SECRET,
  jwt_access_time: env.JWT_ACCESS_TIME,
  jwt_refresh_secret: env.JWT_REFRESH_SECRET,
  jwt_refresh_time: env.JWT_REFRESH_TIME,
  // cloudinary credentials
  cloudinary_cloud_name: env.CLOUDINARY_CLOUD_NAME,
  cloudinary_api_key: env.CLOUDINARY_API_KEY,
  cloudinary_api_secret: env.CLOUDINARY_API_SECRET,
  // redis credentials
  redis_username: env.REDIS_USERNAME,
  redis_password: env.REDIS_PASSWORD,
  redis_host: env.REDIS_HOST,
  redis_port: env.REDIS_PORT,
  // nodemailer credentials
  email_sender: env.EMAIL_SENDER,
  google_app_password: env.GOOGLE_APP_PASSWORD,
  // google oauth (ID token audience for POST /api/v1/auth/google)
  google_client_id: env.GOOGLE_CLIENT_ID,
  // platform admin credentials
  admin_name: env.ADMIN_NAME,
  admin_email: env.ADMIN_EMAIL,
  admin_password: env.ADMIN_PASSWORD,
  // stripe
  stripe_secret_key: env.STRIPE_SECRET_KEY,
  stripe_webhook_secret: env.STRIPE_WEBHOOK_SECRET
};

// src/app/middlewares/globalErrorHandler.ts
import status from "http-status";
import jwt from "jsonwebtoken";
import { ZodError } from "zod";

// generated/prisma/client.ts
import "process";
import * as path2 from "path";
import { fileURLToPath } from "url";
import "@prisma/client/runtime/client";

// generated/prisma/enums.ts
var Role = {
  ADMIN: "ADMIN",
  STUDENT: "STUDENT",
  INSTRUCTOR: "INSTRUCTOR"
};

// generated/prisma/internal/class.ts
import * as runtime from "@prisma/client/runtime/client";
var config = {
  "previewFeatures": [
    "partialIndexes"
  ],
  "clientVersion": "7.10.0",
  "engineVersion": "0edf323efd1d98336f3f0a68684b56f689b900d3",
  "activeProvider": "postgresql",
  "inlineSchema": 'model Course {\n  id          String   @id @default(uuid())\n  title       String\n  description String\n  category    String\n  price       Decimal  @db.Decimal(10, 2)\n  capacity    Int\n  seatsTaken  Int      @default(0) @map("seats_taken")\n  startDate   DateTime @map("start_date")\n  imageUrl    String?  @map("image_url")\n\n  imagePublicId String? @map("image_public_id")\n\n  instructorId String @map("instructor_id")\n  instructor   User   @relation("CourseInstructor", fields: [instructorId], references: [id], onDelete: Restrict)\n\n  enrollments Enrollment[]\n  reviews     Review[]\n\n  createdAt DateTime @default(now()) @map("created_at")\n  updatedAt DateTime @updatedAt @map("updated_at")\n\n  @@index([instructorId])\n  @@index([category])\n  @@index([startDate])\n  @@map("courses")\n}\n\nmodel Enrollment {\n  id        String           @id @default(uuid())\n  studentId String           @map("student_id")\n  courseId  String           @map("course_id")\n  amount    Decimal          @db.Decimal(10, 2)\n  status    EnrollmentStatus @default(PENDING)\n\n  // Stripe Checkout Session id \u2014 one unique transaction per enrollment attempt\n  transactionId String? @unique @map("transaction_id")\n\n  // Stripe PaymentIntent id, stored after the payment has been verified\n  valId String? @map("val_id")\n\n  paidAt DateTime? @map("paid_at")\n\n  student User   @relation(fields: [studentId], references: [id], onDelete: Restrict)\n  course  Course @relation(fields: [courseId], references: [id], onDelete: Restrict)\n\n  createdAt DateTime @default(now()) @map("created_at")\n  updatedAt DateTime @updatedAt @map("updated_at")\n\n  // One active (non-cancelled) enrollment per student and course.\n  // Cancelled rows stay as history so a student can enroll again later.\n  @@unique([studentId, courseId], where: { status: { not: "CANCELLED" } })\n  @@index([studentId])\n  @@index([courseId])\n  @@index([status, createdAt])\n  @@map("enrollments")\n}\n\nenum Providers {\n  GOOGLE\n  CREDENTIALS\n}\n\nenum Role {\n  ADMIN\n  STUDENT\n  INSTRUCTOR\n}\n\nenum EnrollmentStatus {\n  PENDING\n  PAID\n  APPROVED\n  COMPLETED\n  CANCELLED\n}\n\nmodel Review {\n  id        String @id @default(uuid())\n  studentId String @map("student_id")\n  courseId  String @map("course_id")\n  rating    Int\n  comment   String\n\n  student User   @relation(fields: [studentId], references: [id], onDelete: Restrict)\n  course  Course @relation(fields: [courseId], references: [id], onDelete: Restrict)\n\n  createdAt DateTime @default(now()) @map("created_at")\n  updatedAt DateTime @updatedAt @map("updated_at")\n\n  // A student can review a course only once.\n  @@unique([studentId, courseId])\n  @@index([courseId])\n  @@map("reviews")\n}\n\ngenerator client {\n  provider        = "prisma-client"\n  output          = "../../generated/prisma"\n  previewFeatures = ["partialIndexes"]\n}\n\ndatasource db {\n  provider = "postgresql"\n}\n\nmodel User {\n  id           String  @id @default(uuid())\n  name         String\n  email        String  @unique\n  passwordHash String? @map("password_hash")\n\n  googleId String? @unique @map("google_id")\n\n  avatarUrl      String? @map("avatar_url")\n  avatarPublicId String? @map("avatar_public_id")\n\n  role       Role      @default(STUDENT)\n  provider   Providers @default(CREDENTIALS)\n  isBlocked  Boolean   @default(false) @map("is_blocked")\n  isVerified Boolean   @default(false) @map("is_verified")\n\n  lastLoginAt DateTime? @map("last_login_at")\n\n  taughtCourses Course[]     @relation("CourseInstructor")\n  enrollments   Enrollment[]\n  reviews       Review[]\n\n  createdAt DateTime @default(now()) @map("created_at")\n  updatedAt DateTime @updatedAt @map("updated_at")\n\n  @@index([role])\n  @@map("users")\n}\n',
  "runtimeDataModel": {
    "models": {},
    "enums": {},
    "types": {}
  },
  "parameterizationSchema": {
    "strings": [],
    "graph": ""
  }
};
config.runtimeDataModel = JSON.parse('{"models":{"Course":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"title","kind":"scalar","type":"String"},{"name":"description","kind":"scalar","type":"String"},{"name":"category","kind":"scalar","type":"String"},{"name":"price","kind":"scalar","type":"Decimal"},{"name":"capacity","kind":"scalar","type":"Int"},{"name":"seatsTaken","kind":"scalar","type":"Int","dbName":"seats_taken"},{"name":"startDate","kind":"scalar","type":"DateTime","dbName":"start_date"},{"name":"imageUrl","kind":"scalar","type":"String","dbName":"image_url"},{"name":"imagePublicId","kind":"scalar","type":"String","dbName":"image_public_id"},{"name":"instructorId","kind":"scalar","type":"String","dbName":"instructor_id"},{"name":"instructor","kind":"object","type":"User","relationName":"CourseInstructor"},{"name":"enrollments","kind":"object","type":"Enrollment","relationName":"CourseToEnrollment"},{"name":"reviews","kind":"object","type":"Review","relationName":"CourseToReview"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"}],"dbName":"courses","schema":null},"Enrollment":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String","dbName":"student_id"},{"name":"courseId","kind":"scalar","type":"String","dbName":"course_id"},{"name":"amount","kind":"scalar","type":"Decimal"},{"name":"status","kind":"enum","type":"EnrollmentStatus"},{"name":"transactionId","kind":"scalar","type":"String","dbName":"transaction_id"},{"name":"valId","kind":"scalar","type":"String","dbName":"val_id"},{"name":"paidAt","kind":"scalar","type":"DateTime","dbName":"paid_at"},{"name":"student","kind":"object","type":"User","relationName":"EnrollmentToUser"},{"name":"course","kind":"object","type":"Course","relationName":"CourseToEnrollment"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"}],"dbName":"enrollments","schema":null},"Review":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"studentId","kind":"scalar","type":"String","dbName":"student_id"},{"name":"courseId","kind":"scalar","type":"String","dbName":"course_id"},{"name":"rating","kind":"scalar","type":"Int"},{"name":"comment","kind":"scalar","type":"String"},{"name":"student","kind":"object","type":"User","relationName":"ReviewToUser"},{"name":"course","kind":"object","type":"Course","relationName":"CourseToReview"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"}],"dbName":"reviews","schema":null},"User":{"fields":[{"name":"id","kind":"scalar","type":"String"},{"name":"name","kind":"scalar","type":"String"},{"name":"email","kind":"scalar","type":"String"},{"name":"passwordHash","kind":"scalar","type":"String","dbName":"password_hash"},{"name":"googleId","kind":"scalar","type":"String","dbName":"google_id"},{"name":"avatarUrl","kind":"scalar","type":"String","dbName":"avatar_url"},{"name":"avatarPublicId","kind":"scalar","type":"String","dbName":"avatar_public_id"},{"name":"role","kind":"enum","type":"Role"},{"name":"provider","kind":"enum","type":"Providers"},{"name":"isBlocked","kind":"scalar","type":"Boolean","dbName":"is_blocked"},{"name":"isVerified","kind":"scalar","type":"Boolean","dbName":"is_verified"},{"name":"lastLoginAt","kind":"scalar","type":"DateTime","dbName":"last_login_at"},{"name":"taughtCourses","kind":"object","type":"Course","relationName":"CourseInstructor"},{"name":"enrollments","kind":"object","type":"Enrollment","relationName":"EnrollmentToUser"},{"name":"reviews","kind":"object","type":"Review","relationName":"ReviewToUser"},{"name":"createdAt","kind":"scalar","type":"DateTime","dbName":"created_at"},{"name":"updatedAt","kind":"scalar","type":"DateTime","dbName":"updated_at"}],"dbName":"users","schema":null}},"enums":{},"types":{}}');
config.parameterizationSchema = {
  strings: JSON.parse('["where","orderBy","cursor","taughtCourses","student","course","enrollments","reviews","_count","instructor","Course.findUnique","Course.findUniqueOrThrow","Course.findFirst","Course.findFirstOrThrow","Course.findMany","data","Course.createOne","Course.createMany","Course.createManyAndReturn","Course.updateOne","Course.updateMany","Course.updateManyAndReturn","create","update","Course.upsertOne","Course.deleteOne","Course.deleteMany","having","_avg","_sum","_min","_max","Course.groupBy","Course.aggregate","Enrollment.findUnique","Enrollment.findUniqueOrThrow","Enrollment.findFirst","Enrollment.findFirstOrThrow","Enrollment.findMany","Enrollment.createOne","Enrollment.createMany","Enrollment.createManyAndReturn","Enrollment.updateOne","Enrollment.updateMany","Enrollment.updateManyAndReturn","Enrollment.upsertOne","Enrollment.deleteOne","Enrollment.deleteMany","Enrollment.groupBy","Enrollment.aggregate","Review.findUnique","Review.findUniqueOrThrow","Review.findFirst","Review.findFirstOrThrow","Review.findMany","Review.createOne","Review.createMany","Review.createManyAndReturn","Review.updateOne","Review.updateMany","Review.updateManyAndReturn","Review.upsertOne","Review.deleteOne","Review.deleteMany","Review.groupBy","Review.aggregate","User.findUnique","User.findUniqueOrThrow","User.findFirst","User.findFirstOrThrow","User.findMany","User.createOne","User.createMany","User.createManyAndReturn","User.updateOne","User.updateMany","User.updateManyAndReturn","User.upsertOne","User.deleteOne","User.deleteMany","User.groupBy","User.aggregate","AND","OR","NOT","id","name","email","passwordHash","googleId","avatarUrl","avatarPublicId","Role","role","Providers","provider","isBlocked","isVerified","lastLoginAt","createdAt","updatedAt","equals","in","notIn","lt","lte","gt","gte","not","contains","startsWith","endsWith","every","some","none","studentId","courseId","rating","comment","amount","EnrollmentStatus","status","transactionId","valId","paidAt","title","description","category","price","capacity","seatsTaken","startDate","imageUrl","imagePublicId","instructorId","studentId_courseId","is","isNot","connectOrCreate","upsert","createMany","set","disconnect","delete","connect","updateMany","deleteMany","increment","decrement","multiply","divide"]'),
  graph: "sQIpQBMGAACQAQAgBwAAkQEAIAkAAKEBACBSAACnAQAwUwAAAwAQVAAApwEAMFUBAAAAAWNAAI4BACFkQACOAQAhfQEAiAEAIX4BAIgBACF_AQCIAQAhgAEQAKUBACGBAQIAoAEAIYIBAgCgAQAhgwFAAI4BACGEAQEAiQEAIYUBAQCJAQAhhgEBAIgBACEBAAAAAQAgEwYAAJABACAHAACRAQAgCQAAoQEAIFIAAKcBADBTAAADABBUAACnAQAwVQEAiAEAIWNAAI4BACFkQACOAQAhfQEAiAEAIX4BAIgBACF_AQCIAQAhgAEQAKUBACGBAQIAoAEAIYIBAgCgAQAhgwFAAI4BACGEAQEAiQEAIYUBAQCJAQAhhgEBAIgBACEFBgAA_wEAIAcAAIACACAJAACSAgAghAEAAKgBACCFAQAAqAEAIAMAAAADACABAAAEADACAAABACAPBAAAoQEAIAUAAKIBACBSAACkAQAwUwAABgAQVAAApAEAMFUBAIgBACFjQACOAQAhZEAAjgEAIXMBAIgBACF0AQCIAQAhdxAApQEAIXkAAKYBeSJ6AQCJAQAhewEAiQEAIXxAAI0BACEFBAAAkgIAIAUAAJMCACB6AACoAQAgewAAqAEAIHwAAKgBACAQBAAAoQEAIAUAAKIBACBSAACkAQAwUwAABgAQVAAApAEAMFUBAAAAAWNAAI4BACFkQACOAQAhcwEAiAEAIXQBAIgBACF3EAClAQAheQAApgF5InoBAAAAAXsBAIkBACF8QACNAQAhhwEAAKMBACADAAAABgAgAQAABwAwAgAACAAgDAQAAKEBACAFAACiAQAgUgAAnwEAMFMAAAoAEFQAAJ8BADBVAQCIAQAhY0AAjgEAIWRAAI4BACFzAQCIAQAhdAEAiAEAIXUCAKABACF2AQCIAQAhAgQAAJICACAFAACTAgAgDQQAAKEBACAFAACiAQAgUgAAnwEAMFMAAAoAEFQAAJ8BADBVAQAAAAFjQACOAQAhZEAAjgEAIXMBAIgBACF0AQCIAQAhdQIAoAEAIXYBAIgBACGHAQAAngEAIAMAAAAKACABAAALADACAAAMACABAAAAAwAgAQAAAAYAIAEAAAAKACADAAAABgAgAQAABwAwAgAACAAgAwAAAAoAIAEAAAsAMAIAAAwAIAEAAAAGACABAAAACgAgAQAAAAEAIAMAAAADACABAAAEADACAAABACADAAAAAwAgAQAABAAwAgAAAQAgAwAAAAMAIAEAAAQAMAIAAAEAIBAGAAD5AQAgBwAA-gEAIAkAAJECACBVAQAAAAFjQAAAAAFkQAAAAAF9AQAAAAF-AQAAAAF_AQAAAAGAARAAAAABgQECAAAAAYIBAgAAAAGDAUAAAAABhAEBAAAAAYUBAQAAAAGGAQEAAAABAQ8AABkAIA1VAQAAAAFjQAAAAAFkQAAAAAF9AQAAAAF-AQAAAAF_AQAAAAGAARAAAAABgQECAAAAAYIBAgAAAAGDAUAAAAABhAEBAAAAAYUBAQAAAAGGAQEAAAABAQ8AABsAMAEPAAAbADAQBgAA4AEAIAcAAOEBACAJAACQAgAgVQEArAEAIWNAALIBACFkQACyAQAhfQEArAEAIX4BAKwBACF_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-AQAgBgAA_wEAIAcAAIACACBYAACoAQAgWQAAqAEAIFoAAKgBACBbAACoAQAgYgAAqAEAIAMAAABZACABAABaADACAABWACADAAAAWQAgAQAAWgAwAgAAVgAgAwAAAFkAIAEAAFoAMAIAAFYAIBEDAAD7AQAgBgAA_AEAIAcAAP0BACBVAQAAAAFWAQAAAAFXAQAAAAFYAQAAAAFZAQAAAAFaAQAAAAFbAQAAAAFdAAAAXQJfAAAAXwJgIAAAAAFhIAAAAAFiQAAAAAFjQAAAAAFkQAAAAAEBDwAAXgAgDlUBAAAAAVYBAAAAAVcBAAAAAVgBAAAAAVkBAAAAAVoBAAAAAVsBAAAAAV0AAABdAl8AAABfAmAgAAAAAWEgAAAAAWJAAAAAAWNAAAAAAWRAAAAAAQEPAABgADABDwAAYAAwEQMAALMBACAGAAC0AQAgBwAAtQEAIFUBAKwBACFWAQCsAQAhVwEArAEAIVgBAK0BACFZAQCtAQAhWgEArQEAIVsBAK0BACFdAACuAV0iXwAArwFfImAgALABACFhIACwAQAhYkAAsQEAIWNAALIBACFkQACyAQAhAgAAAFYAIA8AAGMAIA5VAQCsAQAhVgEArAEAIVcBAKwBACFYAQCtAQAhWQEArQEAIVoBAK0BACFbAQCtAQAhXQAArgFdIl8AAK8BXyJgIACwAQAhYSAAsAEAIWJAALEBACFjQACyAQAhZEAAsgEAIQIAAABZACAPAABlACACAAAAWQAgDwAAZQAgAwAAAFYAIBYAAF4AIBcAAGMAIAEAAABWACABAAAAWQAgCAgAAKkBACAeAACrAQAgHwAAqgEAIFgAAKgBACBZAACoAQAgWgAAqAEAIFsAAKgBACBiAACoAQAgEVIAAG8AMFMAAGwAEFQAAG8AMFUBAHAAIVYBAHAAIVcBAHAAIVgBAHEAIVkBAHEAIVoBAHEAIVsBAHEAIV0AAHJdIl8AAHNfImAgAHQAIWEgAHQAIWJAAHUAIWNAAHYAIWRAAHYAIQMAAABZACABAABrADAbAABsACADAAAAWQAgAQAAWgAwAgAAVgAgEVIAAG8AMFMAAGwAEFQAAG8AMFUBAHAAIVYBAHAAIVcBAHAAIVgBAHEAIVkBAHEAIVoBAHEAIVsBAHEAIV0AAHJdIl8AAHNfImAgAHQAIWEgAHQAIWJAAHUAIWNAAHYAIWRAAHYAIQ4IAAB4ACAeAACGAQAgHwAAhgEAIGUBAAAAAWYBAAAABGcBAAAABGgBAAAAAWkBAAAAAWoBAAAAAWsBAAAAAWwBAIUBACFtAQAAAAFuAQAAAAFvAQAAAAEOCAAAewAgHgAAhAEAIB8AAIQBACBlAQAAAAFmAQAAAAVnAQAAAAVoAQAAAAFpAQAAAAFqAQAAAAFrAQAAAAFsAQCDAQAhbQEAAAABbgEAAAABbwEAAAABBwgAAHgAIB4AAIIBACAfAACCAQAgZQAAAF0CZgAAAF0IZwAAAF0IbAAAgQFdIgcIAAB4ACAeAACAAQAgHwAAgAEAIGUAAABfAmYAAABfCGcAAABfCGwAAH9fIgUIAAB4ACAeAAB-ACAfAAB-ACBlIAAAAAFsIAB9ACELCAAAewAgHgAAfAAgHwAAfAAgZUAAAAABZkAAAAAFZ0AAAAAFaEAAAAABaUAAAAABakAAAAABa0AAAAABbEAAegAhCwgAAHgAIB4AAHkAIB8AAHkAIGVAAAAAAWZAAAAABGdAAAAABGhAAAAAAWlAAAAAAWpAAAAAAWtAAAAAAWxAAHcAIQsIAAB4ACAeAAB5ACAfAAB5ACBlQAAAAAFmQAAAAARnQAAAAARoQAAAAAFpQAAAAAFqQAAAAAFrQAAAAAFsQAB3ACEIZQIAAAABZgIAAAAEZwIAAAAEaAIAAAABaQIAAAABagIAAAABawIAAAABbAIAeAAhCGVAAAAAAWZAAAAABGdAAAAABGhAAAAAAWlAAAAAAWpAAAAAAWtAAAAAAWxAAHkAIQsIAAB7ACAeAAB8ACAfAAB8ACBlQAAAAAFmQAAAAAVnQAAAAAVoQAAAAAFpQAAAAAFqQAAAAAFrQAAAAAFsQAB6ACEIZQIAAAABZgIAAAAFZwIAAAAFaAIAAAABaQIAAAABagIAAAABawIAAAABbAIAewAhCGVAAAAAAWZAAAAABWdAAAAABWhAAAAAAWlAAAAAAWpAAAAAAWtAAAAAAWxAAHwAIQUIAAB4ACAeAAB-ACAfAAB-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-AQBwACF_AQBwACGAARAAlwEAIYEBAgCTAQAhggECAJMBACGDAUAAdgAhhAEBAHEAIYUBAQBxACGGAQEAcAAhAnMBAAAAAXQBAAAAAQwEAAChAQAgBQAAogEAIFIAAJ8BADBTAAAKABBUAACfAQAwVQEAiAEAIWNAAI4BACFkQACOAQAhcwEAiAEAIXQBAIgBACF1AgCgAQAhdgEAiAEAIQhlAgAAAAFmAgAAAARnAgAAAARoAgAAAAFpAgAAAAFqAgAAAAFrAgAAAAFsAgB4ACEWAwAAjwEAIAYAAJABACAHAACRAQAgUgAAhwEAMFMAAFkAEFQAAIcBADBVAQCIAQAhVgEAiAEAIVcBAIgBACFYAQCJAQAhWQEAiQEAIVoBAIkBACFbAQCJAQAhXQAAigFdIl8AAIsBXyJgIACMAQAhYSAAjAEAIWJAAI0BACFjQACOAQAhZEAAjgEAIYgBAABZACCJAQAAWQAgFQYAAJABACAHAACRAQAgCQAAoQEAIFIAAKcBADBTAAADABBUAACnAQAwVQEAiAEAIWNAAI4BACFkQACOAQAhfQEAiAEAIX4BAIgBACF_AQCIAQAhgAEQAKUBACGBAQIAoAEAIYIBAgCgAQAhgwFAAI4BACGEAQEAiQEAIYUBAQCJAQAhhgEBAIgBACGIAQAAAwAgiQEAAAMAIAJzAQAAAAF0AQAAAAEPBAAAoQEAIAUAAKIBACBSAACkAQAwUwAABgAQVAAApAEAMFUBAIgBACFjQACOAQAhZEAAjgEAIXMBAIgBACF0AQCIAQAhdxAApQEAIXkAAKYBeSJ6AQCJAQAhewEAiQEAIXxAAI0BACEIZRAAAAABZhAAAAAEZxAAAAAEaBAAAAABaRAAAAABahAAAAABaxAAAAABbBAAnAEAIQRlAAAAeQJmAAAAeQhnAAAAeQhsAACaAXkiEwYAAJABACAHAACRAQAgCQAAoQEAIFIAAKcBADBTAAADABBUAACnAQAwVQEAiAEAIWNAAI4BACFkQACOAQAhfQEAiAEAIX4BAIgBACF_AQCIAQAhgAEQAKUBACGBAQIAoAEAIYIBAgCgAQAhgwFAAI4BACGEAQEAiQEAIYUBAQCJAQAhhgEBAIgBACEAAAAAAY0BAQAAAAEBjQEBAAAAAQGNAQAAAF0CAY0BAAAAXwIBjQEgAAAAAQGNAUAAAAABAY0BQAAAAAELFgAA1QEAMBcAANoBADCKAQAA1gEAMIsBAADXAQAwjAEAANgBACCNAQAA2QEAMI4BAADZAQAwjwEAANkBADCQAQAA2QEAMJEBAADbAQAwkgEAANwBADALFgAAxQEAMBcAAMoBADCKAQAAxgEAMIsBAADHAQAwjAEAAMgBACCNAQAAyQEAMI4BAADJAQAwjwEAAMkBADCQAQAAyQEAMJEBAADLAQAwkgEAAMwBADALFgAAtgEAMBcAALsBADCKAQAAtwEAMIsBAAC4AQAwjAEAALkBACCNAQAAugEAMI4BAAC6AQAwjwEAALoBADCQAQAAugEAMJEBAAC8AQAwkgEAAL0BADAHBQAAxAEAIFUBAAAAAWNAAAAAAWRAAAAAAXQBAAAAAXUCAAAAAXYBAAAAAQIAAAAMACAWAADDAQAgAwAAAAwAIBYAAMMBACAXAADBAQAgAQ8AALECADANBAAAoQEAIAUAAKIBACBSAACfAQAwUwAACgAQVAAAnwEAMFUBAAAAAWNAAI4BACFkQACOAQAhcwEAiAEAIXQBAIgBACF1AgCgAQAhdgEAiAEAIYcBAACeAQAgAgAAAAwAIA8AAMEBACACAAAAvgEAIA8AAL8BACAKUgAAvQEAMFMAAL4BABBUAAC9AQAwVQEAiAEAIWNAAI4BACFkQACOAQAhcwEAiAEAIXQBAIgBACF1AgCgAQAhdgEAiAEAIQpSAAC9AQAwUwAAvgEAEFQAAL0BADBVAQCIAQAhY0AAjgEAIWRAAI4BACFzAQCIAQAhdAEAiAEAIXUCAKABACF2AQCIAQAhBlUBAKwBACFjQACyAQAhZEAAsgEAIXQBAKwBACF1AgDAAQAhdgEArAEAIQWNAQIAAAABkwECAAAAAZQBAgAAAAGVAQIAAAABlgECAAAAAQcFAADCAQAgVQEArAEAIWNAALIBACFkQACyAQAhdAEArAEAIXUCAMABACF2AQCsAQAhBRYAAKwCACAXAACvAgAgigEAAK0CACCLAQAArgIAIJABAAABACAHBQAAxAEAIFUBAAAAAWNAAAAAAWRAAAAAAXQBAAAAAXUCAAAAAXYBAAAAAQMWAACsAgAgigEAAK0CACCQAQAAAQAgCgUAANQBACBVAQAAAAFjQAAAAAFkQAAAAAF0AQAAAAF3EAAAAAF5AAAAeQJ6AQAAAAF7AQAAAAF8QAAAAAECAAAACAAgFgAA0wEAIAMAAAAIACAWAADTAQAgFwAA0QEAIAEPAACrAgAwEAQAAKEBACAFAACiAQAgUgAApAEAMFMAAAYAEFQAAKQBADBVAQAAAAFjQACOAQAhZEAAjgEAIXMBAIgBACF0AQCIAQAhdxAApQEAIXkAAKYBeSJ6AQAAAAF7AQCJAQAhfEAAjQEAIYcBAACjAQAgAgAAAAgAIA8AANEBACACAAAAzQEAIA8AAM4BACANUgAAzAEAMFMAAM0BABBUAADMAQAwVQEAiAEAIWNAAI4BACFkQACOAQAhcwEAiAEAIXQBAIgBACF3EAClAQAheQAApgF5InoBAIkBACF7AQCJAQAhfEAAjQEAIQ1SAADMAQAwUwAAzQEAEFQAAMwBADBVAQCIAQAhY0AAjgEAIWRAAI4BACFzAQCIAQAhdAEAiAEAIXcQAKUBACF5AACmAXkiegEAiQEAIXsBAIkBACF8QACNAQAhCVUBAKwBACFjQACyAQAhZEAAsgEAIXQBAKwBACF3EADPAQAheQAA0AF5InoBAK0BACF7AQCtAQAhfEAAsQEAIQWNARAAAAABkwEQAAAAAZQBEAAAAAGVARAAAAABlgEQAAAAAQGNAQAAAHkCCgUAANIBACBVAQCsAQAhY0AAsgEAIWRAALIBACF0AQCsAQAhdxAAzwEAIXkAANABeSJ6AQCtAQAhewEArQEAIXxAALEBACEFFgAApgIAIBcAAKkCACCKAQAApwIAIIsBAACoAgAgkAEAAAEAIAoFAADUAQAgVQEAAAABY0AAAAABZEAAAAABdAEAAAABdxAAAAABeQAAAHkCegEAAAABewEAAAABfEAAAAABAxYAAKYCACCKAQAApwIAIJABAAABACAOBgAA-QEAIAcAAPoBACBVAQAAAAFjQAAAAAFkQAAAAAF9AQAAAAF-AQAAAAF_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-AQAAAAF_AQAAAAGAARAAAAABgQECAAAAAYIBAgAAAAGDAUAAAAABhAEBAAAAAYUBAQAAAAEEFgAA7QEAMIoBAADuAQAwjAEAAPABACCQAQAAyQEAMAQWAADiAQAwigEAAOMBADCMAQAA5QEAIJABAAC6AQAwBBYAANUBADCKAQAA1gEAMIwBAADYAQAgkAEAANkBADAEFgAAxQEAMIoBAADGAQAwjAEAAMgBACCQAQAAyQEAMAQWAAC2AQAwigEAALcBADCMAQAAuQEAIJABAAC6AQAwAAAAAAAAAAAAAAAAAAAAAAAABRYAAJQCACAXAACXAgAgigEAAJUCACCLAQAAlgIAIJABAABWACADFgAAlAIAIIoBAACVAgAgkAEAAFYAIAgDAAD-AQAgBgAA_wEAIAcAAIACACBYAACoAQAgWQAAqAEAIFoAAKgBACBbAACoAQAgYgAAqAEAIAUGAAD_AQAgBwAAgAIAIAkAAJICACCEAQAAqAEAIIUBAACoAQAgEAYAAPwBACAHAAD9AQAgVQEAAAABVgEAAAABVwEAAAABWAEAAAABWQEAAAABWgEAAAABWwEAAAABXQAAAF0CXwAAAF8CYCAAAAABYSAAAAABYkAAAAABY0AAAAABZEAAAAABAgAAAFYAIBYAAJQCACADAAAAWQAgFgAAlAIAIBcAAJgCACASAAAAWQAgBgAAtAEAIAcAALUBACAPAACYAgAgVQEArAEAIVYBAKwBACFXAQCsAQAhWAEArQEAIVkBAK0BACFaAQCtAQAhWwEArQEAIV0AAK4BXSJfAACvAV8iYCAAsAEAIWEgALABACFiQACxAQAhY0AAsgEAIWRAALIBACEQBgAAtAEAIAcAALUBACBVAQCsAQAhVgEArAEAIVcBAKwBACFYAQCtAQAhWQEArQEAIVoBAK0BACFbAQCtAQAhXQAArgFdIl8AAK8BXyJgIACwAQAhYSAAsAEAIWJAALEBACFjQACyAQAhZEAAsgEAIRADAAD7AQAgBwAA_QEAIFUBAAAAAVYBAAAAAVcBAAAAAVgBAAAAAVkBAAAAAVoBAAAAAVsBAAAAAV0AAABdAl8AAABfAmAgAAAAAWEgAAAAAWJAAAAAAWNAAAAAAWRAAAAAAQIAAABWACAWAACZAgAgAwAAAFkAIBYAAJkCACAXAACdAgAgEgAAAFkAIAMAALMBACAHAAC1AQAgDwAAnQIAIFUBAKwBACFWAQCsAQAhVwEArAEAIVgBAK0BACFZAQCtAQAhWgEArQEAIVsBAK0BACFdAACuAV0iXwAArwFfImAgALABACFhIACwAQAhYkAAsQEAIWNAALIBACFkQACyAQAhEAMAALMBACAHAAC1AQAgVQEArAEAIVYBAKwBACFXAQCsAQAhWAEArQEAIVkBAK0BACFaAQCtAQAhWwEArQEAIV0AAK4BXSJfAACvAV8iYCAAsAEAIWEgALABACFiQACxAQAhY0AAsgEAIWRAALIBACEJVQEAAAABY0AAAAABZEAAAAABcwEAAAABdxAAAAABeQAAAHkCegEAAAABewEAAAABfEAAAAABEAMAAPsBACAGAAD8AQAgVQEAAAABVgEAAAABVwEAAAABWAEAAAABWQEAAAABWgEAAAABWwEAAAABXQAAAF0CXwAAAF8CYCAAAAABYSAAAAABYkAAAAABY0AAAAABZEAAAAABAgAAAFYAIBYAAJ8CACADAAAAWQAgFgAAnwIAIBcAAKMCACASAAAAWQAgAwAAswEAIAYAALQBACAPAACjAgAgVQEArAEAIVYBAKwBACFXAQCsAQAhWAEArQEAIVkBAK0BACFaAQCtAQAhWwEArQEAIV0AAK4BXSJfAACvAV8iYCAAsAEAIWEgALABACFiQACxAQAhY0AAsgEAIWRAALIBACEQAwAAswEAIAYAALQBACBVAQCsAQAhVgEArAEAIVcBAKwBACFYAQCtAQAhWQEArQEAIVoBAK0BACFbAQCtAQAhXQAArgFdIl8AAK8BXyJgIACwAQAhYSAAsAEAIWJAALEBACFjQACyAQAhZEAAsgEAIQZVAQAAAAFjQAAAAAFkQAAAAAFzAQAAAAF1AgAAAAF2AQAAAAEMVQEAAAABY0AAAAABZEAAAAABfQEAAAABfgEAAAABfwEAAAABgAEQAAAAAYEBAgAAAAGCAQIAAAABgwFAAAAAAYQBAQAAAAGFAQEAAAABDwcAAPoBACAJAACRAgAgVQEAAAABY0AAAAABZEAAAAABfQEAAAABfgEAAAABfwEAAAABgAEQAAAAAYEBAgAAAAGCAQIAAAABgwFAAAAAAYQBAQAAAAGFAQEAAAABhgEBAAAAAQIAAAABACAWAACmAgAgAwAAAAMAIBYAAKYCACAXAACqAgAgEQAAAAMAIAcAAOEBACAJAACQAgAgDwAAqgIAIFUBAKwBACFjQACyAQAhZEAAsgEAIX0BAKwBACF-AQCsAQAhfwEArAEAIYABEADPAQAhgQECAMABACGCAQIAwAEAIYMBQACyAQAhhAEBAK0BACGFAQEArQEAIYYBAQCsAQAhDwcAAOEBACAJAACQAgAgVQEArAEAIWNAALIBACFkQACyAQAhfQEArAEAIX4BAKwBACF_AQCsAQAhgAEQAM8BACGBAQIAwAEAIYIBAgDAAQAhgwFAALIBACGEAQEArQEAIYUBAQCtAQAhhgEBAKwBACEJVQEAAAABY0AAAAABZEAAAAABdAEAAAABdxAAAAABeQAAAHkCegEAAAABewEAAAABfEAAAAABDwYAAPkBACAJAACRAgAgVQEAAAABY0AAAAABZEAAAAABfQEAAAABfgEAAAABfwEAAAABgAEQAAAAAYEBAgAAAAGCAQIAAAABgwFAAAAAAYQBAQAAAAGFAQEAAAABhgEBAAAAAQIAAAABACAWAACsAgAgAwAAAAMAIBYAAKwCACAXAACwAgAgEQAAAAMAIAYAAOABACAJAACQAgAgDwAAsAIAIFUBAKwBACFjQACyAQAhZEAAsgEAIX0BAKwBACF-AQCsAQAhfwEArAEAIYABEADPAQAhgQECAMABACGCAQIAwAEAIYMBQACyAQAhhAEBAK0BACGFAQEArQEAIYYBAQCsAQAhDwYAAOABACAJAACQAgAgVQEArAEAIWNAALIBACFkQACyAQAhfQEArAEAIX4BAKwBACF_AQCsAQAhgAEQAM8BACGBAQIAwAEAIYIBAgDAAQAhgwFAALIBACGEAQEArQEAIYUBAQCtAQAhhgEBAKwBACEGVQEAAAABY0AAAAABZEAAAAABdAEAAAABdQIAAAABdgEAAAABBAYRAwcSBAgABgkAAgQDBQEGCQMHDQQIAAUCBAACBQABAgQAAgUAAQMDDgAGDwAHEAACBhMABxQAAAEJAAIBCQACBQgACxwADB0ADR4ADh8ADwAAAAAABQgACxwADB0ADR4ADh8ADwIEAAIFAAECBAACBQABBQgAFBwAFR0AFh4AFx8AGAAAAAAABQgAFBwAFR0AFh4AFx8AGAIEAAIFAAECBAACBQABBQgAHRwAHh0AHx4AIB8AIQAAAAAABQgAHRwAHh0AHx4AIB8AIQAAAwgAJh4AJx8AKAAAAAMIACYeACcfACgKAgELFQEMFgENFwEOGAEQGgERHAcSHQgTHwEUIQcVIgkYIwEZJAEaJQcgKAohKRAiKgMjKwMkLAMlLQMmLgMnMAMoMgcpMxEqNQMrNwcsOBItOQMuOgMvOwcwPhMxPxkyQAQzQQQ0QgQ1QwQ2RAQ3RgQ4SAc5SRo6SwQ7TQc8Ths9TwQ-UAQ_UQdAVBxBVSJCVwJDWAJEWwJFXAJGXQJHXwJIYQdJYiNKZAJLZgdMZyRNaAJOaQJPagdQbSVRbik"
};
async function decodeBase64AsWasm(wasmBase64) {
  const { Buffer: Buffer2 } = await import("buffer");
  const wasmArray = Buffer2.from(wasmBase64, "base64");
  return new WebAssembly.Module(wasmArray);
}
config.compilerWasm = {
  getRuntime: async () => await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.mjs"),
  getQueryCompilerWasmModule: async () => {
    const { wasm } = await import("@prisma/client/runtime/query_compiler_fast_bg.postgresql.wasm-base64.mjs");
    return await decodeBase64AsWasm(wasm);
  },
  importName: "./query_compiler_fast_bg.js"
};
function getPrismaClientClass() {
  return runtime.getPrismaClient(config);
}

// generated/prisma/internal/prismaNamespace.ts
var prismaNamespace_exports = {};
__export(prismaNamespace_exports, {
  AnyNull: () => AnyNull2,
  CourseScalarFieldEnum: () => CourseScalarFieldEnum,
  DbNull: () => DbNull2,
  Decimal: () => Decimal2,
  EnrollmentScalarFieldEnum: () => EnrollmentScalarFieldEnum,
  JsonNull: () => JsonNull2,
  ModelName: () => ModelName,
  NullTypes: () => NullTypes2,
  NullsOrder: () => NullsOrder,
  PrismaClientInitializationError: () => PrismaClientInitializationError2,
  PrismaClientKnownRequestError: () => PrismaClientKnownRequestError2,
  PrismaClientRustPanicError: () => PrismaClientRustPanicError2,
  PrismaClientUnknownRequestError: () => PrismaClientUnknownRequestError2,
  PrismaClientValidationError: () => PrismaClientValidationError2,
  QueryMode: () => QueryMode,
  ReviewScalarFieldEnum: () => ReviewScalarFieldEnum,
  SortOrder: () => SortOrder,
  Sql: () => Sql2,
  TransactionIsolationLevel: () => TransactionIsolationLevel,
  UserScalarFieldEnum: () => UserScalarFieldEnum,
  defineExtension: () => defineExtension,
  empty: () => empty2,
  getExtensionContext: () => getExtensionContext,
  join: () => join2,
  prismaVersion: () => prismaVersion,
  raw: () => raw2,
  sql: () => sql
});
import * as runtime2 from "@prisma/client/runtime/client";
var PrismaClientKnownRequestError2 = runtime2.PrismaClientKnownRequestError;
var PrismaClientUnknownRequestError2 = runtime2.PrismaClientUnknownRequestError;
var PrismaClientRustPanicError2 = runtime2.PrismaClientRustPanicError;
var PrismaClientInitializationError2 = runtime2.PrismaClientInitializationError;
var PrismaClientValidationError2 = runtime2.PrismaClientValidationError;
var sql = runtime2.sqltag;
var empty2 = runtime2.empty;
var join2 = runtime2.join;
var raw2 = runtime2.raw;
var Sql2 = runtime2.Sql;
var Decimal2 = runtime2.Decimal;
var getExtensionContext = runtime2.Extensions.getExtensionContext;
var prismaVersion = {
  client: "7.10.0",
  engine: "0edf323efd1d98336f3f0a68684b56f689b900d3"
};
var NullTypes2 = {
  DbNull: runtime2.NullTypes.DbNull,
  JsonNull: runtime2.NullTypes.JsonNull,
  AnyNull: runtime2.NullTypes.AnyNull
};
var DbNull2 = runtime2.DbNull;
var JsonNull2 = runtime2.JsonNull;
var AnyNull2 = runtime2.AnyNull;
var ModelName = {
  Course: "Course",
  Enrollment: "Enrollment",
  Review: "Review",
  User: "User"
};
var TransactionIsolationLevel = runtime2.makeStrictEnum({
  ReadUncommitted: "ReadUncommitted",
  ReadCommitted: "ReadCommitted",
  RepeatableRead: "RepeatableRead",
  Serializable: "Serializable"
});
var CourseScalarFieldEnum = {
  id: "id",
  title: "title",
  description: "description",
  category: "category",
  price: "price",
  capacity: "capacity",
  seatsTaken: "seatsTaken",
  startDate: "startDate",
  imageUrl: "imageUrl",
  imagePublicId: "imagePublicId",
  instructorId: "instructorId",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var EnrollmentScalarFieldEnum = {
  id: "id",
  studentId: "studentId",
  courseId: "courseId",
  amount: "amount",
  status: "status",
  transactionId: "transactionId",
  valId: "valId",
  paidAt: "paidAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var ReviewScalarFieldEnum = {
  id: "id",
  studentId: "studentId",
  courseId: "courseId",
  rating: "rating",
  comment: "comment",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var UserScalarFieldEnum = {
  id: "id",
  name: "name",
  email: "email",
  passwordHash: "passwordHash",
  googleId: "googleId",
  avatarUrl: "avatarUrl",
  avatarPublicId: "avatarPublicId",
  role: "role",
  provider: "provider",
  isBlocked: "isBlocked",
  isVerified: "isVerified",
  lastLoginAt: "lastLoginAt",
  createdAt: "createdAt",
  updatedAt: "updatedAt"
};
var SortOrder = {
  asc: "asc",
  desc: "desc"
};
var QueryMode = {
  default: "default",
  insensitive: "insensitive"
};
var NullsOrder = {
  first: "first",
  last: "last"
};
var defineExtension = runtime2.Extensions.defineExtension;

// generated/prisma/client.ts
globalThis["__dirname"] = path2.dirname(fileURLToPath(import.meta.url));
var PrismaClient = getPrismaClientClass();

// src/app/utils/appError.ts
var AppError = class extends Error {
  code;
  constructor(code, message) {
    super(message);
    this.code = code;
    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    }
  }
};
var appError_default = AppError;

// src/app/middlewares/globalErrorHandler.ts
var { JsonWebTokenError } = jwt;
var errorHandler = async (err, _, res, __) => {
  let statusCode = status.INTERNAL_SERVER_ERROR;
  let message = "";
  let errorName = "Internal Server Error";
  let errorStack;
  if (err instanceof prismaNamespace_exports.PrismaClientValidationError) {
    errorName = err.name;
    statusCode = status.BAD_REQUEST;
    message = "You have provided incorrect field type or missing fields";
    errorStack = err.stack;
  } else if (err instanceof prismaNamespace_exports.PrismaClientKnownRequestError) {
    errorName = err.name;
    statusCode = status.BAD_REQUEST;
    errorStack = err.stack;
    if (err.code === "P2002") {
      statusCode = status.CONFLICT;
      message = "Duplicate Key Error";
    } else if (err.code === "P2003") {
      message = "Foreign key constraint failed";
    } else if (err.code === "P2025") {
      statusCode = status.NOT_FOUND;
      message = "An operation failed because it depends on one or more records that were required but not found.";
    }
  } else if (err instanceof prismaNamespace_exports.PrismaClientInitializationError) {
    errorName = err.name;
    errorStack = err.stack;
    if (err.errorCode === "P1000") {
      statusCode = status.UNAUTHORIZED;
      message = "Authentication failed against database server. Please Check Your Credentials";
    } else if (err.errorCode === "P1001") {
      statusCode = status.BAD_REQUEST;
      message = "Can't reach database server";
    }
  } else if (err instanceof prismaNamespace_exports.PrismaClientUnknownRequestError) {
    errorName = err.name;
    statusCode = status.INTERNAL_SERVER_ERROR;
    message = "Error occurred during query execution";
    errorStack = err.stack;
  } else if (err instanceof ZodError) {
    statusCode = status.BAD_REQUEST;
    errorName = "ValidationError";
    errorStack = err.stack;
    const formattedIssues = err.issues.map((issue) => {
      const fieldPath = issue.path.length > 0 ? issue.path.join(".") : "field";
      return `${fieldPath}: ${issue.message}`;
    });
    message = formattedIssues.join("; ");
  } else if (err instanceof JsonWebTokenError) {
    errorName = err.name;
    message = "Invalid Token";
    errorStack = err.stack;
    statusCode = status.BAD_REQUEST;
  } else if (err instanceof appError_default) {
    errorName = err.name;
    message = err.message;
    errorStack = err.stack;
    statusCode = err.code;
  } else if (err instanceof Error) {
    errorName = err.name;
    errorStack = err.stack;
    message = err.message;
  }
  res.status(statusCode).json({
    success: false,
    errorName,
    message,
    stack: config_default.environment === "development" ? errorStack : void 0
  });
};
var globalErrorHandler_default = errorHandler;

// src/app/middlewares/notFound.ts
import httpStatus from "http-status";
var notFound = (req, res) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    errorName: "NotFound",
    message: "Route not found",
    path: req.originalUrl
  });
};

// src/app/modules/admin/admin.route.ts
import { Router } from "express";

// src/app/middlewares/auth.ts
import status2 from "http-status";

// src/app/lib/prisma.ts
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
var connectionString = `${config_default.database_url}`;
var adapter = new PrismaPg({ connectionString });
var prisma = new PrismaClient({ adapter });

// src/app/utils/catchAsync.ts
var catchAsync = (fn) => {
  return async (req, res, next) => {
    try {
      await fn(req, res, next);
    } catch (error) {
      next(error);
    }
  };
};

// src/app/utils/jwt.ts
import jwt2 from "jsonwebtoken";
var { JsonWebTokenError: JsonWebTokenError2 } = jwt2;
var signToken = (payload, secret, expiresIn) => {
  return expiresIn ? jwt2.sign(payload, secret, { expiresIn }) : jwt2.sign(payload, secret);
};
var verifyToken = (token, secret) => {
  try {
    const decode = jwt2.verify(token, secret);
    return {
      success: true,
      message: "token verified",
      data: decode,
      error: void 0
    };
  } catch (err) {
    return {
      success: false,
      message: err instanceof JsonWebTokenError2 ? err.message : "error while verifying token",
      data: void 0,
      error: err
    };
  }
};

// src/app/middlewares/auth.ts
var auth = (...roles) => {
  return catchAsync(async (req, _, next) => {
    const bearerToken = req.headers.authorization?.startsWith("Bearer ") ? req.headers.authorization?.split(" ")[1] : req.headers.authorization;
    const token = req.cookies?.access_token ?? req.cookies?.refresh_token ?? bearerToken;
    if (!token) {
      throw new appError_default(
        status2.UNAUTHORIZED,
        "You are not logged in. Please log in to access this resource."
      );
    }
    let decodedData = verifyToken(token, config_default.jwt_access_secret);
    if (!decodedData.success) {
      decodedData = verifyToken(token, config_default.jwt_refresh_secret);
    }
    if (!decodedData.success || !decodedData.data) {
      throw new appError_default(status2.UNAUTHORIZED, `${decodedData.message}`);
    }
    const user = await prisma.user.findUnique({
      where: {
        id: decodedData.data.id
      }
    });
    if (!user) {
      throw new appError_default(status2.UNAUTHORIZED, "User not found");
    }
    if (user.isBlocked) {
      throw new appError_default(
        status2.FORBIDDEN,
        "Your account has been blocked. Please contact support."
      );
    }
    if (!user.isVerified) {
      throw new appError_default(
        status2.FORBIDDEN,
        "Your account is not verified. Please verify your account to access this resource."
      );
    }
    if (roles.length > 0 && !roles.includes(user.role)) {
      throw new appError_default(
        status2.FORBIDDEN,
        "You are not allowed to access this resource"
      );
    }
    req.user = {
      id: user.id,
      email: user.email,
      role: user.role
    };
    next();
  });
};
var auth_default = auth;

// src/app/middlewares/validateRequest.ts
var validateRequest = (schema) => {
  return catchAsync((req, _, next) => {
    const payload = req.body;
    const result = schema.parse(payload);
    req.body = result;
    next();
  });
};
var validateRequest_default = validateRequest;

// src/app/utils/sendResponse.ts
import status3 from "http-status";
var sendResponse = (res, payload) => {
  const responseStatus = payload.status ? payload.status : status3.OK;
  const responseSuccess = payload.success ? payload.success : true;
  const responseData = payload.data ? payload.data : void 0;
  const responseMeta = payload.meta ? payload.meta : void 0;
  res.status(responseStatus).json({
    success: responseSuccess,
    message: payload.message,
    data: responseData,
    meta: responseMeta
  });
};
var sendResponse_default = sendResponse;

// src/app/modules/admin/admin.service.ts
import status4 from "http-status";

// src/app/modules/admin/admin.schema.ts
import z from "zod";
var ROLE_VALUES = ["ADMIN", "STUDENT", "INSTRUCTOR"];
var listUsersQuerySchema = z.object({
  search: z.string().trim().optional(),
  role: z.enum(ROLE_VALUES).optional(),
  isBlocked: z.enum(["true", "false"]).optional(),
  page: z.coerce.number().int().min(1).optional(),
  limit: z.coerce.number().int().min(1).max(50).optional()
});
var updateUserSchema = z.object(
  {
    role: z.enum(ROLE_VALUES).optional(),
    isBlocked: z.boolean().optional()
  },
  "Please provide a valid object"
).refine(
  (payload) => payload.role !== void 0 || payload.isBlocked !== void 0,
  {
    message: "Provide role or isBlocked to update"
  }
);
var listPaymentsQuerySchema = z.object({
  status: z.enum(["PENDING", "PAID", "APPROVED", "COMPLETED", "CANCELLED"]).optional(),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(20)
});

// src/app/modules/admin/admin.service.ts
var DEFAULT_PAGE_LIMIT = 10;
var DEFAULT_PROTECTED_ADMIN_EMAIL = "admin@skillshop.dev";
var PROTECTED_ADMIN_EMAILS = [
  config_default.admin_email,
  DEFAULT_PROTECTED_ADMIN_EMAIL
].filter(
  (value) => typeof value === "string" && value.length > 0
).map((value) => value.toLowerCase());
var isProtectedAdmin = (email) => PROTECTED_ADMIN_EMAILS.includes(email.toLowerCase());
var adminUserSelect = {
  id: true,
  name: true,
  email: true,
  avatarUrl: true,
  role: true,
  provider: true,
  isBlocked: true,
  isVerified: true,
  lastLoginAt: true,
  createdAt: true
};
var listUsers = async (actor, rawQuery) => {
  const parsed = listUsersQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new appError_default(
      status4.BAD_REQUEST,
      parsed.error.issues.map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join(".") : "query";
        return `${field}: ${issue.message}`;
      }).join("; ")
    );
  }
  const {
    search,
    role,
    isBlocked,
    page = 1,
    limit = DEFAULT_PAGE_LIMIT
  } = parsed.data;
  const filters = [];
  if (search) {
    filters.push({
      OR: [
        { name: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } }
      ]
    });
  }
  if (role) {
    filters.push({ role });
  }
  if (isBlocked !== void 0) {
    filters.push({ isBlocked: isBlocked === "true" });
  }
  const where = filters.length > 0 ? { AND: filters } : {};
  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      select: adminUserSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.user.count({ where })
  ]);
  return {
    data: users.map((user) => ({
      ...user,
      isSelf: user.id === actor.id,
      isProtected: isProtectedAdmin(user.email)
    })),
    meta: {
      page,
      limit,
      dataCount: total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};
var updateUser = async (actor, userId, payload) => {
  const target = await prisma.user.findUnique({
    where: { id: userId },
    select: adminUserSelect
  });
  if (!target) {
    throw new appError_default(status4.NOT_FOUND, "User not found");
  }
  const isSelf = target.id === actor.id;
  const isProtected = isProtectedAdmin(target.email);
  if (payload.isBlocked === true && (isSelf || isProtected)) {
    throw new appError_default(
      status4.FORBIDDEN,
      isProtected ? "The seeded admin account cannot be blocked" : "You cannot block your own account"
    );
  }
  if (payload.role !== void 0 && payload.role !== "ADMIN" && (isSelf || isProtected)) {
    throw new appError_default(
      status4.FORBIDDEN,
      isProtected ? "The seeded admin account cannot be demoted" : "You cannot demote your own admin account"
    );
  }
  const data = {};
  if (payload.role !== void 0 && payload.role !== target.role) {
    data.role = payload.role;
  }
  if (payload.isBlocked !== void 0 && payload.isBlocked !== target.isBlocked) {
    data.isBlocked = payload.isBlocked;
  }
  if (Object.keys(data).length === 0) {
    return { ...target, isSelf, isProtected };
  }
  const updated = await prisma.user.update({
    where: { id: target.id },
    data,
    select: adminUserSelect
  });
  return { ...updated, isSelf, isProtected };
};
var adminPaymentSelect = {
  id: true,
  amount: true,
  status: true,
  transactionId: true,
  valId: true,
  paidAt: true,
  createdAt: true,
  student: { select: { id: true, name: true, email: true } },
  course: { select: { id: true, title: true } }
};
var listPayments = async (rawQuery) => {
  const parsed = listPaymentsQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new appError_default(
      status4.BAD_REQUEST,
      parsed.error.issues.map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join(".") : "query";
        return `${field}: ${issue.message}`;
      }).join("; ")
    );
  }
  const { status: paymentStatus, page, limit } = parsed.data;
  const where = paymentStatus ? { status: paymentStatus } : {};
  const [payments, total] = await Promise.all([
    prisma.enrollment.findMany({
      where,
      select: adminPaymentSelect,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.enrollment.count({ where })
  ]);
  return {
    data: payments,
    meta: {
      page,
      limit,
      dataCount: total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};
var AdminService = {
  listUsers,
  updateUser,
  listPayments
};

// src/app/modules/admin/admin.controller.ts
var listUsers2 = catchAsync(async (req, res) => {
  const actor = req.user;
  const result = await AdminService.listUsers(actor, req.query);
  sendResponse_default(res, {
    message: "Users fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var updateUser2 = catchAsync(async (req, res) => {
  const actor = req.user;
  const userId = req.params.id;
  const result = await AdminService.updateUser(actor, userId, req.body);
  sendResponse_default(res, {
    message: "User updated successfully",
    data: result
  });
});
var listPayments2 = catchAsync(async (req, res) => {
  const result = await AdminService.listPayments(req.query);
  sendResponse_default(res, {
    message: "Payments fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var AdminController = {
  listUsers: listUsers2,
  updateUser: updateUser2,
  listPayments: listPayments2
};

// src/app/modules/admin/admin.route.ts
var router = Router();
router.use(auth_default(Role.ADMIN));
router.get("/users", AdminController.listUsers);
router.patch(
  "/users/:id",
  validateRequest_default(updateUserSchema),
  AdminController.updateUser
);
router.get("/payments", AdminController.listPayments);
var AdminRoutes = router;

// src/app/modules/auth/auth.route.ts
import { Router as Router2 } from "express";

// src/app/modules/auth/auth.controller.ts
import status7 from "http-status";

// src/app/modules/auth/auth.service.ts
import crypto from "crypto";
import path4 from "path";
import ejs from "ejs";
import status6 from "http-status";

// src/app/lib/googleAuth.ts
import { OAuth2Client } from "google-auth-library";
var googleClient = new OAuth2Client(config_default.google_client_id);
var googleAuth_default = googleClient;

// src/app/lib/nodeMailer.ts
import path3 from "path";
import nodeMailer from "nodemailer";
var transporter = nodeMailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  auth: {
    user: config_default.email_sender,
    pass: config_default.google_app_password
  }
});
var brandLogoAttachment = {
  filename: "brand-logo.png",
  path: path3.resolve(process.cwd(), "public", "brand-logo.png"),
  cid: "brand-logo"
};
var nodeMailer_default = transporter;

// src/app/lib/redis.ts
import { createClient } from "redis";
var redisClient = createClient({
  username: config_default.redis_username,
  password: config_default.redis_password,
  socket: {
    host: config_default.redis_host,
    port: Number(config_default.redis_port),
    // fail fast instead of retrying forever: a dead Redis must not hang a
    // Vercel function or block local startup
    connectTimeout: 5e3,
    reconnectStrategy: (retries) => retries > 2 ? new Error("Redis unreachable") : Math.min(retries * 250, 1e3)
  }
});
redisClient.on("error", (error) => {
  console.log("Redis client error", error);
});
var connectPromise = null;
var connectRedis = async () => {
  if (redisClient.isOpen) {
    return;
  }
  if (!connectPromise) {
    connectPromise = redisClient.connect().catch((error) => {
      connectPromise = null;
      throw error;
    });
  }
  await connectPromise;
};
var redis_default = redisClient;

// src/app/utils/hashPassword.ts
import bcrypt from "bcryptjs";
var hashPassword = async (password) => {
  const hashedPassword = await bcrypt.hash(
    password,
    Number(config_default.bcrypt_salt_rounds)
  );
  return hashedPassword;
};
var comparePassword = async (password, hashedPassword) => {
  const result = await bcrypt.compare(password, hashedPassword);
  return result;
};

// src/app/utils/verifyOtp.ts
import status5 from "http-status";
var verifyOtp = async (payload) => {
  const redisOtp = await redis_default.get(payload.otpKey);
  if (!redisOtp) {
    throw new appError_default(status5.NOT_FOUND, "OTP expired, please try again");
  }
  if (payload.otp !== Number(redisOtp)) {
    throw new appError_default(status5.BAD_REQUEST, "Invalid OTP");
  }
  await redis_default.del(payload.otpKey);
  return true;
};

// src/app/modules/auth/auth.service.ts
var OTP_TTL_SECONDS = 60 * 5;
var RESEND_COOLDOWN_SECONDS = 60;
var EXPIRATION_MINUTES = 5;
var otpRedisKey = (email) => `verify-email-otp:${email}`;
var resendRedisKey = (email) => `otp-resend-cooldown:${email}`;
var forgotPasswordRedisKey = (email) => `forgot-password-otp:${email}`;
var forgotPasswordCooldownKey = (email) => `forgot-password-cooldown:${email}`;
var buildJwtPayload = (user) => {
  return { id: user.id, email: user.email, role: user.role };
};
var refreshTokenRedisKey = (userId) => `active-refresh-token:${userId}`;
var REFRESH_TRACKING_TTL_SECONDS = 30 * 24 * 60 * 60;
var hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
var rememberRefreshToken = async (userId, refreshToken) => {
  try {
    await redis_default.set(
      refreshTokenRedisKey(userId),
      hashToken(refreshToken),
      {
        EX: REFRESH_TRACKING_TTL_SECONDS
      }
    );
  } catch {
  }
};
var isCurrentRefreshToken = async (userId, refreshToken) => {
  try {
    const tracked = await redis_default.get(refreshTokenRedisKey(userId));
    return !tracked || tracked === hashToken(refreshToken);
  } catch {
    return true;
  }
};
var revokeSession = async (userId) => {
  try {
    await redis_default.del(refreshTokenRedisKey(userId));
  } catch {
  }
};
var logout = async (refreshToken) => {
  if (!refreshToken) {
    return;
  }
  const decoded = verifyToken(refreshToken, config_default.jwt_refresh_secret);
  if (!decoded.success || !decoded.data) {
    return;
  }
  if (await isCurrentRefreshToken(decoded.data.id, refreshToken)) {
    await revokeSession(decoded.data.id);
  }
};
var signAccessToken = (payload) => {
  return signToken(payload, config_default.jwt_access_secret, config_default.jwt_access_time);
};
var signRefreshToken = (payload) => signToken(
  // a unique jti makes every refresh token distinct, so rotation and
  // single-session revocation (see rememberRefreshToken) actually work
  { ...payload, jti: crypto.randomUUID() },
  config_default.jwt_refresh_secret,
  config_default.jwt_refresh_time
);
var buildSessionTokens = async (user) => {
  const payload = buildJwtPayload(user);
  const tokens = {
    access_token: signAccessToken(payload),
    refresh_token: signRefreshToken(payload)
  };
  await rememberRefreshToken(user.id, tokens.refresh_token);
  return tokens;
};
var storeOtp = async (email) => {
  const otpValue = crypto.randomInt(1e5, 1e6).toString();
  if (config_default.environment === "development") {
    console.log(`[DEV]: User registration otp log -> ${otpValue}`);
  }
  await redis_default.set(otpRedisKey(email), otpValue, {
    expiration: {
      type: "EX",
      value: OTP_TTL_SECONDS
    }
  });
  return otpValue;
};
var sendOtpMail = async (name, email, otpValue) => {
  const filePath = path4.join(
    process.cwd(),
    "/src/app/templates/registration-otp.ejs"
  );
  const htmlData = {
    name,
    otp: otpValue,
    email,
    expirationMinutes: EXPIRATION_MINUTES
  };
  const html = await ejs.renderFile(filePath, htmlData);
  try {
    await nodeMailer_default.sendMail({
      from: config_default.email_sender,
      to: email,
      subject: "Your verification code for SkillShop",
      html,
      attachments: [brandLogoAttachment]
    });
  } catch (error) {
    console.log("OTP email could not be sent", error);
    if (config_default.environment !== "development") {
      throw new appError_default(
        status6.BAD_GATEWAY,
        "Verification email could not be sent. please try again later"
      );
    }
  }
};
var registerUser = async (payload) => {
  const { name, email, password, role } = payload;
  const isUserExists = await prisma.user.findUnique({
    where: { email }
  });
  if (isUserExists?.isVerified) {
    throw new appError_default(
      status6.CONFLICT,
      "User already exists with this email. please login"
    );
  }
  const hashedPassword = await hashPassword(password);
  if (isUserExists) {
    await prisma.user.update({
      where: { id: isUserExists.id },
      data: { name, passwordHash: hashedPassword, role }
    });
  } else {
    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash: hashedPassword,
        role,
        provider: "CREDENTIALS",
        isVerified: false
      }
    });
  }
  const otpValue = await storeOtp(email);
  await sendOtpMail(name, email, otpValue);
};
var verifyEmail = async (payload) => {
  const user = await prisma.user.findUnique({
    where: { email: payload.email }
  });
  if (!user) {
    throw new appError_default(
      status6.NOT_FOUND,
      "No registration found for this email. please register"
    );
  }
  if (user.isVerified) {
    throw new appError_default(status6.CONFLICT, "Email already verified. please login");
  }
  await verifyOtp({
    otp: Number(payload.otp),
    otpKey: otpRedisKey(payload.email)
  });
  const verifiedUser = await prisma.user.update({
    where: { id: user.id },
    data: { isVerified: true, lastLoginAt: /* @__PURE__ */ new Date() },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      avatarUrl: true
    }
  });
  return {
    ...await buildSessionTokens(verifiedUser),
    user: verifiedUser
  };
};
var resendOtp = async (payload) => {
  const { email } = payload;
  const user = await prisma.user.findUnique({
    where: { email }
  });
  if (!user) {
    throw new appError_default(
      status6.NOT_FOUND,
      "No registration found for this email. please register"
    );
  }
  if (user.isVerified) {
    throw new appError_default(status6.CONFLICT, "Email already verified. please login");
  }
  const isOnCooldown = await redis_default.get(resendRedisKey(email));
  if (isOnCooldown) {
    throw new appError_default(
      status6.TOO_MANY_REQUESTS,
      "Please wait a minute before requesting another code"
    );
  }
  const otpValue = await storeOtp(email);
  await redis_default.set(resendRedisKey(email), "1", {
    expiration: {
      type: "EX",
      value: RESEND_COOLDOWN_SECONDS
    }
  });
  await sendOtpMail(user.name, email, otpValue);
};
var login = async (payload) => {
  const { email, password } = payload;
  const user = await prisma.user.findUnique({
    where: { email }
  });
  if (!user) {
    throw new appError_default(status6.NOT_FOUND, "No user found, please register");
  }
  if (user.isBlocked) {
    throw new appError_default(
      status6.FORBIDDEN,
      "Your account has been blocked. please contact support"
    );
  }
  if (!user.isVerified) {
    throw new appError_default(
      status6.FORBIDDEN,
      "Please verify your email before logging in"
    );
  }
  if (!user.passwordHash) {
    throw new appError_default(status6.UNAUTHORIZED, "Invalid credentials");
  }
  const isPasswordValid = await comparePassword(password, user.passwordHash);
  if (!isPasswordValid) {
    throw new appError_default(status6.UNAUTHORIZED, "Invalid credentials");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: /* @__PURE__ */ new Date() }
  });
  return {
    ...await buildSessionTokens(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl
    }
  };
};
var refreshSession = async (refreshToken) => {
  if (!refreshToken) {
    throw new appError_default(
      status6.UNAUTHORIZED,
      "You are not logged in. Please log in to access this resource."
    );
  }
  const decodedData = verifyToken(refreshToken, config_default.jwt_refresh_secret);
  if (!decodedData.success || !decodedData.data) {
    throw new appError_default(
      status6.UNAUTHORIZED,
      "Your session has expired. Please log in again"
    );
  }
  if (!await isCurrentRefreshToken(decodedData.data.id, refreshToken)) {
    throw new appError_default(
      status6.UNAUTHORIZED,
      "Your session has expired. Please log in again"
    );
  }
  const user = await prisma.user.findUnique({
    where: { id: decodedData.data.id }
  });
  if (!user) {
    throw new appError_default(status6.UNAUTHORIZED, "No account found.");
  }
  if (user.isBlocked) {
    throw new appError_default(
      status6.FORBIDDEN,
      "Your account has been blocked. please contact support"
    );
  }
  if (!user.isVerified) {
    throw new appError_default(
      status6.BAD_REQUEST,
      "Your account is not verified. Please verify your account to access this resource."
    );
  }
  return {
    ...await buildSessionTokens(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl
    }
  };
};
var forgotPassword = async (payload) => {
  const email = payload.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new appError_default(status6.NOT_FOUND, "No account found for this email");
  }
  if (user.isBlocked) {
    throw new appError_default(
      status6.FORBIDDEN,
      "Your account has been blocked. please contact support"
    );
  }
  if (!user.isVerified) {
    throw new appError_default(
      status6.BAD_REQUEST,
      "Your account is not verified. please verify your email first"
    );
  }
  if (user.provider === "GOOGLE" || !user.passwordHash) {
    throw new appError_default(
      status6.FORBIDDEN,
      "This account signs in with Google. please use Google login"
    );
  }
  const isOnCooldown = await redis_default.get(forgotPasswordCooldownKey(email));
  if (isOnCooldown) {
    throw new appError_default(
      status6.TOO_MANY_REQUESTS,
      "Please wait a minute before requesting another code"
    );
  }
  const otpValue = crypto.randomInt(1e5, 1e6).toString();
  if (config_default.environment === "development") {
    console.log(`[DEV]: Password reset otp log -> ${otpValue}`);
  }
  await redis_default.set(forgotPasswordRedisKey(email), otpValue, {
    expiration: {
      type: "EX",
      value: OTP_TTL_SECONDS
    }
  });
  await redis_default.set(forgotPasswordCooldownKey(email), "1", {
    expiration: {
      type: "EX",
      value: RESEND_COOLDOWN_SECONDS
    }
  });
  const filePath = path4.join(
    process.cwd(),
    "/src/app/templates/forgot-password-otp.ejs"
  );
  const html = await ejs.renderFile(filePath, {
    name: user.name,
    email,
    otp: otpValue,
    expirationMinutes: EXPIRATION_MINUTES
  });
  try {
    await nodeMailer_default.sendMail({
      from: config_default.email_sender,
      to: email,
      subject: "Your password reset code for SkillShop",
      html,
      attachments: [brandLogoAttachment]
    });
  } catch (error) {
    console.log("Password reset email could not be sent", error);
    if (config_default.environment !== "development") {
      throw new appError_default(
        status6.BAD_GATEWAY,
        "Password reset email could not be sent. please try again later"
      );
    }
  }
};
var resetPassword = async (payload) => {
  const email = payload.email.trim().toLowerCase();
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new appError_default(status6.NOT_FOUND, "No account found for this email");
  }
  if (user.isBlocked) {
    throw new appError_default(
      status6.FORBIDDEN,
      "Your account has been blocked. please contact support"
    );
  }
  if (!user.isVerified) {
    throw new appError_default(
      status6.BAD_REQUEST,
      "Your account is not verified. please verify your email first"
    );
  }
  if (user.provider === "GOOGLE" || !user.passwordHash) {
    throw new appError_default(
      status6.FORBIDDEN,
      "This account signs in with Google. please use Google login"
    );
  }
  await verifyOtp({
    otp: Number(payload.otp),
    otpKey: forgotPasswordRedisKey(email)
  });
  const hashedPassword = await hashPassword(payload.new_password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashedPassword }
  });
  await revokeSession(user.id);
  const filePath = path4.join(
    process.cwd(),
    "/src/app/templates/password-reset-success.ejs"
  );
  const html = await ejs.renderFile(filePath, { name: user.name });
  try {
    await nodeMailer_default.sendMail({
      from: config_default.email_sender,
      to: email,
      subject: "Your SkillShop password was changed",
      html,
      attachments: [brandLogoAttachment]
    });
  } catch (error) {
    console.log("Password reset confirmation email could not be sent", error);
  }
};
var googleLogin = async (payload) => {
  if (!config_default.google_client_id) {
    throw new appError_default(
      status6.INTERNAL_SERVER_ERROR,
      "Google login is not configured on this server"
    );
  }
  let idTokenPayload;
  try {
    const ticket = await googleAuth_default.verifyIdToken({
      idToken: payload.id_token,
      audience: config_default.google_client_id
    });
    idTokenPayload = ticket.getPayload();
  } catch {
    throw new appError_default(
      status6.UNAUTHORIZED,
      "Google login failed. the ID token is invalid or expired"
    );
  }
  if (!idTokenPayload?.email || !idTokenPayload.sub) {
    throw new appError_default(
      status6.UNAUTHORIZED,
      "Google ID token is missing the email claim"
    );
  }
  const email = idTokenPayload.email.trim().toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  let user = existingUser;
  if (existingUser) {
    if (existingUser.isBlocked) {
      throw new appError_default(
        status6.FORBIDDEN,
        "Your account has been blocked. please contact support"
      );
    }
    if (existingUser.provider === "GOOGLE") {
      user = existingUser.googleId === idTokenPayload.sub ? existingUser : await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          googleId: idTokenPayload.sub,
          avatarUrl: existingUser.avatarUrl ?? idTokenPayload.picture ?? null
        }
      });
    } else {
      user = await prisma.user.update({
        where: { id: existingUser.id },
        data: {
          googleId: idTokenPayload.sub,
          provider: "GOOGLE",
          isVerified: true,
          avatarUrl: existingUser.avatarUrl ?? idTokenPayload.picture ?? null
        }
      });
    }
  } else {
    user = await prisma.user.create({
      data: {
        name: idTokenPayload.name || email.split("@")[0] || email,
        email,
        passwordHash: null,
        role: "STUDENT",
        provider: "GOOGLE",
        googleId: idTokenPayload.sub,
        avatarUrl: idTokenPayload.picture ?? null,
        isVerified: true
      }
    });
  }
  if (!user) {
    throw new appError_default(
      status6.INTERNAL_SERVER_ERROR,
      "Google login failed. please try again"
    );
  }
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: /* @__PURE__ */ new Date() }
  });
  return {
    ...await buildSessionTokens(user),
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl
    }
  };
};
var getMe = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    omit: { passwordHash: true }
  });
  if (!user) {
    throw new appError_default(status6.NOT_FOUND, "User not found");
  }
  return user;
};
var AuthService = {
  registerUser,
  verifyEmail,
  resendOtp,
  login,
  googleLogin,
  forgotPassword,
  resetPassword,
  refreshSession,
  revokeSession,
  logout,
  getMe
};

// src/app/modules/auth/auth.controller.ts
var SECOND = 1e3;
var MINUTE = 60 * SECOND;
var HOUR = 60 * MINUTE;
var DAY = 24 * HOUR;
var TTL_UNIT_MS = {
  s: SECOND,
  m: MINUTE,
  h: HOUR,
  d: DAY
};
var ttlToMs = (value, fallback) => {
  if (typeof value === "number") {
    return Number.isFinite(value) && value > 0 ? value * SECOND : fallback;
  }
  const match = /^(\d+)([smhd])$/.exec(value?.trim() ?? "");
  if (!match?.[1] || !match[2]) {
    return fallback;
  }
  return Number(match[1]) * (TTL_UNIT_MS[match[2]] ?? fallback);
};
var ACCESS_TOKEN_MAX_AGE = ttlToMs(config_default.jwt_access_time, 1 * DAY);
var REFRESH_TOKEN_MAX_AGE = ttlToMs(config_default.jwt_refresh_time, 7 * DAY);
var sessionCookieOptions = () => ({
  httpOnly: true,
  secure: config_default.environment !== "development",
  sameSite: "lax",
  path: "/"
});
var setSessionCookies = (res, tokens) => {
  const options = sessionCookieOptions();
  res.cookie("access_token", tokens.access_token, {
    ...options,
    maxAge: ACCESS_TOKEN_MAX_AGE
  });
  res.cookie("refresh_token", tokens.refresh_token, {
    ...options,
    maxAge: REFRESH_TOKEN_MAX_AGE
  });
};
var registerUser2 = catchAsync(async (req, res, _) => {
  await AuthService.registerUser(req.body);
  sendResponse_default(res, {
    status: status7.OK,
    message: "OTP has been sent to email"
  });
});
var verifyEmail2 = catchAsync(async (req, res) => {
  const result = await AuthService.verifyEmail(req.body);
  setSessionCookies(res, result);
  sendResponse_default(res, {
    status: status7.CREATED,
    message: "Email verified and user registration successful",
    data: { user: result.user }
  });
});
var resendOtp2 = catchAsync(async (req, res) => {
  await AuthService.resendOtp(req.body);
  sendResponse_default(res, {
    status: status7.OK,
    message: "OTP has been sent to email"
  });
});
var includeTokensInBody = () => config_default.environment !== "production";
var login2 = catchAsync(async (req, res) => {
  const result = await AuthService.login(req.body);
  setSessionCookies(res, result);
  sendResponse_default(res, {
    message: "Login successful",
    data: {
      user: result.user,
      ...includeTokensInBody() && {
        access_token: result.access_token,
        refresh_token: result.refresh_token
      }
    }
  });
});
var googleLogin2 = catchAsync(async (req, res) => {
  const result = await AuthService.googleLogin(req.body);
  setSessionCookies(res, result);
  sendResponse_default(res, {
    message: "Google login successful",
    data: {
      user: result.user,
      ...includeTokensInBody() && {
        access_token: result.access_token,
        refresh_token: result.refresh_token
      }
    }
  });
});
var forgotPassword2 = catchAsync(async (req, res) => {
  await AuthService.forgotPassword(req.body);
  sendResponse_default(res, {
    message: "Password reset OTP has been sent to your email"
  });
});
var resetPassword2 = catchAsync(async (req, res) => {
  await AuthService.resetPassword(req.body);
  sendResponse_default(res, {
    message: "Password reset successful. please login with your new password"
  });
});
var refreshSession2 = catchAsync(async (req, res) => {
  const header = req.headers.authorization;
  const bearerToken = header?.startsWith("Bearer ") ? header.split(" ")[1] : header;
  const result = await AuthService.refreshSession(
    req.cookies?.refresh_token ?? bearerToken
  );
  setSessionCookies(res, result);
  sendResponse_default(res, {
    message: "Session refreshed Successfully",
    data: { user: result.user }
  });
});
var logout2 = catchAsync(async (req, res) => {
  const refreshToken = req.cookies?.refresh_token;
  await AuthService.logout(refreshToken);
  const options = sessionCookieOptions();
  res.clearCookie("access_token", options);
  res.clearCookie("refresh_token", options);
  sendResponse_default(res, {
    message: "Logout successful"
  });
});
var getMe2 = catchAsync(async (req, res) => {
  const userId = req.user?.id;
  const result = await AuthService.getMe(userId);
  sendResponse_default(res, {
    message: "Profile data fetched Successfully",
    data: result
  });
});
var AuthController = {
  registerUser: registerUser2,
  verifyEmail: verifyEmail2,
  resendOtp: resendOtp2,
  login: login2,
  googleLogin: googleLogin2,
  forgotPassword: forgotPassword2,
  resetPassword: resetPassword2,
  refreshSession: refreshSession2,
  logout: logout2,
  getMe: getMe2
};

// src/app/modules/auth/auth.schema.ts
import z2 from "zod";
var passwordField = z2.string("password is required").min(8, "password must be 8 characters long").max(24, "password can't be more that 24 characters").regex(/[a-z]/, "password should have one small letter").regex(/[A-Z]/, "password should have one capital letter");
var registerSchema = z2.object(
  {
    name: z2.string("Name is required").min(1, "Name is required"),
    email: z2.email("Invalid email format"),
    password: passwordField,
    role: z2.enum(["STUDENT", "INSTRUCTOR"])
  },
  "Please provide a valid object"
);
var verifyOtpSchema = z2.object({
  email: z2.email("Invalid email format"),
  otp: z2.string("OTP is required").length(6, "OTP must be 6 digits")
});
var resendOtpSchema = z2.object({
  email: z2.email("Invalid email format")
});
var loginSchema = z2.object({
  email: z2.email("Invalid email format"),
  password: passwordField
});
var googleLoginSchema = z2.object({
  id_token: z2.string("id_token is required").min(1, "Google ID token is required")
});
var forgotPasswordSchema = z2.object({
  email: z2.email("Invalid email format")
});
var resetPasswordSchema = z2.object({
  email: z2.email("Invalid email format"),
  otp: z2.string("OTP is required").length(6, "OTP must be 6 digits"),
  new_password: passwordField
});

// src/app/modules/auth/auth.route.ts
var router2 = Router2();
router2.post(
  "/register",
  validateRequest_default(registerSchema),
  AuthController.registerUser
);
router2.post(
  "/verify-email",
  validateRequest_default(verifyOtpSchema),
  AuthController.verifyEmail
);
router2.post(
  "/resend-otp",
  validateRequest_default(resendOtpSchema),
  AuthController.resendOtp
);
router2.post("/login", validateRequest_default(loginSchema), AuthController.login);
router2.post(
  "/google",
  validateRequest_default(googleLoginSchema),
  AuthController.googleLogin
);
router2.post(
  "/forgot-password",
  validateRequest_default(forgotPasswordSchema),
  AuthController.forgotPassword
);
router2.post(
  "/reset-password",
  validateRequest_default(resetPasswordSchema),
  AuthController.resetPassword
);
router2.post("/refresh", AuthController.refreshSession);
router2.post("/logout", AuthController.logout);
router2.get("/me", auth_default(), AuthController.getMe);
var AuthRoutes = router2;

// src/app/modules/course/course.route.ts
import { Router as Router3 } from "express";

// src/app/lib/multer.ts
import multer from "multer";
import z3 from "zod";
var MAX_FILE_SIZE = 10 * 1024 * 1024;
var storage = multer.memoryStorage();
var upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE }
});
var multerFileSchema = z3.object({
  fieldname: z3.string(),
  originalname: z3.string(),
  encoding: z3.string(),
  mimetype: z3.string(),
  buffer: z3.instanceof(Buffer),
  size: z3.number()
});
var multer_default = upload;

// src/app/utils/mergeMulterPayload.ts
var mergeMulterPayload = (...fields) => {
  return async (req, res, next) => {
    if (!req.body) {
      req.body = {};
    }
    if (req.body.data) {
      try {
        const parsedData = JSON.parse(req.body.data);
        req.body = { ...req.body, ...parsedData };
        delete req.body.data;
      } catch (_) {
        return res.status(400).json({ message: "Invalid JSON format in body data" });
      }
    }
    if (req.files) {
      let files;
      if (Array.isArray(req.files)) {
        files = {};
        for (const file of req.files) {
          const group = files[file.fieldname] ?? [];
          group.push(file);
          files[file.fieldname] = group;
        }
      } else {
        files = req.files;
      }
      fields.forEach((field) => {
        if (files[field]?.length) {
          const fieldFiles = files[field];
          req.body[field] = fieldFiles.length === 1 ? fieldFiles[0] : fieldFiles;
        } else {
          req.body[field] = null;
        }
      });
    }
    if (req.file) {
      const fieldName = fields[0];
      req.body[fieldName] = req.file;
    }
    next();
  };
};
var mergeMulterPayload_default = mergeMulterPayload;

// src/app/modules/course/course.controller.ts
import status9 from "http-status";

// src/app/modules/course/course.service.ts
import status8 from "http-status";

// src/app/lib/cloudinary.ts
import { v2 as Cloudinary } from "cloudinary";
Cloudinary.config({
  cloud_name: config_default.cloudinary_cloud_name,
  api_key: config_default.cloudinary_api_key,
  api_secret: config_default.cloudinary_api_secret
});
var cloudinary = Cloudinary;

// src/app/utils/uploadImage.ts
import streamifier from "streamifier";
var uploadImage = async (buffer, options) => {
  return await new Promise((resolve, reject) => {
    if (!buffer) {
      return resolve(null);
    }
    const upload_stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "auto",
        transformation: [{ quality: "auto", fetch_format: "auto" }],
        ...options
      },
      (err, result) => {
        if (err || !result) {
          console.log("Cloudinary error", err);
          return reject(
            new appError_default(err?.http_code, err?.message)
          );
        }
        return resolve(result);
      }
    );
    streamifier.createReadStream(buffer).pipe(upload_stream);
  });
};
var uploadImage_default = uploadImage;

// src/app/modules/course/course.schema.ts
import z4 from "zod";
var COURSE_CATEGORIES = [
  "Web Development",
  "Design",
  "Data Science",
  "Marketing",
  "Business"
];
var COURSE_SORTS = [
  "newest",
  "price_asc",
  "price_desc",
  "start_date"
];
var courseFields = {
  title: z4.string("Title is required").trim().min(3, "Title must be at least 3 characters").max(150, "Title can't be more than 150 characters"),
  description: z4.string("Description is required").trim().min(10, "Description must be at least 10 characters").max(5e3, "Description can't be more than 5000 characters"),
  category: z4.enum(COURSE_CATEGORIES, {
    error: "Category must be one of the fixed SkillShop categories"
  }),
  price: z4.coerce.number("Price must be a number").positive("Price must be greater than 0").max(1e5, "Price is too high"),
  capacity: z4.coerce.number("Capacity must be a number").int("Capacity must be a whole number").min(1, "Capacity must be at least 1").max(1e3, "Capacity can't be more than 1000"),
  startDate: z4.coerce.date("Start date must be a valid date"),
  image: multerFileSchema.optional().nullable()
};
var createCourseSchema = z4.object(courseFields, {
  message: "Please provide a valid object"
});
var updateCourseSchema = z4.object(
  {
    title: courseFields.title.optional(),
    description: courseFields.description.optional(),
    category: courseFields.category.optional(),
    price: courseFields.price.optional(),
    capacity: courseFields.capacity.optional(),
    startDate: courseFields.startDate.optional(),
    image: courseFields.image
  },
  "Please provide a valid object"
).refine(
  (payload) => Object.values(payload).some(
    (value) => value !== void 0 && value !== null
  ),
  { message: "Provide at least one field to update" }
);
var listCoursesQuerySchema = z4.object({
  search: z4.string().trim().optional(),
  category: z4.enum(COURSE_CATEGORIES).optional(),
  sort: z4.enum(COURSE_SORTS).optional().default("newest"),
  page: z4.coerce.number().int().min(1).optional().default(1),
  limit: z4.coerce.number().int().min(1).max(50).optional().default(9)
});

// src/app/modules/course/course.service.ts
var COURSE_IMAGE_FOLDER = "skillshop/courses";
var courseSelect = {
  id: true,
  title: true,
  description: true,
  category: true,
  price: true,
  capacity: true,
  seatsTaken: true,
  startDate: true,
  imageUrl: true,
  instructorId: true,
  createdAt: true,
  updatedAt: true,
  instructor: {
    select: { id: true, name: true, avatarUrl: true }
  }
};
var orderByFor = (sort) => {
  switch (sort) {
    case "price_asc":
      return { price: "asc" };
    case "price_desc":
      return { price: "desc" };
    case "start_date":
      return { startDate: "asc" };
    default:
      return { createdAt: "desc" };
  }
};
var listCourses = async (rawQuery) => {
  const parsed = listCoursesQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    throw new appError_default(
      status8.BAD_REQUEST,
      parsed.error.issues.map((issue) => {
        const field = issue.path.length > 0 ? issue.path.join(".") : "query";
        return `${field}: ${issue.message}`;
      }).join("; ")
    );
  }
  const { search, category, sort, page, limit } = parsed.data;
  const filters = [];
  if (search) {
    filters.push({
      OR: [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } }
      ]
    });
  }
  if (category) {
    filters.push({ category });
  }
  const where = filters.length > 0 ? { AND: filters } : {};
  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      select: courseSelect,
      orderBy: orderByFor(sort),
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.course.count({ where })
  ]);
  return {
    data: courses,
    meta: {
      page,
      limit,
      dataCount: total,
      totalPages: Math.ceil(total / limit) || 1
    }
  };
};
var getCourseById = async (courseId) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: courseSelect
  });
  if (!course) {
    throw new appError_default(status8.NOT_FOUND, "Course not found");
  }
  return course;
};
var getMyCourses = async (instructorId) => {
  return await prisma.course.findMany({
    where: { instructorId },
    select: courseSelect,
    orderBy: { createdAt: "desc" }
  });
};
var uploadCourseImage = async (file) => {
  if (!file) {
    return null;
  }
  const uploaded = await uploadImage_default(file.buffer, {
    folder: COURSE_IMAGE_FOLDER
  });
  if (!uploaded) {
    throw new appError_default(
      status8.BAD_REQUEST,
      "Course image could not be uploaded"
    );
  }
  return {
    imageUrl: uploaded.secure_url,
    imagePublicId: uploaded.public_id
  };
};
var destroyCourseImage = async (publicId) => {
  if (!publicId) {
    return;
  }
  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.log("Course image could not be removed from Cloudinary", error);
  }
};
var createCourse = async (instructorId, payload) => {
  const image = await uploadCourseImage(payload.image);
  return await prisma.course.create({
    data: {
      title: payload.title,
      description: payload.description,
      category: payload.category,
      price: payload.price,
      capacity: payload.capacity,
      startDate: payload.startDate,
      imageUrl: image?.imageUrl ?? null,
      imagePublicId: image?.imagePublicId ?? null,
      instructor: { connect: { id: instructorId } }
    },
    select: courseSelect
  });
};
var updateCourse = async (instructorId, courseId, payload) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: {
      id: true,
      instructorId: true,
      seatsTaken: true,
      imagePublicId: true
    }
  });
  if (!course) {
    throw new appError_default(status8.NOT_FOUND, "Course not found");
  }
  if (course.instructorId !== instructorId) {
    throw new appError_default(status8.FORBIDDEN, "You can only edit your own courses");
  }
  if (payload.capacity !== void 0 && payload.capacity < course.seatsTaken) {
    throw new appError_default(
      status8.BAD_REQUEST,
      `Capacity cannot be less than seats already taken (${course.seatsTaken})`
    );
  }
  const image = await uploadCourseImage(payload.image);
  const data = {};
  if (payload.title !== void 0) data.title = payload.title;
  if (payload.description !== void 0) data.description = payload.description;
  if (payload.category !== void 0) data.category = payload.category;
  if (payload.price !== void 0) data.price = payload.price;
  if (payload.capacity !== void 0) data.capacity = payload.capacity;
  if (payload.startDate !== void 0) data.startDate = payload.startDate;
  if (image) {
    data.imageUrl = image.imageUrl;
    data.imagePublicId = image.imagePublicId;
  }
  if (Object.keys(data).length === 0) {
    return await getCourseById(course.id);
  }
  const updated = await prisma.course.update({
    where: { id: course.id },
    data,
    select: courseSelect
  });
  if (image && course.imagePublicId) {
    await destroyCourseImage(course.imagePublicId);
  }
  return updated;
};
var deleteCourse = async (instructorId, courseId) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, title: true, instructorId: true, imagePublicId: true }
  });
  if (!course) {
    throw new appError_default(status8.NOT_FOUND, "Course not found");
  }
  if (course.instructorId !== instructorId) {
    throw new appError_default(
      status8.FORBIDDEN,
      "You can only delete your own courses"
    );
  }
  const enrollmentCount = await prisma.enrollment.count({
    where: { courseId: course.id }
  });
  if (enrollmentCount > 0) {
    throw new appError_default(
      status8.CONFLICT,
      "A course with enrollments cannot be deleted"
    );
  }
  await prisma.course.delete({ where: { id: course.id } });
  await destroyCourseImage(course.imagePublicId);
  return { id: course.id, title: course.title };
};
var CourseService = {
  listCourses,
  getCourseById,
  getMyCourses,
  createCourse,
  updateCourse,
  deleteCourse
};

// src/app/modules/course/course.controller.ts
var listCourses2 = catchAsync(async (req, res) => {
  const result = await CourseService.listCourses(req.query);
  sendResponse_default(res, {
    message: "Courses fetched successfully",
    data: result.data,
    meta: result.meta
  });
});
var getCourseById2 = catchAsync(async (req, res) => {
  const result = await CourseService.getCourseById(req.params.id);
  sendResponse_default(res, {
    message: "Course fetched successfully",
    data: result
  });
});
var getMyCourses2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await CourseService.getMyCourses(user.id);
  sendResponse_default(res, {
    message: "Your courses fetched successfully",
    data: result
  });
});
var createCourse2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await CourseService.createCourse(user.id, req.body);
  sendResponse_default(res, {
    status: status9.CREATED,
    message: "Course created successfully",
    data: result
  });
});
var updateCourse2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await CourseService.updateCourse(
    user.id,
    req.params.id,
    req.body
  );
  sendResponse_default(res, {
    message: "Course updated successfully",
    data: result
  });
});
var deleteCourse2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await CourseService.deleteCourse(
    user.id,
    req.params.id
  );
  sendResponse_default(res, {
    message: "Course deleted successfully",
    data: result
  });
});
var CourseController = {
  listCourses: listCourses2,
  getCourseById: getCourseById2,
  getMyCourses: getMyCourses2,
  createCourse: createCourse2,
  updateCourse: updateCourse2,
  deleteCourse: deleteCourse2
};

// src/app/modules/course/course.route.ts
var router3 = Router3();
router3.get("/", CourseController.listCourses);
router3.get(
  "/instructor/mine",
  auth_default(Role.INSTRUCTOR),
  CourseController.getMyCourses
);
router3.get("/:id", CourseController.getCourseById);
router3.post(
  "/",
  auth_default(Role.INSTRUCTOR),
  multer_default.single("image"),
  mergeMulterPayload_default("image"),
  validateRequest_default(createCourseSchema),
  CourseController.createCourse
);
router3.patch(
  "/:id",
  auth_default(Role.INSTRUCTOR),
  multer_default.single("image"),
  mergeMulterPayload_default("image"),
  validateRequest_default(updateCourseSchema),
  CourseController.updateCourse
);
router3.delete("/:id", auth_default(Role.INSTRUCTOR), CourseController.deleteCourse);
var CourseRoutes = router3;

// src/app/modules/enrollment/enrollment.route.ts
import { Router as Router4 } from "express";

// src/app/modules/enrollment/enrollment.controller.ts
import status12 from "http-status";

// src/app/modules/enrollment/enrollment.service.ts
import status11 from "http-status";

// src/app/lib/stripe.ts
import status10 from "http-status";
import Stripe from "stripe";
var STRIPE_CURRENCY = "usd";
var CHECKOUT_SESSION_TTL_SECONDS = 31 * 60;
var stripeClient = null;
var getStripe = () => {
  if (!config_default.stripe_secret_key) {
    throw new appError_default(
      status10.INTERNAL_SERVER_ERROR,
      "Stripe is not configured on this server"
    );
  }
  if (!stripeClient) {
    stripeClient = new Stripe(config_default.stripe_secret_key);
  }
  return stripeClient;
};
var createStripeCheckoutSession = async (params) => {
  const stripe = getStripe();
  return await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: params.customerEmail,
    client_reference_id: params.enrollmentId,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: STRIPE_CURRENCY,
          unit_amount: Math.round(params.amount * 100),
          product_data: { name: params.courseTitle }
        }
      }
    ],
    metadata: {
      enrollmentId: params.enrollmentId,
      studentId: params.studentId,
      courseId: params.courseId
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    expires_at: Math.floor(Date.now() / 1e3) + CHECKOUT_SESSION_TTL_SECONDS
  });
};
var retrieveStripeCheckoutSession = async (sessionId) => {
  const stripe = getStripe();
  return await stripe.checkout.sessions.retrieve(sessionId);
};
var verifyStripeWebhook = (rawBody, signature) => {
  if (!config_default.stripe_webhook_secret) {
    throw new appError_default(
      status10.INTERNAL_SERVER_ERROR,
      "Stripe webhook secret is not configured on this server"
    );
  }
  if (!signature) {
    throw new appError_default(status10.BAD_REQUEST, "Missing Stripe signature");
  }
  try {
    return getStripe().webhooks.constructEvent(
      rawBody,
      signature,
      config_default.stripe_webhook_secret
    );
  } catch {
    throw new appError_default(status10.BAD_REQUEST, "Invalid Stripe webhook signature");
  }
};

// src/app/modules/enrollment/enrollment.service.ts
var PENDING_EXPIRY_MS = 30 * 60 * 1e3;
var enrollmentBaseSelect = {
  id: true,
  studentId: true,
  courseId: true,
  amount: true,
  status: true,
  transactionId: true,
  valId: true,
  paidAt: true,
  createdAt: true,
  updatedAt: true
};
var myEnrollmentSelect = {
  ...enrollmentBaseSelect,
  course: {
    select: {
      id: true,
      title: true,
      imageUrl: true,
      category: true,
      startDate: true,
      instructor: { select: { id: true, name: true } }
    }
  }
};
var instructorEnrollmentSelect = {
  ...enrollmentBaseSelect,
  student: {
    select: { id: true, name: true, email: true, avatarUrl: true }
  },
  course: {
    select: { id: true, title: true, instructorId: true }
  }
};
var reserveSeat = async (tx, courseId) => {
  const reserved = await tx.course.updateMany({
    where: {
      id: courseId,
      seatsTaken: { lt: tx.course.fields.capacity }
    },
    data: { seatsTaken: { increment: 1 } }
  });
  if (reserved.count === 0) {
    throw new appError_default(status11.CONFLICT, "No seats left for this course");
  }
};
var releaseSeat = async (tx, courseId) => {
  await tx.course.updateMany({
    where: { id: courseId, seatsTaken: { gt: 0 } },
    data: { seatsTaken: { decrement: 1 } }
  });
};
var expirePendingEnrollments = async () => {
  const cutoff = new Date(Date.now() - PENDING_EXPIRY_MS);
  const stale = await prisma.enrollment.findMany({
    where: { status: "PENDING", createdAt: { lte: cutoff } },
    select: { id: true, courseId: true },
    take: 100
  });
  for (const enrollment of stale) {
    await prisma.$transaction(async (tx) => {
      const cancelled = await tx.enrollment.updateMany({
        where: { id: enrollment.id, status: "PENDING" },
        data: { status: "CANCELLED" }
      });
      if (cancelled.count === 1) {
        await releaseSeat(tx, enrollment.courseId);
      }
    });
  }
};
var cancelPendingEnrollment = async (enrollmentId, studentId) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: { id: true, courseId: true, studentId: true, status: true }
  });
  if (!enrollment || studentId && enrollment.studentId !== studentId) {
    throw new appError_default(status11.NOT_FOUND, "Enrollment not found");
  }
  if (enrollment.status === "CANCELLED") {
    return { id: enrollment.id, status: enrollment.status };
  }
  if (enrollment.status !== "PENDING") {
    throw new appError_default(
      status11.BAD_REQUEST,
      "Only pending enrollments can be cancelled here"
    );
  }
  await prisma.$transaction(async (tx) => {
    const cancelled = await tx.enrollment.updateMany({
      where: { id: enrollment.id, status: "PENDING" },
      data: { status: "CANCELLED" }
    });
    if (cancelled.count === 1) {
      await releaseSeat(tx, enrollment.courseId);
    }
  });
  return { id: enrollment.id, status: "CANCELLED" };
};
var createEnrollment = async (student, payload) => {
  await expirePendingEnrollments();
  const course = await prisma.course.findUnique({
    where: { id: payload.courseId },
    select: { id: true, title: true, price: true }
  });
  if (!course) {
    throw new appError_default(status11.NOT_FOUND, "Course not found");
  }
  const existing = await prisma.enrollment.findFirst({
    where: {
      studentId: student.id,
      courseId: course.id,
      status: { not: "CANCELLED" }
    },
    select: { id: true }
  });
  if (existing) {
    throw new appError_default(
      status11.CONFLICT,
      "You already have an active enrollment for this course"
    );
  }
  let enrollmentId;
  try {
    const created = await prisma.$transaction(async (tx) => {
      await reserveSeat(tx, course.id);
      return tx.enrollment.create({
        data: {
          studentId: student.id,
          courseId: course.id,
          amount: course.price,
          status: "PENDING"
        },
        select: { id: true }
      });
    });
    enrollmentId = created.id;
  } catch (error) {
    if (error instanceof prismaNamespace_exports.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new appError_default(
        status11.CONFLICT,
        "You already have an active enrollment for this course"
      );
    }
    throw error;
  }
  try {
    const session = await createStripeCheckoutSession({
      enrollmentId,
      studentId: student.id,
      courseId: course.id,
      customerEmail: student.email,
      courseTitle: course.title,
      amount: Number(course.price),
      successUrl: `${config_default.frontend_url}/payment/success?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${config_default.frontend_url}/payment/cancel?enrollment_id=${enrollmentId}`
    });
    if (!session.url) {
      throw new appError_default(
        status11.BAD_GATEWAY,
        "Stripe did not return a checkout URL"
      );
    }
    const enrollment = await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: { transactionId: session.id },
      select: myEnrollmentSelect
    });
    return { enrollment, paymentUrl: session.url };
  } catch (error) {
    await cancelPendingEnrollment(enrollmentId).catch(() => {
    });
    if (error instanceof appError_default) {
      throw error;
    }
    console.log("Stripe checkout session could not be created", error);
    throw new appError_default(
      status11.BAD_GATEWAY,
      "Could not start the payment. Please try again."
    );
  }
};
var getMyEnrollments = async (studentId) => {
  await expirePendingEnrollments();
  return await prisma.enrollment.findMany({
    where: { studentId },
    select: myEnrollmentSelect,
    orderBy: { createdAt: "desc" }
  });
};
var getInstructorEnrollments = async (instructorId) => {
  await expirePendingEnrollments();
  return await prisma.enrollment.findMany({
    where: { course: { instructorId } },
    select: instructorEnrollmentSelect,
    orderBy: { createdAt: "desc" }
  });
};
var ALLOWED_TRANSITIONS = {
  PAID: ["APPROVED"],
  APPROVED: ["COMPLETED"],
  PENDING: ["CANCELLED"]
};
var updateEnrollmentStatus = async (instructorId, enrollmentId, payload) => {
  await expirePendingEnrollments();
  const enrollment = await prisma.enrollment.findUnique({
    where: { id: enrollmentId },
    select: {
      id: true,
      courseId: true,
      status: true,
      course: { select: { instructorId: true } }
    }
  });
  if (!enrollment) {
    throw new appError_default(status11.NOT_FOUND, "Enrollment not found");
  }
  if (enrollment.course.instructorId !== instructorId) {
    throw new appError_default(
      status11.FORBIDDEN,
      "You can only manage enrollments for your own courses"
    );
  }
  const current = enrollment.status;
  const next = payload.status;
  const canCancel = next === "CANCELLED" && ["PENDING", "PAID", "APPROVED"].includes(current);
  const canMoveForward = ALLOWED_TRANSITIONS[current]?.includes(next) ?? false;
  if (!canCancel && !canMoveForward) {
    throw new appError_default(
      status11.BAD_REQUEST,
      `Cannot change enrollment status from ${current} to ${next}`
    );
  }
  if (next === "CANCELLED") {
    await prisma.$transaction(async (tx) => {
      const changed = await tx.enrollment.updateMany({
        where: { id: enrollment.id, status: current },
        data: { status: "CANCELLED" }
      });
      if (changed.count === 1) {
        await releaseSeat(tx, enrollment.courseId);
      } else {
        throw new appError_default(
          status11.CONFLICT,
          "Enrollment status changed, please refresh"
        );
      }
    });
  } else {
    const changed = await prisma.enrollment.updateMany({
      where: { id: enrollment.id, status: current },
      data: { status: next }
    });
    if (changed.count === 0) {
      throw new appError_default(
        status11.CONFLICT,
        "Enrollment status changed, please refresh"
      );
    }
  }
  return await prisma.enrollment.findUniqueOrThrow({
    where: { id: enrollment.id },
    select: instructorEnrollmentSelect
  });
};
var EnrollmentService = {
  createEnrollment,
  getMyEnrollments,
  getInstructorEnrollments,
  updateEnrollmentStatus
};

// src/app/modules/enrollment/enrollment.controller.ts
var createEnrollment2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await EnrollmentService.createEnrollment(user, req.body);
  sendResponse_default(res, {
    status: status12.CREATED,
    message: "Enrollment created. Continue to payment.",
    data: result
  });
});
var getMyEnrollments2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await EnrollmentService.getMyEnrollments(user.id);
  sendResponse_default(res, {
    message: "Enrollments fetched successfully",
    data: result
  });
});
var getInstructorEnrollments2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await EnrollmentService.getInstructorEnrollments(user.id);
  sendResponse_default(res, {
    message: "Instructor enrollments fetched successfully",
    data: result
  });
});
var updateEnrollmentStatus2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await EnrollmentService.updateEnrollmentStatus(
    user.id,
    req.params.id,
    req.body
  );
  sendResponse_default(res, {
    message: `Enrollment marked as ${result.status.toLowerCase()}`,
    data: result
  });
});
var EnrollmentController = {
  createEnrollment: createEnrollment2,
  getMyEnrollments: getMyEnrollments2,
  getInstructorEnrollments: getInstructorEnrollments2,
  updateEnrollmentStatus: updateEnrollmentStatus2
};

// src/app/modules/enrollment/enrollment.schema.ts
import z5 from "zod";
var createEnrollmentSchema = z5.object(
  {
    courseId: z5.uuid("Invalid course id")
  },
  "Please provide a valid object"
);
var updateEnrollmentStatusSchema = z5.object(
  {
    status: z5.enum(["APPROVED", "COMPLETED", "CANCELLED"], {
      error: "Status must be APPROVED, COMPLETED or CANCELLED"
    })
  },
  "Please provide a valid object"
);

// src/app/modules/enrollment/enrollment.route.ts
var router4 = Router4();
router4.post(
  "/",
  auth_default(Role.STUDENT),
  validateRequest_default(createEnrollmentSchema),
  EnrollmentController.createEnrollment
);
router4.get("/mine", auth_default(Role.STUDENT), EnrollmentController.getMyEnrollments);
router4.get(
  "/instructor",
  auth_default(Role.INSTRUCTOR),
  EnrollmentController.getInstructorEnrollments
);
router4.patch(
  "/:id/status",
  auth_default(Role.INSTRUCTOR),
  validateRequest_default(updateEnrollmentStatusSchema),
  EnrollmentController.updateEnrollmentStatus
);
var EnrollmentRoutes = router4;

// src/app/modules/payment/payment.route.ts
import { Router as Router5 } from "express";

// src/app/modules/payment/payment.controller.ts
import status14 from "http-status";

// src/app/modules/payment/payment.service.ts
import status13 from "http-status";
var enrollmentPaymentSelect = {
  id: true,
  studentId: true,
  courseId: true,
  amount: true,
  status: true,
  transactionId: true,
  valId: true,
  paidAt: true,
  createdAt: true,
  updatedAt: true,
  course: {
    select: {
      id: true,
      title: true,
      imageUrl: true,
      category: true,
      startDate: true
    }
  }
};
var validateSessionPayment = (session, expectedAmount) => {
  const expectedCents = Math.round(expectedAmount * 100);
  if (session.amount_total !== expectedCents) {
    throw new appError_default(
      status13.BAD_REQUEST,
      "Payment amount does not match the enrollment amount"
    );
  }
  if (session.currency !== STRIPE_CURRENCY) {
    throw new appError_default(
      status13.BAD_REQUEST,
      "Payment currency does not match the enrollment currency"
    );
  }
};
var markEnrollmentPaid = async (enrollmentId, session) => {
  const paymentIntentId = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id ?? null;
  const updated = await prisma.enrollment.updateMany({
    where: {
      id: enrollmentId,
      status: "PENDING",
      transactionId: session.id
    },
    data: {
      status: "PAID",
      paidAt: /* @__PURE__ */ new Date(),
      valId: paymentIntentId
    }
  });
  return updated.count === 1;
};
var handleCheckoutCompleted = async (session) => {
  if (session.payment_status !== "paid") {
    return;
  }
  const enrollment = await prisma.enrollment.findUnique({
    where: { transactionId: session.id },
    select: { id: true, amount: true, status: true }
  });
  if (!enrollment) {
    console.log(`No enrollment matches Stripe session ${session.id}`);
    return;
  }
  validateSessionPayment(session, Number(enrollment.amount));
  if (enrollment.status !== "PENDING") {
    return;
  }
  await markEnrollmentPaid(enrollment.id, session);
};
var handleCheckoutExpired = async (session) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { transactionId: session.id },
    select: { id: true, status: true }
  });
  if (!enrollment || enrollment.status !== "PENDING") {
    return;
  }
  await cancelPendingEnrollment(enrollment.id);
};
var handleWebhook = async (rawBody, signature) => {
  const event = verifyStripeWebhook(rawBody, signature);
  switch (event.type) {
    case "checkout.session.completed": {
      try {
        await handleCheckoutCompleted(
          event.data.object
        );
      } catch (error) {
        console.log("checkout.session.completed handling failed", error);
      }
      break;
    }
    case "checkout.session.expired": {
      try {
        await handleCheckoutExpired(
          event.data.object
        );
      } catch (error) {
        console.log("checkout.session.expired handling failed", error);
      }
      break;
    }
    default:
      break;
  }
  return { received: true };
};
var verifyPayment = async (student, payload) => {
  const enrollment = await prisma.enrollment.findUnique({
    where: { transactionId: payload.sessionId },
    select: { id: true, studentId: true, amount: true, status: true }
  });
  if (!enrollment) {
    throw new appError_default(
      status13.NOT_FOUND,
      "No enrollment found for this payment session"
    );
  }
  if (enrollment.studentId !== student.id) {
    throw new appError_default(
      status13.FORBIDDEN,
      "This payment session belongs to another account"
    );
  }
  if (enrollment.status === "PENDING") {
    const session = await retrieveStripeCheckoutSession(
      payload.sessionId
    ).catch(() => {
      throw new appError_default(status13.BAD_REQUEST, "Invalid checkout session id");
    });
    if (session.payment_status === "paid") {
      validateSessionPayment(session, Number(enrollment.amount));
      await markEnrollmentPaid(enrollment.id, session);
    }
  }
  return await prisma.enrollment.findUniqueOrThrow({
    where: { id: enrollment.id },
    select: enrollmentPaymentSelect
  });
};
var cancelPayment = async (student, payload) => {
  await expirePendingEnrollments();
  return await cancelPendingEnrollment(payload.enrollmentId, student.id);
};
var PaymentService = {
  handleWebhook,
  verifyPayment,
  cancelPayment
};

// src/app/modules/payment/payment.controller.ts
var handleWebhook2 = catchAsync(async (req, res) => {
  const rawBody = req.body;
  if (!Buffer.isBuffer(rawBody)) {
    throw new appError_default(
      status14.BAD_REQUEST,
      "Stripe webhook requires a raw request body"
    );
  }
  const signature = req.headers["stripe-signature"];
  await PaymentService.handleWebhook(
    rawBody,
    typeof signature === "string" ? signature : void 0
  );
  res.status(status14.OK).json({ received: true });
});
var verifyPayment2 = catchAsync(async (req, res) => {
  const user = req.user;
  const payload = req.body;
  const result = await PaymentService.verifyPayment(user, payload);
  sendResponse_default(res, {
    message: "Payment verified successfully",
    data: result
  });
});
var cancelPayment2 = catchAsync(async (req, res) => {
  const user = req.user;
  const payload = req.body;
  const result = await PaymentService.cancelPayment(user, payload);
  sendResponse_default(res, {
    message: "Enrollment cancelled and seat released",
    data: result
  });
});
var PaymentController = {
  handleWebhook: handleWebhook2,
  verifyPayment: verifyPayment2,
  cancelPayment: cancelPayment2
};

// src/app/modules/payment/payment.schema.ts
import z6 from "zod";
var verifyPaymentSchema = z6.object(
  {
    sessionId: z6.string("sessionId is required").min(1, "sessionId is required")
  },
  "Please provide a valid object"
);
var cancelPaymentSchema = z6.object(
  {
    enrollmentId: z6.uuid("Invalid enrollment id")
  },
  "Please provide a valid object"
);

// src/app/modules/payment/payment.route.ts
var router5 = Router5();
router5.post("/webhook", PaymentController.handleWebhook);
router5.post(
  "/verify",
  auth_default(Role.STUDENT),
  validateRequest_default(verifyPaymentSchema),
  PaymentController.verifyPayment
);
router5.post(
  "/cancel",
  auth_default(Role.STUDENT),
  validateRequest_default(cancelPaymentSchema),
  PaymentController.cancelPayment
);
var PaymentRoutes = router5;

// src/app/modules/review/review.route.ts
import { Router as Router6 } from "express";

// src/app/modules/review/review.controller.ts
import status16 from "http-status";

// src/app/modules/review/review.service.ts
import status15 from "http-status";
var reviewSelect = {
  id: true,
  studentId: true,
  courseId: true,
  rating: true,
  comment: true,
  createdAt: true,
  updatedAt: true,
  student: { select: { id: true, name: true, avatarUrl: true } }
};
var myReviewSelect = {
  ...reviewSelect,
  course: { select: { id: true, title: true, imageUrl: true } }
};
var listByCourse = async (courseId) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true }
  });
  if (!course) {
    throw new appError_default(status15.NOT_FOUND, "Course not found");
  }
  return await prisma.review.findMany({
    where: { courseId },
    select: reviewSelect,
    orderBy: { createdAt: "desc" }
  });
};
var listMine = async (studentId) => {
  return await prisma.review.findMany({
    where: { studentId },
    select: myReviewSelect,
    orderBy: { createdAt: "desc" }
  });
};
var createReview = async (studentId, courseId, payload) => {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true }
  });
  if (!course) {
    throw new appError_default(status15.NOT_FOUND, "Course not found");
  }
  const enrollment = await prisma.enrollment.findFirst({
    where: {
      studentId,
      courseId,
      status: { in: ["APPROVED", "COMPLETED"] }
    },
    select: { id: true }
  });
  if (!enrollment) {
    throw new appError_default(
      status15.FORBIDDEN,
      "You can review a course only after your enrollment is approved or completed"
    );
  }
  const existing = await prisma.review.findUnique({
    where: { studentId_courseId: { studentId, courseId } },
    select: { id: true }
  });
  if (existing) {
    throw new appError_default(
      status15.CONFLICT,
      "You have already reviewed this course"
    );
  }
  try {
    return await prisma.review.create({
      data: {
        studentId,
        courseId,
        rating: payload.rating,
        comment: payload.comment
      },
      select: reviewSelect
    });
  } catch (error) {
    if (error instanceof prismaNamespace_exports.PrismaClientKnownRequestError && error.code === "P2002") {
      throw new appError_default(
        status15.CONFLICT,
        "You have already reviewed this course"
      );
    }
    throw error;
  }
};
var updateReview = async (studentId, reviewId, payload) => {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, studentId: true }
  });
  if (!review) {
    throw new appError_default(status15.NOT_FOUND, "Review not found");
  }
  if (review.studentId !== studentId) {
    throw new appError_default(status15.FORBIDDEN, "You can only edit your own review");
  }
  const data = {};
  if (payload.rating !== void 0) data.rating = payload.rating;
  if (payload.comment !== void 0) data.comment = payload.comment;
  return await prisma.review.update({
    where: { id: review.id },
    data,
    select: reviewSelect
  });
};
var deleteReview = async (studentId, reviewId) => {
  const review = await prisma.review.findUnique({
    where: { id: reviewId },
    select: { id: true, studentId: true }
  });
  if (!review) {
    throw new appError_default(status15.NOT_FOUND, "Review not found");
  }
  if (review.studentId !== studentId) {
    throw new appError_default(status15.FORBIDDEN, "You can only delete your own review");
  }
  await prisma.review.delete({ where: { id: review.id } });
  return { id: review.id };
};
var ReviewService = {
  listByCourse,
  listMine,
  createReview,
  updateReview,
  deleteReview
};

// src/app/modules/review/review.controller.ts
var listByCourse2 = catchAsync(async (req, res) => {
  const result = await ReviewService.listByCourse(
    req.params.courseId
  );
  sendResponse_default(res, {
    message: "Reviews fetched successfully",
    data: result
  });
});
var listMine2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await ReviewService.listMine(user.id);
  sendResponse_default(res, {
    message: "Your reviews fetched successfully",
    data: result
  });
});
var createReview2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await ReviewService.createReview(
    user.id,
    req.params.courseId,
    req.body
  );
  sendResponse_default(res, {
    status: status16.CREATED,
    message: "Review created successfully",
    data: result
  });
});
var updateReview2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await ReviewService.updateReview(
    user.id,
    req.params.id,
    req.body
  );
  sendResponse_default(res, {
    message: "Review updated successfully",
    data: result
  });
});
var deleteReview2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await ReviewService.deleteReview(
    user.id,
    req.params.id
  );
  sendResponse_default(res, {
    message: "Review deleted successfully",
    data: result
  });
});
var ReviewController = {
  listByCourse: listByCourse2,
  listMine: listMine2,
  createReview: createReview2,
  updateReview: updateReview2,
  deleteReview: deleteReview2
};

// src/app/modules/review/review.schema.ts
import z7 from "zod";
var reviewFields = {
  rating: z7.coerce.number("Rating must be a number").int("Rating must be a whole number").min(1, "Rating must be between 1 and 5").max(5, "Rating must be between 1 and 5"),
  comment: z7.string("Comment is required").trim().min(2, "Comment must be at least 2 characters").max(1e3, "Comment can't be more than 1000 characters")
};
var createReviewSchema = z7.object(reviewFields, {
  message: "Please provide a valid object"
});
var updateReviewSchema = z7.object(
  {
    rating: reviewFields.rating.optional(),
    comment: reviewFields.comment.optional()
  },
  "Please provide a valid object"
).refine(
  (payload) => payload.rating !== void 0 || payload.comment !== void 0,
  { message: "Provide rating or comment to update" }
);

// src/app/modules/review/review.route.ts
var router6 = Router6();
router6.get("/courses/:courseId/reviews", ReviewController.listByCourse);
router6.post(
  "/courses/:courseId/reviews",
  auth_default(Role.STUDENT),
  validateRequest_default(createReviewSchema),
  ReviewController.createReview
);
router6.get("/reviews/mine", auth_default(Role.STUDENT), ReviewController.listMine);
router6.patch(
  "/reviews/:id",
  auth_default(Role.STUDENT),
  validateRequest_default(updateReviewSchema),
  ReviewController.updateReview
);
router6.delete(
  "/reviews/:id",
  auth_default(Role.STUDENT),
  ReviewController.deleteReview
);
var ReviewRoutes = router6;

// src/app/modules/stats/stats.route.ts
import { Router as Router7 } from "express";

// src/app/modules/stats/stats.service.ts
var ALL_STATUSES = [
  "PENDING",
  "PAID",
  "APPROVED",
  "COMPLETED",
  "CANCELLED"
];
var PAID_STATUSES = ["PAID", "APPROVED", "COMPLETED"];
var toStatusCounts = (rows) => {
  const counts = new Map(
    ALL_STATUSES.map((status18) => [status18, 0])
  );
  for (const row of rows) {
    counts.set(row.status, (counts.get(row.status) ?? 0) + 1);
  }
  return ALL_STATUSES.map((status18) => ({
    status: status18,
    count: counts.get(status18) ?? 0
  }));
};
var sumRevenue = (rows) => {
  const total = rows.filter((row) => PAID_STATUSES.includes(row.status)).reduce((sum, row) => sum + Number(row.amount), 0);
  return Number(total.toFixed(2));
};
var getStudentStats = async (studentId) => {
  const [enrollments, reviews] = await Promise.all([
    prisma.enrollment.findMany({
      where: { studentId },
      select: { status: true }
    }),
    prisma.review.count({ where: { studentId } })
  ]);
  const byStatus = toStatusCounts(enrollments);
  const countOf = (status18) => byStatus.find((item) => item.status === status18)?.count ?? 0;
  return {
    totals: {
      enrollments: enrollments.length,
      approved: countOf("APPROVED"),
      completed: countOf("COMPLETED"),
      reviews
    },
    byStatus
  };
};
var getInstructorStats = async (instructorId) => {
  const [courses, enrollments] = await Promise.all([
    prisma.course.count({ where: { instructorId } }),
    prisma.enrollment.findMany({
      where: { course: { instructorId } },
      select: { status: true, amount: true, studentId: true }
    })
  ]);
  return {
    totals: {
      courses,
      students: new Set(enrollments.map((item) => item.studentId)).size,
      revenue: sumRevenue(enrollments),
      pendingApprovals: enrollments.filter((item) => item.status === "PAID").length
    },
    byStatus: toStatusCounts(enrollments)
  };
};
var getAdminStats = async () => {
  const [users, courses, enrollments] = await Promise.all([
    prisma.user.count(),
    prisma.course.count(),
    prisma.enrollment.findMany({ select: { status: true, amount: true } })
  ]);
  return {
    totals: {
      users,
      courses,
      enrollments: enrollments.length,
      revenue: sumRevenue(enrollments)
    },
    byStatus: toStatusCounts(enrollments)
  };
};
var StatsService = {
  getStudentStats,
  getInstructorStats,
  getAdminStats
};

// src/app/modules/stats/stats.controller.ts
var getStudentStats2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await StatsService.getStudentStats(user.id);
  sendResponse_default(res, {
    message: "Student stats fetched successfully",
    data: result
  });
});
var getInstructorStats2 = catchAsync(async (req, res) => {
  const user = req.user;
  const result = await StatsService.getInstructorStats(user.id);
  sendResponse_default(res, {
    message: "Instructor stats fetched successfully",
    data: result
  });
});
var getAdminStats2 = catchAsync(async (_, res) => {
  const result = await StatsService.getAdminStats();
  sendResponse_default(res, {
    message: "Admin stats fetched successfully",
    data: result
  });
});
var StatsController = {
  getStudentStats: getStudentStats2,
  getInstructorStats: getInstructorStats2,
  getAdminStats: getAdminStats2
};

// src/app/modules/stats/stats.route.ts
var router7 = Router7();
router7.get("/student", auth_default(Role.STUDENT), StatsController.getStudentStats);
router7.get(
  "/instructor",
  auth_default(Role.INSTRUCTOR),
  StatsController.getInstructorStats
);
router7.get("/admin", auth_default(Role.ADMIN), StatsController.getAdminStats);
var StatsRoutes = router7;

// src/app/modules/user/user.route.ts
import { Router as Router8 } from "express";

// src/app/modules/user/user.service.ts
import status17 from "http-status";
var getMyProfile = async (userId) => {
  const userProfile = await prisma.user.findUnique({
    where: { id: userId },
    omit: { passwordHash: true }
  });
  if (!userProfile) {
    throw new appError_default(status17.NOT_FOUND, "User profile not found");
  }
  return userProfile;
};
var updateProfile = async (user, payload) => {
  const { name, email } = payload;
  if (email && email !== user.email) {
    const isEmailTaken = await prisma.user.findUnique({
      where: { email }
    });
    if (isEmailTaken) {
      throw new appError_default(status17.CONFLICT, "This email is already in use");
    }
  }
  const updatedUser = await prisma.user.update({
    where: { id: user.id },
    data: {
      ...name ? { name } : {},
      ...email ? { email } : {}
    },
    omit: { passwordHash: true }
  });
  return updatedUser;
};
var changePassword = async (user, payload) => {
  const { current_password, new_password } = payload;
  const existingUser = await prisma.user.findUnique({
    where: { id: user.id }
  });
  if (!existingUser) {
    throw new appError_default(status17.NOT_FOUND, "User not found");
  }
  if (!existingUser.passwordHash) {
    throw new appError_default(
      status17.BAD_REQUEST,
      "No password is set for this account"
    );
  }
  const isCurrentPasswordValid = await comparePassword(
    current_password,
    existingUser.passwordHash
  );
  if (!isCurrentPasswordValid) {
    throw new appError_default(status17.UNAUTHORIZED, "Current password is incorrect");
  }
  const hashedPassword = await hashPassword(new_password);
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: hashedPassword }
  });
  return true;
};
var updateAvatar = async (user, avatar) => {
  const existingUser = await prisma.user.findUnique({
    where: { id: user.id }
  });
  if (!existingUser) {
    throw new appError_default(status17.NOT_FOUND, "User not found");
  }
  const avatarDetails = await uploadImage_default(avatar.buffer, {
    folder: "profile/avatar"
  });
  if (!avatarDetails) {
    throw new appError_default(status17.BAD_REQUEST, "Avatar file is required");
  }
  await prisma.user.update({
    where: { id: user.id },
    data: {
      avatarUrl: avatarDetails.secure_url,
      avatarPublicId: avatarDetails.public_id
    }
  });
  if (existingUser.avatarPublicId) {
    await cloudinary.uploader.destroy(existingUser.avatarPublicId);
  }
  return avatarDetails.secure_url;
};
var UserService = {
  getMyProfile,
  updateProfile,
  changePassword,
  updateAvatar
};

// src/app/modules/user/user.controller.ts
var getMyProfile2 = catchAsync(async (req, res) => {
  const userId = req.user?.id;
  const result = await UserService.getMyProfile(userId);
  sendResponse_default(res, {
    message: "Profile data fetched Successfully",
    data: result
  });
});
var updateProfile2 = catchAsync(async (req, res) => {
  const user = req.user;
  const payload = req.body;
  const result = await UserService.updateProfile(user, payload);
  sendResponse_default(res, {
    message: "Profile updated Successfully",
    data: result
  });
});
var changePassword2 = catchAsync(async (req, res) => {
  const user = req.user;
  const payload = req.body;
  await UserService.changePassword(user, payload);
  sendResponse_default(res, {
    message: "Password changed Successfully"
  });
});
var updateAvatar2 = catchAsync(async (req, res) => {
  const avatar = req.file;
  const user = req.user;
  const result = await UserService.updateAvatar(user, avatar);
  sendResponse_default(res, {
    message: "Avatar updated Successfully",
    data: { avatarUrl: result }
  });
});
var UserController = {
  getMyProfile: getMyProfile2,
  updateProfile: updateProfile2,
  changePassword: changePassword2,
  updateAvatar: updateAvatar2
};

// src/app/modules/user/user.schema.ts
import z8 from "zod";
var passwordField2 = z8.string("password is required").min(8, "password must be 8 characters long").max(24, "password can't be more that 24 characters").regex(/[a-z]/, "password should have one small letter").regex(/[A-Z]/, "password should have one capital letter");
var updateProfileSchema = z8.object({
  name: z8.string("Name must be string").min(1, "Name can't be empty").optional(),
  email: z8.email("Invalid email format").optional()
});
var changePasswordSchema = z8.object({
  current_password: z8.string("Current password is required"),
  new_password: passwordField2
});
var updateAvatarSchema = z8.object({
  avatar: multerFileSchema
});

// src/app/modules/user/user.route.ts
var router8 = Router8();
router8.get("/me", auth_default(), UserController.getMyProfile);
router8.patch(
  "/me",
  auth_default(),
  validateRequest_default(updateProfileSchema),
  UserController.updateProfile
);
router8.patch(
  "/me/password",
  auth_default(),
  validateRequest_default(changePasswordSchema),
  UserController.changePassword
);
router8.patch(
  "/me/avatar",
  auth_default(),
  multer_default.single("avatar"),
  mergeMulterPayload_default("avatar"),
  validateRequest_default(updateAvatarSchema),
  UserController.updateAvatar
);
var UserRoutes = router8;

// src/app.ts
var app = express();
app.use(
  cors({
    origin: config_default.frontend_url,
    credentials: true
  })
);
app.use("/api/v1/payments/webhook", express.raw({ type: "application/json" }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use("/api/v1/auth", AuthRoutes);
app.use("/api/v1/users", UserRoutes);
app.use("/api/v1/admin", AdminRoutes);
app.use("/api/v1/courses", CourseRoutes);
app.use("/api/v1/enrollments", EnrollmentRoutes);
app.use("/api/v1/payments", PaymentRoutes);
app.use("/api/v1/stats", StatsRoutes);
app.use("/api/v1", ReviewRoutes);
app.get("/", async (_, res) => {
  res.status(200).json({
    success: true,
    message: "SkillShop server is running"
  });
});
app.use(notFound);
app.use(globalErrorHandler_default);
var app_default = app;

// src/server.ts
var port = config_default.port;
if (!port) {
  throw new Error("port is missing in env");
}
var main = async () => {
  try {
    await prisma.$connect();
    console.log("Connected to database successfully");
    await connectRedis().then(() => console.log("Redis connected successfully")).catch((error) => {
      console.log("Redis not reachable, auth OTP flows will fail", error);
    });
    await nodeMailer_default.verify().catch((error) => {
      console.log("nodemailer not reachable, OTP mails will fail", error);
    });
    app_default.listen(port, () => {
      console.log(`Server is running on port: ${port}`);
    });
  } catch (error) {
    console.log("Failed to start the server", error);
    prisma.$disconnect();
    process.exit(1);
  }
};
main();
//# sourceMappingURL=server.js.map