package edu.cscc;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ReservationService {
    private final ReservationRepository reservationRepository;

    public ReservationService(ReservationRepository reservationRepository) {
        this.reservationRepository = reservationRepository;
    }

    public Reservation addReservation(Reservation r) {
        return reservationRepository.save(r);
    }

    public List<Reservation> listReservations() {
        return reservationRepository.findAll();
    }

    public Reservation findById(long id) {
        Optional<Reservation> opt = reservationRepository.findById(id);
        return opt.orElse(null);
    }
}
