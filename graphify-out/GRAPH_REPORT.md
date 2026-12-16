# Graph Report - CSE370  (2026-12-16)

## Corpus Check
- 280 files · ~349,897 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1894 nodes · 4597 edges · 103 communities (95 shown, 8 thin omitted)
- Extraction: 86% EXTRACTED · 14% INFERRED · 0% AMBIGUOUS · INFERRED: 622 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `b3d95524`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- AuthService
- UserRepository
- CookieUtils
- User
- AuthController.java
- ProfessionalProfile
- ApiException
- Role
- HealthService
- GlobalExceptionHandler.java
- CorsConfig.java
- ProfileController.java
- LocalNotificationGateway
- RedisConfig.java
- MinioConfig.java
- RightlyConfig.java
- RightlyApplication
- bd.rightly:rightly-backend
- compilerOptions
- compilerOptions
- DESIGN.md
- DESIGN.md
- Rightly Architecture (concise)
- SafetyLayout.tsx
- plugins
- React + TypeScript + Vite
- tsconfig.json
- cli.py
- ApiException
- DirectoryView.tsx
- SchedulingService
- User
- AvailabilitySlot
- Meeting
- MessageController.java
- ProfileEditView.tsx
- MessagingService
- DirectoryService.java
- .requireUserId
- Message
- MessagingServiceTest
- ChatView.tsx
- DashboardService.java
- ProfileService.java
- SchedulingServiceTest.java
- UserRepository
- AppRouter.tsx
- 3. Feature-by-Feature Data Flow
- .requestOtp
- .toThreadResponse
- useAuth
- LocalWebPushGateway
- MeetingReminderScheduler
- Q: Flyway SQL extensions startup seed health smoke tests Neon dev DB
- Q: Neon PostgreSQL switch local dev env handling
- main.py
- README.md
- __init__.py
- rightly-platform
- SchedulingServiceTest.java
- JwtAuthenticationFilter.java
- AuthServiceTest.java
- ContentReport
- MeetingRepository
- SecurityConfig.java
- Q: Redesign ChatView with WhatsApp/Messenger breathing room
- .requireUserId
- CommunityComment
- Q: create lawyer and customer test accounts with login credentials
- Q: Complete Sprint 2 messaging scheduling and WebRTC
- DirectoryView.tsx
- CookieUtils
- .toThreadResponse
- CommunityAlias
- HomeSidebar.tsx
- Role
- .toResponse
- AuthContext.tsx
- CommunityKeywords
- Q: HikariCP JDBC timeout on OTP verify
- EvidenceService
- get_db_conn
- .initUpload
- GlobalExceptionHandler.java
- EvidenceController.java
- AssistantState
- SosServiceTest.java
- TrustedContact
- Citation
- .send
- ObjectStorage
- MinioObjectStorage
- RightlyMinioProperties
- NewsScroll.tsx
- JpaRepository
- DistressScorer
- test_ai.py
- MinioConfig.java
- embed_text
- MessageRepository
- Q: Complete Sprint 3 community SOS evidence vault

## God Nodes (most connected - your core abstractions)
1. `User` - 103 edges
2. `ApiException` - 89 edges
3. `ProfessionalProfile` - 52 edges
4. `UserRepository` - 51 edges
5. `Meeting` - 42 edges
6. `MessagingService` - 42 edges
7. `SchedulingService` - 41 edges
8. `ProfessionalProfileRepository` - 35 edges
9. `Message` - 33 edges
10. `AuthService` - 32 edges

## Surprising Connections (you probably didn't know these)
- `embed_text()` --calls--> `get_settings()`  [INFERRED]
  backend-ai/app/services/embeddings.py → backend-ai/app/config.py
- `_compose_with_llm()` --calls--> `get_settings()`  [INFERRED]
  backend-ai/app/services/graph.py → backend-ai/app/config.py
- `get_db_conn()` --calls--> `get_settings()`  [INFERRED]
  backend-ai/app/utils/db.py → backend-ai/app/config.py
