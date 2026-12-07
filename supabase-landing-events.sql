-- Schema leve e sem cookies para contagem de cliques do funil em usenivela.vercel.app
-- Cole este SQL no SQL Editor do seu projeto Supabase e clique em Run.

CREATE TABLE IF NOT EXISTS public.landing_events (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  created_at timestamptz NOT NULL DEFAULT now(),
  event text NOT NULL CHECK (
    event IN (
      'download_setup',
      'download_portable',
      'whatsapp_handoff',
      'copy_link',
      'simulator_used',
      'showcase_tab'
    )
  ),
  source text NOT NULL DEFAULT 'direct',
  device text NOT NULL DEFAULT 'desktop' CHECK (device IN ('desktop', 'mobile')),
  meta text,
  version text
);

CREATE INDEX IF NOT EXISTS idx_landing_events_created_at
  ON public.landing_events (created_at DESC);

CREATE INDEX IF NOT EXISTS idx_landing_events_event
  ON public.landing_events (event, created_at DESC);

ALTER TABLE public.landing_events ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "allow_anon_insert_landing_events" ON public.landing_events;
CREATE POLICY "allow_anon_insert_landing_events"
  ON public.landing_events
  FOR INSERT
  TO anon
  WITH CHECK (
    event IN (
      'download_setup',
      'download_portable',
      'whatsapp_handoff',
      'copy_link',
      'simulator_used',
      'showcase_tab'
    )
  );

-- Visão pronta para acompanhar conversões diárias por origem e dispositivo no Table Editor / SQL
CREATE OR REPLACE VIEW public.landing_events_daily AS
SELECT
  date_trunc('day', created_at)::date AS dia,
  event AS acao,
  source AS origem,
  device AS dispositivo,
  count(*) AS cliques
FROM public.landing_events
GROUP BY 1, 2, 3, 4
ORDER BY 1 DESC, 5 DESC;
