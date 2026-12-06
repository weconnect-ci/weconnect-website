// Fichier généré, ne pas modifier.
// Source : edit-registry.json et openapi.json exportés par le backend (php artisan contracts:export).
// Régénérer : npm run gen:contracts

export const REGISTRY_SCHEMA = 1;

/** Fingerprint of the registry, sent by the site in the `ready` message of edit mode (§6.7, §8.4). */
export const REGISTRY_HASH = "sha256:67832872df9c8c01b3335b8cf49fee76c2600c9ff7ad7983abdb3ff9b9f7eb4b";

export const ICON_NAMES = [
  "shield",
  "code",
  "data",
  "compass",
  "calendar",
  "mentor",
  "spark",
  "book",
  "bridge",
  "chat",
  "link",
  "users",
  "door",
  "graduate"
] as const;

export type IconName = (typeof ICON_NAMES)[number];

export type PageKey =
  | "about"
  | "achievement_detail"
  | "achievements"
  | "activities"
  | "community"
  | "dues"
  | "dues_verify"
  | "event_detail"
  | "events"
  | "galleries"
  | "home"
  | "join"
  | "layout"
  | "not_found"
  | "payment_return";

export type CollectionName =
  | "activities"
  | "cohorts"
  | "faqs"
  | "join_profiles"
  | "marquee_items"
  | "mentorship_steps"
  | "mission_items"
  | "partners"
  | "specialties"
  | "story_steps"
  | "testimonials"
  | "values";

