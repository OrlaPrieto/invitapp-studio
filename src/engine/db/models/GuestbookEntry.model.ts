import mongoose, { Schema, type Model } from 'mongoose';

export interface GuestbookEntryDocument {
  _id: mongoose.Types.ObjectId;
  eventId: string;
  guestToken: string;
  author: string;
  message: string;
  audioUrl?: string;
  /** Moderación activa por defecto: nace oculto hasta aprobación del admin */
  approved: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GuestbookEntryMongooseSchema = new Schema<GuestbookEntryDocument>(
  {
    eventId: { type: String, required: true, index: true },
    guestToken: { type: String, required: true },
    author: { type: String, required: true },
    message: { type: String, required: true },
    audioUrl: { type: String },
    approved: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

export const GuestbookEntryModel: Model<GuestbookEntryDocument> =
  (mongoose.models.GuestbookEntry as Model<GuestbookEntryDocument> | undefined) ??
  mongoose.model<GuestbookEntryDocument>('GuestbookEntry', GuestbookEntryMongooseSchema);
