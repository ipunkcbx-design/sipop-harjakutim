-- SIPOP HARJAKUTIM
-- Allow registered SIPOP Google accounts to submit Form BB.
-- This migration only adds INSERT access; it does not grant UPDATE or DELETE.
-- Existing AppSheet / service-role integrations are not changed by this policy.

DROP POLICY IF EXISTS trx_form_bb_allow_registered_insert
ON public.trx_form_bb;

CREATE POLICY trx_form_bb_allow_registered_insert
ON public.trx_form_bb
FOR INSERT
TO authenticated
WITH CHECK (
  lower(coalesce(auth.jwt() ->> 'email', '')) = ANY (
    ARRAY[
      'jakban.harjakutim@gmail.com',
      'ipunkcbx@gmail.com',
      'ispjakutim.jakban@gmail.com',
      'ridhanhakim@gmail.com',
      'hasan.syazali@gmail.com',
      'senggol.city@gmail.com',
      'sitepoe86@gmail.com',
      'bayu.devanda@gmail.com',
      'ahmadfakih825@gmail.com',
      'bambangpriyanto917@gmail.com',
      'jikije@gmail.com'
    ]::text[]
  )
);