/** Every editable zone (§8.1). An unknown key is a compile error. */
export type EditKey =
  | "about.__order"
  | "about.hero.kicker"
  | "about.hero.title"
  | "about.hero.title_accents"
  | "about.hero.lead"
  | "about.hero.image"
  | "about.hero.buttons"
  | `about.hero.buttons.${number}`
  | `about.hero.buttons.${number}.label`
  | `about.hero.buttons.${number}.href`
  | "about.story.__visible"
  | "about.story.kicker"
  | "about.story.title"
  | "about.story.title_accents"
  | "about.origin.__visible"
  | "about.origin.image"
  | "about.origin.title"
  | "about.origin.text"
  | "about.positioning.__visible"
  | "about.positioning.kicker"
  | "about.positioning.title"
  | "about.positioning.title_accents"
  | "about.positioning.lead"
  | "about.positioning.left_tag"
  | "about.positioning.left_title"
  | "about.positioning.left_text"
  | "about.positioning.right_tag"
  | "about.positioning.right_title"
  | "about.positioning.right_text"
  | "about.vision.__visible"
  | "about.vision.kicker"
  | "about.vision.text"
  | "about.vision.text_accents"
  | "about.mission.__visible"
  | "about.mission.kicker"
  | "about.mission.title"
  | "about.mission.lead"
  | "about.values.__visible"
  | "about.values.kicker"
  | "about.values.title"
  | "about.values.title_accents"
  | "about.board.__visible"
  | "about.board.kicker"
  | "about.board.title"
  | "about.board.title_accents"
  | "about.board.lead"
  | "about.board.linkedin_label"
  | "about.cta.title"
  | "about.cta.text"
  | "about.cta.button_label"
  | "about.cta.button_href"
  | "about.cta.image"
  | "achievement_detail.__order"
  | "achievement_detail.labels.kicker_prefix"
  | "achievement_detail.labels.meta_category"
  | "achievement_detail.labels.meta_period"
  | "achievement_detail.labels.meta_owner_label"
  | "achievement_detail.labels.meta_owner_value"
  | "achievement_detail.labels.back_label"
  | "achievement_detail.labels.others_kicker"
  | "achievement_detail.labels.others_title"
  | "achievements.__order"
  | "achievements.hero.kicker"
  | "achievements.hero.title"
  | "achievements.hero.title_accents"
  | "achievements.hero.lead"
  | "achievements.hero.image"
  | "achievements.hero.buttons"
  | `achievements.hero.buttons.${number}`
  | `achievements.hero.buttons.${number}.label`
  | `achievements.hero.buttons.${number}.href`
  | "achievements.list.__visible"
  | "achievements.list.kicker"
  | "achievements.list.title"
  | "achievements.list.title_accents"
  | "achievements.list.filter_all_label"
  | "achievements.list.filter_group_label"
  | "achievements.list.next_title"
  | "achievements.list.next_text"
  | "achievements.list.next_link_label"
  | "achievements.list.next_link_href"
  | "achievements.cta.title"
  | "achievements.cta.text"
  | "achievements.cta.button_label"
  | "achievements.cta.button_href"
  | "achievements.cta.image"
  | "activities.__order"
  | "activities.hero.kicker"
  | "activities.hero.title"
  | "activities.hero.title_accents"
  | "activities.hero.lead"
  | "activities.hero.image"
  | "activities.hero.buttons"
  | `activities.hero.buttons.${number}`
  | `activities.hero.buttons.${number}.label`
  | `activities.hero.buttons.${number}.href`
  | "activities.list.__visible"
  | "activities.list.kicker"
  | "activities.list.title"
  | "activities.list.title_accents"
  | "activities.agenda.__visible"
  | "activities.agenda.kicker"
  | "activities.agenda.title"
  | "activities.agenda.lead"
  | "activities.agenda.card_title"
  | "activities.agenda.card_text"
  | "activities.agenda.button_label"
  | "activities.agenda.button_href"
  | "activities.partners.__visible"
  | "activities.partners.kicker"
  | "activities.partners.title"
  | "activities.partners.title_accents"
  | "activities.partners.lead"
  | "activities.partners.link_label"
  | "activities.cta.title"
  | "activities.cta.text"
  | "activities.cta.button_label"
  | "activities.cta.button_href"
  | "activities.cta.image"
  | "community.__order"
  | "community.hero.kicker"
  | "community.hero.title"
  | "community.hero.title_accents"
  | "community.hero.lead"
  | "community.hero.image"
  | "community.hero.buttons"
  | `community.hero.buttons.${number}`
  | `community.hero.buttons.${number}.label`
  | `community.hero.buttons.${number}.href`
  | "community.constellation.__visible"
  | "community.constellation.kicker"
  | "community.constellation.title"
  | "community.constellation.title_accents"
  | "community.constellation.lead"
  | "community.constellation.idle_title"
  | "community.constellation.idle_text"
  | "community.marquee.__visible"
  | "community.specialties.__visible"
  | "community.specialties.kicker_prefix"
  | "community.specialties.focus_title"
  | "community.board.__visible"
  | "community.board.kicker"
  | "community.board.title"
  | "community.board.title_accents"
  | "community.board.lead"
  | "community.board.linkedin_label"
  | "community.cta.title"
  | "community.cta.text"
  | "community.cta.button_label"
  | "community.cta.button_href"
  | "community.cta.image"
  | "dues.__order"
  | "dues.hero.kicker"
  | "dues.hero.title"
  | "dues.hero.title_accents"
  | "dues.hero.lead"
  | "dues.hero.image"
  | "dues.hero.buttons"
  | `dues.hero.buttons.${number}`
  | `dues.hero.buttons.${number}.label`
  | `dues.hero.buttons.${number}.href`
  | "dues.lookup.title"
  | "dues.lookup.intro"
  | "dues.lookup.member_code_label"
  | "dues.lookup.member_code_help"
  | "dues.lookup.phone_label"
  | "dues.lookup.submit_label"
  | "dues.lookup.not_found_text"
  | "dues.lookup.member_code_error"
  | "dues.lookup.phone_error"
  | "dues.lookup.searching_label"
  | "dues.lookup.change_label"
  | "dues.dues.title"
  | "dues.dues.empty_text"
  | "dues.dues.amount_due_label"
  | "dues.dues.amount_paid_label"
  | "dues.dues.remaining_label"
  | "dues.dues.amount_to_pay_label"
  | "dues.dues.payment_label"
  | "dues.dues.consent_label"
  | "dues.dues.submit_label"
  | "dues.dues.greeting"
  | "dues.dues.due_date_text"
  | "dues.dues.choose_label"
  | "dues.dues.status_unpaid"
  | "dues.dues.status_partial"
  | "dues.dues.offline_text"
  | "dues.dues.amount_note"
  | "dues.dues.method_error"
  | "dues.dues.consent_error"
  | "dues.dues.submitting_label"
  | "dues.dues.redirecting_label"
  | "dues_verify.__order"
  | "dues_verify.hero.kicker"
  | "dues_verify.hero.title"
  | "dues_verify.hero.title_accents"
  | "dues_verify.hero.lead"
  | "dues_verify.hero.image"
  | "dues_verify.hero.buttons"
  | `dues_verify.hero.buttons.${number}`
  | `dues_verify.hero.buttons.${number}.label`
  | `dues_verify.hero.buttons.${number}.href`
  | "dues_verify.form.reference_label"
  | "dues_verify.form.phone_label"
  | "dues_verify.form.phone_help"
  | "dues_verify.form.submit_label"
  | "dues_verify.form.not_found_text"
  | "dues_verify.form.reference_error"
  | "dues_verify.form.searching_label"
  | "dues_verify.result.status_pending"
  | "dues_verify.result.status_success"
  | "dues_verify.result.status_failed"
  | "dues_verify.result.status_cancelled"
  | "dues_verify.result.history_title"
  | "dues_verify.result.amount_label"
  | "dues_verify.result.date_label"
  | "dues_verify.result.method_label"
  | "dues_verify.result.label_label"
  | "dues_verify.result.reference_label"
  | "dues_verify.result.single_title"
  | "dues_verify.result.channel_cash"
  | "dues_verify.result.channel_bank_transfer"
  | "dues_verify.result.channel_other"
  | "dues_verify.result.not_paid_date"
  | "event_detail.__order"
  | "event_detail.labels.kicker_upcoming"
  | "event_detail.labels.kicker_past"
  | "event_detail.labels.register_label"
  | "event_detail.labels.meta_date"
  | "event_detail.labels.meta_place"
  | "event_detail.labels.meta_format"
  | "event_detail.labels.back_label"
  | "event_detail.labels.others_kicker"
  | "event_detail.labels.others_title"
  | "event_detail.labels.cancelled_notice"
  | "event_detail.labels.galleries_title"
  | "event_detail.labels.format_in_person"
  | "event_detail.labels.format_online"
  | "event_detail.labels.format_hybrid"
  | "event_detail.labels.tickets_title"
  | "event_detail.labels.tickets_note"
  | "event_detail.labels.eligibility_everyone"
  | "event_detail.labels.eligibility_alumni"
  | "event_detail.labels.eligibility_members"
  | "event_detail.labels.sales_until"
  | "event_detail.labels.sales_from"
  | "event_detail.registration.title"
  | "event_detail.registration.intro"
  | "event_detail.registration.first_name"
  | "event_detail.registration.last_name"
  | "event_detail.registration.email"
  | "event_detail.registration.phone"
  | "event_detail.registration.photo"
  | "event_detail.registration.photo_help"
  | "event_detail.registration.alumni_label"
  | "event_detail.registration.specialty_label"
  | "event_detail.registration.cohort_label"
  | "event_detail.registration.ticket_label"
  | "event_detail.registration.payment_label"
  | "event_detail.registration.consent_label"
  | "event_detail.registration.submit_label"
  | "event_detail.registration.submit_free_label"
  | "event_detail.registration.sold_out_text"
  | "event_detail.registration.closed_text"
  | "event_detail.registration.free_success_title"
  | "event_detail.registration.free_success_text"
  | "event_detail.registration.loading_text"
  | "event_detail.registration.unavailable_text"
  | "event_detail.registration.reload_label"
  | "event_detail.registration.not_open_text"
  | "event_detail.registration.no_ticket_text"
  | "event_detail.registration.ticket_sold_out"
  | "event_detail.registration.specialty_placeholder"
  | "event_detail.registration.cohort_placeholder"
  | "event_detail.registration.photo_choose"
  | "event_detail.registration.photo_change"
  | "event_detail.registration.photo_too_big"
  | "event_detail.registration.photo_wrong_type"
  | "event_detail.registration.required_error"
  | "event_detail.registration.email_error"
  | "event_detail.registration.choice_error"
  | "event_detail.registration.consent_error"
  | "event_detail.registration.total_label"
  | "event_detail.registration.submitting_label"
  | "event_detail.registration.redirecting_label"
  | "event_detail.registration.ticket_button"
  | "events.__order"
  | "events.hero.kicker"
  | "events.hero.title"
  | "events.hero.title_accents"
  | "events.hero.lead"
  | "events.hero.image"
  | "events.hero.buttons"
  | `events.hero.buttons.${number}`
  | `events.hero.buttons.${number}.label`
  | `events.hero.buttons.${number}.href`
  | "events.upcoming.__visible"
  | "events.upcoming.kicker"
  | "events.upcoming.title"
  | "events.upcoming.title_accents"
  | "events.upcoming.register_label"
  | "events.upcoming.details_label"
  | "events.upcoming.empty_title"
  | "events.upcoming.empty_text"
  | "events.upcoming.empty_button_label"
  | "events.upcoming.empty_button_href"
  | "events.past.__visible"
  | "events.past.kicker"
  | "events.past.title"
  | "events.past.title_accents"
  | "events.past.lead"
  | "events.past.empty_title"
  | "events.past.empty_text"
  | "events.past.foot_text"
  | "events.past.foot_link_label"
  | "events.past.foot_link_href"
  | "events.past.foot_suffix"
  | "events.galleries.__visible"
  | "events.galleries.kicker"
  | "events.galleries.title"
  | "events.galleries.title_accents"
  | "events.galleries.lead"
  | "events.galleries.button_label"
  | "events.galleries.button_href"
  | "events.cta.title"
  | "events.cta.text"
  | "events.cta.button_label"
  | "events.cta.button_href"
  | "events.cta.image"
  | "galleries.__order"
  | "galleries.hero.kicker"
  | "galleries.hero.title"
  | "galleries.hero.title_accents"
  | "galleries.hero.lead"
  | "galleries.hero.image"
  | "galleries.hero.buttons"
  | `galleries.hero.buttons.${number}`
  | `galleries.hero.buttons.${number}.label`
  | `galleries.hero.buttons.${number}.href`
  | "galleries.list.empty_title"
  | "galleries.list.empty_text"
  | "galleries.list.items_count_label"
  | "galleries.list.items_count_one"
  | "galleries.list.event_link_label"
  | "galleries.detail.back_label"
  | "home.__order"
  | "home.hero.title"
  | "home.hero.title_accents"
  | "home.hero.image"
  | "home.hero.buttons"
  | `home.hero.buttons.${number}`
  | `home.hero.buttons.${number}.label`
  | `home.hero.buttons.${number}.href`
  | "home.marquee.__visible"
  | "home.manifesto.__visible"
  | "home.manifesto.kicker"
  | "home.manifesto.text"
  | "home.manifesto.text_accents"
  | "home.manifesto.foot_text"
  | "home.manifesto.button_label"
  | "home.manifesto.button_href"
  | "home.mosaic.__visible"
  | "home.mosaic.items"
  | `home.mosaic.items.${number}`
  | `home.mosaic.items.${number}.image`
  | `home.mosaic.items.${number}.tag`
  | "home.mosaic.label"
  | "home.specialties.__visible"
  | "home.specialties.kicker"
  | "home.specialties.title"
  | "home.specialties.title_accents"
  | "home.specialties.lead"
  | "home.activities.__visible"
  | "home.activities.kicker"
  | "home.activities.title"
  | "home.activities.title_accents"
  | "home.activities.lead"
  | "home.activities.featured"
  | "home.mentorship.__visible"
  | "home.mentorship.kicker"
  | "home.mentorship.title"
  | "home.mentorship.lead"
  | "home.mentorship.top_label"
  | "home.mentorship.bottom_label"
  | "home.highlights.__visible"
  | "home.highlights.kicker"
  | "home.highlights.title"
  | "home.highlights.title_accents"
  | "home.highlights.events_button_label"
  | "home.highlights.achievements_button_label"
  | "home.testimonials.__visible"
  | "home.testimonials.kicker"
  | "home.testimonials.title"
  | "home.testimonials.title_accents"
  | "home.testimonials.lead"
  | "home.partners.__visible"
  | "home.partners.kicker"
  | "home.partners.title"
  | "home.partners.title_accents"
  | "home.partners.lead"
  | "home.partners.link_label"
  | "home.board.__visible"
  | "home.board.kicker"
  | "home.board.title"
  | "home.board.title_accents"
  | "home.board.lead"
  | "home.board.linkedin_label"
  | "home.cta.title"
  | "home.cta.text"
  | "home.cta.button_label"
  | "home.cta.button_href"
  | "home.cta.image"
  | "join.__order"
  | "join.hero.kicker"
  | "join.hero.title"
  | "join.hero.title_accents"
  | "join.hero.lead"
  | "join.hero.image"
  | "join.hero.buttons"
  | `join.hero.buttons.${number}`
  | `join.hero.buttons.${number}.label`
  | `join.hero.buttons.${number}.href`
  | "join.form.__visible"
  | "join.form.kicker"
  | "join.form.title"
  | "join.form.title_accents"
  | "join.form.step1_label"
  | "join.form.step2_label"
  | "join.form.name_label"
  | "join.form.first_name_label"
  | "join.form.last_name_label"
  | "join.form.email_label"
  | "join.form.phone_label"
  | "join.form.alumni_label"
  | "join.form.specialty_label"
  | "join.form.specialty_placeholder"
  | "join.form.specialty_none_label"
  | "join.form.cohort_label"
  | "join.form.cohort_placeholder"
  | "join.form.message_label"
  | "join.form.consent_label"
  | "join.form.submit_label"
  | "join.form.note"
  | "join.form.error_text"
  | "join.form.success_title"
  | "join.form.success_text"
  | "join.form.success_again_label"
  | "join.form.mail_subject"
  | "join.form.mail_body"
  | "join.contact.__visible"
  | "join.contact.kicker"
  | "join.contact.title"
  | "join.contact.call_label"
  | "join.contact.write_label"
  | "join.contact.find_label"
  | "join.faq.__visible"
  | "join.faq.kicker"
  | "join.faq.title"
  | "join.faq.lead"
  | "layout.__order"
  | "layout.header.label_about"
  | "layout.header.label_community"
  | "layout.header.label_activities"
  | "layout.header.label_events"
  | "layout.header.label_achievements"
  | "layout.header.label_join"
  | "layout.header.home_label"
  | "layout.header.cta_label"
  | "layout.header.menu_open_label"
  | "layout.header.menu_close_label"
  | "layout.header.brand_label"
  | "layout.header.nav_label"
  | "layout.header.mobile_nav_label"
  | "layout.footer.intro"
  | "layout.footer.explore_title"
  | "layout.footer.contact_title"
  | "layout.footer.members_title"
  | "layout.footer.dues_link_label"
  | "layout.footer.verify_link_label"
  | "layout.footer.galleries_link_label"
  | "layout.footer.copyright"
  | "layout.footer.show_tagline"
  | "layout.ui.skip_link"
  | "layout.ui.scroll_cue"
  | "layout.ui.hscroll_hint"
  | "layout.ui.date_tbc"
  | "layout.ui.badge_upcoming"
  | "layout.ui.event_card_upcoming_cta"
  | "layout.ui.event_card_past_cta"
  | "layout.ui.achievement_card_cta"
  | "layout.ui.specialty_link"
  | "layout.ui.activity_link"
  | "layout.ui.gallery_kicker"
  | "layout.ui.countdown_label"
  | "layout.ui.countdown_days"
  | "layout.ui.countdown_hours"
  | "layout.ui.countdown_minutes"
  | "layout.ui.countdown_seconds"
  | "layout.ui.cancelled_badge"
  | "layout.ui.places_left"
  | "layout.ui.places_left_one"
  | "layout.ui.privacy_link_label"
  | "layout.ui.ticketing_terms_link_label"
  | "layout.ui.lightbox_close"
  | "layout.ui.lightbox_previous"
  | "layout.ui.lightbox_next"
  | "layout.ui.price_free"
  | "layout.ui.price_from"
  | "layout.payments.fee_label"
  | "layout.payments.fee_hint"
  | "layout.payments.total_label"
  | "layout.errors.validation_failed"
  | "layout.errors.too_many_requests"
  | "layout.errors.payment_provider_unavailable"
  | "layout.errors.payments_disabled"
  | "layout.errors.registration_closed"
  | "layout.errors.sold_out"
  | "layout.errors.ticket_unavailable"
  | "layout.errors.already_registered"
  | "layout.errors.ineligible"
  | "layout.errors.retry_not_allowed"
  | "layout.errors.due_not_payable"
  | "layout.errors.amount_above_limit"
  | "layout.errors.network_error"
  | "not_found.__order"
  | "not_found.hero.kicker"
  | "not_found.hero.title"
  | "not_found.hero.title_accents"
  | "not_found.hero.lead"
  | "not_found.hero.image"
  | "not_found.hero.buttons"
  | `not_found.hero.buttons.${number}`
  | `not_found.hero.buttons.${number}.label`
  | `not_found.hero.buttons.${number}.href`
  | "payment_return.__order"
  | "payment_return.states.pending_title"
  | "payment_return.states.pending_text"
  | "payment_return.states.success_title"
  | "payment_return.states.success_text"
  | "payment_return.states.success_dues_text"
  | "payment_return.states.ticket_button"
  | "payment_return.states.receipt_button"
  | "payment_return.states.failed_title"
  | "payment_return.states.failed_text"
  | "payment_return.states.retry_label"
  | "payment_return.states.expired_title"
  | "payment_return.states.expired_text"
  | "payment_return.states.abandoned_title"
  | "payment_return.states.abandoned_text"
  | "payment_return.states.back_label"
  | "payment_return.states.kicker"
  | "payment_return.states.ussd_title"
  | "payment_return.states.ussd_text"
  | "payment_return.states.ussd_steps"
  | "payment_return.states.slow_text"
  | "payment_return.states.check_label"
  | "payment_return.states.checking_label"
  | "payment_return.states.method_label"
  | "payment_return.states.retrying_label"
  | "payment_return.states.reference_label"
  | "payment_return.states.amount_label"
  | "payment_return.states.object_label"
  | "payment_return.states.not_found_title"
  | "payment_return.states.not_found_text"
  | "collection:activities.__order"
  | `activities#${number}`
  | `activities#${number}.__visible`
  | `activities#${number}.title`
  | `activities#${number}.short_title`
  | `activities#${number}.icon`
  | `activities#${number}.description`
  | `activities#${number}.points`
  | `activities#${number}.points.${number}`
  | `activities#${number}.image`
  | `cohorts#${number}`
  | `cohorts#${number}.name`
  | `cohorts#${number}.year`
  | `cohorts#${number}.is_active`
  | "collection:faqs.__order"
  | `faqs#${number}`
  | `faqs#${number}.__visible`
  | `faqs#${number}.question`
  | `faqs#${number}.answer`
  | `faqs#${number}.placement`
  | "collection:join_profiles.__order"
  | `join_profiles#${number}`
  | `join_profiles#${number}.__visible`
  | `join_profiles#${number}.icon`
  | `join_profiles#${number}.title`
  | `join_profiles#${number}.text`
  | "collection:marquee_items.__order"
  | `marquee_items#${number}`
  | `marquee_items#${number}.__visible`
  | `marquee_items#${number}.text`
  | "collection:mentorship_steps.__order"
  | `mentorship_steps#${number}`
  | `mentorship_steps#${number}.__visible`
  | `mentorship_steps#${number}.title`
  | `mentorship_steps#${number}.text`
  | "collection:mission_items.__order"
  | `mission_items#${number}`
  | `mission_items#${number}.__visible`
  | `mission_items#${number}.icon`
  | `mission_items#${number}.title`
  | `mission_items#${number}.text`
  | "collection:partners.__order"
  | `partners#${number}`
  | `partners#${number}.__visible`
  | `partners#${number}.name`
  | `partners#${number}.logo`
  | `partners#${number}.url`
  | `partners#${number}.description`
  | "collection:specialties.__order"
  | `specialties#${number}`
  | `specialties#${number}.__visible`
  | `specialties#${number}.title`
  | `specialties#${number}.icon`
  | `specialties#${number}.keywords`
  | `specialties#${number}.keywords.${number}`
  | `specialties#${number}.description`
  | `specialties#${number}.long_description`
  | `specialties#${number}.focus`
  | `specialties#${number}.focus.${number}`
  | `specialties#${number}.image`
  | "collection:story_steps.__order"
  | `story_steps#${number}`
  | `story_steps#${number}.__visible`
  | `story_steps#${number}.title`
  | `story_steps#${number}.text`
  | "collection:testimonials.__order"
  | `testimonials#${number}`
  | `testimonials#${number}.__visible`
  | `testimonials#${number}.author_name`
  | `testimonials#${number}.author_role`
  | `testimonials#${number}.quote`
  | `testimonials#${number}.photo`
  | `testimonials#${number}.member`
  | "collection:values.__order"
  | `values#${number}`
  | `values#${number}.__visible`
  | `values#${number}.title`
  | `values#${number}.text`
  | "settings.contact.email"
  | "settings.contact.phone_e164"
  | "settings.contact.phone_display"
  | "settings.contact.city"
  | "settings.contact.address"
  | "settings.contact.whatsapp"
  | "settings.contact.address_locality"
  | "settings.contact.address_country"
  | "settings.contact.area_served"
  | "settings.identity.site_name"
  | "settings.identity.tagline"
  | "settings.identity.description"
  | "settings.identity.logo"
  | "settings.identity.logo_on_dark"
  | "settings.identity.favicon"
  | "settings.identity.default_og_image"
  | "settings.legal.privacy_page_slug"
  | "settings.legal.privacy_version"
  | "settings.legal.ticketing_terms_page_slug"
  | "settings.notifications.application_emails"
  | "settings.notifications.event_submitted_emails"
  | "settings.notifications.payment_emails"
  | "settings.payments.payer_fees_enabled"
  | "settings.payments.payer_fees_rate"
  | "settings.payments.refund_shares"
  | "settings.registrations.hold_minutes"
  | "settings.seo.default_title"
  | "settings.seo.title_template"
  | "settings.seo.keywords"
  | "settings.seo.og_title"
  | "settings.seo.og_description"
  | "settings.seo.twitter_description"
  | "settings.seo.google_site_verification"
  | "settings.seo.analytics_id"
  | "settings.seo.organization_alternate_names"
  | "settings.seo.organization_knows_about"
  | "settings.social.facebook"
  | "settings.social.linkedin"
  | "settings.social.instagram"
  | "settings.social.tiktok"
  | "settings.social.youtube"
  | "settings.social.x"
  | `@event#${number}`
  | `@achievement#${number}`
  | `@gallery#${number}`
  | `@free_page#${number}`;

