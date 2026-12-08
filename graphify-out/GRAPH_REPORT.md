# Graph Report - CSE370  (2026-12-08)

## Corpus Check
- 170 files · ~325,407 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 1149 nodes · 2702 edges · 70 communities (64 shown, 6 thin omitted)
- Extraction: 87% EXTRACTED · 13% INFERRED · 0% AMBIGUOUS · INFERRED: 348 edges (avg confidence: 0.79)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `612dab61`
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
- .toThreadResponse
- SecurityConfig.java
- Q: Redesign ChatView with WhatsApp/Messenger breathing room
- Q: create lawyer and customer test accounts with login credentials
- Q: Complete Sprint 2 messaging scheduling and WebRTC

## God Nodes (most connected - your core abstractions)
1. `User` - 67 edges
2. `ApiException` - 50 edges
3. `ProfessionalProfile` - 48 edges
4. `Meeting` - 42 edges
5. `SchedulingService` - 40 edges
6. `UserRepository` - 35 edges
7. `MessagingService` - 34 edges
8. `ProfessionalProfileRepository` - 30 edges
9. `AvailabilitySlot` - 29 edges
10. `AuthService` - 29 edges

## Surprising Connections (you probably didn't know these)
- `ProfessionalSeedRunner` --references--> `ProfessionalProfileRepository`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/repository/ProfessionalProfileRepository.java
- `ProfessionalSeedRunner` --references--> `UserRepository`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/repository/UserRepository.java
- `ProfessionalSeed` --references--> `Role`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → backend-java/src/main/java/bd/rightly/model/entity/Role.java
- `MeetingController` --references--> `SchedulingService`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/controller/MeetingController.java → backend-java/src/main/java/bd/rightly/model/service/SchedulingService.java
- `MessageController` --references--> `MessagingService`  [EXTRACTED]
  backend-java/src/main/java/bd/rightly/controller/MessageController.java → backend-java/src/main/java/bd/rightly/model/service/MessagingService.java

## Import Cycles
- None detected.

## Communities (70 total, 6 thin omitted)

### Community 0 - "AuthService"
Cohesion: 0.06
Nodes (40): ConfigurationProperties, RightlyJwtProperties, ConfigurationProperties, RightlyOtpProperties, RedisKeys, AuthController, GetMapping, HttpServletResponse (+32 more)

### Community 1 - "UserRepository"
Cohesion: 0.06
Nodes (43): ConfigurationProperties, RightlyCorsProperties, Configuration, Override, WebSocketConfig, CallSignalingController, CloseStatus, Component (+35 more)

### Community 2 - "CookieUtils"
Cohesion: 0.09
Nodes (24): AuthUserPrincipal, Bean, Configuration, SecurityConfig, CookieNames, CsrfValidationFilter, Component, FilterChain (+16 more)

### Community 3 - "User"
Cohesion: 0.13
Nodes (19): AuthContext, AuthContextValue, apiClient, authService, OtpVerifyPayload, dashboardService, directoryService, profileService (+11 more)

### Community 4 - "AuthController.java"
Cohesion: 0.25
Nodes (5): Override, Service, LocalIdentityVerifier, ObjectStat, ObjectStorage

### Community 5 - "ProfessionalProfile"
Cohesion: 0.39
Nodes (5): MultipartFile, PostMapping, RequestMapping, RestController, VerificationController

### Community 6 - "ApiException"
Cohesion: 0.22
Nodes (4): Entity, Table, Meeting, Test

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
Cohesion: 0.21
Nodes (9): ProfessionalProfileResponse, ProfileUpdateRequest, PutMapping, RequestMapping, RestController, ProfileController, Service, Transactional (+1 more)

### Community 11 - "ProfileController.java"
Cohesion: 0.21
Nodes (7): MessageResponse, MessagePush, ObjectMapper, Service, StringRedisTemplate, Transactional, MessagingService

### Community 12 - "LocalNotificationGateway"
Cohesion: 0.36
Nodes (5): Logger, Override, Service, LocalNotificationGateway, JavaMailSender

### Community 13 - "RedisConfig.java"
Cohesion: 0.48
Nodes (5): Bean, Configuration, StringRedisTemplate, RedisConfig, RedisConnectionFactory

### Community 14 - "MinioConfig.java"
Cohesion: 0.29
Nodes (7): ConfigurationProperties, RightlyMinioProperties, Component, ConditionalOnProperty, MinioClient, Override, MinioObjectStorage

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
Cohesion: 0.24
Nodes (6): CrisisBar(), SiteFooter(), SiteHeader(), useQuickExit(), SafetyLayout(), triggerQuickExit()

