# Graph Report - backend-java  (2026-12-08)

## Corpus Check
- 101 files · ~12,183 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 748 nodes · 1996 edges · 30 communities (29 shown, 1 thin omitted)
- Extraction: 83% EXTRACTED · 17% INFERRED · 0% AMBIGUOUS · INFERRED: 345 edges (avg confidence: 0.8)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `612dab61`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Meeting
- ApiException
- RealtimeSessionRegistry
- AuthService
- VerificationStatus
- User
- JwtAuthenticationFilter.java
- ProfessionalProfile
- UserRepository
- MinioObjectStorage
- DirectoryService.java
- ProfileService.java
- Message
- HealthService
- GlobalExceptionHandler.java
- FilesystemObjectStorage
- MessageController.java
- Thread
- .openPair
- MessagingServiceTest
- ProfessionalSeedRunner.java
- JpaRepository
- Role
- LocalNotificationGateway
- RedisConfig.java
- CorsConfig.java
- LocalWebPushGateway
- RightlyApplication
- RightlyConfig.java
- bd.rightly:rightly-backend

## God Nodes (most connected - your core abstractions)
1. `User` - 67 edges
2. `ApiException` - 50 edges
3. `ProfessionalProfile` - 48 edges
4. `Meeting` - 42 edges
5. `SchedulingService` - 40 edges
6. `UserRepository` - 35 edges
7. `MessagingService` - 34 edges
8. `AuthService` - 32 edges
9. `ProfessionalProfileRepository` - 30 edges
10. `AvailabilitySlot` - 29 edges

## Surprising Connections (you probably didn't know these)
- `ProfessionalSeedRunner` --references--> `ProfessionalProfileRepository`  [EXTRACTED]
  src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → src/main/java/bd/rightly/model/repository/ProfessionalProfileRepository.java
- `ProfessionalSeedRunner` --references--> `UserRepository`  [EXTRACTED]
  src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → src/main/java/bd/rightly/model/repository/UserRepository.java
- `ProfessionalSeed` --references--> `Role`  [EXTRACTED]
  src/main/java/bd/rightly/config/ProfessionalSeedRunner.java → src/main/java/bd/rightly/model/entity/Role.java
- `MessageController` --references--> `MessagingService`  [EXTRACTED]
  src/main/java/bd/rightly/controller/MessageController.java → src/main/java/bd/rightly/model/service/MessagingService.java
- `VerificationController` --references--> `AuthService`  [EXTRACTED]
  src/main/java/bd/rightly/controller/VerificationController.java → src/main/java/bd/rightly/model/service/AuthService.java

## Import Cycles
- None detected.

## Communities (30 total, 1 thin omitted)

### Community 0 - "Meeting"
Cohesion: 0.06
Nodes (28): Lock, Modifying, AvailabilitySlot, Entity, Table, Entity, Table, Meeting (+20 more)

### Community 1 - "ApiException"
Cohesion: 0.06
Nodes (27): HttpStatus, Scheduled, AvailabilityController, GetMapping, PutMapping, RequestMapping, RestController, AvailabilityReplaceRequest (+19 more)

### Community 2 - "RealtimeSessionRegistry"
Cohesion: 0.06
Nodes (43): EnableWebSocket, HandshakeInterceptor, JsonNode, ServerHttpRequest, ServerHttpResponse, ConfigurationProperties, RightlyCorsProperties, Configuration (+35 more)

### Community 3 - "AuthService"
Cohesion: 0.06
Nodes (39): SecretKey, ConfigurationProperties, RightlyJwtProperties, ConfigurationProperties, RightlyOtpProperties, RedisKeys, AuthController, GetMapping (+31 more)

### Community 4 - "VerificationStatus"
Cohesion: 0.07
Nodes (28): DashboardController, GetMapping, RequestMapping, RestController, DashboardSummaryResponse, MultipartFile, PostMapping, RequestMapping (+20 more)

### Community 5 - "User"
Cohesion: 0.13
Nodes (4): Entity, Table, User, Test

### Community 6 - "JwtAuthenticationFilter.java"
Cohesion: 0.09
Nodes (24): Cookie, EnableWebSecurity, HttpSecurity, OncePerRequestFilter, PasswordEncoder, SecurityFilterChain, AuthUserPrincipal, Bean (+16 more)

### Community 7 - "ProfessionalProfile"
Cohesion: 0.15
Nodes (3): Entity, Table, ProfessionalProfile

### Community 8 - "UserRepository"
Cohesion: 0.17
Nodes (9): ProfessionalProfileRepository, UserRepository, MessagePush, ObjectMapper, Service, StringRedisTemplate, MessagingService, NotificationGateway (+1 more)

### Community 9 - "MinioObjectStorage"
Cohesion: 0.18
Nodes (12): Bean, ConditionalOnProperty, Configuration, MinioClient, MinioConfig, ConfigurationProperties, RightlyMinioProperties, Component (+4 more)

### Community 10 - "DirectoryService.java"
Cohesion: 0.21
Nodes (11): DirectoryController, GetMapping, RequestMapping, RestController, DirectoryPageResponse, DirectoryService, ObjectMapper, Page (+3 more)

