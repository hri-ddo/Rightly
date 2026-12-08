# Graph Report - CSE370  (2026-12-08)

## Corpus Check
- 203 files · ~336,629 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1383 nodes · 3294 edges · 76 communities (69 shown, 7 thin omitted)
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
- MeetingRepository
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
- JpaRepository
- MeetingRepository
- SecurityConfig.java
- Q: Redesign ChatView with WhatsApp/Messenger breathing room
- .requireUserId
- .send
- Q: create lawyer and customer test accounts with login credentials
- Q: Complete Sprint 2 messaging scheduling and WebRTC
- DirectoryView.tsx
- CookieUtils
- .toThreadResponse
- AvailabilitySlotRepository.java

## God Nodes (most connected - your core abstractions)
1. `User` - 70 edges
2. `ApiException` - 68 edges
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
- `ProfessionalSeedRunner` --references--> `UserRepository`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/repository/UserRepository.java
- `ProfessionalSeed` --references--> `Role`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/entity/Role.java
- `AuthController` --references--> `AuthService`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/controller/AuthController.java → backend-java/src/main/java/bd/rightly/model/service/AuthService.java

## Import Cycles
- None detected.

## Communities (76 total, 7 thin omitted)

### Community 0 - "AuthService"
Cohesion: 0.10
Nodes (24): ConfigurationProperties, RightlyJwtProperties, ConfigurationProperties, RightlyOtpProperties, RedisKeys, AuthService, HttpServletResponse, SecureRandom (+16 more)

### Community 1 - "UserRepository"
Cohesion: 0.05
Nodes (47): CorsConfig, Bean, Configuration, ConfigurationProperties, RightlyCorsProperties, Configuration, Override, WebSocketConfig (+39 more)

### Community 2 - "CookieUtils"
Cohesion: 0.08
Nodes (26): AuthUserPrincipal, Bean, Configuration, SecurityConfig, CookieNames, CsrfValidationFilter, Component, FilterChain (+18 more)

### Community 3 - "User"
Cohesion: 0.10
Nodes (26): EventCopy(), HomeSidebar(), when(), workItems(), apiClient, calendarService, dashboardService, directoryService (+18 more)

### Community 4 - "AuthController.java"
Cohesion: 0.16
Nodes (13): AuthController, GetMapping, HttpServletResponse, PostMapping, RequestMapping, ResponseEntity, RestController, AuthSessionResult (+5 more)

### Community 5 - "ProfessionalProfile"
Cohesion: 0.16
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
Cohesion: 0.19
Nodes (9): ProfessionalProfileResponse, ProfileUpdateRequest, PutMapping, RequestMapping, RestController, ProfileController, Service, Transactional (+1 more)

### Community 11 - "ProfileController.java"
Cohesion: 0.18
Nodes (8): MessageRepository, MessagePush, MultipartFile, ObjectMapper, Service, StringRedisTemplate, MessagingService, WebPushGateway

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
Nodes (26): ConfigurationProperties, RightlyGoogleProperties, CalendarConnectResponse, CalendarController, GetMapping, HttpServletResponse, Logger, RequestMapping (+18 more)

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
Cohesion: 0.23
Nodes (3): User, AuthSessionResult, Test

### Community 30 - "DirectoryView.tsx"
Cohesion: 0.14
Nodes (13): CrisisBar(), NotificationBell(), relativeTime(), SiteFooter(), initials(), ProfileMenu(), SiteHeader(), useQuickExit() (+5 more)

### Community 31 - "SchedulingService"
Cohesion: 0.16
Nodes (9): AvailabilityController, GetMapping, PutMapping, RequestMapping, RestController, AvailabilityReplaceRequest, SlotWindow, AvailabilitySlotResponse (+1 more)

### Community 32 - "User"
Cohesion: 0.16
Nodes (3): Entity, Table, Thread

### Community 33 - "AvailabilitySlot"
Cohesion: 0.19
Nodes (4): AvailabilitySlot, Entity, Table, AvailabilitySlotResponse

