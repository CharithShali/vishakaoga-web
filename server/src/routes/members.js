import { Router } from 'express';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { cardPhotoUrl, prepareCardPhoto, uploadCardPhoto, deleteCardPhoto } from '../services/photos.js';
import { Transaction } from '../models/Fund.js';
import { validate } from '../middleware/validate.js';
import { imageUpload } from '../middleware/upload.js';
import { profileUpdateSchema } from '../utils/profileSchema.js';

export const membersRouter = Router();

// GET /api/members/me  what the logged-in member's card shows
membersRouter.get('/me', requireAuth, async (req, res) => {
  const u = await User.findById(req.user._id).populate('branch', 'name code houses');
  // Years her membership fee has been recorded by a treasurer (voided records don't count)
  const paidYears = await Transaction.distinct('subscriptionYear', {
    member: u._id,
    subscriptionYear: { $ne: null },
    'voided.at': null,
  });
  res.json({
    member: { ...profileOf(u), subscriptionYears: paidYears.sort((a, b) => b - a) },
  });
});

// Everything on her card and "My profile" page.
function profileOf(u) {
  return {
    _id: u._id,
    email: u.email,
    fullName: u.fullName,
    nameAtSchool: u.nameAtSchool || '',
    phone: u.phone || '',
    currentCity: u.currentCity || '',
    address: u.address || '',
    profession: {
      category: u.profession?.category || '',
      title: u.profession?.title || '',
      workplace: u.profession?.workplace || '',
      showToMembers: Boolean(u.profession?.showToMembers),
    },
    memberNo: u.memberNo || null,
    status: u.status,
    branch: u.branch,
    batchYear: u.batchYear || null,
    yearJoined: u.yearJoined || null,
    lastClass: u.lastClass || '',
    house: u.house || '',
    admissionNo: u.admissionNo || '',
    schoolRoles: u.schoolRoles || [],
    sports: u.sports || '',
    otherAchievements: u.otherAchievements || '',
    photoUrl: cardPhotoUrl(u.photoId),
  };
}

// PUT /api/members/me  she updates her own profile.
// Email, branch and batch year are not changed here (they are part of her login
// and member number); the committee changes those.
membersRouter.put('/me', requireAuth, validate(profileUpdateSchema), async (req, res) => {
  const u = await User.findById(req.user._id);
  const p = req.body;
  if (p.yearJoined && u.batchYear && p.yearJoined > u.batchYear) {
    return res.status(400).json({ error: 'The year you joined must be before the year you left.', field: 'yearJoined' });
  }
  Object.assign(u, {
    fullName: p.fullName,
    phone: p.phone,
    nameAtSchool: p.nameAtSchool,
    currentCity: p.currentCity,
    address: p.address,
    profession: p.profession,
    yearJoined: p.yearJoined ?? null,
    lastClass: p.lastClass,
    house: p.house,
    admissionNo: p.admissionNo,
    schoolRoles: p.schoolRoles,
    sports: p.sports,
    otherAchievements: p.otherAchievements,
  });
  await u.save();
  await u.populate('branch', 'name code houses');
  res.json({ member: profileOf(u) });
});

// PUT /api/members/me/photo  (multipart "photo": the cropped picture)
// A new card photo. The old one is deleted once the new one is saved.
membersRouter.put('/me/photo', requireAuth, imageUpload.single('photo'), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Choose a photo.', field: 'photo' });
  let photo;
  try {
    photo = await prepareCardPhoto(req.file.buffer);
  } catch {
    return res.status(400).json({ error: 'We could not read that photo. Please try another one.', field: 'photo' });
  }
  const u = await User.findById(req.user._id);
  const oldId = u.photoId;
  u.photoId = await uploadCardPhoto(photo);
  await u.save();
  if (oldId && oldId !== u.photoId) await deleteCardPhoto(oldId);
  res.json({ photoUrl: cardPhotoUrl(u.photoId) });
});

// GET /api/members/me/photo  her photo, served from this site so the
// "Save card" button can draw it into a downloadable image.
membersRouter.get('/me/photo', requireAuth, async (req, res) => {
  const url = cardPhotoUrl(req.user.photoId);
  if (!url) return res.status(404).json({ error: 'No photo yet.' });

  const upstream = await fetch(url);
  if (!upstream.ok) return res.status(502).json({ error: 'Could not load the photo.' });

  res.set('Content-Type', upstream.headers.get('content-type') || 'image/webp');
  res.set('Cache-Control', 'private, max-age=3600');
  res.send(Buffer.from(await upstream.arrayBuffer()));
});
