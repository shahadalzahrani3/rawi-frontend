// Fills the database with demo data so the app (and the grader) has something to show.
// Run from the server folder:  npm run seed
// WARNING: it deletes the existing data in these collections first.
import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { connectDB } from "./config/db.js";
import { User, Project, Audition, VoiceSample, Delivery, Payment, Notification } from "./models/index.js";

// Demo password for every seeded account (only for testing, written in the README)
const DEMO_PASSWORD = "Rawi@1234";

async function seed() {
  await connectDB();

  // 1. Clear old data
  await Promise.all([
    User.deleteMany({}), Project.deleteMany({}), Audition.deleteMany({}),
    VoiceSample.deleteMany({}), Delivery.deleteMany({}), Payment.deleteMany({}),
    Notification.deleteMany({})
  ]);

  // 2. Users
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);
  const [admin, author, author2, narrator, narrator2] = await User.create([
    { role: "admin", fullName: "Rawi Admin", email: "admin@rawi.test", phone: "0500000000", passwordHash, status: "active" },
    { role: "author", fullName: "Sara Alharbi", email: "author@rawi.test", phone: "0500000001", passwordHash, status: "active", city: "Riyadh", bio: "Novelist writing Saudi family stories." },
    { role: "author", fullName: "Khalid Alotaibi", email: "author2@rawi.test", phone: "0500000002", passwordHash, status: "active", city: "Jeddah" },
    { role: "narrator", fullName: "Noura Alqahtani", email: "narrator@rawi.test", phone: "0500000003", passwordHash, status: "active", city: "Dammam", gender: "female", dialects: ["Modern Standard Arabic", "Najdi"], voiceStyles: ["warm", "calm"], experienceYears: 4, bio: "Voice artist for audiobooks and podcasts." },
    { role: "narrator", fullName: "Faisal Alshehri", email: "narrator2@rawi.test", phone: "0500000004", passwordHash, status: "active", city: "Abha", gender: "male", dialects: ["Hijazi", "Modern Standard Arabic"], voiceStyles: ["dramatic"], experienceYears: 2 }
  ]);

  // 3. Projects in different statuses
  const inDays = (days) => new Date(Date.now() + days * 24 * 60 * 60 * 1000);
  const [approved, approved2, pending, draft, inProgress] = await Project.create([
    { author: author._id, title: "Sands of Memory", description: "A family saga across three generations in Najd.", genre: "Fiction", chapters: 12, estimatedHours: 8, budget: 4000, passage: "كانت الشمس تميل نحو الغروب حين عاد جدي من السوق...", dialect: "Najdi", tone: "warm", voiceStyle: "storyteller", gender: "female", deadline: inDays(30), status: "approved" },
    { author: author2._id, title: "The Last Caravan", description: "Adventure on the old incense route.", genre: "Adventure", chapters: 10, estimatedHours: 6, budget: 3000, passage: "تحركت القافلة قبل الفجر...", dialect: "Hijazi", tone: "dramatic", voiceStyle: "energetic", gender: "male", deadline: inDays(20), status: "approved" },
    { author: author._id, title: "Letters to Abha", description: "Short stories written as letters.", genre: "Short Stories", chapters: 8, budget: 2500, passage: "عزيزتي، وصلتني رسالتك...", dialect: "Modern Standard Arabic", tone: "calm", gender: "any", status: "pending" },
    { author: author2._id, title: "Untitled Draft", description: "Work in progress.", genre: "Poetry", budget: 1500, status: "draft" },
    { author: author._id, title: "Coffee and Rain", description: "Essays about daily life in the Eastern Province.", genre: "Non-fiction", chapters: 6, estimatedHours: 4, budget: 2000, dialect: "Modern Standard Arabic", tone: "calm", gender: "female", status: "in-progress" }
  ]);

  // 4. Voice samples, auditions, delivery, payment, notifications
  await VoiceSample.create([
    { narrator: narrator._id, title: "Novel excerpt (MSA)", audioUrl: "/uploads/samples/noura-msa.mp3", durationSeconds: 75, primary: true },
    { narrator: narrator._id, title: "Children's story (Najdi)", audioUrl: "/uploads/samples/noura-najdi.mp3", durationSeconds: 60 },
    { narrator: narrator2._id, title: "Dramatic reading", audioUrl: "/uploads/samples/faisal-drama.mp3", durationSeconds: 90, primary: true }
  ]);

  await Audition.create([
    { project: approved._id, narrator: narrator._id, audioUrl: "/uploads/auditions/a1.mp3", note: "Happy to match the warm tone.", status: "pending" },
    { project: approved2._id, narrator: narrator2._id, audioUrl: "/uploads/auditions/a2.mp3", status: "pending" },
    { project: approved2._id, narrator: narrator._id, audioUrl: "/uploads/auditions/a3.mp3", status: "rejected" },
    { project: inProgress._id, narrator: narrator._id, audioUrl: "/uploads/auditions/a4.mp3", status: "accepted" }
  ]);

  inProgress.selectedNarrator = narrator._id;
  await inProgress.save();

  await Delivery.create({
    project: inProgress._id, narrator: narrator._id, author: author._id, status: "in-progress",
    recordings: [
      { chapter: 1, audioUrl: "/uploads/recordings/coffee-ch1.mp3" },
      { chapter: 2, audioUrl: "/uploads/recordings/coffee-ch2.mp3" }
    ]
  });

  await Payment.create({ project: inProgress._id, author: author._id, narrator: narrator._id, amount: 2000, status: "pending" });

  await Notification.create([
    { user: narrator._id, type: "audition", message: "Your audition for \"Coffee and Rain\" was accepted.", link: "/narrator/assignments" },
    { user: author._id, type: "project", message: "\"Sands of Memory\" was approved and is now listed.", link: "/author/projects" },
    { user: admin._id, type: "project", message: "\"Letters to Abha\" is waiting for review.", link: "/admin/books" }
  ]);

  console.log("Seed finished: 5 users, 5 projects, 3 samples, 4 auditions, 1 delivery, 1 payment, 3 notifications");
  console.log(`Demo password for all accounts: ${DEMO_PASSWORD}`);
}

seed()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());