### Community 24 - "plugins"
Cohesion: 0.22
Nodes (8): plugins, rules, react/only-export-components, react/rules-of-hooks, $schema, oxc, typescript, warn

### Community 25 - "React + TypeScript + Vite"
Cohesion: 0.50
Nodes (3): Expanding the Oxlint configuration, React Compiler, React + TypeScript + Vite

### Community 26 - "tsconfig.json"
Cohesion: 0.19
Nodes (8): ConfigurationProperties, RightlyStorageProperties, FilesystemObjectStorage, Component, ConditionalOnProperty, Override, files, references

### Community 28 - "cli.py"
Cohesion: 0.14
Nodes (34): Namespace, Path, cmd_ai(), cmd_api(), cmd_doctor(), cmd_infra(), cmd_infra_docker(), cmd_infra_down() (+26 more)

### Community 29 - "ApiException"
Cohesion: 0.14
Nodes (5): MeetingStatus, ACCEPTED, DECLINED, REQUESTED, MeetingResponse

### Community 30 - "DirectoryView.tsx"
Cohesion: 0.16
Nodes (15): RequireAuth(), Button(), ButtonLink(), ButtonProps, Variant, variantClass, EmptyState(), ErrorState() (+7 more)

### Community 31 - "SchedulingService"
Cohesion: 0.11
Nodes (18): AvailabilityController, GetMapping, PutMapping, RequestMapping, RestController, AvailabilityReplaceRequest, SlotWindow, AvailabilitySlotResponse (+10 more)

### Community 32 - "User"
Cohesion: 0.18
Nodes (3): Entity, Table, Thread

### Community 33 - "AvailabilitySlot"
Cohesion: 0.19
Nodes (4): AvailabilitySlot, Entity, Table, AvailabilitySlotResponse

### Community 34 - "Meeting"
Cohesion: 0.19
Nodes (12): DirectoryController, GetMapping, RequestMapping, RestController, DirectoryPageResponse, DirectoryService, DirectoryPageResponse, ObjectMapper (+4 more)

### Community 35 - "MessageController.java"
Cohesion: 0.19
Nodes (8): CreateThreadRequest, SendMessageRequest, ThreadResponse, GetMapping, PostMapping, RequestMapping, RestController, MessageController

### Community 36 - "ProfileEditView.tsx"
Cohesion: 0.17
Nodes (19): Alert(), Variant, Input(), Label(), Select(), TextArea(), useAuth(), verificationService (+11 more)

### Community 37 - "MessagingService"
Cohesion: 0.31
Nodes (9): ApplicationArguments, ApplicationRunner, ClientSeed, Component, Logger, Override, Transactional, ProfessionalSeed (+1 more)

### Community 38 - "DirectoryService.java"
Cohesion: 0.06
Nodes (14): Entity, Table, ProfessionalProfile, Entity, Table, User, AuthSessionResult, UserResponse (+6 more)

### Community 39 - ".requireUserId"
Cohesion: 0.19
Nodes (8): CreateMeetingRequest, MeetingResponse, GetMapping, PostMapping, RequestMapping, RestController, MeetingController, SecurityUtils

### Community 40 - "Message"
Cohesion: 0.22
Nodes (4): Entity, Table, Message, MessageResponse

### Community 41 - "MessagingServiceTest"
Cohesion: 0.18
Nodes (9): Query, ThreadRepository, WebPushGateway, BeforeEach, ExtendWith, StringRedisTemplate, Test, ValueOperations (+1 more)

### Community 42 - "ChatView.tsx"
Cohesion: 0.21
Nodes (15): useRealtimeSocket(), messagingService, realtimeUrl(), schedulingService, AvailabilitySlotResponse, MeetingResponse, MessageResponse, ThreadResponse (+7 more)

### Community 43 - "DashboardService.java"
Cohesion: 0.12
Nodes (15): DashboardController, GetMapping, RequestMapping, RestController, DashboardSummaryResponse, VerificationStatus, PENDING, REJECTED (+7 more)

### Community 44 - "ProfileService.java"
Cohesion: 0.28
Nodes (6): ApiException, MultipartFile, Service, Transactional, VerificationService, HttpStatus

### Community 45 - "SchedulingServiceTest.java"
Cohesion: 0.36
Nodes (3): ProfessionalProfileRepository, Query, UserRepository

### Community 46 - "MeetingRepository"
Cohesion: 0.16
Nodes (10): Query, MeetingRepository, CallSignalingService, Service, JoinResult, SignalRelay, CallSignalingServiceTest, BeforeEach (+2 more)