### Community 11 - "ProfileService.java"
Cohesion: 0.19
Nodes (9): ProfessionalProfileResponse, ProfileUpdateRequest, PutMapping, RequestMapping, RestController, ProfileController, Service, Transactional (+1 more)

### Community 12 - "Message"
Cohesion: 0.19
Nodes (5): Entity, Table, Message, Query, MessageRepository

### Community 13 - "HealthService"
Cohesion: 0.22
Nodes (9): DataSource, HealthController, GetMapping, RequestMapping, ResponseEntity, RestController, HealthService, Service (+1 more)

### Community 14 - "GlobalExceptionHandler.java"
Cohesion: 0.31
Nodes (8): ExceptionHandler, MethodArgumentNotValidException, RestControllerAdvice, ErrorResponse, GlobalExceptionHandler, HttpServletRequest, Logger, ResponseEntity

### Community 15 - "FilesystemObjectStorage"
Cohesion: 0.23
Nodes (6): ConfigurationProperties, RightlyStorageProperties, FilesystemObjectStorage, Component, ConditionalOnProperty, Override

### Community 16 - "MessageController.java"
Cohesion: 0.23
Nodes (7): MessageResponse, SendMessageRequest, GetMapping, PostMapping, RequestMapping, RestController, MessageController

### Community 17 - "Thread"
Cohesion: 0.16
Nodes (3): Entity, Table, Thread

### Community 18 - ".openPair"
Cohesion: 0.27
Nodes (3): CreateThreadRequest, ThreadResponse, Transactional

### Community 19 - "MessagingServiceTest"
Cohesion: 0.27
Nodes (6): BeforeEach, ExtendWith, StringRedisTemplate, Test, ValueOperations, MessagingServiceTest

### Community 20 - "ProfessionalSeedRunner.java"
Cohesion: 0.31
Nodes (9): ApplicationArguments, ApplicationRunner, ClientSeed, Component, Logger, Override, Transactional, ProfessionalSeed (+1 more)

### Community 21 - "JpaRepository"
Cohesion: 0.25
Nodes (4): JpaRepository, Query, ThreadRepository, Query

### Community 22 - "Role"
Cohesion: 0.27
Nodes (7): Pageable, Role, LAWYER, PSYCHIATRIST, USER, Page, Query

### Community 23 - "LocalNotificationGateway"
Cohesion: 0.36
Nodes (5): JavaMailSender, Logger, Override, Service, LocalNotificationGateway

### Community 24 - "RedisConfig.java"
Cohesion: 0.48
Nodes (5): RedisConnectionFactory, Bean, Configuration, StringRedisTemplate, RedisConfig

### Community 25 - "CorsConfig.java"
Cohesion: 0.53
Nodes (4): CorsConfigurationSource, CorsConfig, Bean, Configuration

### Community 26 - "LocalWebPushGateway"
Cohesion: 0.47
Nodes (4): Logger, Override, Service, LocalWebPushGateway

### Community 27 - "RightlyApplication"
Cohesion: 0.60
Nodes (3): EnableScheduling, SpringBootApplication, RightlyApplication

### Community 28 - "RightlyConfig.java"
Cohesion: 0.83
Nodes (3): EnableConfigurationProperties, Configuration, RightlyConfig

## Knowledge Gaps
- **13 isolated node(s):** `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED`, `DECLINED`, `USER` (+8 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `ApiException` connect `ApiException` to `Meeting`, `RealtimeSessionRegistry`, `AuthService`, `VerificationStatus`, `User`, `UserRepository`, `MinioObjectStorage`, `ProfileService.java`, `GlobalExceptionHandler.java`, `FilesystemObjectStorage`, `.openPair`, `JpaRepository`?**
  _High betweenness centrality (0.246) - this node is a cross-community bridge._
- **Why does `User` connect `User` to `Meeting`, `ApiException`, `AuthService`, `VerificationStatus`, `ProfessionalProfile`, `UserRepository`, `ProfileService.java`, `Message`, `Thread`, `MessagingServiceTest`, `JpaRepository`, `Role`?**
  _High betweenness centrality (0.162) - this node is a cross-community bridge._
- **Why does `UserRepository` connect `UserRepository` to `Meeting`, `ApiException`, `AuthService`, `VerificationStatus`, `User`, `ProfileService.java`, `MessagingServiceTest`, `ProfessionalSeedRunner.java`, `JpaRepository`, `Role`?**
  _High betweenness centrality (0.103) - this node is a cross-community bridge._
- **Are the 3 inferred relationships involving `User` (e.g. with `.seedClient()` and `.seedProfessional()`) actually correct?**
  _`User` has 3 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `ProfessionalProfile` (e.g. with `.seedProfessional()` and `.acceptedMeeting()`) actually correct?**
  _`ProfessionalProfile` has 2 INFERRED edges - model-reasoned connections that need verification._
- **Are the 2 inferred relationships involving `Meeting` (e.g. with `.acceptGeneratesRoomCodeAndDeclineReleasesTheSlot()` and `.reminderIsSentOnceInsideTheHalfHourWindow()`) actually correct?**
  _`Meeting` has 2 INFERRED edges - model-reasoned connections that need verification._
- **What connects `bd.rightly:rightly-backend`, `REQUESTED`, `ACCEPTED` to the rest of the system?**
  _13 weakly-connected nodes found - possible documentation gaps or missing edges._