- `_auth_cookie()` --calls--> `get_settings()`  [INFERRED]
  backend-ai/tests/test_ai.py → backend-ai/app/config.py
- `chat_stream()` --calls--> `require_session_user()`  [INFERRED]
  backend-ai/app/routes/chat.py → backend-ai/app/middleware/auth.py

## Import Cycles
- None detected.

## Communities (103 total, 8 thin omitted)

### Community 0 - "AuthService"
Cohesion: 0.07
Nodes (35): ConfigurationProperties, RightlyJwtProperties, ConfigurationProperties, RightlyOtpProperties, AuthController, GetMapping, HttpServletResponse, PostMapping (+27 more)

### Community 1 - "UserRepository"
Cohesion: 0.05
Nodes (47): CorsConfig, Bean, Configuration, ConfigurationProperties, RightlyCorsProperties, Configuration, Override, WebSocketConfig (+39 more)

### Community 2 - "CookieUtils"
Cohesion: 0.08
Nodes (26): AuthUserPrincipal, Bean, Configuration, SecurityConfig, CookieNames, CsrfValidationFilter, Component, FilterChain (+18 more)

### Community 3 - "User"
Cohesion: 0.07
Nodes (40): apiClient, assistantService, StreamHandlers, OtpVerifyPayload, calendarService, communityService, evidenceService, profileService (+32 more)

### Community 4 - "AuthController.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Add a home sidebar with Open-Meteo weather and Google Calendar work tracking, Source Nodes

### Community 5 - "ProfessionalProfile"
Cohesion: 0.13
Nodes (14): ConfigurationProperties, RightlyNewsProperties, NewsArticleResponse, GetMapping, RequestMapping, RestController, NewsController, Cache (+6 more)

### Community 6 - "ApiException"
Cohesion: 0.10
Nodes (9): MeetingStatus, ACCEPTED, DECLINED, REQUESTED, CallSignalingService, Service, JoinResult, SignalRelay (+1 more)

### Community 7 - "Role"
Cohesion: 0.05
Nodes (39): axios, dependencies, axios, react, react-dom, react-router-dom, devDependencies, oxlint (+31 more)

### Community 8 - "HealthService"
Cohesion: 0.22
Nodes (9): HealthController, GetMapping, RequestMapping, ResponseEntity, RestController, HealthService, Service, StringRedisTemplate (+1 more)

### Community 9 - "GlobalExceptionHandler.java"
Cohesion: 0.15
Nodes (12): CreateTrustedContactRequest, TrustedContactResponse, DeleteMapping, GetMapping, PostMapping, RequestMapping, RestController, SosController (+4 more)

### Community 10 - "CorsConfig.java"
Cohesion: 0.22
Nodes (9): ProfessionalProfileResponse, ProfileUpdateRequest, PutMapping, RequestMapping, RestController, ProfileController, Service, Transactional (+1 more)

### Community 11 - "ProfileController.java"
Cohesion: 0.16
Nodes (10): AttachmentResponse, Query, ThreadRepository, MessagePush, ObjectMapper, Service, StringRedisTemplate, Transactional (+2 more)

### Community 12 - "LocalNotificationGateway"
Cohesion: 0.36
Nodes (5): Logger, Override, Service, LocalNotificationGateway, JavaMailSender

### Community 13 - "RedisConfig.java"
Cohesion: 0.48
Nodes (5): Bean, Configuration, StringRedisTemplate, RedisConfig, RedisConnectionFactory

### Community 14 - "MinioConfig.java"
Cohesion: 0.19
Nodes (8): ConfigurationProperties, RightlyStorageProperties, FilesystemObjectStorage, Component, ConditionalOnProperty, Override, files, references

### Community 15 - "RightlyConfig.java"
Cohesion: 0.83
Nodes (3): Configuration, RightlyConfig, EnableConfigurationProperties

