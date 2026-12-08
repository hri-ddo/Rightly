package bd.rightly.config;

import bd.rightly.model.entity.ProfessionalProfile;
import bd.rightly.model.entity.Role;
import bd.rightly.model.entity.User;
import bd.rightly.model.entity.VerificationStatus;
import bd.rightly.model.repository.ProfessionalProfileRepository;
import bd.rightly.model.repository.UserRepository;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class ProfessionalSeedRunner implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(ProfessionalSeedRunner.class);

    private static final List<ProfessionalSeed> PROFESSIONALS = List.of(
            new ProfessionalSeed(
                    "lawyer.dhaka.family@rightly.local",
                    "+8801711000001",
                    "Adv. Fatema Rahman",
                    Role.LAWYER,
                    "Dhaka",
                    "Family Law",
                    3500,
                    "Bengali, English",
                    "Dhaka-based family law advocate supporting survivors with court filings and mediation."),
            new ProfessionalSeed(
                    "lawyer.chattogram.criminal@rightly.local",
                    "+8801711000002",
                    "Adv. Karim Chowdhury",
                    Role.LAWYER,
                    "Chattogram",
                    "Criminal Law",
                    5000,
                    "Bengali",
                    "Chattogram criminal defense and bail support for urgent matters."),
            new ProfessionalSeed(
                    "psych.dhaka@rightly.local",
                    "+8801711000003",
                    "Dr. Nusrat Jahan",
                    Role.PSYCHIATRIST,
                    "Dhaka",
                    "Trauma & PTSD",
                    2500,
                    "Bengali, English",
                    "Licensed psychiatrist offering trauma-informed tele-sessions in Dhaka."),
            new ProfessionalSeed(
                    "lawyer.sylhet.labour@rightly.local",
                    "+8801711000004",
                    "Adv. Tanvir Ahmed",
                    Role.LAWYER,
                    "Sylhet",
                    "Labour Law",
                    2800,
                    "Bengali, English",
                    "Sylhet labour lawyer handling workplace harassment and wage claims."),
            new ProfessionalSeed(
                    "lawyer.rajshahi.property@rightly.local",
                    "+8801711000005",
                    "Adv. Laila Khatun",
                    Role.LAWYER,
                    "Rajshahi",
                    "Property Law",
                    4000,
                    "Bengali",
                    "Rajshahi property and inheritance counsel for disputed family land."),
            new ProfessionalSeed(
                    "lawyer.khulna.cyber@rightly.local",
                    "+8801711000006",
                    "Adv. Imran Hossain",
                    Role.LAWYER,
                    "Khulna",
                    "Cyber Law",
                    4500,
                    "Bengali, English",
                    "Khulna cybercrime advocate for online harassment and account recovery."),
            new ProfessionalSeed(
                    "lawyer.barishal.family@rightly.local",
                    "+8801711000007",
                    "Adv. Sharmin Akter",
                    Role.LAWYER,
                    "Barishal",
                    "Family Law",
                    2200,
                    "Bengali",
                    "Barishal family lawyer for maintenance, custody, and protection orders."),
            new ProfessionalSeed(
                    "lawyer.rangpur.criminal@rightly.local",
                    "+8801711000008",
                    "Adv. Farhan Kabir",
                    Role.LAWYER,
                    "Rangpur",
                    "Criminal Law",
                    3000,
                    "Bengali",
                    "Rangpur criminal lawyer covering bail hearings and police complaints."),
            new ProfessionalSeed(
                    "lawyer.dhaka.labour@rightly.local",
                    "+8801711000009",
                    "Adv. Nabila Sultana",
                    Role.LAWYER,
                    "Dhaka",
                    "Labour Law",
                    3800,
                    "Bengali, English",
                    "Dhaka employment lawyer for termination, harassment, and unpaid wages."),
            new ProfessionalSeed(
                    "psych.chattogram@rightly.local",
                    "+8801711000010",
                    "Dr. Rezaul Karim",
                    Role.PSYCHIATRIST,
                    "Chattogram",
                    "Anxiety",
                    2000,
                    "Bengali, English",
                    "Chattogram psychiatrist focused on anxiety and panic in short tele-sessions."),
            new ProfessionalSeed(
                    "psych.sylhet@rightly.local",
                    "+8801711000011",
                    "Dr. Mitu Chowdhury",
                    Role.PSYCHIATRIST,
                    "Sylhet",
                    "Child & Adolescent",
                    2700,
                    "Bengali",
                    "Sylhet child and adolescent psychiatrist for school and family stress."),
            new ProfessionalSeed(
                    "psych.rajshahi@rightly.local",
                    "+8801711000012",
                    "Dr. Hasan Mahmud",
                    Role.PSYCHIATRIST,
                    "Rajshahi",
                    "Addiction",
                    3200,
                    "Bengali, English",
                    "Rajshahi psychiatrist supporting substance-use recovery and family counseling."));

    private static final List<ClientSeed> CLIENTS = List.of(
            new ClientSeed("client.ayesha@rightly.local", "+8801711000101", "Ayesha Siddiqua"),
            new ClientSeed("client.rahim@rightly.local", "+8801711000102", "Rahim Uddin"),
            new ClientSeed("client.sadia@rightly.local", "+8801711000103", "Sadia Islam"),
            new ClientSeed("client.farzana@rightly.local", "+8801711000104", "Farzana Begum"));

    private final UserRepository userRepository;
    private final ProfessionalProfileRepository profileRepository;

    public ProfessionalSeedRunner(UserRepository userRepository, ProfessionalProfileRepository profileRepository) {
        this.userRepository = userRepository;
        this.profileRepository = profileRepository;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        PROFESSIONALS.forEach(this::seedProfessional);
        CLIENTS.forEach(this::seedClient);
        log.info("Seeded {} professionals and {} client accounts", PROFESSIONALS.size(), CLIENTS.size());
    }

    private void seedProfessional(ProfessionalSeed seed) {
        User user = userRepository.findByEmailIgnoreCase(seed.email()).orElseGet(() -> {
            User created = new User();
            created.setEmail(seed.email());
            created.setPhone(seed.phone());
            created.setFullName(seed.fullName());
            created.setRole(seed.role());
            created.setVerificationStatus(VerificationStatus.VERIFIED);
            return userRepository.save(created);
        });

        profileRepository.findByUser(user).orElseGet(() -> {
            ProfessionalProfile profile = new ProfessionalProfile();
            profile.setUser(user);
            profile.setDisplayName(seed.fullName());
            profile.setDistrict(seed.district());
            profile.setSpecialty(seed.specialty());
            profile.setFeeBdt(seed.feeBdt());
            profile.setLanguages(seed.languages());
            profile.setBio(seed.bio());
            return profileRepository.save(profile);
        });
    }

    private void seedClient(ClientSeed seed) {
        userRepository.findByEmailIgnoreCase(seed.email()).orElseGet(() -> {
            User created = new User();
            created.setEmail(seed.email());
            created.setPhone(seed.phone());
            created.setFullName(seed.fullName());
            created.setRole(Role.USER);
            created.setVerificationStatus(VerificationStatus.VERIFIED);
            return userRepository.save(created);
        });
    }

    private record ProfessionalSeed(
            String email,
            String phone,
            String fullName,
            Role role,
            String district,
            String specialty,
            int feeBdt,
            String languages,
            String bio) {}

    private record ClientSeed(String email, String phone, String fullName) {}
}
