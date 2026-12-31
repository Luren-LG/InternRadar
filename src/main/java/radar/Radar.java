package radar;

import java.time.LocalDate;
import java.net.URI;
import java.util.List;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

@SpringBootApplication
@RestController
@RequestMapping("/api/jobs")
public class Radar {
    public static void main(String[] args) {
        SpringApplication.run(Radar.class, args);
    }

    private final JdbcTemplate db;

    public Radar(JdbcTemplate db) {
        this.db = db;
    }

    record Job(Long id, String company, String title, String city, String link,
               String notes, String stage, LocalDate deadline, String analysis) {}

    @GetMapping
    List<Job> list() {
        return db.query("select * from jobs order by id desc", (r, i) ->
            new Job(r.getLong("id"), r.getString("company"), r.getString("title"),
                r.getString("city"), r.getString("link"), r.getString("notes"),
                r.getString("stage"), r.getObject("deadline", LocalDate.class), r.getString("analysis")));
    }

    @PostMapping
    void save(@RequestBody Job job) {
        String url = job.link == null || job.link.isBlank() ? null : job.link.strip();
        if (job.company == null || job.company.isBlank() || job.title == null || job.title.isBlank()
            || job.stage == null || !List.of("待投递","已投递","笔试","面试","Offer","已结束").contains(job.stage)
            || (url != null && !validLink(url))) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST);
        }
        if (job.id == null) {
            db.update("insert into jobs(company,title,city,link,notes,stage,deadline,analysis) values(?,?,?,?,?,?,?,?)",
                job.company.strip(), job.title.strip(), job.city, url, job.notes, job.stage, job.deadline, job.analysis);
        } else {
            int changed = db.update("update jobs set company=?,title=?,city=?,link=?,notes=?,stage=?,deadline=?,analysis=? where id=?",
                job.company.strip(), job.title.strip(), job.city, url, job.notes, job.stage, job.deadline, job.analysis, job.id);
            if (changed == 0) throw new ResponseStatusException(HttpStatus.NOT_FOUND);
        }
    }

    private boolean validLink(String url) {
        try {
            URI uri = URI.create(url);
            return uri.getHost() != null && ("https".equalsIgnoreCase(uri.getScheme())
                || "http".equalsIgnoreCase(uri.getScheme()));
        } catch (IllegalArgumentException e) {
            return false;
        }
    }

    @ExceptionHandler(org.springframework.dao.DuplicateKeyException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    void duplicate() {}

    @DeleteMapping("/{id}")
    void delete(@PathVariable long id) {
        db.update("delete from jobs where id=?", id);
    }
}