### Community 16 - "RightlyApplication"
Cohesion: 0.60
Nodes (3): RightlyApplication, EnableScheduling, SpringBootApplication

### Community 18 - "compilerOptions"
Cohesion: 0.08
Nodes (23): compilerOptions, allowArbitraryExtensions, allowImportingTsExtensions, erasableSyntaxOnly, jsx, lib, module, moduleDetection (+15 more)

### Community 19 - "compilerOptions"
Cohesion: 0.10
Nodes (19): compilerOptions, allowImportingTsExtensions, erasableSyntaxOnly, lib, module, moduleDetection, noEmit, noFallthroughCasesInSwitch (+11 more)

### Community 20 - "DESIGN.md"
Cohesion: 0.11
Nodes (17): Accreditation & Legal Badges, Aesthetic Foundation, Brand & Style, Buttons, Cards & Legal Brief Panels, Colors, Components, Elevation & Depth (+9 more)

### Community 21 - "DESIGN.md"
Cohesion: 0.11
Nodes (17): Accreditation & Legal Badges, Aesthetic Foundation, Brand & Style, Buttons, Cards & Legal Brief Panels, Colors, Components, Elevation & Depth (+9 more)

### Community 22 - "Rightly Architecture (concise)"
Cohesion: 0.08
Nodes (22): Authentication (FR-01), Data stores, Directory (FR-10/11), Infrastructure, MVC boundaries, Rightly Architecture (concise), Verification (FR-02), 1. Clone and enter the repo (+14 more)

### Community 23 - "SafetyLayout.tsx"
Cohesion: 0.07
Nodes (26): ConfigurationProperties, RightlyGoogleProperties, RedisKeys, CalendarConnectResponse, CalendarController, DeleteMapping, GetMapping, HttpServletResponse (+18 more)

### Community 24 - "plugins"
Cohesion: 0.22
Nodes (8): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema, oxc, typescript, warn

### Community 25 - "React + TypeScript + Vite"
Cohesion: 0.50
Nodes (3): Expanding the Oxlint configuration, React Compiler, React + TypeScript + Vite

### Community 26 - "tsconfig.json"
Cohesion: 0.20
Nodes (12): Day, WeatherResponse, GetMapping, RequestMapping, RestController, WeatherController, Cache, Logger (+4 more)

### Community 28 - "cli.py"
Cohesion: 0.14
Nodes (34): Namespace, Path, cmd_ai(), cmd_api(), cmd_doctor(), cmd_infra(), cmd_infra_docker(), cmd_infra_down() (+26 more)

### Community 29 - "ApiException"
Cohesion: 0.22
Nodes (8): AvailabilitySlotRepository, Query, BeforeEach, ExtendWith, Test, SchedulingServiceTest, Lock, Modifying

### Community 30 - "DirectoryView.tsx"
Cohesion: 0.14
Nodes (13): CrisisBar(), NotificationBell(), relativeTime(), SiteFooter(), initials(), ProfileMenu(), SiteHeader(), useQuickExit() (+5 more)

### Community 31 - "SchedulingService"
Cohesion: 0.14
Nodes (14): AvailabilityController, GetMapping, PutMapping, RequestMapping, RestController, AvailabilityReplaceRequest, SlotWindow, AvailabilitySlotResponse (+6 more)

### Community 32 - "User"
Cohesion: 0.19
Nodes (8): CommunityController, GetMapping, PostMapping, RequestMapping, RestController, CommunityCommentResponse, CreateCommunityCommentRequest, ReportCommunityPostRequest

### Community 33 - "AvailabilitySlot"
Cohesion: 0.16
Nodes (4): AvailabilitySlot, Entity, Table, AvailabilitySlotResponse

### Community 34 - "Meeting"
Cohesion: 0.14
Nodes (5): Entity, Table, User, AuthSessionResult, Test

### Community 35 - "MessageController.java"
Cohesion: 0.15
Nodes (12): CreateThreadRequest, MessageResponse, SendMessageRequest, ThreadResponse, GetMapping, MultipartFile, PostMapping, RequestMapping (+4 more)

