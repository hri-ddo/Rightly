# Graph Report - CSE370  (2026-12-08)

## Corpus Check
- 204 files · ~337,404 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1397 nodes · 3322 edges · 72 communities (66 shown, 6 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 426 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `8a8a1b86`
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
- MeetingRepository
- SecurityConfig.java
- Q: Redesign ChatView with WhatsApp/Messenger breathing room
- .requireUserId
- Q: create lawyer and customer test accounts with login credentials
- Q: Complete Sprint 2 messaging scheduling and WebRTC
- DirectoryView.tsx
- CookieUtils
- .toThreadResponse

## God Nodes (most connected - your core abstractions)
1. `User` - 70 edges
2. `ApiException` - 69 edges
3. `ProfessionalProfile` - 48 edges
4. `Meeting` - 42 edges
5. `MessagingService` - 42 edges
6. `SchedulingService` - 41 edges
7. `UserRepository` - 38 edges
8. `Message` - 33 edges
9. `AuthService` - 32 edges
10. `ProfessionalProfileRepository` - 30 edges

## Surprising Connections (you probably didn't know these)
- `HoursEditor()` --indirect_call--> `when()`  [INFERRED]
  frontend/src/views/ProfileEditView.tsx → frontend/src/components/HomeSidebar.tsx
- `ProfessionalSeedRunner` --references--> `ProfessionalProfileRepository`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/repository/ProfessionalProfileRepository.java
- `ProfessionalSeed` --references--> `Role`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/entity/Role.java
- `MeetingController` --references--> `SchedulingService`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/controller/MeetingController.java → backend-java/src/main/java/bd/rightly/model/service/SchedulingService.java
- `MessageController` --references--> `MessagingService`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/controller/MessageController.java → backend-java/src/main/java/bd/rightly/model/service/MessagingService.java

## Import Cycles
- None detected.

## Communities (72 total, 6 thin omitted)

### Community 0 - "AuthService"
Cohesion: 0.05
Nodes (42): ConfigurationProperties, RightlyJwtProperties, ConfigurationProperties, RightlyOtpProperties, RedisKeys, AuthController, GetMapping, HttpServletResponse (+34 more)

### Community 1 - "UserRepository"
Cohesion: 0.05
Nodes (47): CorsConfig, Bean, Configuration, ConfigurationProperties, RightlyCorsProperties, Configuration, Override, WebSocketConfig (+39 more)

### Community 2 - "CookieUtils"
Cohesion: 0.09
Nodes (23): AuthUserPrincipal, Bean, Configuration, SecurityConfig, CookieNames, CsrfValidationFilter, Component, FilterChain (+15 more)

### Community 3 - "User"
Cohesion: 0.11
Nodes (15): ProfessionalCard(), apiClient, calendarService, dashboardService, directoryService, profileService, weatherService, CalendarOverview (+7 more)

### Community 4 - "AuthController.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Add a home sidebar with Open-Meteo weather and Google Calendar work tracking, Source Nodes

### Community 5 - "ProfessionalProfile"
Cohesion: 0.13
Nodes (14): ConfigurationProperties, RightlyNewsProperties, NewsArticleResponse, GetMapping, RequestMapping, RestController, NewsController, Cache (+6 more)

### Community 7 - "Role"
Cohesion: 0.05
Nodes (39): axios, dependencies, axios, react, react-dom, react-router-dom, devDependencies, oxlint (+31 more)

### Community 8 - "HealthService"
Cohesion: 0.22
Nodes (9): HealthController, GetMapping, RequestMapping, ResponseEntity, RestController, HealthService, Service, StringRedisTemplate (+1 more)

### Community 9 - "GlobalExceptionHandler.java"
Cohesion: 0.31
Nodes (8): ErrorResponse, GlobalExceptionHandler, HttpServletRequest, Logger, ResponseEntity, ExceptionHandler, MethodArgumentNotValidException, RestControllerAdvice

### Community 10 - "CorsConfig.java"
Cohesion: 0.23
Nodes (9): ProfessionalProfileResponse, ProfileUpdateRequest, PutMapping, RequestMapping, RestController, ProfileController, Service, Transactional (+1 more)

### Community 11 - "ProfileController.java"
Cohesion: 0.16
Nodes (10): Query, MessageRepository, MessagePush, MultipartFile, ObjectMapper, Service, StringRedisTemplate, Transactional (+2 more)

### Community 12 - "LocalNotificationGateway"
Cohesion: 0.36
Nodes (5): Logger, Override, Service, LocalNotificationGateway, JavaMailSender

### Community 13 - "RedisConfig.java"
Cohesion: 0.48
Nodes (5): Bean, Configuration, StringRedisTemplate, RedisConfig, RedisConnectionFactory

### Community 14 - "MinioConfig.java"
Cohesion: 0.08
Nodes (21): Bean, ConditionalOnProperty, Configuration, MinioClient, MinioConfig, ConfigurationProperties, RightlyMinioProperties, ConfigurationProperties (+13 more)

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
Cohesion: 0.08
Nodes (25): ConfigurationProperties, RightlyGoogleProperties, CalendarConnectResponse, CalendarController, GetMapping, HttpServletResponse, Logger, RequestMapping (+17 more)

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
Cohesion: 0.31
Nodes (3): BeforeEach, ExtendWith, SchedulingServiceTest

### Community 30 - "DirectoryView.tsx"
Cohesion: 0.14
Nodes (13): CrisisBar(), NotificationBell(), relativeTime(), SiteFooter(), initials(), ProfileMenu(), SiteHeader(), useQuickExit() (+5 more)

### Community 31 - "SchedulingService"
Cohesion: 0.13
Nodes (16): AvailabilityController, GetMapping, PutMapping, RequestMapping, RestController, AvailabilityReplaceRequest, SlotWindow, AvailabilitySlotResponse (+8 more)

### Community 32 - "User"
Cohesion: 0.16
Nodes (3): Entity, Table, Thread

### Community 33 - "AvailabilitySlot"
Cohesion: 0.14
Nodes (8): AvailabilitySlot, Entity, Table, AvailabilitySlotRepository, Query, AvailabilitySlotResponse, Lock, Modifying

### Community 34 - "Meeting"
Cohesion: 0.12
Nodes (5): Entity, Table, ProfessionalProfile, ProfessionalProfileResponse, ProfessionalProfileResponse

### Community 35 - "MessageController.java"
Cohesion: 0.17
Nodes (11): AttachmentResponse, MessageResponse, SendMessageRequest, GetMapping, MultipartFile, PostMapping, RequestMapping, ResponseEntity (+3 more)

### Community 36 - "ProfileEditView.tsx"
Cohesion: 0.12
Nodes (28): Button(), Input(), Label(), Select(), TextArea(), AuthContext, AuthContextValue, useAuth() (+20 more)

### Community 37 - "MessagingService"
Cohesion: 0.15
Nodes (11): ApplicationArguments, ApplicationRunner, ClientSeed, Component, Logger, Override, Transactional, ProfessionalSeed (+3 more)

### Community 38 - "DirectoryService.java"
Cohesion: 0.16
Nodes (5): Entity, Table, User, UserResponse, NotificationGateway

### Community 39 - ".requireUserId"
Cohesion: 0.08
Nodes (16): Inbox, NotificationResponse, GetMapping, PostMapping, RequestMapping, RestController, NotificationController, AppNotification (+8 more)

### Community 40 - "Message"
Cohesion: 0.12
Nodes (5): Entity, Table, Message, AttachmentFile, MessageResponse

### Community 41 - "MessagingServiceTest"
Cohesion: 0.20
Nodes (8): Query, ThreadRepository, BeforeEach, ExtendWith, StringRedisTemplate, Test, ValueOperations, MessagingServiceTest

### Community 42 - "ChatView.tsx"
Cohesion: 0.14
Nodes (24): useRealtimeSocket(), messagingService, realtimeUrl(), schedulingService, AvailabilitySlotResponse, MeetingResponse, MeetingStatus, MessageAttachment (+16 more)

### Community 43 - "DashboardService.java"
Cohesion: 0.12
Nodes (14): DashboardController, GetMapping, RequestMapping, RestController, DashboardSummaryResponse, VerificationStatus, PENDING, REJECTED (+6 more)

### Community 44 - "ProfileService.java"
Cohesion: 0.23
Nodes (4): Entity, Table, Meeting, Test

### Community 45 - "SchedulingServiceTest.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Create more dummy accounts for testing, Source Nodes

### Community 47 - "AppRouter.tsx"
Cohesion: 0.19
Nodes (9): App(), AuthProvider(), AppRouter(), CallView(), ChatView(), DashboardView(), DirectoryView(), EmergencyView() (+1 more)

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

### Community 61 - "SchedulingServiceTest.java"
Cohesion: 0.13
Nodes (20): DirectoryController, GetMapping, RequestMapping, RestController, DirectoryPageResponse, Role, LAWYER, PSYCHIATRIST (+12 more)

### Community 62 - "JwtAuthenticationFilter.java"
Cohesion: 0.10
Nodes (24): EventCopy(), HomeSidebar(), when(), workItems(), NewsPost(), NewsScroll(), PLACES, publishedLabel() (+16 more)

### Community 63 - "AuthServiceTest.java"
Cohesion: 0.17
Nodes (10): MultipartFile, PostMapping, RequestMapping, RestController, VerificationController, IdentityVerifier, MultipartFile, Service (+2 more)

### Community 65 - "MeetingRepository"
Cohesion: 0.17
Nodes (10): Query, MeetingRepository, CallSignalingService, Service, JoinResult, SignalRelay, CallSignalingServiceTest, BeforeEach (+2 more)

### Community 66 - "SecurityConfig.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Place a Choose NID file button on identity verification, Source Nodes

### Community 67 - "Q: Redesign ChatView with WhatsApp/Messenger breathing room"
Cohesion: 0.50
Nodes (3): Answer, Q: Redesign ChatView with WhatsApp/Messenger breathing room, Source Nodes

### Community 68 - ".requireUserId"
Cohesion: 0.13
Nodes (12): CreateMeetingRequest, MeetingResponse, GetMapping, PostMapping, RequestMapping, RestController, MeetingController, MeetingStatus (+4 more)

### Community 70 - "Q: create lawyer and customer test accounts with login credentials"
Cohesion: 0.50
Nodes (3): Answer, Q: create lawyer and customer test accounts with login credentials, Source Nodes

### Community 71 - "Q: Complete Sprint 2 messaging scheduling and WebRTC"
Cohesion: 0.50
Nodes (3): Answer, Q: Complete Sprint 2 messaging scheduling and WebRTC, Source Nodes

### Community 72 - "DirectoryView.tsx"
Cohesion: 0.16
Nodes (14): RequireAuth(), ButtonLink(), ButtonProps, Variant, variantClass, EmptyState(), ErrorState(), LoadingBlock() (+6 more)

### Community 73 - "CookieUtils"
Cohesion: 0.27
Nodes (4): Override, Service, LocalIdentityVerifier, ObjectStorage

### Community 74 - ".toThreadResponse"
Cohesion: 0.23
Nodes (3): CreateThreadRequest, ThreadResponse, ThreadResponse

## Knowledge Gaps
- **170 isolated node(s):** `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED`, `DECLINED`, `USER` (+165 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ApiException` connect `SchedulingService` to `AuthService`, `UserRepository`, `ProfessionalProfile`, `ApiException`, `GlobalExceptionHandler.java`, `CorsConfig.java`, `ProfileController.java`, `MinioConfig.java`, `SafetyLayout.tsx`, `tsconfig.json`, `ApiException`, `Meeting`, `DirectoryService.java`, `.requireUserId`, `Message`, `ProfileService.java`, `AuthServiceTest.java`, `MeetingRepository`, `.requireUserId`, `.toThreadResponse`?**
  _High betweenness centrality (0.186) - this node is a cross-community bridge._
- **Why does `User` connect `DirectoryService.java` to `User`, `MeetingRepository`, `Meeting`, `AuthService`, `MessagingService`, `.requireUserId`, `Message`, `MessagingServiceTest`, `DashboardService.java`, `ProfileService.java`, `ProfileController.java`, `ApiException`, `SchedulingService`, `SchedulingServiceTest.java`, `AuthServiceTest.java`?**
  _High betweenness centrality (0.067) - this node is a cross-community bridge._
- **Why does `MessagingService` connect `ProfileController.java` to `UserRepository`, `MessageController.java`, `MessagingService`, `DirectoryService.java`, `.requireUserId`, `Message`, `MessagingServiceTest`, `.toThreadResponse`, `CookieUtils`, `SchedulingServiceTest.java`?**
  _High betweenness centrality (0.065) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `User` (e.g. with `.seedClient()` and `.seedProfessional()`) actually correct?**
  _`User` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `ProfessionalProfile` (e.g. with `.seedProfessional()` and `.acceptedMeeting()`) actually correct?**
  _`ProfessionalProfile` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Meeting` (e.g. with `.acceptGeneratesRoomCodeAndDeclineReleasesTheSlot()` and `.reminderIsSentOnceInsideTheHalfHourWindow()`) actually correct?**
  _`Meeting` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED` to the rest of the system?**
  _170 weakly-connected nodes found - possible documentation gaps or missing edges._