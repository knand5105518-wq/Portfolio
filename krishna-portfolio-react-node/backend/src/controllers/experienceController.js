import { Experience } from "../models/Experience.js";
import { crudFactory } from "./crudFactory.js";

export const experienceController = crudFactory(Experience, {
  label: "Experience",
  sort: { isCurrent: -1, startDate: -1 },
  fields: [
    "company", "position", "startDate", "endDate", "isCurrent",
    "description", "technologies", "order",
  ],
});