### Community 36 - "ProfileEditView.tsx"
Cohesion: 0.15
Nodes (25): RequireAuth(), RequireVerified(), Alert(), Variant, Button(), ButtonLink(), ButtonProps, Variant (+17 more)

### Community 37 - "MessagingService"
Cohesion: 0.16
Nodes (13): ApplicationArguments, ApplicationRunner, ClientSeed, Component, Logger, Override, Transactional, ProfessionalSeed (+5 more)

### Community 38 - "DirectoryService.java"
Cohesion: 0.16
Nodes (3): Entity, Table, Thread

### Community 39 - ".requireUserId"
Cohesion: 0.08
Nodes (15): Inbox, NotificationResponse, GetMapping, PostMapping, RequestMapping, RestController, NotificationController, AppNotification (+7 more)

### Community 40 - "Message"
Cohesion: 0.17
Nodes (5): Entity, Table, Message, AttachmentFile, MessageResponse

### Community 41 - "MessagingServiceTest"
Cohesion: 0.29
Nodes (6): BeforeEach, ExtendWith, StringRedisTemplate, Test, ValueOperations, MessagingServiceTest

### Community 42 - "ChatView.tsx"
Cohesion: 0.16
Nodes (20): useRealtimeSocket(), messagingService, realtimeUrl(), schedulingService, AvailabilitySlotResponse, MeetingResponse, MessageResponse, ThreadResponse (+12 more)

### Community 43 - "DashboardService.java"
Cohesion: 0.12
Nodes (16): UserResponse, MultipartFile, PostMapping, RequestMapping, RestController, VerificationController, VerificationStatus, PENDING (+8 more)

### Community 44 - "ProfileService.java"
Cohesion: 0.16
Nodes (9): Entity, Table, Meeting, Query, MeetingRepository, CallSignalingServiceTest, BeforeEach, ExtendWith (+1 more)

### Community 45 - "SchedulingServiceTest.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Create more dummy accounts for testing, Source Nodes

### Community 46 - "UserRepository"
Cohesion: 0.12
Nodes (15): CommunityAlias, Entity, Table, CommunityAliasRepository, CommunityCommentRepository, CommunityPostRepository, ContentReportRepository, Query (+7 more)

### Community 47 - "AppRouter.tsx"
Cohesion: 0.11
Nodes (17): App(), AuthContext, AuthContextValue, AuthProvider(), AppRouter(), UserResponse, AssistantView(), CallView() (+9 more)

### Community 48 - "3. Feature-by-Feature Data Flow"
Cohesion: 0.17
Nodes (11): 1. The Main Parts of the System, 2. How Every Request Works, 3. Feature-by-Feature Data Flow, 4. Quick Map: Feature → Code Files, A. Safety Bar, Quick Exit & Emergency Page (FR-17, FR-19), B. Sign Up & Login with OTP (FR-01), C. NID & Selfie Verification (FR-02), D. Find a Lawyer or Psychiatrist (FR-10) (+3 more)

### Community 49 - ".requestOtp"
Cohesion: 0.50
Nodes (3): Answer, Q: How is Rightly connected to Neon?, Source Nodes

### Community 50 - ".toThreadResponse"
Cohesion: 0.50
Nodes (3): Answer, Q: when another developer wants to get the db access of neon how can he do so?, Source Nodes

### Community 51 - "useAuth"
Cohesion: 0.50
Nodes (3): Answer, Q: what was the dummy account created for testing, Source Nodes

### Community 52 - "LocalWebPushGateway"
Cohesion: 0.47
Nodes (4): Logger, Override, Service, LocalWebPushGateway

### Community 53 - "MeetingReminderScheduler"
Cohesion: 0.38
Nodes (3): Component, MeetingReminderScheduler, Scheduled