export type FieldType =
  | "accents"
  | "boolean"
  | "email"
  | "icon"
  | "image"
  | "link"
  | "list"
  | "phone"
  | "reference"
  | "select"
  | "text"
  | "textarea";

export type FieldMeta = {
  type: FieldType;
  /** For `accents`: the field whose words can be highlighted. */
  of?: string;
  /** For `image`: shown full screen, never a low resolution media. */
  backdrop?: boolean;
  max?: number;
};

/** Data cache tags of each page (§7.2), used by getPage(). */
export const PAGE_TAGS: Record<PageKey, readonly string[]> = {
  "about": [
    "page:about",
    "collection:story_steps",
    "collection:mission_items",
    "collection:values",
    "board"
  ],
  "achievement_detail": [
    "page:achievement_detail"
  ],
  "achievements": [
    "page:achievements",
    "achievements"
  ],
  "activities": [
    "page:activities",
    "collection:activities",
    "collection:partners"
  ],
  "community": [
    "page:community",
    "collection:specialties",
    "board"
  ],
  "dues": [
    "page:dues",
    "collection:faqs"
  ],
  "dues_verify": [
    "page:dues_verify"
  ],
  "event_detail": [
    "page:event_detail",
    "collection:faqs",
    "collection:specialties",
    "collection:cohorts"
  ],
  "events": [
    "page:events",
    "events",
    "galleries"
  ],
  "galleries": [
    "page:galleries",
    "galleries"
  ],
  "home": [
    "page:home",
    "collection:marquee_items",
    "collection:specialties",
    "collection:activities",
    "collection:mentorship_steps",
    "collection:testimonials",
    "collection:partners",
    "events",
    "achievements",
    "board"
  ],
  "join": [
    "page:join",
    "collection:join_profiles",
    "collection:specialties",
    "collection:cohorts",
    "collection:faqs"
  ],
  "layout": [
    "site"
  ],
  "not_found": [
    "page:not_found"
  ],
  "payment_return": [
    "page:payment_return"
  ]
};

