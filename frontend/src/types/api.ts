export type Role = 'USER' | 'LAWYER' | 'PSYCHIATRIST'

export type VerificationStatus = 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED'

export type MeetingStatus = 'REQUESTED' | 'ACCEPTED' | 'DECLINED'

export interface UserResponse {
  id: string
  fullName: string
  email: string | null
  phone: string | null
  role: Role
  verificationStatus: VerificationStatus
  verified: boolean
  createdAt: string
}

export interface AuthSessionResult {
  user: UserResponse
}

export interface DashboardSummaryResponse {
  totalProfessionals: number
  lawyersCount: number
  psychiatristsCount: number
  verifiedUsersCount: number
  verificationStatus: VerificationStatus | null
}

export interface ProfessionalProfileResponse {
  id: string
  userId: string
  displayName: string
  district: string
  specialty: string
  feeBdt: number
  languages: string
  bio: string | null
  role: Role
}

export interface DirectoryPageResponse {
  items: ProfessionalProfileResponse[]
  page: number
  size: number
  totalElements: number
}

export interface RegisterRequest {
  role: Role
  fullName: string
  email?: string
  phone?: string
}

export interface OtpContactRequest {
  email?: string
  phone?: string
}

export interface ProfileUpdateRequest {
  displayName: string
  district: string
  specialty: string
  feeBdt: number
  languages: string
  bio?: string
}

export interface ApiErrorBody {
  message?: string
}

export interface DirectoryQuery {
  role?: Role
  district?: string
  specialty?: string
  maxFee?: number
  language?: string
  page?: number
  size?: number
}

export interface ThreadResponse {
  id: string
  otherUserId: string
  otherName: string
  otherRole: Role
  professionalProfileId: string | null
  createdAt: string
  lastMessagePreview: string | null
}

export interface WeatherDay {
  date: string
  label: string
  highC: number
  lowC: number
  condition: string
}

export interface WeatherForecast {
  place: string
  temperatureC: number
  condition: string
  days: WeatherDay[]
}

export interface CalendarEvent {
  id: string
  title: string
  start: string | null
  href: string | null
}

export interface CalendarOverview {
  configured: boolean
  connected: boolean
  events: CalendarEvent[]
}

export interface NewsArticle {
  id: string
  title: string
  description: string | null
  url: string
  imageUrl: string | null
  source: string | null
  publishedAt: string | null
  place: string | null
}

export interface NotificationResponse {
  id: string
  title: string
  body: string
  href: string
  createdAt: string
  unread: boolean
}

export interface NotificationInbox {
  unreadCount: number
  items: NotificationResponse[]
}

export interface MessageAttachment {
  fileName: string
  contentType: string
  sizeBytes: number
}

export interface MessageResponse {
  id: string
  threadId: string
  senderId: string
  body: string
  sentAt: string
  attachment: MessageAttachment | null
}

export interface AvailabilitySlotResponse {
  id: string
  professionalId: string
  startTimeUtc: string
  endTimeUtc: string
  startDhaka: string
  endDhaka: string
  booked: boolean
}

export interface CommunityCommentResponse {
  id: string
  aliasName: string
  body: string
  createdAt: string
}

export interface CommunityPostResponse {
  id: string
  title: string
  body: string
  aliasName: string
  createdAt: string
  comments: CommunityCommentResponse[]
}

export interface CreateCommunityPostRequest {
  title: string
  body: string
}

export interface CreateCommunityCommentRequest {
  body: string
}

export interface ReportCommunityPostRequest {
  reason: string
}

export interface TrustedContactResponse {
  id: string
  name: string
  phone: string
}

export interface CreateTrustedContactRequest {
  name: string
  phone: string
}

export interface SosAlertRequest {
  latitude?: number | null
  longitude?: number | null
  typedAddress?: string | null
}

export interface EvidenceItemResponse {
  id: string
  fileName: string
  sizeBytes: number
  sha256: string
  clientTimestamp: string
  createdAt: string
}

export interface InitEvidenceUploadRequest {
  fileName: string
  sizeBytes: number
  sha256: string
  clientTimestamp: string
  partCount: number
}

export interface EvidenceUploadPartResponse {
  partNumber: number
  uploadUrl: string
  presignedUrl: string | null
}

export interface InitEvidenceUploadResponse {
  uploadId: string
  parts: EvidenceUploadPartResponse[]
}

export type AiSenderType = 'USER' | 'ASSISTANT' | 'SYSTEM'

export interface AiCitation {
  act_name: string
  section_number: string
  source_url: string | null
  excerpt: string
}

export interface AiRecommendedProfessional {
  id: string
  user_id: string
  display_name: string
  role: Role
  district: string
  specialty: string
  fee_bdt: number
  languages: string
}

export interface AiMessageResponse {
  id: string
  senderType: AiSenderType
  content: string
  citationsJson: string | null
  createdAt: string
}

export interface AiConversationResponse {
  id: string
  distressFlagged: boolean
  createdAt: string
  preview: string | null
}

export interface AiConversationDetailResponse {
  id: string
  distressFlagged: boolean
  createdAt: string
  messages: AiMessageResponse[]
  recommendedProfessionals: ProfessionalProfileResponse[]
}

export interface MeetingResponse {
  id: string
  slotId: string | null
  requesterId: string
  requesterName: string
  professionalProfileId: string
  professionalUserId: string
  professionalName: string
  status: MeetingStatus
  roomCode: string | null
  startTimeUtc: string | null
  startDhaka: string | null
  endTimeUtc: string | null
  endDhaka: string | null
  reminderSent: boolean
  createdAt: string
}