### Community 54 - "Q: Flyway SQL extensions startup seed health smoke tests Neon dev DB"
Cohesion: 0.50
Nodes (3): Answer, Q: Flyway SQL extensions startup seed health smoke tests Neon dev DB, Source Nodes

### Community 55 - "Q: Neon PostgreSQL switch local dev env handling"
Cohesion: 0.50
Nodes (3): Answer, Q: Neon PostgreSQL switch local dev env handling, Source Nodes

### Community 56 - "main.py"
Cohesion: 0.20
Nodes (9): get_settings(), normalize_postgres_url(), Settings, create_app(), Request, UUID, require_session_user(), BaseSettings (+1 more)

### Community 61 - "SchedulingServiceTest.java"
Cohesion: 0.15
Nodes (16): DirectoryController, GetMapping, RequestMapping, RestController, DirectoryPageResponse, Page, Query, ProfessionalProfileRepository (+8 more)

### Community 62 - "JwtAuthenticationFilter.java"
Cohesion: 0.11
Nodes (14): labels, styles, VerificationBadge(), dashboardService, DashboardSummaryResponse, VerificationStatus, DirectoryRegister(), firstName() (+6 more)

### Community 63 - "AuthServiceTest.java"
Cohesion: 0.06
Nodes (12): CommunityKeywords, CommunityPostResponse, CreateCommunityPostRequest, CommunityPost, Entity, Table, ContentReport, Entity (+4 more)

### Community 64 - "ContentReport"
Cohesion: 0.08
Nodes (13): AiMessageResponse, AiConversation, Entity, Table, AiMessage, Entity, Table, AiSenderType (+5 more)

### Community 65 - "MeetingRepository"
Cohesion: 0.12
Nodes (15): AiConversationDetailResponse, AiConversationResponse, GetMapping, RequestMapping, RestController, LegalAssistantController, AiConversationRepository, AiMessageRepository (+7 more)

### Community 66 - "SecurityConfig.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Place a Choose NID file button on identity verification, Source Nodes

### Community 67 - "Q: Redesign ChatView with WhatsApp/Messenger breathing room"
Cohesion: 0.50
Nodes (3): Answer, Q: Redesign ChatView with WhatsApp/Messenger breathing room, Source Nodes

### Community 68 - ".requireUserId"
Cohesion: 0.28
Nodes (7): CreateMeetingRequest, MeetingResponse, GetMapping, PostMapping, RequestMapping, RestController, MeetingController

### Community 69 - "CommunityComment"
Cohesion: 0.17
Nodes (5): CommunityComment, Entity, Table, Query, CommunityCommentResponse

### Community 70 - "Q: create lawyer and customer test accounts with login credentials"
Cohesion: 0.50
Nodes (3): Answer, Q: create lawyer and customer test accounts with login credentials, Source Nodes

### Community 71 - "Q: Complete Sprint 2 messaging scheduling and WebRTC"
Cohesion: 0.50
Nodes (3): Answer, Q: Complete Sprint 2 messaging scheduling and WebRTC, Source Nodes

### Community 72 - "DirectoryView.tsx"
Cohesion: 0.18
Nodes (8): ProfessionalCard(), directoryService, DirectoryPageResponse, DirectoryQuery, ProfessionalProfileResponse, Role, DirectoryView(), MessageAction()

### Community 73 - "CookieUtils"
Cohesion: 0.15
Nodes (4): EvidenceItem, Entity, Table, EvidenceItemResponse

### Community 75 - "CommunityAlias"
Cohesion: 0.18
Nodes (3): Entity, Table, SosAlert

### Community 76 - "HomeSidebar.tsx"
Cohesion: 0.16
Nodes (17): EventCopy(), HomeSidebar(), when(), workItems(), AsyncResourceState, useAsyncResource(), CalendarEvent, encryptEvidence() (+9 more)

### Community 77 - "Role"
Cohesion: 0.13
Nodes (10): DashboardController, GetMapping, RequestMapping, RestController, DashboardSummaryResponse, DashboardService, DashboardSummaryResponse, Service (+2 more)