### Community 34 - "Meeting"
Cohesion: 0.13
Nodes (5): Entity, Table, ProfessionalProfile, ProfessionalProfileResponse, ProfessionalProfileResponse

### Community 35 - "MessageController.java"
Cohesion: 0.13
Nodes (12): CreateThreadRequest, MessageResponse, SendMessageRequest, GetMapping, MultipartFile, PostMapping, RequestMapping, ResponseEntity (+4 more)

### Community 36 - "ProfileEditView.tsx"
Cohesion: 0.11
Nodes (29): Alert(), Variant, Input(), Label(), Select(), TextArea(), useAuth(), authService (+21 more)

### Community 37 - "MessagingService"
Cohesion: 0.31
Nodes (9): ApplicationArguments, ApplicationRunner, ClientSeed, Component, Logger, Override, Transactional, ProfessionalSeed (+1 more)

### Community 39 - ".requireUserId"
Cohesion: 0.08
Nodes (15): Inbox, NotificationResponse, GetMapping, PostMapping, RequestMapping, RestController, NotificationController, AppNotification (+7 more)

### Community 40 - "Message"
Cohesion: 0.10
Nodes (7): AttachmentResponse, Entity, Table, Message, Query, AttachmentFile, MessageResponse

### Community 41 - "MessagingServiceTest"
Cohesion: 0.19
Nodes (8): Query, ThreadRepository, BeforeEach, ExtendWith, StringRedisTemplate, Test, ValueOperations, MessagingServiceTest

### Community 42 - "ChatView.tsx"
Cohesion: 0.20
Nodes (15): useRealtimeSocket(), messagingService, realtimeUrl(), MessageResponse, ThreadResponse, ATTACHMENT_TYPES, ChatScreen(), formatFileSize() (+7 more)

### Community 43 - "DashboardService.java"
Cohesion: 0.14
Nodes (12): DashboardController, GetMapping, RequestMapping, RestController, DashboardSummaryResponse, ProfessionalProfileRepository, Query, UserRepository (+4 more)

### Community 44 - "ProfileService.java"
Cohesion: 0.23
Nodes (4): Entity, Table, Meeting, Test

### Community 45 - "SchedulingServiceTest.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Create more dummy accounts for testing, Source Nodes

### Community 46 - "MeetingRepository"
Cohesion: 0.14
Nodes (14): ApiException, AvailabilitySlotRepository, Service, JoinResult, SignalRelay, Logger, SecureRandom, Service (+6 more)

### Community 47 - "AppRouter.tsx"
Cohesion: 0.31
Nodes (6): App(), AuthContext, AuthContextValue, AuthProvider(), AppRouter(), UserResponse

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
Cohesion: 0.19
Nodes (12): DirectoryController, GetMapping, RequestMapping, RestController, DirectoryPageResponse, DirectoryService, DirectoryPageResponse, ObjectMapper (+4 more)

### Community 62 - "JwtAuthenticationFilter.java"
Cohesion: 0.09
Nodes (21): NewsPost(), NewsScroll(), publishedLabel(), sourceMark(), labels, styles, VerificationBadge(), useAsyncResource() (+13 more)

### Community 63 - "AuthServiceTest.java"
Cohesion: 0.17
Nodes (11): MultipartFile, PostMapping, RequestMapping, RestController, VerificationController, Entity, Table, MultipartFile (+3 more)

### Community 64 - "JpaRepository"
Cohesion: 0.23
Nodes (7): Role, LAWYER, PSYCHIATRIST, USER, Page, Query, Pageable

### Community 65 - "MeetingRepository"
Cohesion: 0.23
Nodes (6): Query, MeetingRepository, CallSignalingServiceTest, BeforeEach, ExtendWith, Test

### Community 66 - "SecurityConfig.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Place a Choose NID file button on identity verification, Source Nodes

