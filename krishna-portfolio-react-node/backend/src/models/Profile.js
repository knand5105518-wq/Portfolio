import mongoose from "mongoose";

// A singleton document: the portfolio owner's public details.
const profileSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    role: { type: String, trim: true, maxlength: 120, default: "" },
    about: { type: String, trim: true, maxlength: 2000, default: "" },
    location: { type: String, trim: true, maxlength: 120, default: "" },
    email: { type: String, trim: true, lowercase: true, maxlength: 160, default: "" },
    phone: { type: String, trim: true, maxlength: 40, default: "" },
    linkedin: { type: String, trim: true, maxlength: 300, default: "" },
    github: { type: String, trim: true, maxlength: 300, default: "" },
    photo: { type: String, trim: true, default: "" },
  },
  { timestamps: true }
);

profileSchema.statics.getSingleton = async function getSingleton() {
  const existing = await this.findOne();
  if (existing) return existing;
  return this.create({ name: "Krishna Nand Vishwakarma" });
};

export const Profile = mongoose.model("Profile", profileSchema);