### Community 47 - "AppRouter.tsx"
Cohesion: 0.19
Nodes (9): App(), AuthProvider(), AppRouter(), CallView(), ChatView(), CreateAccountView(), DashboardView(), EmergencyView() (+1 more)

### Community 48 - "3. Feature-by-Feature Data Flow"
Cohesion: 0.17
Nodes (11): 1. The Main Parts of the System, 2. How Every Request Works, 3. Feature-by-Feature Data Flow, 4. Quick Map: Feature → Code Files, A. Safety Bar, Quick Exit & Emergency Page (FR-17, FR-19), B. Sign Up & Login with OTP (FR-01), C. NID & Selfie Verification (FR-02), D. Find a Lawyer or Psychiatrist (FR-10) (+3 more)

### Community 49 - ".requestOtp"
Cohesion: 0.50
Nodes (3): Answer, Q: How is Rightly connected to Neon?, Source Nodes

### Community 50 - ".toThreadResponse"
Cohesion: 0.48
Nodes (5): Bean, ConditionalOnProperty, Configuration, MinioClient, MinioConfig

### Community 51 - "useAuth"
Cohesion: 0.21
Nodes (8): ProfessionalCard(), AsyncResourceState, useAsyncResource(), ProfessionalProfileResponse, DashboardContent(), DirectoryView(), DirectoryRegister(), react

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
Cohesion: 0.60
Nodes (3): Query, MessageRepository, JpaRepository

### Community 62 - "JwtAuthenticationFilter.java"
Cohesion: 0.25
Nodes (6): firstName(), MemberAction, memberActions(), MemberHome(), nextStep(), rolePhrase()

### Community 64 - "JpaRepository"
Cohesion: 0.25
Nodes (7): Role, LAWYER, PSYCHIATRIST, USER, Page, Query, Pageable

### Community 65 - ".toThreadResponse"
Cohesion: 0.53
Nodes (4): CorsConfig, Bean, Configuration, CorsConfigurationSource

### Community 66 - "SecurityConfig.java"
Cohesion: 0.50
Nodes (3): Answer, Q: Place a Choose NID file button on identity verification, Source Nodes

### Community 67 - "Q: Redesign ChatView with WhatsApp/Messenger breathing room"
Cohesion: 0.50
Nodes (3): Answer, Q: Redesign ChatView with WhatsApp/Messenger breathing room, Source Nodes

### Community 70 - "Q: create lawyer and customer test accounts with login credentials"
Cohesion: 0.50
Nodes (3): Answer, Q: create lawyer and customer test accounts with login credentials, Source Nodes

### Community 71 - "Q: Complete Sprint 2 messaging scheduling and WebRTC"
Cohesion: 0.50
Nodes (3): Answer, Q: Complete Sprint 2 messaging scheduling and WebRTC, Source Nodes

## Knowledge Gaps
- **158 isolated node(s):** `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED`, `DECLINED`, `USER` (+153 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **6 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ApiException` connect `ProfileService.java` to `AuthService`, `UserRepository`, `DirectoryService.java`, `.requireUserId`, `ApiException`, `GlobalExceptionHandler.java`, `CorsConfig.java`, `ProfileController.java`, `MeetingRepository`, `MinioConfig.java`, `tsconfig.json`, `SchedulingService`, `ApiException`, `AuthServiceTest.java`?**
  _High betweenness centrality (0.131) - this node is a cross-community bridge._
- **Why does `User` connect `DirectoryService.java` to `JpaRepository`, `User`, `AuthService`, `ApiException`, `Message`, `MessagingServiceTest`, `DashboardService.java`, `ProfileService.java`, `SchedulingServiceTest.java`, `MeetingRepository`, `ProfileController.java`, `SchedulingService`?**
  _High betweenness centrality (0.083) - this node is a cross-community bridge._
- **Why does `SchedulingService` connect `SchedulingService` to `AuthService`, `AvailabilitySlot`, `DirectoryService.java`, `.requireUserId`, `ApiException`, `SchedulingServiceTest.java`, `MeetingRepository`, `MeetingReminderScheduler`, `ApiException`?**
  _High betweenness centrality (0.047) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `User` (e.g. with `.seedClient()` and `.seedProfessional()`) actually correct?**
  _`User` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `ProfessionalProfile` (e.g. with `.seedProfessional()` and `.acceptedMeeting()`) actually correct?**
  _`ProfessionalProfile` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Meeting` (e.g. with `.acceptGeneratesRoomCodeAndDeclineReleasesTheSlot()` and `.reminderIsSentOnceInsideTheHalfHourWindow()`) actually correct?**
  _`Meeting` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED` to the rest of the system?**
  _158 weakly-connected nodes found - possible documentation gaps or missing edges._