### Community 67 - "Q: Redesign ChatView with WhatsApp/Messenger breathing room"
Cohesion: 0.50
Nodes (3): Answer, Q: Redesign ChatView with WhatsApp/Messenger breathing room, Source Nodes

### Community 68 - ".requireUserId"
Cohesion: 0.17
Nodes (11): CreateMeetingRequest, MeetingResponse, GetMapping, PostMapping, RequestMapping, RestController, MeetingController, MeetingStatus (+3 more)

### Community 69 - ".send"
Cohesion: 0.22
Nodes (6): VerificationStatus, PENDING, REJECTED, UNVERIFIED, VERIFIED, IdentityVerifier

### Community 70 - "Q: create lawyer and customer test accounts with login credentials"
Cohesion: 0.50
Nodes (3): Answer, Q: create lawyer and customer test accounts with login credentials, Source Nodes

### Community 71 - "Q: Complete Sprint 2 messaging scheduling and WebRTC"
Cohesion: 0.50
Nodes (3): Answer, Q: Complete Sprint 2 messaging scheduling and WebRTC, Source Nodes

### Community 72 - "DirectoryView.tsx"
Cohesion: 0.16
Nodes (15): ProfessionalCard(), RequireAuth(), Button(), ButtonLink(), ButtonProps, Variant, variantClass, EmptyState() (+7 more)

### Community 73 - "CookieUtils"
Cohesion: 0.27
Nodes (4): Override, Service, LocalIdentityVerifier, ObjectStorage

### Community 74 - ".toThreadResponse"
Cohesion: 0.36
Nodes (3): ThreadResponse, ThreadResponse, Transactional

### Community 75 - "AvailabilitySlotRepository.java"
Cohesion: 0.47
Nodes (3): Query, Lock, Modifying

## Knowledge Gaps
- **166 isolated node(s):** `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED`, `DECLINED`, `USER` (+161 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **7 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ApiException` connect `MeetingRepository` to `AuthService`, `UserRepository`, `AuthController.java`, `ProfessionalProfile`, `ApiException`, `GlobalExceptionHandler.java`, `CorsConfig.java`, `ProfileController.java`, `MinioConfig.java`, `SafetyLayout.tsx`, `tsconfig.json`, `ApiException`, `SchedulingService`, `MessageController.java`, `DirectoryService.java`, `.requireUserId`, `Message`, `ProfileService.java`, `AuthServiceTest.java`, `MeetingRepository`, `.toThreadResponse`?**
  _High betweenness centrality (0.184) - this node is a cross-community bridge._
- **Why does `User` connect `ApiException` to `User`, `JpaRepository`, `Meeting`, `AuthService`, `.send`, `ApiException`, `.requireUserId`, `Message`, `DirectoryService.java`, `CorsConfig.java`, `DashboardService.java`, `ProfileService.java`, `ProfileController.java`, `.toThreadResponse`, `MeetingRepository`, `MessagingServiceTest`, `AuthServiceTest.java`?**
  _High betweenness centrality (0.075) - this node is a cross-community bridge._
- **Why does `MessagingService` connect `ProfileController.java` to `UserRepository`, `MessageController.java`, `DirectoryService.java`, `.requireUserId`, `Message`, `MessagingServiceTest`, `.toThreadResponse`, `DashboardService.java`, `CookieUtils`?**
  _High betweenness centrality (0.062) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `User` (e.g. with `.seedClient()` and `.seedProfessional()`) actually correct?**
  _`User` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `ProfessionalProfile` (e.g. with `.seedProfessional()` and `.acceptedMeeting()`) actually correct?**
  _`ProfessionalProfile` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Meeting` (e.g. with `.acceptGeneratesRoomCodeAndDeclineReleasesTheSlot()` and `.reminderIsSentOnceInsideTheHalfHourWindow()`) actually correct?**
  _`Meeting` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED` to the rest of the system?**
  _166 weakly-connected nodes found - possible documentation gaps or missing edges._