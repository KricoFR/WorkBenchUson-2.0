import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.*;
import java.util.stream.*;

public class TallerStreams {


    public record Course(String code, String title, int enrolled) {}
    public record Reading(String id, double tempC, boolean valid) {}
    public record Contractor(String name, int hoursWorked, double hourlyRate) {}
    public record Department(String name, List<String> courseCodes) {}
    public record ScoreEntry(String player, int points) {}
    public record Flight(String code, int stops, double price) {}
    public record ExamResult(String student, int score, boolean cheated) {}
    public record Parcel(String trackingId, double weightKg) {}
    public record Student(String major, String name) {}


    //Ejercicio 1 ==================================
    public static List<String> ejercicio1(List<Course> catalog) {
        return catalog.stream()
                .filter(c -> c.enrolled() >= 30)
                .map(Course::code)
                .toList();
    }

    //Ejercicio 2 ==================================
    public static List<String> ejercicio2(Map<String, Double> studentGpas) {
        return studentGpas.entrySet().stream()
                .filter(entry -> entry.getValue() >= 3.7)
                .map(entry -> entry.getKey() + ": " + entry.getValue())
                .sorted()
                .toList();
    }

     // Ejercicio 3 ==================================
    public static List<String> ejercicio3(String[] customHosts) {
        return resolveHosts(customHosts);
    }

    public static List<String> resolveHosts(String[] customHosts) {
        if (customHosts == null) {
            return Stream.<String>empty().toList();
        }
        return Stream.concat(Stream.of("localhost"), Arrays.stream(customHosts))
                .filter(host -> host != null && !host.isBlank())
                .toList();
    }

    //Ejercicio 4 ==================================
    public static List<String> ejercicio4(int[] hourlyTraffic) {
        return IntStream.range(0, hourlyTraffic.length)
                .filter(i -> i % 2 == 0)
                .mapToObj(i -> "Hora " + i + " -> " + hourlyTraffic[i])
                .toList();
    }

    //Ejercicio 5 ==================================
    public static String ejercicio5() {
        return Stream.generate(() -> "TOKEN-INIT")
                .limit(4)
                .collect(Collectors.joining("-"));
    }

    //Ejercicio 6 ==================================
    public static List<Integer> ejercicio6() {
        return Stream.iterate(100, t -> t <= 10_000, t -> t * 3)
                .toList();
    }

    //Ejercicio 7 ==================================
    public static long ejercicio7() {
        return new Random(100L).doubles(1_000, 0.0, 1.0)
                .mapToObj(d -> d < 0.75 ? "CACHE_HIT" : "CACHE_MISS")
                .filter("CACHE_HIT"::equals)
                .count();
    }

    //Ejercicio 9 ==================================
    public static List<String> ejercicio9(List<Reading> readings) {
        return readings.stream()
                .filter(Reading::valid)
                .filter(r -> r.tempC() < 10.0 || r.tempC() > 40.0)
                .map(Reading::id)
                .toList();
    }

    //Ejercicio 10 ==================================
    public static void ejercicio10(List<Contractor> staff) {
        List<String> receipts = staff.stream()
                .map(c -> c.name() + ": $" + (c.hoursWorked() * c.hourlyRate()))
                .toList();

        int totalHours = staff.stream()
                .mapToInt(Contractor::hoursWorked)
                .sum();

        System.out.println("  Recibos: " + receipts);
        System.out.println("  Total de horas trabajadas: " + totalHours);
    }

    //Ejercicio 11 ==================================
    public static List<String> ejercicio11(List<Department> faculties) {
        return faculties.stream()
                .flatMap(dept -> dept.courseCodes().stream())
                .filter(code -> code.startsWith("POS-"))
                .toList();
    }

    //Ejercicio 12 ==================================
    public static List<LocalDate> ejercicio12(List<String> rawDates) {
        return rawDates.stream()
                .<LocalDate>mapMulti((str, consumer) -> {
                    try {
                        consumer.accept(LocalDate.parse(str));
                    } catch (DateTimeParseException ignored) {
                    }
                })
                .toList();
    }

    //Ejercicio 13 ==================================
    public static List<ScoreEntry> ejercicio13(List<ScoreEntry> scores) {
        return scores.stream()
                .distinct()
                .sorted(Comparator.comparingInt(ScoreEntry::points).reversed()
                        .thenComparing(ScoreEntry::player))
                .toList();
    }

    //Ejercicio 14 ==================================
    public static List<Double> ejercicio14(List<Double> raceTimes) {
        return raceTimes.stream()
                .skip(3)
                .limit(3)
                .toList();
    }

    //Ejercicio 15 ==================================
    public static List<Integer> ejercicio15(List<Integer> cpuLoads) {
        return cpuLoads.stream()
                .dropWhile(load -> load < 80)
                .takeWhile(load -> load >= 80)
                .peek(load -> System.out.println("  [Peek] Valor capturado: " + load))
                .toList();
    }

    //Ejercicio 16 ==================================
    public static IntSummaryStatistics ejercicio16() {
        IntSummaryStatistics stats = Stream.of(5, 10, 15)
                .mapToInt(Integer::intValue)
                .summaryStatistics();

        System.out.println("  Suma correcta: " + stats.getSum() + " | Promedio: " + stats.getAverage());
        return stats;
    }

    //Ejercicio 17 ==================================
    public static Flight ejercicio17(List<Flight> flights) {
        return flights.stream()
                .filter(f -> f.stops() == 0)
                .min(Comparator.comparingDouble(Flight::price))
                .orElseThrow();
    }

