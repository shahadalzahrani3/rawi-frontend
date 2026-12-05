import { VoiceSample } from "../models/index.js";
import AppError from "../utils/AppError.js";
import { requireFields, checkId } from "../utils/validate.js";

// Narrator adds a voice sample
export async function createVoiceSample(req, res) {
  requireFields(req.body, ["title", "audioUrl"]);

  const sample = await VoiceSample.create({
    narrator: req.user._id,
    title: req.body.title,
    audioUrl: req.body.audioUrl,
    durationSeconds: req.body.durationSeconds,
    primary: req.body.primary === true,
  });

  // Only one sample should be primary
  if (sample.primary) {
    await VoiceSample.updateMany(
      {
        narrator: req.user._id,
        _id: { $ne: sample._id },
      },
      { primary: false }
    );
  }

  res.status(201).json({
    status: "success",
    data: { sample },
  });
}

// Narrator sees their own samples
export async function getMyVoiceSamples(req, res) {
  const samples = await VoiceSample.find({
    narrator: req.user._id,
  }).sort({ primary: -1, createdAt: -1 });

  res.json({
    status: "success",
    data: { samples },
  });
}

// View a narrator's public voice samples
export async function getNarratorVoiceSamples(req, res) {
  checkId(req.params.narratorId);

  const samples = await VoiceSample.find({
    narrator: req.params.narratorId,
  }).sort({ primary: -1, createdAt: -1 });

  res.json({
    status: "success",
    data: { samples },
  });
}

// Narrator deletes their own sample
export async function deleteVoiceSample(req, res) {
  checkId(req.params.id);

  const sample = await VoiceSample.findById(req.params.id);

  if (!sample) {
    throw new AppError("Voice sample not found", 404);
  }

  if (!sample.narrator.equals(req.user._id)) {
    throw new AppError(
      "You cannot delete this voice sample",
      403
    );
  }

  await sample.deleteOne();

  res.status(204).end();
}