### Community 78 - ".toResponse"
Cohesion: 0.15
Nodes (7): Entity, Table, ProfessionalProfile, ProfessionalProfileResponse, ProfessionalProfileResponse, ThreadResponse, ProfessionalProfileResponse

### Community 79 - "AuthContext.tsx"
Cohesion: 0.14
Nodes (3): Entity, Table, LegalDocument

### Community 81 - "Q: HikariCP JDBC timeout on OTP verify"
Cohesion: 0.50
Nodes (3): Answer, Q: HikariCP JDBC timeout on OTP verify, Source Nodes

### Community 82 - "EvidenceService"
Cohesion: 0.23
Nodes (8): EvidenceItemRepository, EvidenceService, Component, ObjectMapper, Service, StringRedisTemplate, Transactional, StringRedisTemplateBridge

### Community 83 - "get_db_conn"
Cohesion: 0.23
Nodes (10): chat_stream(), Request, append_message(), ensure_conversation(), flag_conversation_distress(), UUID, check_db_health(), get_db_conn() (+2 more)

### Community 84 - ".initUpload"
Cohesion: 0.20
Nodes (5): EvidenceUploadPartResponse, InitEvidenceUploadRequest, InitEvidenceUploadResponse, EvidenceUploadSession, InitEvidenceUploadResponse

### Community 85 - "GlobalExceptionHandler.java"
Cohesion: 0.31
Nodes (8): ErrorResponse, GlobalExceptionHandler, HttpServletRequest, Logger, ResponseEntity, ExceptionHandler, MethodArgumentNotValidException, RestControllerAdvice

### Community 86 - "EvidenceController.java"
Cohesion: 0.23
Nodes (8): EvidenceItemResponse, EvidenceController, GetMapping, HttpServletRequest, PostMapping, PutMapping, RequestMapping, RestController

### Community 87 - "AssistantState"
Cohesion: 0.38
Nodes (12): AssistantState, build_assistant_graph(), _clarify_node(), _compose_node(), _compose_with_llm(), _detect_district(), _distress_node(), _intake_node() (+4 more)

### Community 88 - "SosServiceTest.java"
Cohesion: 0.24
Nodes (5): SosAlertRequest, BeforeEach, ExtendWith, Test, SosServiceTest

### Community 89 - "TrustedContact"
Cohesion: 0.23
Nodes (3): Entity, Table, TrustedContact

### Community 90 - "Citation"
Cohesion: 0.21
Nodes (8): ChatStreamRequest, Citation, HealthResponse, RecommendedProfessional, health(), find_matching_professionals(), search_legal_documents(), BaseModel

### Community 92 - "ObjectStorage"
Cohesion: 0.24
Nodes (4): Override, Service, LocalIdentityVerifier, ObjectStorage

### Community 93 - "MinioObjectStorage"
Cohesion: 0.26
Nodes (6): Component, ConditionalOnProperty, MinioClient, Override, MinioObjectStorage, ObjectStat

### Community 94 - "RightlyMinioProperties"
Cohesion: 0.36
Nodes (6): ConfigurationProperties, RightlyMinioProperties, EvidencePresignService, Component, ConditionalOnProperty, MinioClient

### Community 95 - "NewsScroll.tsx"
Cohesion: 0.29
Nodes (8): NewsPost(), NewsScroll(), PLACES, publishedLabel(), sourceMark(), TOPICS, newsService, NewsArticle

### Community 96 - "JpaRepository"
Cohesion: 0.33
Nodes (4): LegalDocumentRepository, SosAlertRepository, TrustedContactRepository, JpaRepository

### Community 97 - "DistressScorer"
Cohesion: 0.25
Nodes (5): DistressScorer, Lightweight PyTorch linear + sigmoid scorer over a fixed crisis vocabulary., score_distress(), test_distress_classifier_flags_crisis_text(), Tensor

