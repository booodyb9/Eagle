import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const settings = sqliteTable("settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export const services = sqliteTable("services", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  shortDesc: text("short_desc").notNull(),
  longDesc: text("long_desc").notNull(),
  imageKey: text("image_key").notNull(),
  icon: text("icon").notNull(),
  features: text("features").notNull(),
  seoTitle: text("seo_title").notNull(),
  seoDesc: text("seo_desc").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull(),
  title: text("title").notNull(),
  excerpt: text("excerpt").notNull(),
  body: text("body").notNull(),
  imageKey: text("image_key").notNull(),
  publishedDate: text("published_date").notNull(),
  seoTitle: text("seo_title").notNull(),
  seoDesc: text("seo_desc").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const reviews = sqliteTable("reviews", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  area: text("area").notNull(),
  service: text("service").notNull(),
  rating: integer("rating").notNull().default(5),
  text: text("text").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const faqs = sqliteTable("faqs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  scope: text("scope").notNull(),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  area: text("area").notNull(),
  service: text("service").notNull(),
  imageKey: text("image_key").notNull(),
  description: text("description").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});

export const comparisonRows = sqliteTable("comparison_rows", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  criterion: text("criterion").notNull(),
  ours: text("ours").notNull(),
  others: text("others").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
});
