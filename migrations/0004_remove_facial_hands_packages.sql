-- Dec 29 2026: owner removed Facials & Skin, Hands & Feet and Packages.
-- Deactivate (not delete) so past bookings keep their service references.
-- Public site, booking API and homepage featured all filter active = true.
UPDATE "Service" SET "active" = 0, "featured" = 0
WHERE "slug" IN (
  'signature-facial', 'hydrating-facial', 'brightening-facial', 'mini-facial',
  'classic-manicure', 'classic-pedicure', 'spa-mani-pedi-combo',
  'bridal-glow-package', 'mother-daughter-package'
);

UPDATE "ServiceCategory" SET "active" = 0
WHERE "slug" IN ('facials-skin', 'hands-feet', 'packages');

-- Sample therapist whose specialties were the removed facials.
UPDATE "Therapist" SET "active" = 0 WHERE "name" = 'Sample Therapist B';
