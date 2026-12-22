# Project rules

- Staff sign in only with a PIN. The app builds an email and password from the PIN and signs in normally; on first use the `pin-login` function creates that account for PINs listed in the `staff_pins` table (service role only). PINs and each person's shop limit are added to `staff_pins` with a data change, never written into client code, migrations or the repo. Why: quick shared-device sign-in that still records who collected each order.
- A staff member's shop limit (`profiles.allowed_location`) is applied where orders are loaded in `OrderContext`, not per page. Why: every screen reads orders from that one place.