/** Sections of each page in their default order, with the React component that renders them. */
export const PAGE_SECTIONS: Record<
  PageKey,
  readonly { key: string; component: string; position: "first" | "last" | null; hideable: boolean }[]
> = {
  "about": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "story",
      "component": "Timeline",
      "position": null,
      "hideable": true
    },
    {
      "key": "origin",
      "component": "AboutOrigin",
      "position": null,
      "hideable": true
    },
    {
      "key": "positioning",
      "component": "Positioning",
      "position": null,
      "hideable": true
    },
    {
      "key": "vision",
      "component": "AboutVision",
      "position": null,
      "hideable": true
    },
    {
      "key": "mission",
      "component": "AboutMission",
      "position": null,
      "hideable": true
    },
    {
      "key": "values",
      "component": "AboutValues",
      "position": null,
      "hideable": true
    },
    {
      "key": "board",
      "component": "Board",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "achievement_detail": [
    {
      "key": "labels",
      "component": "AchievementLabels",
      "position": null,
      "hideable": false
    }
  ],
  "achievements": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "list",
      "component": "ActionsExplorer",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "activities": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "list",
      "component": "ActivityScrolly",
      "position": null,
      "hideable": true
    },
    {
      "key": "agenda",
      "component": "Agenda",
      "position": null,
      "hideable": true
    },
    {
      "key": "partners",
      "component": "Partners",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "community": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "constellation",
      "component": "BranchConstellation",
      "position": null,
      "hideable": true
    },
    {
      "key": "marquee",
      "component": "Marquee",
      "position": null,
      "hideable": true
    },
    {
      "key": "specialties",
      "component": "BranchDetail",
      "position": null,
      "hideable": true
    },
    {
      "key": "board",
      "component": "Board",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "dues": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "lookup",
      "component": "DuesLookup",
      "position": null,
      "hideable": false
    },
    {
      "key": "dues",
      "component": "DuesList",
      "position": null,
      "hideable": false
    }
  ],
  "dues_verify": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "form",
      "component": "PaymentVerifyForm",
      "position": null,
      "hideable": false
    },
    {
      "key": "result",
      "component": "PaymentVerifyResult",
      "position": null,
      "hideable": false
    }
  ],
  "event_detail": [
    {
      "key": "labels",
      "component": "EventLabels",
      "position": null,
      "hideable": false
    },
    {
      "key": "registration",
      "component": "EventRegistration",
      "position": null,
      "hideable": false
    }
  ],
  "events": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "upcoming",
      "component": "EventsUpcoming",
      "position": null,
      "hideable": true
    },
    {
      "key": "past",
      "component": "EventsPast",
      "position": null,
      "hideable": true
    },
    {
      "key": "galleries",
      "component": "EventsGalleries",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "galleries": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "list",
      "component": "GalleriesList",
      "position": null,
      "hideable": false
    },
    {
      "key": "detail",
      "component": "GalleryDetail",
      "position": null,
      "hideable": false
    }
  ],
  "home": [
    {
      "key": "hero",
      "component": "HomeHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "marquee",
      "component": "Marquee",
      "position": null,
      "hideable": true
    },
    {
      "key": "manifesto",
      "component": "Manifesto",
      "position": null,
      "hideable": true
    },
    {
      "key": "mosaic",
      "component": "PhotoMosaic",
      "position": null,
      "hideable": true
    },
    {
      "key": "specialties",
      "component": "BranchesScroller",
      "position": null,
      "hideable": true
    },
    {
      "key": "activities",
      "component": "ActivityStack",
      "position": null,
      "hideable": true
    },
    {
      "key": "mentorship",
      "component": "MentorshipFlow",
      "position": null,
      "hideable": true
    },
    {
      "key": "highlights",
      "component": "Highlights",
      "position": null,
      "hideable": true
    },
    {
      "key": "testimonials",
      "component": "Testimonials",
      "position": null,
      "hideable": true
    },
    {
      "key": "partners",
      "component": "Partners",
      "position": null,
      "hideable": true
    },
    {
      "key": "board",
      "component": "Board",
      "position": null,
      "hideable": true
    },
    {
      "key": "cta",
      "component": "CtaBanner",
      "position": "last",
      "hideable": false
    }
  ],
  "join": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    },
    {
      "key": "form",
      "component": "JoinForm",
      "position": null,
      "hideable": true
    },
    {
      "key": "contact",
      "component": "JoinContact",
      "position": null,
      "hideable": true
    },
    {
      "key": "faq",
      "component": "Faq",
      "position": null,
      "hideable": true
    }
  ],
  "layout": [
    {
      "key": "header",
      "component": "Header",
      "position": null,
      "hideable": false
    },
    {
      "key": "footer",
      "component": "Footer",
      "position": null,
      "hideable": false
    },
    {
      "key": "ui",
      "component": "Interface",
      "position": null,
      "hideable": false
    },
    {
      "key": "payments",
      "component": "PaymentAmounts",
      "position": null,
      "hideable": false
    },
    {
      "key": "errors",
      "component": "FormErrors",
      "position": null,
      "hideable": false
    }
  ],
  "not_found": [
    {
      "key": "hero",
      "component": "PageHero",
      "position": "first",
      "hideable": false
    }
  ],
  "payment_return": [
    {
      "key": "states",
      "component": "PaymentReturn",
      "position": null,
      "hideable": false
    }
  ]
};

