import mongoose, { Schema, type Model } from 'mongoose';

export interface SongSuggestionDocument {
  _id: mongoose.Types.ObjectId;
  eventId: string;
  guestToken: string;
  guestName: string;
  title: string;
  artist: string;
  createdAt: Date;
  updatedAt: Date;
}

const SongSuggestionMongooseSchema = new Schema<SongSuggestionDocument>(
  {
    eventId: { type: String, required: true, index: true },
    guestToken: { type: String, required: true },
    guestName: { type: String, required: true },
    title: { type: String, required: true },
    artist: { type: String, required: true },
  },
  { timestamps: true }
);

export const SongSuggestionModel: Model<SongSuggestionDocument> =
  (mongoose.models.SongSuggestion as Model<SongSuggestionDocument> | undefined) ??
  mongoose.model<SongSuggestionDocument>('SongSuggestion', SongSuggestionMongooseSchema);
