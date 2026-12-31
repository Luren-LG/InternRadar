package radar;

import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;
import java.util.*;

// One-time handoff from the browser extension. No JD in browser history.
@RestController
@RequestMapping("/api/captures")
class Capture {
    record Draft(String link, String jd, String company, String title, String city) {}
    record Entry(long until, Draft draft) {}
    private final Map<UUID,Entry> pending=new LinkedHashMap<>();

    @PostMapping
    synchronized UUID create(@RequestBody Draft draft) {
        if (draft.jd==null || draft.jd.length()>16000 || draft.link==null || draft.link.length()>2048 ||
            !draft.link.matches("https?://.+")) throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        long now=System.currentTimeMillis();
        pending.values().removeIf(e->e.until<now);
        if (pending.size()>=20) pending.remove(pending.keySet().iterator().next());
        UUID key=UUID.randomUUID();
        pending.put(key,new Entry(now+120000,draft));
        return key;
    }

    @GetMapping("/{key}")
    synchronized Draft take(@PathVariable UUID key) {
        Entry entry=pending.remove(key);
        if (entry==null || entry.until<System.currentTimeMillis()) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        return entry.draft;
    }
}
