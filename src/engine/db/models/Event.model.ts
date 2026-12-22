import mongoose, { Schema, type Model } from 'mongoose';
import type { EventDraft } from '@/engine/schemas/event.schema';

export interface EventDocument extends Omit<EventDraft, 'id'> {
  _id: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EventMongooseSchema = new Schema<EventDocument>(
  {
    slug: { type: String, required: true, unique: true, index: true },
    eventType: { type: String, enum: ['wedding', 'quinceanera', 'other'], default: 'wedding' },
    status: { type: String, enum: ['draft', 'active', 'archived'], default: 'draft', index: true },
    title: { type: String, default: '' },
    eventDate: { type: String },
    timezone: { type: String, default: 'America/Mexico_City' },
    honorees: { type: Schema.Types.Mixed, default: [] },
    theme: { type: Schema.Types.Mixed, default: { themeId: 'classic-elegance', colorOverrides: {}, audioEnabled: false, extraOptions: {} } },
    blocksOrder: { type: Schema.Types.Mixed, default: [] },
    blockData: { type: Schema.Types.Mixed, default: {} },
    webhooks: { type: Schema.Types.Mixed, default: { enabled: false, secretHeaderName: 'x-invitapp-signature' } },
    seo: { type: Schema.Types.Mixed, default: {} },
  },
  { timestamps: true }
);

export const EventModel: Model<EventDocument> =
  (mongoose.models.Event as Model<EventDocument> | undefined) ??
  mongoose.model<EventDocument>('Event', EventMongooseSchema);