    //Ejercicio 18 ==================================
    public static int ejercicio18(List<Integer> temps) {
        return temps.stream()
                .filter(t -> t > 100)
                .findFirst()
                .orElse(-1);
    }

    //Ejercicio 19 ==================================
    public static void ejercicio19(List<ExamResult> results) {
        boolean allPassed = results.stream().allMatch(r -> r.score() >= 50);
        boolean anyPerfect = results.stream().anyMatch(r -> r.score() == 100);
        boolean noneCheated = results.stream().noneMatch(ExamResult::cheated);

        System.out.println("  (1) Todos score >= 50: " + allPassed);
        System.out.println("  (2) Alguno score == 100: " + anyPerfect);
        System.out.println("  (3) Ninguno hizo trampa: " + noneCheated);

        List<ExamResult> emptyList = List.of();
        System.out.println("  En List.of() vacía -> allMatch: " + emptyList.stream().allMatch(r -> r.score() >= 50)
                + ", anyMatch: " + emptyList.stream().anyMatch(r -> r.score() == 100)
                + ", noneMatch: " + emptyList.stream().noneMatch(ExamResult::cheated));
    }



    // =========================================================================
    // main
    // =========================================================================
    public static void main(String[] args) {
        System.out.println("=== pruebas ===\n");

// Ejercicio 1 ==================================
        List<Course> catalog = List.of(
                new Course("CS101", "Intro a CS", 45),
                new Course("CS204", "Algoritmos", 28),
                new Course("CS310", "Bases de Datos", 35)
        );
        System.out.println("Ejercicio 1: " + ejercicio1(catalog));

// Ejercicio 2 ==================================
        Map<String, Double> studentGpas = Map.of(
                "Elena", 3.9,
                "Marco", 3.4,
                "Sofia", 3.8,
                "David", 3.1
        );
        System.out.println("Ejercicio 2: " + ejercicio2(studentGpas));
// Ejercicio 3 ==================================
        String[] customHosts = new String[]{"10.0.0.1", "   ", "10.0.0.2"};
        System.out.println("Ejercicio 3 (con arreglo): " + ejercicio3(customHosts));
        System.out.println("Ejercicio 3 (con null): " + ejercicio3(null));

// Ejercicio 4 ==================================
        int[] hourlyTraffic = {12, 8, 5, 19, 42, 38, 25, 14};
        System.out.println("Ejercicio 4: " + ejercicio4(hourlyTraffic));

// Ejercicio 5 ==================================
        System.out.println("Ejercicio 5: " + ejercicio5());

// Ejercicio 6 ==================================
        System.out.println("Ejercicio 6: " + ejercicio6());

// Ejercicio 7 ==================================
        System.out.println("Ejercicio 7 (Total CACHE_HIT): " + ejercicio7());

// Ejercicio 9 ==================================
        List<Reading> readings = List.of(
                new Reading("S-01", 25.0, true),
                new Reading("S-02", 45.2, true),
                new Reading("S-03", 5.5, true),
                new Reading("S-04", 50.0, false)
        );
        System.out.println("Ejercicio 9: " + ejercicio9(readings));

// Ejercicio 10 ==================================
        System.out.println("Ejercicio 10:");
        List<Contractor> staff = List.of(
                new Contractor("Carlos", 40, 25.0),
                new Contractor("Lucia", 35, 30.0)
        );
        ejercicio10(staff);

// Ejercicio 11 ==================================
        List<Department> faculties = List.of(
                new Department("Computacion", List.of("CS-101", "POS-501", "POS-502")),
                new Department("Matemáticas", List.of("MAT-201", "POS-601"))
        );
        System.out.println("Ejercicio 11: " + ejercicio11(faculties));

// Ejercicio 12 ==================================
        List<String> rawDates = List.of("2026-10-22", "2026/99/99", "", "2026-12-15", "invalida");
        System.out.println("Ejercicio 12: " + ejercicio12(rawDates));

// Ejercicio 13 ==================================
        List<ScoreEntry> scores = List.of(
                new ScoreEntry("Zelda", 1500),
                new ScoreEntry("Link", 2000),
                new ScoreEntry("Zelda", 1500),
                new ScoreEntry("Ganondorf", 2000)
        );
        System.out.println("Ejercicio 13: " + ejercicio13(scores));

// Ejercicio 14 ==================================
        List<Double> raceTimes = List.of(9.81, 9.95, 10.02, 10.15, 10.22, 10.30, 10.45, 10.60);
        System.out.println("Ejercicio 14: " + ejercicio14(raceTimes));

// Ejercicio 15 ==================================
        System.out.println("Ejercicio 15:");
        List<Integer> cpuLoads = List.of(20, 25, 30, 85, 92, 88, 40, 95);
        System.out.println("  Resultado Ejercicio 15: " + ejercicio15(cpuLoads));

// Ejercicio 16 ==================================
        System.out.println("Ejercicio 16:");
        ejercicio16();

// Ejercicio 17 ==================================
        List<Flight> flights = List.of(
                new Flight("FL-100", 1, 150.0),
                new Flight("FL-200", 0, 320.0),
                new Flight("FL-300", 0, 210.0)
        );
        System.out.println("Ejercicio 17: " + ejercicio17(flights));

// Ejercicio 18 ==================================
        List<Integer> temps = List.of(68, 70, 72, 104, 108, 71);
        System.out.println("Ejercicio 18: " + ejercicio18(temps));

// Ejercicio 19 ==================================
        System.out.println("Ejercicio 19:");
        List<ExamResult> results = List.of(
                new ExamResult("Ana", 85, false),
                new ExamResult("Luis", 100, false),
                new ExamResult("Pedro", 60, false)
        );
        ejercicio19(results);

    }
}