/** Field metadata by key pattern: list indexes become `#`, collection items `name#`. */
export const FIELD_META: Record<string, FieldMeta> = {
  "about.board.kicker": {
    "type": "text",
    "max": 60
  },
  "about.board.lead": {
    "type": "textarea",
    "max": 300
  },
  "about.board.linkedin_label": {
    "type": "text",
    "max": 80
  },
  "about.board.title": {
    "type": "text",
    "max": 90
  },
  "about.board.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "about.cta.button_href": {
    "type": "link"
  },
  "about.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "about.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "about.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "about.cta.title": {
    "type": "text",
    "max": 90
  },
  "about.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "about.hero.buttons.#.href": {
    "type": "link"
  },
  "about.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "about.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "about.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "about.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "about.hero.title": {
    "type": "text",
    "max": 90
  },
  "about.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "about.mission.kicker": {
    "type": "text",
    "max": 60
  },
  "about.mission.lead": {
    "type": "textarea",
    "max": 300
  },
  "about.mission.title": {
    "type": "text",
    "max": 90
  },
  "about.origin.image": {
    "type": "image"
  },
  "about.origin.text": {
    "type": "textarea",
    "max": 300
  },
  "about.origin.title": {
    "type": "text",
    "max": 90
  },
  "about.positioning.kicker": {
    "type": "text",
    "max": 60
  },
  "about.positioning.lead": {
    "type": "textarea",
    "max": 300
  },
  "about.positioning.left_tag": {
    "type": "text",
    "max": 40
  },
  "about.positioning.left_text": {
    "type": "textarea",
    "max": 200
  },
  "about.positioning.left_title": {
    "type": "text",
    "max": 40
  },
  "about.positioning.right_tag": {
    "type": "text",
    "max": 40
  },
  "about.positioning.right_text": {
    "type": "textarea",
    "max": 200
  },
  "about.positioning.right_title": {
    "type": "text",
    "max": 40
  },
  "about.positioning.title": {
    "type": "text",
    "max": 90
  },
  "about.positioning.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "about.story.kicker": {
    "type": "text",
    "max": 60
  },
  "about.story.title": {
    "type": "text",
    "max": 90
  },
  "about.story.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "about.values.kicker": {
    "type": "text",
    "max": 60
  },
  "about.values.title": {
    "type": "text",
    "max": 90
  },
  "about.values.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "about.vision.kicker": {
    "type": "text",
    "max": 60
  },
  "about.vision.text": {
    "type": "textarea",
    "max": 400
  },
  "about.vision.text_accents": {
    "type": "accents",
    "of": "text"
  },
  "achievement_detail.labels.back_label": {
    "type": "text",
    "max": 40
  },
  "achievement_detail.labels.kicker_prefix": {
    "type": "text",
    "max": 40
  },
  "achievement_detail.labels.meta_category": {
    "type": "text",
    "max": 30
  },
  "achievement_detail.labels.meta_owner_label": {
    "type": "text",
    "max": 30
  },
  "achievement_detail.labels.meta_owner_value": {
    "type": "text",
    "max": 80
  },
  "achievement_detail.labels.meta_period": {
    "type": "text",
    "max": 30
  },
  "achievement_detail.labels.others_kicker": {
    "type": "text",
    "max": 40
  },
  "achievement_detail.labels.others_title": {
    "type": "text",
    "max": 90
  },
  "achievements.cta.button_href": {
    "type": "link"
  },
  "achievements.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "achievements.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "achievements.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "achievements.cta.title": {
    "type": "text",
    "max": 90
  },
  "achievements.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "achievements.hero.buttons.#.href": {
    "type": "link"
  },
  "achievements.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "achievements.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "achievements.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "achievements.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "achievements.hero.title": {
    "type": "text",
    "max": 90
  },
  "achievements.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "achievements.list.filter_all_label": {
    "type": "text",
    "max": 40
  },
  "achievements.list.filter_group_label": {
    "type": "text",
    "max": 60
  },
  "achievements.list.kicker": {
    "type": "text",
    "max": 60
  },
  "achievements.list.next_link_href": {
    "type": "link"
  },
  "achievements.list.next_link_label": {
    "type": "text",
    "max": 40
  },
  "achievements.list.next_text": {
    "type": "textarea",
    "max": 300
  },
  "achievements.list.next_title": {
    "type": "text",
    "max": 90
  },
  "achievements.list.title": {
    "type": "text",
    "max": 90
  },
  "achievements.list.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "activities.agenda.button_href": {
    "type": "link"
  },
  "activities.agenda.button_label": {
    "type": "text",
    "max": 40
  },
  "activities.agenda.card_text": {
    "type": "text",
    "max": 200
  },
  "activities.agenda.card_title": {
    "type": "text",
    "max": 90
  },
  "activities.agenda.kicker": {
    "type": "text",
    "max": 60
  },
  "activities.agenda.lead": {
    "type": "textarea",
    "max": 300
  },
  "activities.agenda.title": {
    "type": "text",
    "max": 90
  },
  "activities.cta.button_href": {
    "type": "link"
  },
  "activities.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "activities.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "activities.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "activities.cta.title": {
    "type": "text",
    "max": 90
  },
  "activities.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "activities.hero.buttons.#.href": {
    "type": "link"
  },
  "activities.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "activities.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "activities.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "activities.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "activities.hero.title": {
    "type": "text",
    "max": 90
  },
  "activities.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "activities.list.kicker": {
    "type": "text",
    "max": 60
  },
  "activities.list.title": {
    "type": "text",
    "max": 90
  },
  "activities.list.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "activities.partners.kicker": {
    "type": "text",
    "max": 60
  },
  "activities.partners.lead": {
    "type": "textarea",
    "max": 300
  },
  "activities.partners.link_label": {
    "type": "text",
    "max": 80
  },
  "activities.partners.title": {
    "type": "text",
    "max": 90
  },
  "activities.partners.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "activities#.description": {
    "type": "textarea",
    "max": 300
  },
  "activities#.icon": {
    "type": "icon"
  },
  "activities#.image": {
    "type": "image"
  },
  "activities#.points": {
    "type": "list",
    "max": 4
  },
  "activities#.points.#": {
    "type": "text",
    "max": 40
  },
  "activities#.short_title": {
    "type": "text",
    "max": 30
  },
  "activities#.title": {
    "type": "text",
    "max": 60
  },
  "cohorts#.is_active": {
    "type": "boolean"
  },
  "cohorts#.name": {
    "type": "text",
    "max": 40
  },
  "cohorts#.year": {
    "type": "text",
    "max": 4
  },
  "community.board.kicker": {
    "type": "text",
    "max": 60
  },
  "community.board.lead": {
    "type": "textarea",
    "max": 300
  },
  "community.board.linkedin_label": {
    "type": "text",
    "max": 80
  },
  "community.board.title": {
    "type": "text",
    "max": 90
  },
  "community.board.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "community.constellation.idle_text": {
    "type": "textarea",
    "max": 300
  },
  "community.constellation.idle_title": {
    "type": "text",
    "max": 60
  },
  "community.constellation.kicker": {
    "type": "text",
    "max": 60
  },
  "community.constellation.lead": {
    "type": "textarea",
    "max": 300
  },
  "community.constellation.title": {
    "type": "text",
    "max": 90
  },
  "community.constellation.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "community.cta.button_href": {
    "type": "link"
  },
  "community.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "community.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "community.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "community.cta.title": {
    "type": "text",
    "max": 90
  },
  "community.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "community.hero.buttons.#.href": {
    "type": "link"
  },
  "community.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "community.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "community.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "community.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "community.hero.title": {
    "type": "text",
    "max": 90
  },
  "community.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "community.specialties.focus_title": {
    "type": "text",
    "max": 90
  },
  "community.specialties.kicker_prefix": {
    "type": "text",
    "max": 30
  },
  "dues_verify.form.not_found_text": {
    "type": "textarea",
    "max": 300
  },
  "dues_verify.form.phone_help": {
    "type": "text",
    "max": 200
  },
  "dues_verify.form.phone_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.form.reference_error": {
    "type": "text",
    "max": 200
  },
  "dues_verify.form.reference_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.form.searching_label": {
    "type": "text",
    "max": 40
  },
  "dues_verify.form.submit_label": {
    "type": "text",
    "max": 40
  },
  "dues_verify.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "dues_verify.hero.buttons.#.href": {
    "type": "link"
  },
  "dues_verify.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "dues_verify.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "dues_verify.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "dues_verify.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "dues_verify.hero.title": {
    "type": "text",
    "max": 90
  },
  "dues_verify.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "dues_verify.result.amount_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.channel_bank_transfer": {
    "type": "text",
    "max": 40
  },
  "dues_verify.result.channel_cash": {
    "type": "text",
    "max": 40
  },
  "dues_verify.result.channel_other": {
    "type": "text",
    "max": 40
  },
  "dues_verify.result.date_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.history_title": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.label_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.method_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.not_paid_date": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.reference_label": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.single_title": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.status_cancelled": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.status_failed": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.status_pending": {
    "type": "text",
    "max": 60
  },
  "dues_verify.result.status_success": {
    "type": "text",
    "max": 60
  },
  "dues.dues.amount_due_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.amount_note": {
    "type": "textarea",
    "max": 300
  },
  "dues.dues.amount_paid_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.amount_to_pay_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.choose_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.consent_error": {
    "type": "text",
    "max": 200
  },
  "dues.dues.consent_label": {
    "type": "text",
    "max": 300
  },
  "dues.dues.due_date_text": {
    "type": "text",
    "max": 80
  },
  "dues.dues.empty_text": {
    "type": "textarea",
    "max": 300
  },
  "dues.dues.greeting": {
    "type": "text",
    "max": 80
  },
  "dues.dues.method_error": {
    "type": "text",
    "max": 200
  },
  "dues.dues.offline_text": {
    "type": "textarea",
    "max": 300
  },
  "dues.dues.payment_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.redirecting_label": {
    "type": "text",
    "max": 40
  },
  "dues.dues.remaining_label": {
    "type": "text",
    "max": 60
  },
  "dues.dues.status_partial": {
    "type": "text",
    "max": 40
  },
  "dues.dues.status_unpaid": {
    "type": "text",
    "max": 40
  },
  "dues.dues.submit_label": {
    "type": "text",
    "max": 40
  },
  "dues.dues.submitting_label": {
    "type": "text",
    "max": 40
  },
  "dues.dues.title": {
    "type": "text",
    "max": 90
  },
  "dues.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "dues.hero.buttons.#.href": {
    "type": "link"
  },
  "dues.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "dues.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "dues.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "dues.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "dues.hero.title": {
    "type": "text",
    "max": 90
  },
  "dues.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "dues.lookup.change_label": {
    "type": "text",
    "max": 60
  },
  "dues.lookup.intro": {
    "type": "textarea",
    "max": 300
  },
  "dues.lookup.member_code_error": {
    "type": "text",
    "max": 200
  },
  "dues.lookup.member_code_help": {
    "type": "text",
    "max": 200
  },
  "dues.lookup.member_code_label": {
    "type": "text",
    "max": 40
  },
  "dues.lookup.not_found_text": {
    "type": "textarea",
    "max": 300
  },
  "dues.lookup.phone_error": {
    "type": "text",
    "max": 200
  },
  "dues.lookup.phone_label": {
    "type": "text",
    "max": 40
  },
  "dues.lookup.searching_label": {
    "type": "text",
    "max": 40
  },
  "dues.lookup.submit_label": {
    "type": "text",
    "max": 40
  },
  "dues.lookup.title": {
    "type": "text",
    "max": 90
  },
  "event_detail.labels.back_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.cancelled_notice": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.labels.eligibility_alumni": {
    "type": "text",
    "max": 80
  },
  "event_detail.labels.eligibility_everyone": {
    "type": "text",
    "max": 80
  },
  "event_detail.labels.eligibility_members": {
    "type": "text",
    "max": 80
  },
  "event_detail.labels.format_hybrid": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.format_in_person": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.format_online": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.galleries_title": {
    "type": "text",
    "max": 90
  },
  "event_detail.labels.kicker_past": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.kicker_upcoming": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.meta_date": {
    "type": "text",
    "max": 30
  },
  "event_detail.labels.meta_format": {
    "type": "text",
    "max": 30
  },
  "event_detail.labels.meta_place": {
    "type": "text",
    "max": 30
  },
  "event_detail.labels.others_kicker": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.others_title": {
    "type": "text",
    "max": 90
  },
  "event_detail.labels.register_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.labels.sales_from": {
    "type": "text",
    "max": 80
  },
  "event_detail.labels.sales_until": {
    "type": "text",
    "max": 80
  },
  "event_detail.labels.tickets_note": {
    "type": "text",
    "max": 200
  },
  "event_detail.labels.tickets_title": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.alumni_label": {
    "type": "text",
    "max": 80
  },
  "event_detail.registration.choice_error": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.closed_text": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.cohort_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.cohort_placeholder": {
    "type": "text",
    "max": 80
  },
  "event_detail.registration.consent_error": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.consent_label": {
    "type": "text",
    "max": 300
  },
  "event_detail.registration.email": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.email_error": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.first_name": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.free_success_text": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.free_success_title": {
    "type": "text",
    "max": 90
  },
  "event_detail.registration.intro": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.last_name": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.loading_text": {
    "type": "text",
    "max": 80
  },
  "event_detail.registration.no_ticket_text": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.not_open_text": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.payment_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.phone": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.photo": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.photo_change": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.photo_choose": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.photo_help": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.photo_too_big": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.photo_wrong_type": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.redirecting_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.reload_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.required_error": {
    "type": "text",
    "max": 200
  },
  "event_detail.registration.sold_out_text": {
    "type": "textarea",
    "max": 300
  },
  "event_detail.registration.specialty_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.specialty_placeholder": {
    "type": "text",
    "max": 80
  },
  "event_detail.registration.submit_free_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.submit_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.submitting_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.ticket_button": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.ticket_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.ticket_sold_out": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.title": {
    "type": "text",
    "max": 90
  },
  "event_detail.registration.total_label": {
    "type": "text",
    "max": 40
  },
  "event_detail.registration.unavailable_text": {
    "type": "textarea",
    "max": 300
  },
  "events.cta.button_href": {
    "type": "link"
  },
  "events.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "events.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "events.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "events.cta.title": {
    "type": "text",
    "max": 90
  },
  "events.galleries.button_href": {
    "type": "link"
  },
  "events.galleries.button_label": {
    "type": "text",
    "max": 40
  },
  "events.galleries.kicker": {
    "type": "text",
    "max": 60
  },
  "events.galleries.lead": {
    "type": "textarea",
    "max": 300
  },
  "events.galleries.title": {
    "type": "text",
    "max": 90
  },
  "events.galleries.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "events.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "events.hero.buttons.#.href": {
    "type": "link"
  },
  "events.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "events.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "events.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "events.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "events.hero.title": {
    "type": "text",
    "max": 90
  },
  "events.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "events.past.empty_text": {
    "type": "textarea",
    "max": 300
  },
  "events.past.empty_title": {
    "type": "text",
    "max": 90
  },
  "events.past.foot_link_href": {
    "type": "link"
  },
  "events.past.foot_link_label": {
    "type": "text",
    "max": 40
  },
  "events.past.foot_suffix": {
    "type": "text",
    "max": 5
  },
  "events.past.foot_text": {
    "type": "text",
    "max": 120
  },
  "events.past.kicker": {
    "type": "text",
    "max": 60
  },
  "events.past.lead": {
    "type": "textarea",
    "max": 300
  },
  "events.past.title": {
    "type": "text",
    "max": 90
  },
  "events.past.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "events.upcoming.details_label": {
    "type": "text",
    "max": 40
  },
  "events.upcoming.empty_button_href": {
    "type": "link"
  },
  "events.upcoming.empty_button_label": {
    "type": "text",
    "max": 40
  },
  "events.upcoming.empty_text": {
    "type": "textarea",
    "max": 300
  },
  "events.upcoming.empty_title": {
    "type": "text",
    "max": 90
  },
  "events.upcoming.kicker": {
    "type": "text",
    "max": 60
  },
  "events.upcoming.register_label": {
    "type": "text",
    "max": 40
  },
  "events.upcoming.title": {
    "type": "text",
    "max": 90
  },
  "events.upcoming.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "faqs#.answer": {
    "type": "textarea",
    "max": 1000
  },
  "faqs#.placement": {
    "type": "select"
  },
  "faqs#.question": {
    "type": "text",
    "max": 200
  },
  "galleries.detail.back_label": {
    "type": "text",
    "max": 40
  },
  "galleries.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "galleries.hero.buttons.#.href": {
    "type": "link"
  },
  "galleries.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "galleries.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "galleries.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "galleries.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "galleries.hero.title": {
    "type": "text",
    "max": 90
  },
  "galleries.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "galleries.list.empty_text": {
    "type": "textarea",
    "max": 300
  },
  "galleries.list.empty_title": {
    "type": "text",
    "max": 90
  },
  "galleries.list.event_link_label": {
    "type": "text",
    "max": 40
  },
  "galleries.list.items_count_label": {
    "type": "text",
    "max": 40
  },
  "galleries.list.items_count_one": {
    "type": "text",
    "max": 40
  },
  "home.activities.featured": {
    "type": "reference",
    "of": "activities",
    "max": 4
  },
  "home.activities.kicker": {
    "type": "text",
    "max": 60
  },
  "home.activities.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.activities.title": {
    "type": "text",
    "max": 90
  },
  "home.activities.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.board.kicker": {
    "type": "text",
    "max": 60
  },
  "home.board.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.board.linkedin_label": {
    "type": "text",
    "max": 80
  },
  "home.board.title": {
    "type": "text",
    "max": 90
  },
  "home.board.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.cta.button_href": {
    "type": "link"
  },
  "home.cta.button_label": {
    "type": "text",
    "max": 40
  },
  "home.cta.image": {
    "type": "image",
    "backdrop": true
  },
  "home.cta.text": {
    "type": "textarea",
    "max": 300
  },
  "home.cta.title": {
    "type": "text",
    "max": 90
  },
  "home.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "home.hero.buttons.#.href": {
    "type": "link"
  },
  "home.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "home.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "home.hero.title": {
    "type": "text",
    "max": 90
  },
  "home.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.highlights.achievements_button_label": {
    "type": "text",
    "max": 40
  },
  "home.highlights.events_button_label": {
    "type": "text",
    "max": 40
  },
  "home.highlights.kicker": {
    "type": "text",
    "max": 60
  },
  "home.highlights.title": {
    "type": "text",
    "max": 90
  },
  "home.highlights.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.manifesto.button_href": {
    "type": "link"
  },
  "home.manifesto.button_label": {
    "type": "text",
    "max": 40
  },
  "home.manifesto.foot_text": {
    "type": "textarea",
    "max": 300
  },
  "home.manifesto.kicker": {
    "type": "text",
    "max": 60
  },
  "home.manifesto.text": {
    "type": "textarea",
    "max": 400
  },
  "home.manifesto.text_accents": {
    "type": "accents",
    "of": "text"
  },
  "home.mentorship.bottom_label": {
    "type": "text",
    "max": 30
  },
  "home.mentorship.kicker": {
    "type": "text",
    "max": 60
  },
  "home.mentorship.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.mentorship.title": {
    "type": "text",
    "max": 90
  },
  "home.mentorship.top_label": {
    "type": "text",
    "max": 30
  },
  "home.mosaic.items": {
    "type": "list",
    "max": 3
  },
  "home.mosaic.items.#.image": {
    "type": "image"
  },
  "home.mosaic.items.#.tag": {
    "type": "text",
    "max": 30
  },
  "home.mosaic.label": {
    "type": "text",
    "max": 60
  },
  "home.partners.kicker": {
    "type": "text",
    "max": 60
  },
  "home.partners.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.partners.link_label": {
    "type": "text",
    "max": 80
  },
  "home.partners.title": {
    "type": "text",
    "max": 90
  },
  "home.partners.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.specialties.kicker": {
    "type": "text",
    "max": 60
  },
  "home.specialties.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.specialties.title": {
    "type": "text",
    "max": 90
  },
  "home.specialties.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "home.testimonials.kicker": {
    "type": "text",
    "max": 60
  },
  "home.testimonials.lead": {
    "type": "textarea",
    "max": 300
  },
  "home.testimonials.title": {
    "type": "text",
    "max": 90
  },
  "home.testimonials.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "join_profiles#.icon": {
    "type": "icon"
  },
  "join_profiles#.text": {
    "type": "textarea",
    "max": 200
  },
  "join_profiles#.title": {
    "type": "text",
    "max": 40
  },
  "join.contact.call_label": {
    "type": "text",
    "max": 40
  },
  "join.contact.find_label": {
    "type": "text",
    "max": 40
  },
  "join.contact.kicker": {
    "type": "text",
    "max": 60
  },
  "join.contact.title": {
    "type": "text",
    "max": 90
  },
  "join.contact.write_label": {
    "type": "text",
    "max": 40
  },
  "join.faq.kicker": {
    "type": "text",
    "max": 60
  },
  "join.faq.lead": {
    "type": "textarea",
    "max": 300
  },
  "join.faq.title": {
    "type": "text",
    "max": 90
  },
  "join.form.alumni_label": {
    "type": "text",
    "max": 80
  },
  "join.form.cohort_label": {
    "type": "text",
    "max": 40
  },
  "join.form.cohort_placeholder": {
    "type": "text",
    "max": 80
  },
  "join.form.consent_label": {
    "type": "text",
    "max": 300
  },
  "join.form.email_label": {
    "type": "text",
    "max": 40
  },
  "join.form.error_text": {
    "type": "text",
    "max": 200
  },
  "join.form.first_name_label": {
    "type": "text",
    "max": 40
  },
  "join.form.kicker": {
    "type": "text",
    "max": 60
  },
  "join.form.last_name_label": {
    "type": "text",
    "max": 40
  },
  "join.form.mail_body": {
    "type": "textarea",
    "max": 600
  },
  "join.form.mail_subject": {
    "type": "text",
    "max": 120
  },
  "join.form.message_label": {
    "type": "text",
    "max": 60
  },
  "join.form.name_label": {
    "type": "text",
    "max": 40
  },
  "join.form.note": {
    "type": "text",
    "max": 200
  },
  "join.form.phone_label": {
    "type": "text",
    "max": 40
  },
  "join.form.specialty_label": {
    "type": "text",
    "max": 40
  },
  "join.form.specialty_none_label": {
    "type": "text",
    "max": 60
  },
  "join.form.specialty_placeholder": {
    "type": "text",
    "max": 80
  },
  "join.form.step1_label": {
    "type": "text",
    "max": 40
  },
  "join.form.step2_label": {
    "type": "text",
    "max": 40
  },
  "join.form.submit_label": {
    "type": "text",
    "max": 40
  },
  "join.form.success_again_label": {
    "type": "text",
    "max": 40
  },
  "join.form.success_text": {
    "type": "textarea",
    "max": 400
  },
  "join.form.success_title": {
    "type": "text",
    "max": 90
  },
  "join.form.title": {
    "type": "text",
    "max": 90
  },
  "join.form.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "join.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "join.hero.buttons.#.href": {
    "type": "link"
  },
  "join.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "join.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "join.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "join.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "join.hero.title": {
    "type": "text",
    "max": 90
  },
  "join.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "layout.errors.already_registered": {
    "type": "text",
    "max": 200
  },
  "layout.errors.amount_above_limit": {
    "type": "text",
    "max": 200
  },
  "layout.errors.due_not_payable": {
    "type": "text",
    "max": 200
  },
  "layout.errors.ineligible": {
    "type": "text",
    "max": 200
  },
  "layout.errors.network_error": {
    "type": "text",
    "max": 200
  },
  "layout.errors.payment_provider_unavailable": {
    "type": "text",
    "max": 200
  },
  "layout.errors.payments_disabled": {
    "type": "text",
    "max": 200
  },
  "layout.errors.registration_closed": {
    "type": "text",
    "max": 200
  },
  "layout.errors.retry_not_allowed": {
    "type": "text",
    "max": 200
  },
  "layout.errors.sold_out": {
    "type": "text",
    "max": 200
  },
  "layout.errors.ticket_unavailable": {
    "type": "text",
    "max": 200
  },
  "layout.errors.too_many_requests": {
    "type": "text",
    "max": 200
  },
  "layout.errors.validation_failed": {
    "type": "text",
    "max": 200
  },
  "layout.footer.contact_title": {
    "type": "text",
    "max": 40
  },
  "layout.footer.copyright": {
    "type": "text",
    "max": 120
  },
  "layout.footer.dues_link_label": {
    "type": "text",
    "max": 40
  },
  "layout.footer.explore_title": {
    "type": "text",
    "max": 40
  },
  "layout.footer.galleries_link_label": {
    "type": "text",
    "max": 40
  },
  "layout.footer.intro": {
    "type": "textarea",
    "max": 300
  },
  "layout.footer.members_title": {
    "type": "text",
    "max": 40
  },
  "layout.footer.show_tagline": {
    "type": "boolean"
  },
  "layout.footer.verify_link_label": {
    "type": "text",
    "max": 40
  },
  "layout.header.brand_label": {
    "type": "text",
    "max": 60
  },
  "layout.header.cta_label": {
    "type": "text",
    "max": 30
  },
  "layout.header.home_label": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_about": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_achievements": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_activities": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_community": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_events": {
    "type": "text",
    "max": 30
  },
  "layout.header.label_join": {
    "type": "text",
    "max": 30
  },
  "layout.header.menu_close_label": {
    "type": "text",
    "max": 40
  },
  "layout.header.menu_open_label": {
    "type": "text",
    "max": 40
  },
  "layout.header.mobile_nav_label": {
    "type": "text",
    "max": 60
  },
  "layout.header.nav_label": {
    "type": "text",
    "max": 60
  },
  "layout.payments.fee_hint": {
    "type": "text",
    "max": 60
  },
  "layout.payments.fee_label": {
    "type": "text",
    "max": 60
  },
  "layout.payments.total_label": {
    "type": "text",
    "max": 40
  },
  "layout.ui.achievement_card_cta": {
    "type": "text",
    "max": 80
  },
  "layout.ui.activity_link": {
    "type": "text",
    "max": 80
  },
  "layout.ui.badge_upcoming": {
    "type": "text",
    "max": 80
  },
  "layout.ui.cancelled_badge": {
    "type": "text",
    "max": 80
  },
  "layout.ui.countdown_days": {
    "type": "text",
    "max": 80
  },
  "layout.ui.countdown_hours": {
    "type": "text",
    "max": 80
  },
  "layout.ui.countdown_label": {
    "type": "text",
    "max": 80
  },
  "layout.ui.countdown_minutes": {
    "type": "text",
    "max": 80
  },
  "layout.ui.countdown_seconds": {
    "type": "text",
    "max": 80
  },
  "layout.ui.date_tbc": {
    "type": "text",
    "max": 80
  },
  "layout.ui.event_card_past_cta": {
    "type": "text",
    "max": 80
  },
  "layout.ui.event_card_upcoming_cta": {
    "type": "text",
    "max": 80
  },
  "layout.ui.gallery_kicker": {
    "type": "text",
    "max": 80
  },
  "layout.ui.hscroll_hint": {
    "type": "text",
    "max": 80
  },
  "layout.ui.lightbox_close": {
    "type": "text",
    "max": 80
  },
  "layout.ui.lightbox_next": {
    "type": "text",
    "max": 80
  },
  "layout.ui.lightbox_previous": {
    "type": "text",
    "max": 80
  },
  "layout.ui.places_left": {
    "type": "text",
    "max": 80
  },
  "layout.ui.places_left_one": {
    "type": "text",
    "max": 80
  },
  "layout.ui.price_free": {
    "type": "text",
    "max": 80
  },
  "layout.ui.price_from": {
    "type": "text",
    "max": 80
  },
  "layout.ui.privacy_link_label": {
    "type": "text",
    "max": 80
  },
  "layout.ui.scroll_cue": {
    "type": "text",
    "max": 80
  },
  "layout.ui.skip_link": {
    "type": "text",
    "max": 80
  },
  "layout.ui.specialty_link": {
    "type": "text",
    "max": 80
  },
  "layout.ui.ticketing_terms_link_label": {
    "type": "text",
    "max": 80
  },
  "marquee_items#.text": {
    "type": "text",
    "max": 40
  },
  "mentorship_steps#.text": {
    "type": "textarea",
    "max": 200
  },
  "mentorship_steps#.title": {
    "type": "text",
    "max": 40
  },
  "mission_items#.icon": {
    "type": "icon"
  },
  "mission_items#.text": {
    "type": "textarea",
    "max": 240
  },
  "mission_items#.title": {
    "type": "text",
    "max": 60
  },
  "not_found.hero.buttons": {
    "type": "list",
    "max": 2
  },
  "not_found.hero.buttons.#.href": {
    "type": "link"
  },
  "not_found.hero.buttons.#.label": {
    "type": "text",
    "max": 40
  },
  "not_found.hero.image": {
    "type": "image",
    "backdrop": true
  },
  "not_found.hero.kicker": {
    "type": "text",
    "max": 60
  },
  "not_found.hero.lead": {
    "type": "textarea",
    "max": 300
  },
  "not_found.hero.title": {
    "type": "text",
    "max": 90
  },
  "not_found.hero.title_accents": {
    "type": "accents",
    "of": "title"
  },
  "partners#.description": {
    "type": "textarea",
    "max": 240
  },
  "partners#.logo": {
    "type": "image"
  },
  "partners#.name": {
    "type": "text",
    "max": 80
  },
  "partners#.url": {
    "type": "link"
  },
  "payment_return.states.abandoned_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.abandoned_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.amount_label": {
    "type": "text",
    "max": 30
  },
  "payment_return.states.back_label": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.check_label": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.checking_label": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.expired_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.expired_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.failed_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.failed_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.kicker": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.method_label": {
    "type": "text",
    "max": 60
  },
  "payment_return.states.not_found_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.not_found_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.object_label": {
    "type": "text",
    "max": 30
  },
  "payment_return.states.pending_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.pending_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.receipt_button": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.reference_label": {
    "type": "text",
    "max": 30
  },
  "payment_return.states.retry_label": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.retrying_label": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.slow_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.success_dues_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.success_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.success_title": {
    "type": "text",
    "max": 90
  },
  "payment_return.states.ticket_button": {
    "type": "text",
    "max": 40
  },
  "payment_return.states.ussd_steps": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.ussd_text": {
    "type": "textarea",
    "max": 300
  },
  "payment_return.states.ussd_title": {
    "type": "text",
    "max": 90
  },
  "settings.contact.address": {
    "type": "textarea",
    "max": 200
  },
  "settings.contact.address_country": {
    "type": "text",
    "max": 2
  },
  "settings.contact.address_locality": {
    "type": "text",
    "max": 60
  },
  "settings.contact.area_served": {
    "type": "text",
    "max": 60
  },
  "settings.contact.city": {
    "type": "text",
    "max": 60
  },
  "settings.contact.email": {
    "type": "email"
  },
  "settings.contact.phone_display": {
    "type": "text",
    "max": 30
  },
  "settings.contact.phone_e164": {
    "type": "phone"
  },
  "settings.contact.whatsapp": {
    "type": "phone"
  },
  "settings.identity.default_og_image": {
    "type": "image"
  },
  "settings.identity.description": {
    "type": "textarea",
    "max": 300
  },
  "settings.identity.favicon": {
    "type": "image"
  },
  "settings.identity.logo": {
    "type": "image"
  },
  "settings.identity.logo_on_dark": {
    "type": "image"
  },
  "settings.identity.site_name": {
    "type": "text",
    "max": 60
  },
  "settings.identity.tagline": {
    "type": "text",
    "max": 60
  },
  "settings.legal.privacy_page_slug": {
    "type": "text",
    "max": 120
  },
  "settings.legal.privacy_version": {
    "type": "text",
    "max": 20
  },
  "settings.legal.ticketing_terms_page_slug": {
    "type": "text",
    "max": 120
  },
  "settings.notifications.application_emails": {
    "type": "list",
    "max": 10
  },
  "settings.notifications.event_submitted_emails": {
    "type": "list",
    "max": 10
  },
  "settings.notifications.payment_emails": {
    "type": "list",
    "max": 10
  },
  "settings.payments.payer_fees_enabled": {
    "type": "boolean"
  },
  "settings.payments.payer_fees_rate": {
    "type": "text",
    "max": 4
  },
  "settings.payments.refund_shares": {
    "type": "list",
    "max": 6
  },
  "settings.registrations.hold_minutes": {
    "type": "select"
  },
  "settings.seo.analytics_id": {
    "type": "text",
    "max": 40
  },
  "settings.seo.default_title": {
    "type": "text",
    "max": 120
  },
  "settings.seo.google_site_verification": {
    "type": "text",
    "max": 100
  },
  "settings.seo.keywords": {
    "type": "list",
    "max": 30
  },
  "settings.seo.og_description": {
    "type": "textarea",
    "max": 300
  },
  "settings.seo.og_title": {
    "type": "text",
    "max": 120
  },
  "settings.seo.organization_alternate_names": {
    "type": "list",
    "max": 5
  },
  "settings.seo.organization_knows_about": {
    "type": "list",
    "max": 12
  },
  "settings.seo.title_template": {
    "type": "text",
    "max": 60
  },
  "settings.seo.twitter_description": {
    "type": "textarea",
    "max": 300
  },
  "settings.social.facebook": {
    "type": "link"
  },
  "settings.social.instagram": {
    "type": "link"
  },
  "settings.social.linkedin": {
    "type": "link"
  },
  "settings.social.tiktok": {
    "type": "link"
  },
  "settings.social.x": {
    "type": "link"
  },
  "settings.social.youtube": {
    "type": "link"
  },
  "specialties#.description": {
    "type": "textarea",
    "max": 240
  },
  "specialties#.focus": {
    "type": "list",
    "max": 5
  },
  "specialties#.focus.#": {
    "type": "text",
    "max": 90
  },
  "specialties#.icon": {
    "type": "icon"
  },
  "specialties#.image": {
    "type": "image"
  },
  "specialties#.keywords": {
    "type": "list",
    "max": 3
  },
  "specialties#.keywords.#": {
    "type": "text",
    "max": 24
  },
  "specialties#.long_description": {
    "type": "textarea",
    "max": 600
  },
  "specialties#.title": {
    "type": "text",
    "max": 60
  },
  "story_steps#.text": {
    "type": "textarea",
    "max": 300
  },
  "story_steps#.title": {
    "type": "text",
    "max": 60
  },
  "testimonials#.author_name": {
    "type": "text",
    "max": 80
  },
  "testimonials#.author_role": {
    "type": "text",
    "max": 80
  },
  "testimonials#.member": {
    "type": "reference",
    "of": "members",
    "max": 1
  },
  "testimonials#.photo": {
    "type": "image"
  },
  "testimonials#.quote": {
    "type": "textarea",
    "max": 500
  },
  "values#.text": {
    "type": "textarea",
    "max": 240
  },
  "values#.title": {
    "type": "text",
    "max": 60
  }
};

export const RESERVED_SLUGS = [
  "a-propos",
  "communaute",
  "activites",
  "evenements",
  "actions",
  "rejoindre",
  "galeries",
  "cotisation",
  "paiement",
  "api",
  "branches",
  "admin",
  "sitemap.xml",
  "robots.txt"
] as const;

export const INTERNAL_PATHS = [
  "/",
  "/a-propos",
  "/communaute",
  "/activites",
  "/evenements",
  "/actions",
  "/rejoindre",
  "/galeries",
  "/cotisation",
  "/cotisation/verifier"
] as const;

/** Metadata of an edit key: `home.hero.buttons.1.label` → `home.hero.buttons.#.label`. */
export function fieldMetaOf(key: EditKey): FieldMeta | undefined {
  const pattern = key.replace(/#\d+/, "#").replace(/\.\d+(?=\.|$)/g, ".#");
  return FIELD_META[pattern];
}