### Community 98 - "test_ai.py"
Cohesion: 0.38
Nodes (3): _auth_cookie(), _parse_sse(), test_clear_distressed_story_streams_citations_and_psychiatrist()

### Community 99 - "MinioConfig.java"
Cohesion: 0.48
Nodes (5): Bean, ConditionalOnProperty, Configuration, MinioClient, MinioConfig

### Community 100 - "embed_text"
Cohesion: 0.40
Nodes (4): embed_text(), local_deterministic_embedding(), Produces a normalized 1536-dim vector from word & bigram hashes for offline/loca, seed_laws()

### Community 102 - "Q: Complete Sprint 3 community SOS evidence vault"
Cohesion: 0.50
Nodes (3): Answer, Q: Complete Sprint 3 community SOS evidence vault, Source Nodes

## Knowledge Gaps
- **180 isolated node(s):** `bd.rightly:rightly-backend`, `USER`, `ASSISTANT`, `SYSTEM`, `REQUESTED` (+175 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **8 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ApiException` connect `.toThreadResponse` to `AuthService`, `UserRepository`, `ProfessionalProfile`, `ApiException`, `GlobalExceptionHandler.java`, `CorsConfig.java`, `ProfileController.java`, `MinioConfig.java`, `SafetyLayout.tsx`, `tsconfig.json`, `ApiException`, `SchedulingService`, `AvailabilitySlot`, `Meeting`, `.requireUserId`, `Message`, `DashboardService.java`, `ProfileService.java`, `UserRepository`, `AuthServiceTest.java`, `ContentReport`, `MeetingRepository`, `.requireUserId`, `CommunityComment`, `CookieUtils`, `CommunityAlias`, `Role`, `.toResponse`, `CommunityKeywords`, `EvidenceService`, `.initUpload`, `GlobalExceptionHandler.java`, `.send`, `ObjectStorage`, `MinioObjectStorage`, `RightlyMinioProperties`, `MessageRepository`?**
  _High betweenness centrality (0.176) - this node is a cross-community bridge._
- **Why does `User` connect `Meeting` to `AuthService`, `ApiException`, `GlobalExceptionHandler.java`, `ProfileController.java`, `ApiException`, `SchedulingService`, `MessagingService`, `DirectoryService.java`, `.requireUserId`, `Message`, `MessagingServiceTest`, `DashboardService.java`, `ProfileService.java`, `UserRepository`, `SchedulingServiceTest.java`, `AuthServiceTest.java`, `ContentReport`, `CookieUtils`, `.toThreadResponse`, `CommunityAlias`, `.toResponse`, `CommunityKeywords`, `EvidenceService`, `SosServiceTest.java`, `TrustedContact`?**
  _High betweenness centrality (0.084) - this node is a cross-community bridge._
- **Why does `UserRepository` connect `UserRepository` to `JpaRepository`, `AuthService`, `Meeting`, `MessagingService`, `.requireUserId`, `GlobalExceptionHandler.java`, `CorsConfig.java`, `ProfileController.java`, `DashboardService.java`, `Role`, `MessagingServiceTest`, `CommunityKeywords`, `EvidenceService`, `SosServiceTest.java`, `ApiException`, `SchedulingService`?**
  _High betweenness centrality (0.048) - this node is a cross-community bridge._
- **Are the 4 inferred relationships involving `User` (e.g. with `.seedClient()` and `.seedProfessional()`) actually correct?**
  _`User` has 4 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `ProfessionalProfile` (e.g. with `.seedProfessional()` and `.acceptedMeeting()`) actually correct?**
  _`ProfessionalProfile` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Meeting` (e.g. with `.acceptGeneratesRoomCodeAndDeclineReleasesTheSlot()` and `.reminderIsSentOnceInsideTheHalfHourWindow()`) actually correct?**
  _`Meeting` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `bd.rightly:rightly-backend`, `USER`, `ASSISTANT` to the rest of the system?**
  _180 weakly-connected nodes found - possible documentation gaps or missing edges._