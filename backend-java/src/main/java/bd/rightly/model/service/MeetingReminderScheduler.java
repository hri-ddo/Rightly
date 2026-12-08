package bd.rightly.model.service;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

@Component
public class MeetingReminderScheduler {

    private final SchedulingService schedulingService;

    public MeetingReminderScheduler(SchedulingService schedulingService) {
        this.schedulingService = schedulingService;
    }

    @Scheduled(fixedDelay = 60_000)
    public void tick() {
        schedulingService.sendDueReminders();
    }
}
