import { ApiError, asyncHandler } from "../utils/ApiError.js";

/**
 * Builds the five standard REST handlers for a Mongoose model. Every resource
 * in this API is a flat collection owned by the single admin, so the same
 * shape works for experience, projects and skills.
 */
export function crudFactory(Model, { label, sort = { createdAt: -1 }, fields }) {
  const pick = (body) => {
    const update = {};
    for (const field of fields) if (body[field] !== undefined) update[field] = body[field];
    return update;
  };

  return {
    list: asyncHandler(async (req, res) => {
      const docs = await Model.find().sort(sort);
      res.json({ success: true, count: docs.length, data: docs });
    }),

    get: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw ApiError.notFound(`${label} not found`);
      res.json({ success: true, data: doc });
    }),

    create: asyncHandler(async (req, res) => {
      const doc = await Model.create(pick(req.body));
      res.status(201).json({ success: true, message: `${label} created`, data: doc });
    }),

    update: asyncHandler(async (req, res) => {
      const doc = await Model.findById(req.params.id);
      if (!doc) throw ApiError.notFound(`${label} not found`);

      Object.assign(doc, pick(req.body));
      await doc.save();
      res.json({ success: true, message: `${label} updated`, data: doc });
    }),

    remove: asyncHandler(async (req, res) => {
      const doc = await Model.findByIdAndDelete(req.params.id);
      if (!doc) throw ApiError.notFound(`${label} not found`);
      res.json({ success: true, message: `${label} deleted`, data: { id: doc._id } });
    }),
  };
}
