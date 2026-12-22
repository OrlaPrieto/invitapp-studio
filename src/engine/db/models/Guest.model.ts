import mongoose, { Schema, type Model } from 'mongoose';
import type { GuestRsvpStatus } from '@/engine/schemas/guest.schema';

export interface GuestDocument {
  _id: mongoose.Types.ObjectId;
  eventId: string;
  token: string;
  name: string;
  phone?: string;
  maxPasses: number;
  confirmedPasses: number;
  partyMembers: string[];
  attendingMembers: string[];
  rsvpStatus: GuestRsvpStatus;
  dietaryNotes?: string;
  tableName?: string;
  qrCodeToken?: string;
  checkedInAt?: Date;
  respondedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const GuestMongooseSchema = new Schema<GuestDocument>(
  {
    eventId: { type: String, required: true, index: true },
    token: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    phone: { type: String },
    maxPasses: { type: Number, required: true, min: 1, max: 15, default: 2 },
    confirmedPasses: { type: Number, default: 0, min: 0 },
    partyMembers: { type: [String], default: [] },
    attendingMembers: { type: [String], default: [] },
    rsvpStatus: { type: String, enum: ['pending', 'confirmed', 'declined'], default: 'pending' },
    dietaryNotes: { type: String },
    tableName: { type: String },
    qrCodeToken: { type: String },
    checkedInAt: { type: Date },
    respondedAt: { type: Date },
  },
  { timestamps: true }
);

export const GuestModel: Model<GuestDocument> =
  (mongoose.models.Guest as Model<GuestDocument> | undefined) ??
  mongoose.model<GuestDocument>('Guest', GuestMongooseSchema);
