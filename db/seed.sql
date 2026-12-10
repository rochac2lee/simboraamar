INSERT INTO wedding_settings (
  id, couple, date_iso, date_label, welcome, dress_code_title, dress_code_description, published, palette,
  ceremony_name, ceremony_time, ceremony_address, ceremony_lat, ceremony_lng,
  reception_name, reception_time, reception_address, reception_lat, reception_lng,
  rsvp_max_companions, rsvp_menu_options, rsvp_success_message,
  location_label, meta_description, public_copy
) VALUES (
  1,
  'Yan & Lee',
  '2027-01-09T11:00:00-03:00',
  '9 de janeiro de 2027',
  'Vamos celebrar o amor, a amizade e todos os caminhos que nos trouxeram até aqui.',
  '',
  '',
  TRUE,
  '[]'::jsonb,
  'Cartório Distrital Barreirinha', '11:00', 'Av. Anita Garibaldi, 1142 — Cabral, Curitiba, PR', -25.4019, -49.2762,
  'Salão de Festa do Condomínio Ari Barroso', '18:30', 'Rua Ari Barroso, 336 — Boa Vista, Curitiba, PR', -25.4145, -49.2488,
  5,
  '["carne","peixe","vegetariano"]'::jsonb,
  'Obrigado por confirmar sua presença!',
  'Curitiba, PR',
  'Todos os detalhes para celebrar este dia conosco.',
  '{}'::jsonb
) ON CONFLICT (id) DO NOTHING;

INSERT INTO schedule_items (time_label, title, description, sort_order) VALUES
  ('15:30', 'Chegada dos convidados', '', 1),
  ('16:00', 'Cerimônia', '', 2),
  ('17:15', 'Brinde e fotos', '', 3),
  ('18:30', 'Jantar', '', 4),
  ('21:00', 'Festa', '', 5)
ON CONFLICT DO NOTHING;

INSERT INTO travel_items (category, name, location, note, sort_order) VALUES
  ('Hospedagem', 'Hotel Villa Rossa', '12 min do evento', 'Cupom exemplo: MARINAERAFI', 1),
  ('Hospedagem', 'Pousada do Bosque', '8 min do evento', 'Tarifa demonstrativa para convidados', 2),
  ('Beleza', 'Ateliê Serena', 'Centro de São Roque', 'Agendamento de exemplo', 3),
  ('Barbearia', 'Casa 27', 'Centro de São Roque', 'Atendimento com hora marcada', 4),
  ('Transporte', 'Transfer do evento', 'Hotel ↔ cerimônia', 'Horários a confirmar', 5),
  ('Transporte', 'Táxi e aplicativos', 'Atendimento regional', 'Reserve com antecedência', 6)
ON CONFLICT DO NOTHING;

INSERT INTO rsvp_invites (code, guest_name, max_companions) VALUES
  ('DEMO-001', 'Beatriz Almeida', 2),
  ('DEMO-002', 'Carlos Mendes', 1),
  ('DEMO-003', 'Família Silva', 2)
ON CONFLICT DO NOTHING;
