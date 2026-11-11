# Notes: 9ad24e77 -> 0942703b (1.6.6 (248) -> 1.6.7 (250))

Two commits (e1302fb3, 0942703b). 129 files; most of the lead-pool diff is prettier reformatting only (checked with a whitespace/trailing-comma normalised diff).

## Real behaviour changes (evidence)
- NEW booking (DoctorCalendar, MF-5674): `src/app/screens/booking/*`, `src/services/api/booking/*`, `src/store/ui/bookingSheetStore.ts`, mounted in RootNavigator. ProfileBookingCard on other people's profiles (ProfileDetailScreenContent) only when `profile.calendar.bookable`. Doctor: choose service (2 shown + "Tüm hizmetleri göster (n)"), place chips when >1 calendar, "Randevu al" opens sheet at time step. Clinic: choose doctor, sheet opens at service step. Guest: AuthSheet, sheet reopens after login. Steps: Hizmet seçimi -> Tarih ve saat (day strip, slot grid, Klinikte/Online chips if online_available) -> Onay (identity, phone verified, summary, 5-min hold countdown, "Talebi gönder") -> Sonuç ("Randevu talebiniz iletildi", Talep no). Phone not verified: no hold, submit disabled, "Telefonu doğrula" -> settings phone editor. 409 slot_taken -> toast + slot cleared. Hold expiry -> back to time step + toast. Back from confirm / close releases hold (DELETE).
- Randevularım (`you/health/appointments`) + user You dashboard now read `/practitioner/booking/appointments/` (was a mock empty list). Sections Yaklaşan / Geçmiş, status badges, "Görüşmeye katıl" for upcoming online. Old "myAppointments" section title gone. QueryStateView error/retry now shown.
- İşletmem: new first row "Takvimim" (external) -> `calendar/open` (practitioner, after `calendar/status`) or `doctorcalendar/sign-in` (clinic admin); toasts for blocked / no account / unavailable.
- Specialty editor (MF-5272): main speciality change for a practitioner who has one -> 202, toast "Onaya gönderildi"; pending request banner "Değişiklik onay bekliyor" + "Talebi geri çek"; save disabled while a request is open. New GET/DELETE `/practitioner/main-speciality-request/`.
- Notifications: new events consultation_visit_verified_provider, post_liked, pool_lead_available, wallet_credits_added. pool_lead_* open BusinessLeadPool + lead detail sheet (single id) via `useOpenLeadFromRoute`. Identity on tap now follows `recipient_type`/`recipient_id` (MF-5643); personal identity is the practitioner card for practitioners (notificationIdentity.ts).
- Community: "Sana özel" (for_you) sort removed; default feed sort is "En Yeni" (latest); home "Topluluktan" preview follows (communityConfig.ts, community/hooks.ts).
- Home Yakınımdakiler: tabs reordered by counts within radius (empty tabs last, first filled tab selected); fewer than 2 filled tabs -> "Size en yakın" title, no radius (nearbyLayout.ts, useNearbyLayout.ts, NearbySection.tsx). New request `role=a,b` totals.
- Profile: guest "Konsültasyon iste/talep" no longer opens AuthSheet; guest goes to request form (ProfileInfoSection.tsx, MF-5397). Payment method chip fallback label strips `payment_` prefix (ProfileChipBills.tsx).
- Consultation hooks: lead-purchases count no longer requested in patient identity (403 fix, consultation/hooks.ts).
- Native: version bumps only + android/gradle/gradle-daemon-jvm.properties (build tooling). runtimeVersion 1.6.6 -> 1.6.7 (no OTA reach).

## Unsure
- Whether `calendar.bookable` is true for any test-env doctor/clinic (backend data). 
- Result step always shows "Talep detaylarını telefon numaranıza gönderdik." regardless of whether an SMS went out (ResultStep.tsx).
- SpecialtyEditor always queries main-speciality-request; if backend 404s with no request, editor shows an error state (doğrulanmalı).
